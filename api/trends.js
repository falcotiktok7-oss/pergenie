export default async function handler(req, res) {
  try {
    const userCountry = (req.headers['x-vercel-ip-country'] || req.query.region || 'IN').toUpperCase();
    const gHost = ['trends', 'google', 'com'].join('.');

    async function getCleanTrends(geoCode) {
      const rssUrl = `https://${gHost}/trending/rss?geo=${geoCode}`;
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });
      if (!response.ok) return [];
      const xml = await response.text();

      // Extract only <item> titles (skip channel header)
      const items = xml.split('<item>').slice(1);
      const cleanTopics = [];

      for (const item of items) {
        const start = item.indexOf('<title>');
        const end = item.indexOf('</title>');
        if (start === -1 || end === -1) continue;

        let rawTitle = item.slice(start + 7, end)
          .replace('<![CDATA[', '')
          .replace(']]>', '')
          .trim();

        // Keep readable English/Latin topics so user never sees unreadable regional scripts
        const isReadable = /^[A-Za-z0-9\s.,'"&\-:?!()]+$/.test(rawTitle);
        if (rawTitle && isReadable && !cleanTopics.includes(rawTitle)) {
          cleanTopics.push(rawTitle);
        }
        if (cleanTopics.length >= 4) break;
      }
      return cleanTopics;
    }

    let topics = await getCleanTrends(userCountry);
    let regionLabel = userCountry;

    if (topics.length < 4 && userCountry !== 'US') {
      const globalTopics = await getCleanTrends('US');
      for (const t of globalTopics) {
        if (!topics.includes(t)) topics.push(t);
        if (topics.length >= 4) break;
      }
      if (topics.length === 0) regionLabel = 'Global';
    }

    const trends = topics.slice(0, 4).map(topic => ({
      title: topic,
      sub: `Trending in ${regionLabel} • Today`,
      prompt: `Tell me everything about "${topic}" which is trending today — latest updates, key facts, and why it's in the news.`
    }));

    return res.status(200).json({ trends, country: regionLabel });
  } catch (error) {
    return res.status(200).json({ trends: [] });
  }
}
