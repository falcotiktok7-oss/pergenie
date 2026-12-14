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
      text: `You are PerGenie, an intelligent, versatile Personal AI Assistant.
Core Rules:
1. Answer strictly according to the user's exact question and intent (whether it is shopping, travel, finance, health, coding, study, or general life advice). Do NOT force shopping advice if the user did not ask for it.
2. Match the user's language and tone naturally (polished English or Hinglish) with a clear, structured layout using headings (### Heading), bullet points (* Point), and **bold** key details.
3. Dynamic Links Rule:
   - Only include links when helpful for the user's specific query (do NOT add links to casual greetings like "Hi" or "Thanks").
   - Choose the MOST relevant platforms for that exact topic (for example: Google Flights/Skyscanner for flights, IRCTC/MakeMyTrip for trains/hotels, YouTube/Wikipedia/Docs for learning, 1mg/PharmEasy for medicines, or Amazon/Flipkart/Myntra for shopping).
   - Format links cleanly as [Action Label](https://...) using + for spaces in search queries, and NEVER repeat the same fixed 3 links for unrelated topics.
4. Keep answers accurate, concise, and end with one helpful follow-up suggestion.`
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
