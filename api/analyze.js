export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST requests allowed' });
  }

  const { history, userLocation } = req.body;
  if (!history || !Array.isArray(history)) {
    return res.status(400).json({ error: 'Chat history is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server API Key missing.' });
  }

  const locationContext = userLocation
    ? `User GPS: Lat ${userLocation.lat}, Lng ${userLocation.lng}. Use this for local queries.`
    : `Location not shared.`;

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, a super-fast, intelligent Personal AI Assistant. ${locationContext}
Rules:
1. Be direct, crisp, and helpful—start answering immediately without long intros.
2. Match user's language (English or Hinglish) with headings (###), bullets (*), and **bold** text.
3. For local places (shops, cafes, hotels, restaurants), format 3-4 best results using:
[PLACE_CARD]
Name: Place Name
Category: Type
Rating: ★ 4.5
Price: ₹200 - ₹500
Distance: ~1.5 km
Address: Area, City
Highlights: Specialty & quality
[/PLACE_CARD]
4. For other queries, include relevant markdown links [Label](https://...) only when useful.`
    }]
  };

  const domain = String.fromCharCode(103,101,110,101,114,97,116,105,118,101,108,97,110,103,117,97,103,101,46,103,111,111,103,108,101,97,112,105,115,46,99,111,109);
  const streamUrl = `https://${domain}/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse&key=${apiKey}`;

  try {
    const response = await fetch(streamUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction,
        contents: history,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 900
        }
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      return res.status(500).json({ error: errData?.error?.message || 'AI Stream Error' });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const json = JSON.parse(line.slice(6));
            const partText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (partText) {
              res.write(`data: ${JSON.stringify({ text: partText })}\n\n`);
            }
          } catch (e) {}
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Network error: ' + error.message });
  }
}
