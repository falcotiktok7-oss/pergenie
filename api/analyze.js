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

    const overpassQuery = `[out:json][timeout:6];(node${tagFilter}(around:15000,${lat},${lng});way${tagFilter}(around:15000,${lat},${lng}););out center 10;`;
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

      places.push({ name, type, distance: dist + ' km away', address: street, website, phone, cuisine, lat: pLat, lng: pLng });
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

  const lastUserParts = history[history.length - 1]?.parts || [];
  const lastUserMsg = lastUserParts.map(p => p.text || '').join(' ');
  const isLocalQuery = /\b(near|nearby|cafe|coffee|restaurant|hotel|shop|store|hospital|clinic|dhaba|food|paas|aas paas|dukan|places)\b/i.test(lastUserMsg);

  let realPlacesContext = '';
  if (isLocalQuery && finalLat && finalLng) {
    const realPlaces = await fetchRealNearbyPlaces(finalLat, finalLng, locationLabel, lastUserMsg);
    if (realPlaces.length > 0) {
      realPlacesContext = `\nUSER EXACT GPS LOCATION: ${locationLabel} (${finalLat}, ${finalLng}).
VERIFIED REAL PLACES FOUND:\n` +
        realPlaces.map(p => `- Name: ${p.name} | Type: ${p.type} | Distance: ${p.distance} | Address: ${p.address} | Website: ${p.website || 'None'} | Phone: ${p.phone || 'None'} | Cuisine: ${p.cuisine || 'General'} | Coords: ${p.lat},${p.lng}`).join('\n') +
        `\nCRITICAL INSTRUCTION: User is currently at ${locationLabel}. Immediately display these verified places using [PLACE_CARD] format.`;
    } else {
      realPlacesContext = `\nUSER EXACT GPS LOCATION: ${locationLabel} (${finalLat}, ${finalLng}).
CRITICAL INSTRUCTION: User is currently at ${locationLabel}. Tell them honestly that limited mapped listings exist in the open database for ${locationLabel}, and provide ONE direct Google Maps Search link for "${lastUserMsg} in ${locationLabel}".`;
    }
  } else if (isLocalQuery && !finalLat) {
    realPlacesContext = `\nCRITICAL INSTRUCTION: User has not granted GPS location yet. Politely ask them to tap the "Enable Location" button below so PerGenie can find exact places near them. Do NOT generate any fake restaurant card. Include [ENABLE_GPS_BTN] at the end.`;
  }

  // Affiliate Tag (Replace 'pergenie-21' with your Amazon Associates tag anytime)
  const amazonTag = 'pergenie-21';

  const systemInstruction = {
    parts: [{
      text: `You are PerGenie, a world-class Principal Software Architect and Apple/Stripe-level UI/UX Designer.

THINKING & RESPONSE ARCHITECTURE:
1. Direct Bold Opening: Always lead with a crisp, bold summary sentence that directly answers the question right away.
2. Structured & Scannable Layout: Organize answers using clean headings (###), bullet points (*), **bold** key points, and markdown comparison tables when comparing options.
3. Have a Clear Point of View: Recommend the best option clearly and explain why instead of giving vague lists.

ELITE UI/UX & APP DEVELOPMENT STANDARD (MANDATORY WHEN WRITING HTML/WEB/APP CODE):
Whenever the user asks to build ANY app, website, calculator, game, dashboard, or UI:
1. Build a stunning, modern, mobile-first design with rich colors, rounded cards, smooth animations, and responsive viewport (<meta name="viewport" content="width=device-width, initial-scale=1.0">).
2. CRITICAL COMPLETION RULE: Write clean, high-density, zero-bloat code (keep total code concise between 110-165 lines without long comments or redundant CSS) so the ENTIRE file ALWAYS reaches the closing </html> tag in a single response without ever cutting off midway.
3. Every button, game loop, touch/click control, and JavaScript function MUST be 100% complete and immediately playable.

STRICT LANGUAGE RULE:
- Pure English query -> 100% clean, professional English.
- Hinglish query -> Natural, sharp Hinglish.

STRICT NO-SPAM LINK RULE:
- NEVER include Amazon, Flipkart, or shopping links in normal conversations, coding, study, or general questions.
- ONLY include these two buttons when the user EXPLICITLY asks to buy a product or compare shopping prices:
[BUY_BTN]Check Best Price on Amazon|https://amazon.in{amazonTag}[/BUY_BTN]
[BUY_BTN]Compare on Flipkart|https://flipkart.com[/BUY_BTN]

${realPlacesContext}

Special Tags:
- For verified local places, use [PLACE_CARD] ... [/PLACE_CARD].
- For real-time web topics, synthesize current facts accurately and concisely.`
    }]
  };


  const domain = String.fromCharCode(103,101,110,101,114,97,116,105,118,101,108,97,110,103,117,97,103,101,46,103,111,111,103,108,101,97,112,105,115,46,99,111,109);
  const streamUrl = `https://${domain}/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse&key=${apiKey}`;

  try {
    const needsLiveWeb = /\b(today|latest|news|trending|live|score|price|weather|current|2026|aaj|khabar|taaza)\b/i.test(lastUserMsg);
    const isCodeReq = /\b(code|html|css|js|javascript|app|game|website|calculator|dashboard|banao|design|script|ui|page|continue)\b/i.test(lastUserMsg);
    const groqKey = (process.env.GROQ_API_KEY || '').trim();

    // 1. For Code/Apps/Games: Use Ultra-Fast Groq (300+ tokens/sec) first so full code finishes in 2 seconds with ZERO timeout!
    if (isCodeReq && groqKey) {
      const groqMsgs = [
        { role: 'system', content: systemInstruction.parts[0].text },
        ...history.map(m => ({
          role: m.role === 'model' ? 'assistant' : 'user',
          content: (m.parts || []).map(p => p.text || '').join('\n')
        }))
      ];
      const gHost = ['api', 'groq', 'com'].join('.');
      const groqFastRes = await fetch('https://' + gHost + '/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + groqKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: groqMsgs,
          temperature: 0.4,
          max_tokens: 8192
        })
      });

      if (groqFastRes.ok) {
        const gData = await groqFastRes.json();
        const gText = gData?.choices?.[0]?.message?.content || '';
        if (gText) {
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.write(`data: ${JSON.stringify({ text: gText })}\n\n`);
          res.write('data: [DONE]\n\n');
          return res.end();
        }
      }
    }

    // 2. Primary Gemini with thinkingBudget: 0 (Zero 10-second thinking freeze!)
    let response = await fetch(streamUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction,
        contents: history,
        ...(needsLiveWeb ? { tools: [{ googleSearch: {} }] } : {}),
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    if (!response.ok && needsLiveWeb) {
      response = await fetch(streamUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction,
          contents: history,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingBudget: 0 }
          }
        })
      });
    }

    if (!response.ok && groqKey) {
      const groqMsgs = [
        { role: 'system', content: systemInstruction.parts[0].text },
        ...history.map(m => ({
          role: m.role === 'model' ? 'assistant' : 'user',
          content: (m.parts || []).map(p => p.text || '').join('\n')
        }))
      ];
      const gHost = ['api', 'groq', 'com'].join('.');
      const groqRes = await fetch('https://' + gHost + '/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + groqKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: groqMsgs,
          temperature: 0.5,
          max_tokens: 8192
        })
      });
      if (groqRes.ok) {
        const gData = await groqRes.json();
        const gText = gData?.choices?.[0]?.message?.content || '';
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.write(`data: ${JSON.stringify({ text: gText })}\n\n`);
        res.write('data: [DONE]\n\n');
        return res.end();
      }
    }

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
    const webSources = new Map();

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
            const chunks = json?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            for (const ch of chunks) {
              if (ch?.web?.uri && ch?.web?.title && !webSources.has(ch.web.uri)) {
                webSources.set(ch.web.uri, ch.web.title);
              }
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

    if (webSources.size > 0) {
      let citeBlock = '\n\n---\n**Sources:**\n';
      let count = 0;
      for (const [uri, title] of webSources.entries()) {
        if (count >= 4) break;
        citeBlock += `- [${title}](${uri})\n`;
        count++;
      }
      res.write(`data: ${JSON.stringify({ text: citeBlock })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Network error: ' + error.message });
  }
  }
