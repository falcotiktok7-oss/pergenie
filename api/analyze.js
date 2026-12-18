export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { history, userLocation } = req.body;
  if (!history || !Array.isArray(history)) return res.status(400).json({ error: 'History array is required' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY missing in Vercel Environment Variables' });

  const amazonTag = process.env.AMAZON_TAG || 'pergenie-21';

  const lastUserTurn = [...history].reverse().find(m => m.role === 'user');
  const lastUserMsg = lastUserTurn?.parts?.map(p => p.text || '').join(' ') || '';

  // 1. REAL-TIME NEARBY PLACES FETCH (Overpass OpenStreetMap + Nominatim)
  let realPlacesContext = '';
  const isLocalQuery = /\b(near me|nearby|best|top|famous|famous for|shop|store|mall|hotel|restaurant|cafe|coffee|gym|hospital|clinic|doctor|pharmacy|school|college|temple|mandir|park|salon|bakery|market|cinema|theater|atm|bank|petrol|dhaba|pizza|biryani|chowmein|sweets|sweet|mithai|kirana|electronics|mobile|garage|mechanic|showroom|resort|pg|hostel|coaching|library|studio|boutique|parlour|spa|dentist|lab|diagnostics|pass|paas|nazdik|nazdeek|dukaan|dukan|jagah|kahan|kaha|galli|gali|road|chowk|bazar|bazaar|mohalla|nagar|colony|sector|phase|area|mein|me|ke paas|ke pass|dikhao|batao|list|address|location)\b/i.test(lastUserMsg);

  if (isLocalQuery && lastUserMsg.trim().length > 2) {
    try {
      let lat = userLocation?.lat || null;
      let lon = userLocation?.lng || null;
      let resolvedCity = '';

      const placeMatch = lastUserMsg.match(/\b(?:in|at|near|around|mein|me|ke paas|ke pass)\s+([a-zA-Z0-9\s,.-]{2,40})/i);
      const explicitPlace = placeMatch ? placeMatch[1].replace(/\b(best|top|famous|shop|shops|store|stores|restaurant|restaurants|hotel|hotels|cafe|gym|hospital|near me|nearby|dikhao|batao|list|hai|hain|ka|ki|ke)\b/gi, '').trim() : '';

      if (explicitPlace && explicitPlace.length >= 2) {
        const nomHost = ['nominatim', 'openstreetmap', 'org'].join('.');
        const geoRes = await fetch(
          'https://' + nomHost + '/search?format=json&q=' + encodeURIComponent(explicitPlace + ', India') + '&limit=1',
          { headers: { 'User-Agent': 'PerGenie-AI/1.0' } }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (geoData && geoData[0]) {
            lat = parseFloat(geoData[0].lat);
            lon = parseFloat(geoData[0].lon);
            resolvedCity = geoData[0].display_name.split(',').slice(0, 3).join(',');
          }
        }
      }

      if (lat && lon) {
        let osmFilter = '["name"]';
        const q = lastUserMsg.toLowerCase();
        if (/restaurant|food|eat|dinner|lunch|dhaba|biryani|pizza|burger|khana/.test(q)) osmFilter = '["amenity"~"restaurant|fast_food|food_court"]["name"]';
        else if (/cafe|coffee|tea|chai|bakery|sweet|mithai/.test(q)) osmFilter = '["amenity"~"cafe"]["name"]';
        else if (/hotel|stay|room|resort|lodge|guest/.test(q)) osmFilter = '["tourism"~"hotel|guest_house|hostel|resort"]["name"]';
        else if (/hospital|clinic|doctor|medical|dentist|lab/.test(q)) osmFilter = '["amenity"~"hospital|clinic|doctors|dentist"]["name"]';
        else if (/pharmacy|chemist|medicine|dawai/.test(q)) osmFilter = '["amenity"="pharmacy"]["name"]';
        else if (/gym|fitness|yoga/.test(q)) osmFilter = '["leisure"~"fitness_centre|sports_centre"]["name"]';
        else if (/school|college|institute|coaching|academy|university/.test(q)) osmFilter = '["amenity"~"school|college|university"]["name"]';
        else if (/bank|atm/.test(q)) osmFilter = '["amenity"~"bank|atm"]["name"]';
        else if (/petrol|fuel|pump|cng/.test(q)) osmFilter = '["amenity"="fuel"]["name"]';
        else if (/mall|supermarket|grocery|kirana|mart/.test(q)) osmFilter = '["shop"~"mall|supermarket|department_store|convenience"]["name"]';
        else if (/mobile|electronics|laptop|computer/.test(q)) osmFilter = '["shop"~"mobile_phone|electronics|computer"]["name"]';
        else if (/cloth|fashion|garment|boutique|saree|shoes/.test(q)) osmFilter = '["shop"~"clothes|fashion|boutique|shoes"]["name"]';
        else if (/salon|parlour|parlor|barber|spa|beauty/.test(q)) osmFilter = '["shop"~"hairdresser|beauty"]["name"]';
        else if (/temple|mandir|mosque|masjid|church|gurudwara/.test(q)) osmFilter = '["amenity"="place_of_worship"]["name"]';
        else if (/park|garden/.test(q)) osmFilter = '["leisure"="park"]["name"]';
        else osmFilter = '["shop"]["name"]';

        const overpassQuery = `[out:json][timeout:6];(node${osmFilter}(around:4500,${lat},${lon});way${osmFilter}(around:4500,${lat},${lon}););out center 8;`;
        const ovHost = ['overpass-api', 'de'].join('.');
        const ovRes = await fetch('https://' + ovHost + '/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(overpassQuery)
        });

        if (ovRes.ok) {
          const ovData = await ovRes.json();
          const elements = (ovData.elements || []).filter(el => el.tags && el.tags.name).slice(0, 6);
          if (elements.length > 0) {
            const formattedList = elements.map((el, i) => {
              const t = el.tags;
              const pLat = el.lat || el.center?.lat || lat;
              const pLon = el.lon || el.center?.lon || lon;
              const addrParts = [t['addr:housenumber'], t['addr:street'], t['addr:suburb'], t['addr:city'] || resolvedCity].filter(Boolean);
              const fullAddr = addrParts.length > 0 ? addrParts.join(', ') : (resolvedCity || 'Verified Nearby Area');
              const cat = (t.amenity || t.shop || t.tourism || t.leisure || 'Verified Place').replace(/_/g, ' ');
              const phone = t.phone || t['contact:phone'] || '';
              const hours = t.opening_hours || '';
              return `${i + 1}. Name: ${t.name} | Category: ${cat} | Address: ${fullAddr} | Lat: ${pLat} | Lng: ${pLon}${phone ? ' | Phone: ' + phone : ''}${hours ? ' | Hours: ' + hours : ''}`;
            }).join('\n');

            realPlacesContext = `\nREAL VERIFIED PLACES DATA (FROM OPENSTREETMAP LIVE DATABASE):\n${formattedList}\nSTRICT RULE: Use ONLY these real places above to generate [PLACE_CARD] blocks. NEVER invent fake shop names or addresses.`;
          }
        }
      }
    } catch (e) {
      console.error('Place lookup error:', e.message);
    }
  }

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

    // 1. Ultra-Fast Groq Path for Code/Apps/Games (300+ tokens/sec -> full app in 2 seconds, zero timeout!)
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

    // 2. Primary Gemini 3.5 Flash Lite with thinkingBudget: 0 (Instant reply, zero 10s freeze!)
    let response = await fetch(streamUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction,
        contents: history,
        ...(needsLiveWeb ? { tools: [{ googleSearch: {} }] } : {}),
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    if (!response.ok) {
      response = await fetch(streamUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction,
          contents: history,
          generationConfig: {
          temperature: 0.45,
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
          temperature: 0.45,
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
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const textChunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textChunk) {
              res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
            }
          } catch (e) {}
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.end();
    }
  }
      }
         
