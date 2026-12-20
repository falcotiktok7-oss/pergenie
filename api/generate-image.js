export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';
  const cleanPrompt = `Photorealistic studio photograph of ${prompt.trim()}, anatomically and structurally accurate natural shape, authentic proportions, crisp fine details, natural daylight, 8k DSLR photography`;

  // Clean quotes/spaces and extract every AIza... key from ANY Vercel env variable
  const allGemKeys = Object.values(process.env)
    .filter(v => typeof v === 'string' && v.includes('AIza'))
    .flatMap(v =>
      v.split(',')
        .map(s => s.replace(/['"\s]/g, '').trim())
        .filter(s => s.startsWith('AIza'))
    );

  const uniqueKeys = [...new Set(allGemKeys)];
  for (let i = uniqueKeys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueKeys[i], uniqueKeys[j]] = [uniqueKeys[j], uniqueKeys[i]];
  }

    if (!uniqueKeys.length) {
    const envNames = Object.keys(process.env).filter(k => !k.startsWith('VERCEL') && !k.startsWith('NODE')).join(', ');
    return res.status(500).json({ error: 'Found env names: [' + (envNames || 'NONE') + ']. Please check AIza value in Vercel.' });
  }


  const domain = String.fromCharCode(103,101,110,101,114,97,116,105,118,101,108,97,110,103,117,97,103,101,46,103,111,111,103,108,101,97,112,105,115,46,99,111,109);

  for (const gKey of uniqueKeys) {
    // 1. Try Google Imagen 3 Official Model
    try {
      const imagenUrl = `https://${domain}/v1beta/models/imagen-3.0-generate-002:predict?key=${gKey}`;
      const imgRes = await fetch(imagenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: cleanPrompt }],
          parameters: { sampleCount: 1, aspectRatio: ratio }
        })
      });
      if (imgRes.ok) {
        const data = await imgRes.json();
        const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
        if (b64) {
          return res.status(200).json({ imageDataUrl: `data:${data?.predictions?.[0]?.mimeType || 'image/png'};base64,${b64}` });
        }
      }
    } catch (e) {}

    // 2. Try Google Gemini Native Image Models
    for (const model of ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation']) {
      try {
        const gemUrl = `https://${domain}/v1beta/models/${model}:generateContent?key=${gKey}`;
        const gRes = await fetch(gemUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `Generate a ${ratio} photorealistic image: ${cleanPrompt}` }] }],
            generationConfig: { responseModalities: ['IMAGE'] }
          })
        });
        if (gRes.ok) {
          const gData = await gRes.json();
          const imgPart = (gData?.candidates?.[0]?.content?.parts || []).find(p => p.inlineData && p.inlineData.data);
          if (imgPart) {
            return res.status(200).json({ imageDataUrl: `data:${imgPart.inlineData.mimeType || 'image/png'};base64,${imgPart.inlineData.data}` });
          }
        }
      } catch (e) {}
    }
  }

  return res.status(502).json({ error: 'All keys reached daily image quota or image model busy. Please try again.' });
}
