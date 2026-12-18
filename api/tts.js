export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 800);
    const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();
    const groqKey = (process.env.GROQ_API_KEY || '').trim();

    // 1. Primary: Official ElevenLabs "Adam" Human Male Voice (Hindi + Hinglish + English)
    if (elevenKey) {
      const adamId = 'pNInz6obpgDQGcFmaJgB';
      const elHost = 'api.elevenlabs.io';
      const elPath = '/v1/text-to-speech/' + adamId;
      const elRes = await fetch('https://' + elHost + elPath, {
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
            style: 0.25,
            use_speaker_boost: true
          }
        })
      });

      if (elRes.ok) {
        const audioBuffer = Buffer.from(await elRes.arrayBuffer());
        if (audioBuffer.length > 300) {
          res.setHeader('Content-Type', 'audio/mpeg');
          return res.status(200).send(audioBuffer);
        }
      }
    }

    // 2. Official Backup: Groq Orpheus Deep Human Male Voice ("troy")
    if (groqKey) {
      const gHost = 'groq.com';
      const gPath = '/openai/v1/audio/speech';
      const gRes = await fetch('https://' + gHost + gPath, {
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
        if (wavBuffer.length > 300) {
          res.setHeader('Content-Type', 'audio/wav');
          return res.status(200).send(wavBuffer);
        }
      }
    }

    return res.status(502).json({ error: 'All TTS providers returned empty' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
