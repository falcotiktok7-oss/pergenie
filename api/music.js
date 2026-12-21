export default async function handler(req, res) {
  const q = String(req.query.q || 'Top Hindi Bollywood Hits').trim();
  const endpoints = [
    `https://saavn.dev{encodeURIComponent(q)}&limit=10`,
    `https://vercel.app{encodeURIComponent(q)}&limit=10`
  ];

  for (const url of endpoints) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) continue;
      const j = await r.json();
      const items = j?.data?.results || j?.results || [];
      const tracks = items.map(item => {
        const dl = Array.isArray(item.downloadUrl) ? item.downloadUrl : [];
        const bestAudio = dl[dl.length - 1]?.url || dl[0]?.url || '';
        const imgs = Array.isArray(item.image) ? item.image : [];
        const bestImg = imgs[imgs.length - 1]?.url || imgs[0]?.url || '';
        const artists = item.artists?.primary?.map(a => a.name).join(', ') || item.primaryArtists || 'PerGenie Music';
        return {
          name: String(item.name || 'Unknown Track').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
          artist: String(artists).replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
          art: bestImg,
          url: bestAudio
        };
      }).filter(t => t.url);

      if (tracks.length) {
        res.setHeader('Cache-Control', 'public, s-maxage=3600');
        return res.status(200).json({ tracks });
      }
    } catch (e) {}
  }

  return res.status(200).json({ tracks: [] });
}
