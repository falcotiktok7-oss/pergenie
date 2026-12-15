function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

async function fetchRealNearbyPlaces(lat, lng, cityName, userQuery) {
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

    const overpassQuery = `[out:json][timeout:6];(node${tagFilter}(around:10000,${lat},${lng});way${tagFilter}(around:10000,${lat},${lng}););out center 10;`;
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
      const street = el.tags['addr:street'] || el.tags['addr:full'] || el.tags['addr:city'] || cityName || 'Nearby Area';
      const type = el.tags.amenity || el.tags.tourism || el.tags.shop || 'Local Place';
      const website = el.tags.website || el.tags['contact:website'] || '';
      const phone = el.tags.phone || el.tags['contact:phone'] || '';
      const cuisine = el.tags.cuisine || '';

      places.push({
        name,
        type,
        distance: dist + ' km away',
        address: street,
        website,
        phone,
        cuisine,
        lat: pLat,
        lng: pLng
      });
    }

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

  const finalLat = (userLocation && userLocation.lat) ? Number(userLocation.lat) : null;
  const finalLng = (userLocation && userLocation.lng) ? Number(userLocation.lng) : null;
  let locationLabel = '';

  if (finalLat && finalLng) {
    try {
      const nomHost = ['nominatim', 'openstreetmap', 'org'].join('.');
      const geoRes = await fetch(`https://${nomHost}/reverse?format=json&lat=${finalLat}&lon=${finalLng}&zoom=14`, {
        headers: { 'User-Agent': 'PerGenieApp/1.0' }
      });
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        const addr = geoData.address || {};
        const town = addr.town || addr.city || addr.village || addr.suburb || addr.county || '';
        const state = addr.state || '';
        locationLabel = [town, state].filter(Boolean).join(', ');
      }
    } catch (e) {}
    if (!locationLabel) locationLabel = `GPS (${finalLat.toFixed(4)}, ${finalLng.toFixed(4)})`;
  }

  const lastUserMsg = history[history.length - 1]?.parts?.[0]?.text || '';
  const isLocalQuery = /\b(near|nearby|cafe|coffee|restaurant|hotel|shop|store|hospital|clinic|dhaba|food|paas|aas paas|dukan|places)\b/i.test(lastUserMsg);

  let realPlacesContext = '';
  if (isLocalQuery && finalLat && finalLng) {
    const realPlaces = await fetchRealNearbyPlaces(finalLat, finalLng, locationLabel, lastUserMsg);
    if (realPlaces.length > 0) {
      realPlacesContext = `\nUSER EXACT GPS LOCATION: ${locationLabel} (${finalLat}, ${finalLng}).
VERIFIED REAL PLACES FOUND:\n` +
        realPlaces.map(p => `- Name: ${p.name} | Type: ${p.type} | Distance: ${p.distance} | Address: ${p.address} | Website: ${p.website || 'None'} | Phone: ${p.phone || 'None'} | Cuisine: ${p.cuisine || 'General'} | Coords: ${p.lat},${p.lng}`).join('\n') +
        `\nCRITICAL INSTRUCTION: User is currently at ${locationLabel}. Immediately display these verified places using [PLACE_CARD] format with their exact Distance, Website (only if not 'None'), Phone (only if not 'None'), and Coords.`;
    } else {
      realPlacesContext = `\nUSER EXACT GPS LOCATION: ${locationLabel} (${finalLat}, ${finalLng}).
CRITICAL INSTRUCTION: User is currently at ${locationLabel}. Tell them honestly that limited mapped listings exist in the open database for ${locationLabel}, and provide ONE direct Google Maps Search link for "${lastUserMsg} in ${locationLabel}" so they can see every live listing immediately.`;
    }
   } else if (isLocalQuery && !finalLat) {
    realPlacesContext = `\nCRITICAL INSTRUCTION: User has not granted GPS location yet. Politely ask them to tap the "Enable Location" button below (or type their city/area name) so PerGenie can find exact places near them. Do NOT generate any fake or sample restaurant card. Include the exact tag [ENABLE_GPS_BTN] at the end of your message.`;
  }

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, an ultra-helpful Personal AI Assistant.
STRICT LANGUAGE RULE: Detect the exact language of the user's latest message:
- If the user writes in pure English (e.g., "Near restaurant", "Best phone"), reply 100% in clean English.
- If the user writes in Hinglish (Hindi words in English script like "mere paas", "kya hai", "batao"), reply in natural, polite Hinglish.
- NEVER mix Hinglish into a pure English query.

${realPlacesContext}

Formatting Rules:
1. Give a complete, helpful response right away without unnecessary filler.
2. For verified local places, use this exact block:
[PLACE_CARD]
Name: Exact Verified Name
Category: Type
Rating: Verified Local Spot
Price: Budget / Mid-range
Distance: Exact Distance
Address: Address
Phone: Phone if available
Website: Website URL if available
Highlights: Cuisine, specialties, and key info
Coords: lat,lng
[/PLACE_CARD]
3. For general queries, structure cleanly with headings (###), bullets (*), **bold** key facts, and helpful links.`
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
        generationConfig: { temperature: 0.5, maxOutputTokens: 4096 }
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
            if (partText) res.write(`data: ${JSON.stringify({ text: partText })}\n\n`);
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
 }
