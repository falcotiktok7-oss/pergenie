export default async function handler(req, res) {
  const rawQ = String(req.query.q || 'Hindi Bollywood').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const offset = (page - 1) * 25;
  const qLower = rawQ.toLowerCase();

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
        }).filter(t => t.url && (t.name.toLowerCase().includes(qLower) || t.artist.toLowerCase().includes(qLower)));
      }
    } catch (e) {}
  }

  // 2. Fetch Audius Full-Length Open Network + Apple 100M+ Global Catalog in Parallel
  const aHost = ['discoveryprovider', 'audius', 'co'].join('.');
  const iHost = ['itunes', 'apple', 'com'].join('.');

  const [audiusResult, appleResult] = await Promise.allSettled([
    fetch(`https://${aHost}/v1/tracks/search?query=${encodeURIComponent(rawQ)}&limit=15&offset=${offset}&app_name=PerGenieMusic`, {
      headers: { 'Accept': 'application/json' }
    }).then(r => r.ok ? r.json() : null),
    fetch(`https://${iHost}/search?term=${encodeURIComponent(rawQ)}&country=IN&media=music&entity=song&limit=25&offset=${offset}`)
      .then(r => r.ok ? r.json() : null)
  ]);

  const openTracks = (audiusResult.status === 'fulfilled' && Array.isArray(audiusResult.value?.data))
    ? audiusResult.value.data
        .filter(item => item && item.id && item.is_streamable !== false)
        .map(item => ({
          name: String(item.title || 'Unknown Track'),
          artist: String(item.user?.name || 'PerGenie Music'),
          art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
          url: `https://${aHost}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
        }))
    : [];

  const globalCatalogTracks = (appleResult.status === 'fulfilled' && Array.isArray(appleResult.value?.results))
    ? appleResult.value.results
        .filter(item => item.previewUrl)
        .map(item => ({
          name: item.trackName || 'Unknown Track',
          artist: item.artistName || 'PerGenie Music',
          art: (item.artworkUrl100 || '').replace('100x100', '500x500'),
          url: item.previewUrl
        }))
    : [];

  // Merge all sources without duplicates
  const seen = new Set();
  const tracks = [...ownTracks, ...openTracks, ...globalCatalogTracks].filter(t => {
    const key = (t.name + '|' + t.artist).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.setHeader('Cache-Control', 'public, s-maxage=900');
  return res.status(200).json({ tracks, page, hasMore: tracks.length >= 15 });
}
