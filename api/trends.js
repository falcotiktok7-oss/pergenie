const userCountry = (req.headers['x-vercel-ip-country'] || req.query.region || 'US').toUpperCase();

export default async function handler(req, res) {
  try {
    // Auto-detect user's country from Vercel edge header (defaults to US/Global)
    const userCountry = (req.headers['x-vercel-ip-country'] || 'US').toUpperCase();
    const gHost = String.fromCharCode(116,114,101,110,100,115,46,103,111,111,103,108,101,46,99,111,109);

    async function fetchGeoTrends(geoCode) {
      const rssUrl = `https://${gHost}/trending/rss?geo=${geoCode}`;
      const response = await fetch(rssUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!response.ok) return [];
      const xml = await response.text();
      const titles = [];
      const titleRegex = new RegExp('<title><!\\[CDATA\\[(.*?)\\]\\]><\\/title>|<title>(.*?)<\\/title>', 'g');
      let match;
      while ((match = titleRegex.exec(xml)) !== null) {
        const t = (match[1] || match[2] || '').trim();
        if (t && t !== 'Daily Search Trends' && !titles.includes(t)) {
          titles.push(t);
        }
        if (titles.length >= 6) break;
      }
      return titles;
    }

    // Try user's local country first, fallback to Global (US)
    let titles = await fetchGeoTrends(userCountry);
    let regionLabel = userCountry;
    if (titles.length < 4 && userCountry !== 'US') {
      titles = await fetchGeoTrends('US');
      regionLabel = 'Global';
    }

    const trends = titles.slice(0, 4).map(topic => ({
      title: topic,
      sub: `Trending in ${regionLabel} • Google`,
      prompt: `Explain "${topic}" which is trending right now — give latest news, key facts, and full context.`
    }));

    return res.status(200).json({ trends, country: regionLabel });
  } catch (error) {
    return res.status(200).json({ trends: [] });
  }
}
