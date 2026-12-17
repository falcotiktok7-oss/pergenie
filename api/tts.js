export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 650);
    const elevenKey = process.env.ELEVENLABS_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    // 1. Primary: ElevenLabs "Adam" on Ultra-Fast Flash v2.5 (~75ms latency, Hindi + English)
    if (elevenKey) {
      const adamVoiceId = 'pNInz6obpgDQGcFmaJgB';
      const elUrl = ['https:/', 'api.elevenlabs.io/v1/text-to-speech', adamVoiceId].join('/');
      const elRes = await fetch(elUrl + '?optimize_streaming_latency=4', {
        method: 'POST',
        headers: {
          'xi-api-key': elevenKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: cleanText,
          model_id: 'eleven_flash_v2_5',
          voice_settings: { stability: 0.5, similarity_boost: 0.78 }
        })
      });

      if (elRes.ok) {
        const audioBuffer = Buffer.from(await elRes.arrayBuffer());
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.status(200).send(audioBuffer);
      }
    }

    // 2. Fallback: Groq Orpheus Deep Male Voice ("troy")
    if (groqKey) {
      const groqUrl = ['https:/', 'https://groq.com'].join('/');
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
