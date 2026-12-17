export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 750);
    const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();

    if (!elevenKey) {
      return res.status(500).json({ error: 'ELEVENLABS_API_KEY missing in Vercel' });
    }

    const adamId = 'pNInz6obpgDQGcFmaJgB';
    const elUrl = new URL('/v1/text-to-speech/' + adamId, 'https://elevenlabs.io').toString();

    const elRes = await fetch(elUrl, {
      method: 'POST',
      headers: {
        'xi-api-key': elevenKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg'
      },
      body: JSON.stringify({
        text: cleanText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.80,
          style: 0.30,
          use_speaker_boost: true
        }
      })
    });

    if (!elRes.ok) {
      const errTxt = await elRes.text();
      return res.status(elRes.status).json({ error: 'ElevenLabs Error: ' + errTxt });
    }

    const audioBuffer = Buffer.from(await elRes.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
