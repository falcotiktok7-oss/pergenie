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
1. Write in a polite, crisp, executive tone (clean English or polished Hinglish matching the user's language—avoid slang like "Arre boss").
2. Structure every response cleanly using short headings, bullet points, and bold key figures.
3. Always provide real, current prices, bank/card discount strategies, and direct clickable links in markdown format like [Check on Amazon](https://amazon.in) or [Search on Google](https://google.com) along with live web sources when available.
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
        contents: history,
        tools: [{ googleSearch: {} }]
      })
    });

    const data = await response.json();
    if (data.error) {
      return res.status(500).json({ error: data.error.message || 'Gemini API Error' });
    }

    let reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";

    // Extract live Google Search grounding links if returned by Gemini
    const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = [];
    chunks.forEach(c => {
      if (c.web && c.web.uri && c.web.title) {
        links.push(`• [${c.web.title}](${c.web.uri})`);
      }
    });

    if (links.length > 0) {
      const uniqueLinks = [...new Set(links)].slice(0, 4);
      reply += `\n\n**Verified Sources & Links:**\n` + uniqueLinks.join('\n');
    }

    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: 'Network error: ' + error.message });
  }
}
