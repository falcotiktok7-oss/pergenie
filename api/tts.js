export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 1000);

    // Detect Hindi / Hinglish vs Pure English
    const hasDevanagari = /[\u0900-\u097F]/.test(cleanText);
    const hasHinglish = /\b(hai|hain|nahi|nhi|kya|kaise|kyu|kyun|bhai|aap|tum|main|mein|mera|meri|karo|karna|raha|rahi|rahe|batao|thik|accha|bahut|liye|sath|saath|par|per|bhi|toh|ko|ka|ki|ke|se|abhi|fir|phir|chahiye|dekho|sunao)\b/i.test(cleanText);
    const useHindiMale = hasDevanagari || hasHinglish;

    // Deep Human Male Neural Voices (100% Free, No API Key, Zero Cloud IP Block)
    const voiceName = useHindiMale ? 'hi-IN-MadhurNeural' : 'en-US-AndrewMultilingualNeural';
    const langCode = useHindiMale ? 'hi-IN' : 'en-US';

    const escaped = cleanText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const ssml = `<speak version='1.0' xml:lang='${langCode}'><voice xml:lang='${langCode}' name='${voiceName}'><prosody rate='+2%' pitch='-2Hz'>${escaped}</prosody></voice></speak>`;

    // 1. Primary: Free Unlimited Neural Male TTS (Madhur / Andrew)
    const tokenUrl = ['https:/', 'bing.com'].join('/');
    const ttsRes = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/ssml+xml',
        'X-MicrosoftOutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: ssml
    });

    if (ttsRes.ok) {
      const audioBuffer = Buffer.from(await ttsRes.arrayBuffer());
      if (audioBuffer.length > 300) {
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.status(200).send(audioBuffer);
      }
    }

    // 2. Fallback: Free Google Translate Hindi/English TTS
    const tl = useHindiMale ? 'hi' : 'en';
    const gTtsUrl = `https://google.com{tl}&q=${encodeURIComponent(cleanText.slice(0, 200))}`;
    const gRes = await fetch(gTtsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (gRes.ok) {
      const gBuf = Buffer.from(await gRes.arrayBuffer());
      res.setHeader('Content-Type', 'audio/mpeg');
      return res.status(200).send(gBuf);
    }

    return res.status(500).json({ error: 'TTS failed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
