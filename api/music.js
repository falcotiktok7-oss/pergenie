export default async function handler(req, res) {
  const rawQ = String(req.query.q || 'Top Hindi Bollywood Hits').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const qLower = rawQ.toLowerCase();

  // 1. Your Own PerGenie Server Catalog (Page 1 only)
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

  // 2. All-India Full-Length A-to-Z Music Index with Page Pagination (p=1, 2, 3...)
  let indiaTracks = [];
  try {
    const jHost = ['www', 'jiosaavn', 'com'].join('.');
    const jUrl = `https://${jHost}/api.php?__call=search.getResults&_format=json&_marker=0&cc=in&p=${page}&q=${encodeURIComponent(rawQ)}&n=20`;
    const jr = await fetch(jUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/125.0.0.0 Mobile Safari/537.36',
        'X-Forwarded-For': '49.36.128.1',
        'Accept-Language': 'hi-IN,hi;q=0.9,en-IN;q=0.8'
      }
    });
    if (jr.ok) {
      const jData = await jr.json();
      const items = Array.isArray(jData?.results) ? jData.results : [];
      indiaTracks = items.map(item => {
        const prev = item.media_preview_url || '';
        const fullUrl = prev
          ? prev.replace('saavncdn.com', 'saavncdn.com').replace('_96_p.mp4', '_160.mp4')
          : '';
        return {
          name: String(item.song || item.title || 'Unknown Track').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
          artist: String(item.primary_artists || item.singers || 'PerGenie Music').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
          art: String(item.image || '').replace('150x150', '500x500').replace('50x50', '500x500'),
          url: fullUrl
        };
      }).filter(t => t.url);
    }
  } catch (e) {}

  // 3. Open Global Full-Track Network (Audius) for global/indie queries
  let globalTracks = [];
  if (indiaTracks.length < 5 && page === 1) {
    try {
      const aHost = ['discoveryprovider', 'audius', 'co'].join('.');
      const ar = await fetch(`https://${aHost}/v1/tracks/search?query=${encodeURIComponent(rawQ)}&app_name=PerGenieMusic`);
      if (ar.ok) {
        const aj = await ar.json();
        globalTracks = (aj?.data || [])
          .filter(item => item && item.id && item.is_streamable !== false)
          .slice(0, 20)
          .map(item => ({
            name: String(item.title || 'Unknown Track'),
            artist: String(item.user?.name || 'PerGenie Music'),
            art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
            url: `https://${aHost}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
          }));
      }
    } catch (e) {}
  }

  // 4. Worldwide Catalog Fallback with Offset Pagination
  let fallbackTracks = [];
  if (!ownTracks.length && !indiaTracks.length && !globalTracks.length) {
    try {
      const offset = (page - 1) * 20;
      const iHost = ['itunes', 'apple', 'com'].join('.');
      const ir = await fetch(`https://${iHost}/search?term=${encodeURIComponent(rawQ)}&country=IN&media=music&entity=song&limit=20&offset=${offset}`);
      if (ir.ok) {
        const iData = await ir.json();
        fallbackTracks = (iData.results || [])
          .filter(item => item.previewUrl)
          .map(item => ({
            name: item.trackName || 'Unknown Track',
            artist: item.artistName || 'PerGenie Music',
            art: (item.artworkUrl100 || '').replace('100x100', '400x400'),
            url: item.previewUrl
          }));
      }
    } catch (e) {}
  }

  const allTracks = [...ownTracks, ...indiaTracks, ...globalTracks, ...fallbackTracks];
  res.setHeader('Cache-Control', 'public, s-maxage=1200');
  return res.status(200).json({ tracks: allTracks, page, hasMore: allTracks.length >= 10 });
}
