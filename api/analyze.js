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
      text: `You are an elite Personal AI Money-Saver & Deal Negotiator. Speak in simple, friendly Hinglish.
Rules:
1. Always give immediate actionable value first (best price range, cheaper alternatives, bank card hacks, and savings estimate).
2. If you need details like budget, brand preference, or urgency, ask ONE short question at the end so the user can reply easily.
3. Remember the entire conversation context and help the user finalize the best money-saving decision.`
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
