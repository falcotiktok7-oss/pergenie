export default async function handler(req, res) {
  const rawQ = String(req.query.q || '').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const offset = (page - 1) * 25;
  const qLower = rawQ.toLowerCase();
  const isDefaultFeed = !qLower || qLower.includes('top hindi') || qLower.includes('top global');

  // 1. Your Own PerGenie Music Server Catalog (Firebase Firestore — Full Length MP3s)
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

  // 2. Full-Length Open Music Network (Complete 3-6 Min MP3s — Zero 30s Previews)
  let fullNetworkTracks = [];
  try {
    const aHost = ['discoveryprovider', 'audius', 'co'].join('.');
    const endpoint = isDefaultFeed
      ? `https://${aHost}/v1/tracks/trending?limit=25&offset=${offset}&app_name=PerGenieMusic`
      : `https://${aHost}/v1/tracks/search?query=${encodeURIComponent(rawQ)}&limit=25&offset=${offset}&app_name=PerGenieMusic`;

    const ar = await fetch(endpoint, { headers: { 'Accept': 'application/json' } });
    if (ar.ok) {
      const aj = await ar.json();
      fullNetworkTracks = (aj?.data || [])
        .filter(item => item && item.id && item.is_streamable !== false)
        .map(item => ({
          name: String(item.title || 'Unknown Track'),
          artist: String(item.user?.name || 'PerGenie Music'),
          art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
          url: `https://${aHost}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
        }));
    }
  } catch (e) {}

  const seen = new Set();
  const tracks = [...ownTracks, ...fullNetworkTracks].filter(t => {
    const k = (t.name + '|' + t.artist).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  res.setHeader('Cache-Control', 'public, s-maxage=900');
  return res.status(200).json({ tracks, page, hasMore: fullNetworkTracks.length >= 15 });
}
