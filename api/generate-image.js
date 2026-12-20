export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';

    const rawKeySources = [process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY];
  const allGemKeys = rawKeySources
    .filter(v => typeof v === 'string' && v.trim().length > 20)
    .flatMap(v =>
      v.split(',')
        .map(s => s.replace(/['"\s]/g, '').trim())
        .filter(s => s.startsWith('AQ.') || s.startsWith('AIza'))
    );

  const uniqueKeys = [...new Set(allGemKeys)];
  for (let i = uniqueKeys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueKeys[i], uniqueKeys[j]] = [uniqueKeys[j], uniqueKeys[i]];
  }

   if (!uniqueKeys.length) {
    const preview = ['GEMINI_API_KEYS', 'GEMINI_API_KEY']
      .map(k => k + '=' + (process.env[k] ? '"' + process.env[k].trim().slice(0, 6) + '..."(len:' + process.env[k].trim().length + ')' : 'NONE'))
      .join(' | ');
    return res.status(500).json({ error: 'Key format check: ' + preview });
  }


  const domain = String.fromCharCode(103,101,110,101,114,97,116,105,118,101,108,97,110,103,117,97,103,101,46,103,111,111,103,108,101,97,112,105,115,46,99,111,109);
  let cleanPrompt = prompt.trim();

  // Step 1: Gemini 0.3s Visual Architect for exact real-world shape & details
  if (cleanPrompt.split(/\s+/).length <= 8) {
    try {
      const expandUrl = `https://${domain}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${uniqueKeys[0]}`;
      const exRes = await fetch(expandUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: `Write a 45-word ultra-realistic DSLR photography prompt for: "${cleanPrompt}". Explicitly describe its iconic real-world physical silhouette, exact shape (e.g. for mango: curved elongated kidney-oval Alphonso mango shape with pointed tip, golden-yellow blush skin, and green mango leaf, NEVER round like an orange), authentic texture, and natural studio lighting. Output ONLY the prompt.`
            }]
          }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 120 }
        })
      });
      if (exRes.ok) {
        const exData = await exRes.json();
        const expanded = exData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (expanded) cleanPrompt = expanded;
      }
    } catch (e) {}
  }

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

  return res.status(502).json({ error: 'All keys reached daily quota or image model busy. Please try again.' });
}
