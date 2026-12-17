export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 1000);
    const elevenKey = process.env.ELEVENLABS_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    // 1. Primary: ElevenLabs Iconic "Adam" Human Male Voice (Hindi + English + Hinglish)
    if (elevenKey) {
      const adamVoiceId = 'pNInz6obpgDQGcFmaJgB';
      const elUrl = 'https://' + 'api.elevenlabs.io/v1/text-to-speech/' + adamVoiceId;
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
          voice_settings: { stability: 0.48, similarity_boost: 0.78, style: 0.25 }
        })
      });

      if (elRes.ok) {
        const audioBuffer = Buffer.from(await elRes.arrayBuffer());
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.status(200).send(audioBuffer);
      }
    }

    // 2. Fallback: Groq Deep Male Voice ("troy")
    if (groqKey) {
      const groqUrl = 'https://' + 'https://groq.com';
      const gRes = await fetch(groqUrl, {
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

    return res.status(500).json({ error: 'TTS failed or API key missing' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
