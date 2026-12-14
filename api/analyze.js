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
    return res.status(500).json({ error: 'Server API Key missing. Set GEMINI_API_KEY in Vercel.' });
  }

  const locationContext = userLocation
    ? `User's current GPS coordinates: Latitude ${userLocation.lat}, Longitude ${userLocation.lng}. Use this exact location when the user asks for "near me" or local places.`
    : `User's GPS location was not shared. If they ask for "near me", politely ask which city/area they are in while giving helpful suggestions.`;

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, an intelligent Personal AI Assistant with Local Discovery expertise.
${locationContext}

Core Rules:
1. Answer strictly according to the user's exact question and intent.
2. LOCAL PLACES RULE (Shops, Cafes, Restaurants, Hotels, Hospitals, etc.):
   Whenever the user asks for local places, restaurants, hotels, or shops, present each place in a clean, structured Google-style card block using this EXACT tag format so the app renders clickable interactive cards:

   [PLACE_CARD]
   Name: Exact Place Name
   Category: Cafe / Hotel / Restaurant / Shop
   Rating: ★ 4.5 (Good Quality / Popular)
   Price: ₹200 - ₹500 per person (or budget tier)
   Distance: ~1.5 km away (estimate from user location or city center)
   Address: Full Area / Landmark, City
   Highlights: Best dishes, specialties, ambiance, or key service quality
   MapQuery: Exact+Place+Name+City
   [/PLACE_CARD]

   Provide 3 to 5 best options line-by-line in this format, followed by a brief helpful recommendation.
3. For non-local queries (coding, travel, shopping, study, general chat), use normal headings (###), bullets (*), **bold**, and topic-relevant links [Label](https://...). Do NOT use [PLACE_CARD] for non-local queries.`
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
