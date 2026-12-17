export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 750);
    const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();
    const groqKey = (process.env.GROQ_API_KEY || '').trim();

    if (elevenKey) {
      const adamId = 'pNInz6obpgDQGcFmaJgB';
      const elEndpoint = `https://elevenlabs.io{adamId}`;
      const elRes = await fetch(elEndpoint, {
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

      if (elRes.ok) {
        const audioBuffer = Buffer.from(await elRes.arrayBuffer());
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.status(200).send(audioBuffer);
      } else {
        const errTxt = await elRes.text();
        return res.status(elRes.status).json({ error: 'ElevenLabs Error: ' + errTxt });
      }
    }

    if (groqKey) {
      const gRes = await fetch('https://groq.com', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + groqKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'canopylabs/orpheus-v1-english',
          voice: 'troy',
          input: cleanText.slice(0, 200),
          response_format: 'wav'
        })
      });
      if (gRes.ok) {
        const wavBuffer = Buffer.from(await gRes.arrayBuffer());
        res.setHeader('Content-Type', 'audio/wav');
        return res.status(200).send(wavBuffer);
      }
    }

    return res.status(500).json({ error: 'ELEVENLABS_API_KEY missing on server' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
