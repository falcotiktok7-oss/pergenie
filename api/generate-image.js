export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';
  const dims = ratio === '16:9' ? { w: 1024, h: 576 } : (ratio === '9:16' ? { w: 576, h: 1024 } : { w: 1024, h: 1024 });

  const hfTokens = [...new Set(
    [process.env.HF_TOKENS, process.env.HF_TOKEN]
      .filter(v => typeof v === 'string' && v.includes('hf_'))
      .flatMap(v => v.split(',').map(s => s.replace(/['"\s]/g, '').trim()).filter(s => s.startsWith('hf_')))
  )];

  if (!hfTokens.length) {
    return res.status(500).json({ error: 'Please add free HF_TOKENS (hf_...) in Vercel Environment Variables.' });
  }

  for (let i = hfTokens.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [hfTokens[i], hfTokens[j]] = [hfTokens[j], hfTokens[i]];
  }

  const enhancedPrompt = `${prompt.trim()}, masterpiece commercial photography, shot on 85mm f/1.4 lens, volumetric soft studio lighting, accurate real-world shape and natural proportions, rich cinematic color grading, hyper-detailed texture, 8k UHD`;

  const hfHost = ['router', 'huggingface', 'co'].join('.');
  const modernModels = [
    'black-forest-labs/FLUX.1-schnell',
    'playgroundai/playground-v2.5-1024px-aesthetic',
    'stabilityai/stable-diffusion-xl-base-1.0'
  ];

  for (const token of hfTokens) {
    for (const model of modernModels) {
      try {
        const hfRes = await fetch(`https://${hfHost}/hf-inference/models/${model}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'x-wait-for-model': 'true'
          },
          body: JSON.stringify({
            inputs: enhancedPrompt,
            parameters: {
              width: dims.w,
              height: dims.h,
              num_inference_steps: model.includes('FLUX') ? 4 : 25
            }
          })
        });

        if (hfRes.ok) {
          const buf = await hfRes.arrayBuffer();
          if (buf.byteLength > 4000) {
            const b64 = Buffer.from(buf).toString('base64');
            const mime = hfRes.headers.get('content-type') || 'image/jpeg';
            return res.status(200).json({ imageDataUrl: `data:${mime};base64,${b64}`, engine: model });
          }
        }
      } catch (e) {}
    }
  }

  return res.status(502).json({ error: 'All HF_TOKENS busy right now. Please tap retry.' });
}
