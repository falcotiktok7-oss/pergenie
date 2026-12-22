export default async function handler(req, res) {
  const rawQ = String(req.query.q || 'Hindi Bollywood').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const offset = (page - 1) * 20;
  const qLower = rawQ.toLowerCase();
  const isDefaultFeed = !qLower || qLower.includes('top hindi') || qLower.includes('top global');

  // 1. Your Own PerGenie Server Catalog (Page 1)
  let ownTracks = [];
  if (page === 1) {
    try {
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const dbUrl = `https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/songs?pageSize=200`;
      const r = await fetch(dbUrl);
      if (r.ok) {
        const data = await r.json();
        const docs = Array.isArray(data.documents) ? data.documents : [];
        ownTracks = docs.map(doc => {
          const f = doc.fields || {};
          return {
            name: f.name?.stringValue || 'Untitled Track',
            artist: f.artist?.stringValue || 'PerGenie Music',
            art: f.art?.stringValue || '',
            url: f.url?.stringValue || ''
          };
        }).filter(t => t.url && (isDefaultFeed || t.name.toLowerCase().includes(qLower) || t.artist.toLowerCase().includes(qLower)));
      }
    } catch (e) {}
  }

  // 2. Fetch Audius Open Full-Length Network + Internet Archive 1M+ Full Audio Library in Parallel
  const aHost = ['discoveryprovider', 'audius', 'co'].join('.');
  const iaHost = ['archive', 'org'].join('.');
  const searchTerm = isDefaultFeed ? 'Hindi Bollywood' : rawQ;

  const audiusPromise = fetch(
    `https://${aHost}/v1/tracks/search?query=${encodeURIComponent(searchTerm)}&limit=15&offset=${offset}&app_name=PerGenieMusic`,
    { headers: { 'Accept': 'application/json' } }
  ).then(r => r.ok ? r.json() : null).catch(() => null);

  const iaQuery = `mediatype:(audio) AND (${searchTerm})`;
  const iaPromise = fetch(
    `https://${iaHost}/advancedsearch.php?q=${encodeURIComponent(iaQuery)}&fl[]=identifier,title,creator&rows=15&page=${page}&output=json`
  ).then(r => r.ok ? r.json() : null).catch(() => null);

  const [audiusData, iaData] = await Promise.all([audiusPromise, iaPromise]);

  const audiusTracks = Array.isArray(audiusData?.data)
    ? audiusData.data
        .filter(item => item && item.id && item.is_streamable !== false)
        .map(item => ({
          name: String(item.title || 'Unknown Track'),
          artist: String(item.user?.name || 'PerGenie Music'),
          art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
          url: `https://${aHost}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
        }))
    : [];

  const iaDocs = Array.isArray(iaData?.response?.docs) ? iaData.response.docs : [];
  const iaTracks = iaDocs
    .filter(doc => doc && doc.identifier)
    .map(doc => {
      const id = String(doc.identifier);
      const rawTitle = Array.isArray(doc.title) ? doc.title[0] : (doc.title || id);
      const rawCreator = Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || 'PerGenie Archive');
      return {
        name: String(rawTitle).slice(0, 65),
        artist: String(rawCreator).slice(0, 45),
        art: `https://${iaHost}/services/img/${encodeURIComponent(id)}`,
        url: `https://${iaHost}/download/${encodeURIComponent(id)}/${encodeURIComponent(id)}.mp3`
      };
    });

  // Merge all full-length sources without duplicates (Zero 30s previews!)
  const seen = new Set();
  const tracks = [...ownTracks, ...audiusTracks, ...iaTracks].filter(t => {
    const key = (t.name + '|' + t.artist).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.setHeader('Cache-Control', 'public, s-maxage=1200');
  return res.status(200).json({ tracks, page, hasMore: tracks.length >= 10 });
}
