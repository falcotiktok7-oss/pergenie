export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';

  const studioKeys = [...new Set(
    [process.env.GOOGLE_STUDIO_KEYS, process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY]
      .filter(v => typeof v === 'string' && v.trim().length > 20)
      .flatMap(v => v.split(',').map(s => s.replace(/['"\s]/g, '').trim()).filter(s => s.startsWith('AQ.') || s.startsWith('AIza')))
  )];

  if (!studioKeys.length) {
    return res.status(500).json({ error: 'No Google Studio key found in Vercel.' });
  }

  const glHost = ['generativelanguage', 'googleapis', 'com'].join('.');
  const key = studioKeys[0];

  // Step 1: Auto-discover which image models are active on this Google key
  let availableModels = [];
  try {
    const listRes = await fetch(`https://${glHost}/v1beta/models?key=${key}`);
    if (listRes.ok) {
      const listData = await listRes.json();
      availableModels = (listData.models || []).map(m => m.name.replace('models/', ''));
    }
  } catch (e) {}

  const imageGenModels = availableModels.filter(m => /image|imagen/i.test(m));
  const targetModels = imageGenModels.length
    ? imageGenModels
    : ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview', 'imagen-3.0-generate-002', 'imagen-3.0-fast-generate-001'];

  const finalPrompt = `Ultra-realistic commercial DSLR studio photograph of ${prompt.trim()}, shot on 85mm f/1.4 prime lens, exact authentic real-world physical shape and natural proportions, crisp micro-textures, soft natural studio lighting, clean editorial composition, 8k UHD`;

  let errors = [];

  for (const gKey of studioKeys) {
    for (const model of targetModels) {
      try {
        if (model.startsWith('imagen')) {
          const pRes = await fetch(`https://${glHost}/v1beta/models/${model}:predict?key=${gKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              instances: [{ prompt: finalPrompt }],
              parameters: { sampleCount: 1, aspectRatio: ratio }
            })
          });
          const pData = await pRes.json();
          const b64 = pData?.predictions?.[0]?.bytesBase64Encoded;
          if (pRes.ok && b64) {
            return res.status(200).json({
              imageDataUrl: `data:${pData?.predictions?.[0]?.mimeType || 'image/png'};base64,${b64}`,
              engine: model
            });
          }
          errors.push(`${model}: ${pData?.error?.message || pRes.status}`);
        } else {
          const gRes = await fetch(`https://${glHost}/v1beta/models/${model}:generateContent?key=${gKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: `Generate a ${ratio} ultra-realistic studio photograph: ${finalPrompt}` }] }],
              generationConfig: { responseModalities: ['IMAGE', 'TEXT'] }
            })
          });
          const gData = await gRes.json();
          if (gRes.ok) {
            const imgPart = (gData?.candidates?.[0]?.content?.parts || []).find(p => p.inlineData && p.inlineData.data);
            if (imgPart) {
              return res.status(200).json({
                imageDataUrl: `data:${imgPart.inlineData.mimeType || 'image/png'};base64,${imgPart.inlineData.data}`,
                engine: model
              });
            }
          }
          errors.push(`${model}: ${gData?.error?.message || gRes.status}`);
        }
      } catch (e) {
        errors.push(`${model}: ${e.message}`);
      }
    }
  }

  return res.status(502).json({
    error: `Active image models: [${imageGenModels.join(', ') || 'NONE'}]. Details: ${errors.slice(0, 2).join(' | ')}`
  });
}
