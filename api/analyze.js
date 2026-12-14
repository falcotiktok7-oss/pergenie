// Calculate exact real-world distance in km between two GPS points
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

// Fetch 100% real nearby places from OpenStreetMap Overpass API (Free, No Key Needed)
async function fetchRealNearbyPlaces(lat, lng, userQuery) {
  try {
    const q = userQuery.toLowerCase();
    let tagFilter = '["amenity"~"cafe|restaurant|fast_food"]';
    if (q.includes('hotel') || q.includes('stay') || q.includes('room')) {
      tagFilter = '["tourism"~"hotel|guest_house|hostel"]';
    } else if (q.includes('hospital') || q.includes('doctor') || q.includes('clinic') || q.includes('medical')) {
      tagFilter = '["amenity"~"hospital|clinic|pharmacy"]';
    } else if (q.includes('shop') || q.includes('store') || q.includes('mall') || q.includes('market')) {
      tagFilter = '["shop"]';
    }

    const overpassQuery = `[out:json][timeout:6];(node${tagFilter}(around:8000,${lat},${lng});way${tagFilter}(around:8000,${lat},${lng}););out center 8;`;
    const opHost = ['overpass-api', 'de'].join('.');
    const res = await fetch(`https://${opHost}/api/interpreter`, {
      method: 'POST',
      body: overpassQuery
    });
    if (!res.ok) return [];
    const data = await res.json();

    const places = [];
    for (const el of (data.elements || [])) {
      const pLat = el.lat || (el.center && el.center.lat);
      const pLng = el.lon || (el.center && el.center.lon);
      const name = el.tags && (el.tags['name:en'] || el.tags.name);
      if (!name || !pLat || !pLng) continue;

      const dist = getDistanceKm(lat, lng, pLat, pLng);
      const street = el.tags['addr:street'] || el.tags['addr:full'] || el.tags['addr:city'] || 'Nearby Area';
      const type = el.tags.amenity || el.tags.tourism || el.tags.shop || 'Local Place';

      places.push({
        name,
        type,
        distance: dist + ' km away',
        address: street,
        lat: pLat,
        lng: pLng
      });
    }

    // Sort closest first
    places.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    return places.slice(0, 5);
  } catch (e) {
    return [];
  }
}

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

  const lastUserMsg = history[history.length - 1]?.parts?.[0]?.text || '';
  const isLocalQuery = /\b(near|nearby|cafe|coffee|restaurant|hotel|shop|store|hospital|clinic|dhaba|food|paas|aas paas|dukan)\b/i.test(lastUserMsg);

  let realPlacesContext = '';
  if (isLocalQuery && userLocation && userLocation.lat && userLocation.lng) {
    const realPlaces = await fetchRealNearbyPlaces(userLocation.lat, userLocation.lng, lastUserMsg);
    if (realPlaces.length > 0) {
      realPlacesContext = `\nVERIFIED REAL PLACES NEAR USER GPS (${userLocation.lat}, ${userLocation.lng}):\n` +
        realPlaces.map(p => `- Name: ${p.name} | Type: ${p.type} | Distance: ${p.distance} | Address: ${p.address} | ExactCoords: ${p.lat},${p.lng}`).join('\n') +
        `\nSTRICT RULE: ONLY show these verified real places in [PLACE_CARD] format using their exact Distance and ExactCoords. NEVER invent fake names, fake distances, or fake website URLs.`;
    } else {
      realPlacesContext = `\nSTRICT RULE: No verified cafes/places were found in the live map database within 8 km of user's GPS (${userLocation.lat}, ${userLocation.lng}). Politely tell the user honestly that limited mapped listings exist nearby, and provide ONE direct Google Maps search button so they can see live local pins without giving fake names.`;
    }
  } else if (isLocalQuery && !userLocation) {
    realPlacesContext = `\nSTRICT RULE: User has not enabled Location permission yet. Ask them to allow Location access (or share their city/area name) so PerGenie can find verified nearby places instead of guessing.`;
  }

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, an honest, ultra-accurate Personal AI Assistant.
Core Honesty Rule: NEVER guess or hallucinate fake local shops, fake distances, or broken website URLs.
${realPlacesContext}

Formatting Rules:
1. Match user's language (English or Hinglish) cleanly.
2. When showing verified local places, use this exact block:
[PLACE_CARD]
Name: Exact Verified Name
Category: Type
Rating: Verified Local Spot
Price: Check Menu / On-site
Distance: Exact Distance from data
Address: Address
Highlights: Short helpful note
Coords: lat,lng
[/PLACE_CARD]
3. For general queries (shopping, travel, tech, study), answer clearly using headings (###), bullets (*), and **bold** text.`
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
          temperature: 0.5,
          maxOutputTokens: 4096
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
    let sseBuffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
      const lines = sseBuffer.split('\n');
      sseBuffer = lines.pop();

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

    if (sseBuffer.startsWith('data: ')) {
      try {
        const json = JSON.parse(sseBuffer.slice(6));
        const partText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (partText) res.write(`data: ${JSON.stringify({ text: partText })}\n\n`);
      } catch (e) {}
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Network error: ' + error.message });
     }
  
