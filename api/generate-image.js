export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const enhancedPrompt = `${prompt.trim()}, ultra realistic studio photography, 8k resolution, sharp focus, cinematic lighting, vibrant natural colors, clean composition`;
    const seed = Math.floor(Math.random() * 999999);
    const upstreamHost = ['image', 'pollinations', 'ai'].join('.');
    const upstreamUrl = `https://${upstreamHost}/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&model=flux&nologo=true&private=true&seed=${seed}`;

    let imgRes = await fetch(upstreamUrl, {
      headers: { 'User-Agent': 'PerGenie-Studio/1.0' }
    });

    if (!imgRes.ok) {
      const fallbackUrl = `https://${upstreamHost}/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&nologo=true&seed=${seed + 1}`;
      imgRes = await fetch(fallbackUrl, {
        headers: { 'User-Agent': 'PerGenie-Studio/1.0' }
      });
    }

    if (!imgRes.ok) {
      return res.status(502).json({ error: 'Image engine busy, please retry.' });
    }

    const arrayBuf = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuf).toString('base64');
    const mimeType = imgRes.headers.get('content-type') || 'image/jpeg';

    return res.status(200).json({
      imageDataUrl: `data:${mimeType};base64,${base64}`
    });
  } catch (err) {
    return res.status(500).json({ error: 'Generation failed: ' + err.message });
  }
}
