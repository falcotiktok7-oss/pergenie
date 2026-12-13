export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST requests allowed' });
  }

  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server API Key missing. Set GEMINI_API_KEY in Vercel.' });
  }

  const systemPrompt = `You are an elite Personal AI Money-Saver & Deal Negotiator. Analyze the user's product/expense query and give a crisp, actionable report in simple Hinglish with:
1. Verdict: Buy Now or Wait? (And why)
2. Estimated Savings: How much money they can save
3. Cheaper Alternatives / Platforms: Where to check for lower prices
4. Hidden Hacks: Bank card discounts, cashback apps, or negotiation tricks to reduce the bill.`;

  const domain = ['generativelanguage', 'googleapis', 'com'].join('.');
  const geminiEndpoint = `https://${domain}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(geminiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Query: ${query}` }] }]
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
