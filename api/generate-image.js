export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  // 1-Click Future Unlock: Set ENABLE_PRO_IMAGE_STUDIO=true in Vercel when ready
  if (process.env.ENABLE_PRO_IMAGE_STUDIO !== 'true') {
    return res.status(403).json({
      locked: true,
      comingSoon: true,
      title: 'PerGenie Image Studio',
      badge: 'COMING SOON',
      message: 'Ultra-HD 8K AI Image Generation is launching soon with PerGenie Pro.'
    });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';
  const studioKeys = [...new Set(
    [process.env.GOOGLE_STUDIO_KEYS, process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY]
      .filter(v => typeof v === 'string' && v.trim().length > 20)
      .flatMap(v => v.split(',').map(s => s.replace(/['"\s]/g, '').trim()).filter(s => s.startsWith('AQ.') || s.startsWith('AIza')))
  )];

  const glHost = ['generativelanguage', 'googleapis', 'com'].join('.');
  const finalPrompt = `Ultra-realistic commercial DSLR studio photograph of ${prompt.trim()}, shot on 85mm f/1.4 prime lens, exact authentic real-world physical shape, crisp micro-textures, soft natural studio lighting, 8k UHD`;

  for (const key of studioKeys) {
    for (const model of ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview']) {
      try {
        const gRes = await fetch(`https://${glHost}/v1beta/models/${model}:generateContent?key=${key}`, {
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
      } catch (e) {}
    }
  }

  return res.status(502).json({ error: 'Studio temporarily busy. Please try again.' });
}
