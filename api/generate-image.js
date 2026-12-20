export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ratio = ['1:1', '16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '1:1';
  const dims = ratio === '16:9' ? { w: 1024, h: 576 } : (ratio === '9:16' ? { w: 576, h: 1024 } : { w: 768, h: 768 });

  const ownGpuUrl = (process.env.PERGENIE_GPU_URL || '').trim().replace(/\/+$/, '');
  if (!ownGpuUrl) {
    return res.status(500).json({ error: 'Please add PERGENIE_GPU_URL in Vercel Environment Variables.' });
  }

  try {
    const gpuRes = await fetch(`${ownGpuUrl}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: prompt.trim(), width: dims.w, height: dims.h })
    });
    if (!gpuRes.ok) {
      return res.status(502).json({ error: 'PerGenie GPU Server returned status ' + gpuRes.status });
    }
    const gpuData = await gpuRes.json();
    if (!gpuData.imageDataUrl) {
      return res.status(502).json({ error: 'No image returned from PerGenie GPU Server.' });
    }
    return res.status(200).json({ imageDataUrl: gpuData.imageDataUrl, provider: 'pergenie-own-gpu' });
  } catch (e) {
    return res.status(502).json({ error: 'PerGenie GPU Server offline or unreachable: ' + e.message });
  }
}
