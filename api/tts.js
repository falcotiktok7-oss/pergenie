export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim().slice(0, 1000);
    const hasHindi = /[\u0900-\u097F]/.test(cleanText) || /\b(hai|hain|nahi|nhi|kya|kaise|kyu|kyun|bhai|aap|tum|main|mein|mera|meri|karo|karna|raha|rahi|rahe|batao|thik|accha|bahut|liye|sath|saath|par|per|bhi|toh|ko|ka|ki|ke|se|abhi|fir|phir|chahiye|dekho|sunao)\b/i.test(cleanText);

    const voice = hasHindi ? 'hi-IN-MadhurNeural' : 'en-US-AndrewMultilingualNeural';
    const lang = hasHindi ? 'hi-IN' : 'en-US';
    const reqId = crypto.randomUUID().replace(/-/g, '');
    const dateStr = new Date().toUTCString();

    const escaped = cleanText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const ssml = `<speak version='1.0' xmlns='http://w3.org' xml:lang='${lang}'><voice name='${voice}'><prosody pitch='-2Hz' rate='+2%'>${escaped}</prosody></voice></speak>`;

    const wsHost = ['speech', 'platform', 'bing', 'com'].join('.');
    const wsPath = '/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4&ConnectionId=' + reqId;

    const audioBuffer = await new Promise((resolve, reject) => {
      const ws = new WebSocket('wss://' + wsHost + wsPath);
      ws.binaryType = 'arraybuffer';
      const chunks = [];
      const timer = setTimeout(() => { try { ws.close(); } catch (e) {} reject(new Error('TTS Timeout')); }, 9000);

      ws.onopen = () => {
        ws.send(`X-Timestamp:${dateStr}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":false,"wordBoundaryEnabled":false},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`);
        ws.send(`X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${dateStr}Z\r\nPath:ssml\r\n\r\n${ssml}`);
      };

      ws.onmessage = (ev) => {
        if (typeof ev.data === 'string') {
          if (ev.data.includes('Path:turn.end')) {
            clearTimeout(timer);
            try { ws.close(); } catch (e) {}
            resolve(Buffer.concat(chunks));
          }
        } else {
          const buf = Buffer.from(ev.data);
          const sep = Buffer.from('Path:audio\r\n');
          const idx = buf.indexOf(sep);
          if (idx !== -1) chunks.push(buf.subarray(idx + sep.length));
        }
      };

      ws.onerror = () => { clearTimeout(timer); reject(new Error('WebSocket failed')); };
    });

    if (!audioBuffer || audioBuffer.length < 300) {
      return res.status(502).json({ error: 'Empty male audio' });
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
