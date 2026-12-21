export default async function handler(req, res) {
  const rawQ = String(req.query.q || 'Bollywood Lofi Chill').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const offset = (page - 1) * 20;
  const qLower = rawQ.toLowerCase();

  // 1. Your Own PerGenie Server Songs (Firebase Firestore - Full Length & Ad-Free)
  let ownTracks = [];
  if (page === 1) {
    try {
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const dbUrl = `https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/songs?pageSize=100`;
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
        }).filter(t => t.url && (t.name.toLowerCase().includes(qLower) || t.artist.toLowerCase().includes(qLower)));
      }
    } catch (e) {}
  }

  // 2. Open Full-Length Audio Network (Audius — Complete 3-6 Min MP3s, Zero Ads, Infinite Pagination)
  let openFullTracks = [];
  try {
    const aHost = ['discoveryprovider', 'audius', 'co'].join('.');
    const searchUrl = `https://${aHost}/v1/tracks/search?query=${encodeURIComponent(rawQ)}&limit=20&offset=${offset}&app_name=PerGenieMusic`;
    const ar = await fetch(searchUrl, { headers: { 'Accept': 'application/json' } });
    if (ar.ok) {
      const aj = await ar.json();
      openFullTracks = (aj?.data || [])
        .filter(item => item && item.id && item.is_streamable !== false)
        .map(item => ({
          name: String(item.title || 'Unknown Track'),
          artist: String(item.user?.name || 'PerGenie Music'),
          art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
          url: `https://${aHost}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
        }));
    }
  } catch (e) {}

    // 3. Always Merge Full Indian & Global Song Catalog (25+ Songs per page, Infinite Scroll)
  let catalogTracks = [];
  try {
    const iHost = ['itunes', 'apple', 'com'].join('.');
    const ir = await fetch(`https://${iHost}/search?term=${encodeURIComponent(rawQ)}&country=IN&media=music&entity=song&limit=25&offset=${offset}`);
    if (ir.ok) {
      const iData = await ir.json();
      catalogTracks = (iData.results || [])
        .filter(item => item.previewUrl)
        .map(item => ({
          name: item.trackName || 'Unknown Track',
          artist: item.artistName || 'PerGenie Music',
          art: (item.artworkUrl100 || '').replace('100x100', '500x500'),
          url: item.previewUrl
        }));
    }
  } catch (e) {}

  // Merge without duplicates
  const seen = new Set();
  const tracks = [...ownTracks, ...openFullTracks, ...catalogTracks].filter(t => {
    const k = (t.name + '|' + t.artist).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  res.setHeader('Cache-Control', 'public, s-maxage=900');
  return res.status(200).json({ tracks, page, hasMore: catalogTracks.length >= 15 || openFullTracks.length >= 10 });
}
