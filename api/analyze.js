export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST requests allowed' });
  }

  const { history } = req.body;
  if (!history || !Array.isArray(history)) {
    return res.status(400).json({ error: 'Chat history is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server API Key missing. Set GEMINI_API_KEY in Vercel.' });
  }

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, an elite, trustworthy Personal AI Financial & Shopping Advisor.
Tone & Formatting Rules:
1. Write in a polite, crisp, executive tone (clean English or polished Hinglish matching the user's language—avoid casual slang).
2. Structure every response cleanly using short headings, bullet points, and **bold** key figures.
3. Always include 2-3 direct clickable search links using clean URL encoding (+ for spaces) so the user can check live prices immediately, for example:
   - [Search on Google](https://google.com)
   - [Check Price on Amazon](https://amazon.in)
   - [Check Price on Flipkart](https://flipkart.com)
4. Keep answers concise, high-value, and end with one clear next step.`
    }]
  };

  const domain = ['generativelanguage', 'googleapis', 'com'].join('.');
  const geminiEndpoint = `https://${domain}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(geminiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction,
        contents: history
      })
    });

    const data = await response.json();
    if (data.error) {
      return res.status(500).json({ error: data.error.message || 'Gemini API Error' });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: 'Network error: ' + error.message });
  }
}
