export default async function handler(req, res) {
  const q = String(req.query.q || 'Bollywood Lofi Chill').trim();
  const host = ['discoveryprovider', 'audius', 'co'].join('.');

  try {
    const searchUrl = `https://${host}/v1/tracks/search?query=${encodeURIComponent(q)}&app_name=PerGenieMusic`;
    const r = await fetch(searchUrl, { headers: { 'Accept': 'application/json' } });
    if (r.ok) {
      const j = await r.json();
      const items = Array.isArray(j?.data) ? j.data : [];
      const tracks = items
        .filter(item => item && item.id && item.is_streamable !== false)
        .slice(0, 12)
        .map(item => ({
          name: String(item.title || 'Unknown Track'),
          artist: String(item.user?.name || 'PerGenie Music'),
          art: item.artwork?.['480x480'] || item.artwork?.['150x150'] || '',
          url: `https://${host}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=PerGenieMusic`
        }));

      if (tracks.length) {
        res.setHeader('Cache-Control', 'public, s-maxage=1800');
        return res.status(200).json({ tracks });
      }
    }
  } catch (e) {}

  return res.status(200).json({ tracks: [] });
}
