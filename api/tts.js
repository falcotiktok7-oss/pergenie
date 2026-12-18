import { EdgeTTS } from 'edge-tts-universal';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 1200);

    // Detect Hindi / Hinglish vs Pure English
    const hasDevanagari = /[\u0900-\u097F]/.test(cleanText);
    const hasHinglish = /\b(hai|hain|nahi|nhi|kya|kaise|kyu|kyun|bhai|aap|tum|main|mein|mera|meri|karo|karna|raha|rahi|rahe|batao|thik|accha|bahut|liye|sath|saath|par|per|bhi|toh|ko|ka|ki|ke|se|abhi|fir|phir|chahiye|dekho|sunao)\b/i.test(cleanText);
    const useHindiMale = hasDevanagari || hasHinglish;

    // 100% Human Male Neural Voices (Madhur for Hindi/Hinglish, Andrew for English)
    const maleVoice = useHindiMale ? 'hi-IN-MadhurNeural' : 'en-US-AndrewMultilingualNeural';

    const tts = new EdgeTTS(cleanText, maleVoice, {
      rate: '+2%',
      pitch: '-2Hz'
    });

    const result = await tts.synthesize();
    const audioBuffer = Buffer.from(await result.audio.arrayBuffer());

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return res.status(500).json({ error: 'Male TTS Error: ' + err.message });
  }
}
