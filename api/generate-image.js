export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';

  const aizaKeys = [...new Set(
    [process.env.GOOGLE_STUDIO_KEYS, process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY]
      .filter(v => typeof v === 'string' && v.includes('AIza'))
      .flatMap(v => v.split(',').map(s => s.replace(/['"\s]/g, '').trim()).filter(s => s.startsWith('AIza')))
  )];

    if (!aizaKeys.length) {
    const allVars = Object.keys(process.env)
      .filter(k => /KEY|GEMINI|GOOGLE|HF|TOGETHER/i.test(k))
      .map(k => k + '="' + String(process.env[k] || '').trim().slice(0, 6) + '..."')
      .join(' | ');
    return res.status(500).json({ error: 'LIVE ENV X-RAY -> ' + (allVars || 'NO_KEYS_AT_ALL') });
  }

  const glHost = ['generativelanguage', 'googleapis', 'com'].join('.');
  let finalPrompt = `Ultra-realistic commercial DSLR studio photograph of ${prompt.trim()}, shot on 85mm f/1.4 prime lens, exact authentic real-world physical shape and natural proportions, crisp micro-textures, soft natural studio lighting, clean editorial composition, 8k UHD`;

  // Step 1: Gemini Prompt Architect (0.3s)
  if (prompt.trim().split(/\s+/).length <= 10) {
    try {
      const exRes = await fetch(`https://${glHost}/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${aizaKeys[0]}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: `Act like ChatGPT's internal image prompt architect. Expand "${prompt.trim()}" into a 45-word ultra-realistic DSLR photography prompt. Explicitly specify exact real-world silhouette, natural proportions, authentic material texture, 85mm lens depth of field, and clean studio lighting. Output ONLY the prompt.`
            }]
          }],
          generationConfig: { temperature: 0.25, maxOutputTokens: 120 }
        })
      });
      if (exRes.ok) {
        const exData = await exRes.json();
        const expanded = exData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (expanded) finalPrompt = expanded;
      }
    } catch (e) {}
  }

  // Step 2: Try Google Native Image Generation across all 4 AIza keys
  const models = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  let lastError = '';

  for (const key of aizaKeys) {
    for (const model of models) {
      try {
        const gRes = await fetch(`https://${glHost}/v1beta/models/${model}:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `Generate a ${ratio} ultra-realistic studio image: ${finalPrompt}` }] }],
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
        } else {
          lastError = `[${model} ${gRes.status}] ` + (gData?.error?.message || 'Quota/Tier limit');
        }
      } catch (e) {
        lastError = e.message;
      }
    }
  }

  return res.status(502).json({ error: lastError || 'Google image quota reached. Please try again.' });
}
