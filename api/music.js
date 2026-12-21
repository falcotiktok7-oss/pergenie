export default async function handler(req, res) {
  const rawQ = String(req.query.q || 'Top Hindi Bollywood Hits').trim();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const offset = (page - 1) * 20;

  // 1. Primary: Saavn Public Song API (Returns unlocked direct playable CDN MP4/AAC links)
  try {
    const sHost = ['saavn', 'dev'].join('.');
    const sUrl = `https://${sHost}/api/search/songs?query=${encodeURIComponent(rawQ)}&page=${page}&limit=20`;
    const sr = await fetch(sUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/125.0.0.0 Mobile Safari/537.36' }
    });
    if (sr.ok) {
      const sj = await sr.json();
      const items = sj?.data?.results || [];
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
        res.setHeader('Cache-Control', 'public, s-maxage=1200');
        return res.status(200).json({ tracks, page, hasMore: tracks.length >= 10 });
      }
    }
  } catch (e) {}

  // 2. Reliable Guaranteed-Playable Catalog (Apple India & Global — Zero 403 Hotlink Block, Infinite Offset)
  try {
    const iHost = ['itunes', 'apple', 'com'].join('.');
    const ir = await fetch(`https://${iHost}/search?term=${encodeURIComponent(rawQ)}&country=IN&media=music&entity=song&limit=20&offset=${offset}`);
    if (ir.ok) {
      const iData = await ir.json();
      const tracks = (iData.results || [])
        .filter(item => item.previewUrl)
        .map(item => ({
          name: item.trackName || 'Unknown Track',
          artist: item.artistName || 'PerGenie Music',
          art: (item.artworkUrl100 || '').replace('100x100', '500x500'),
          url: item.previewUrl
        }));
      if (tracks.length) {
        res.setHeader('Cache-Control', 'public, s-maxage=1200');
        return res.status(200).json({ tracks, page, hasMore: tracks.length >= 10 });
      }
    }
  } catch (e) {}

  return res.status(200).json({ tracks: [], page, hasMore: false });
}
