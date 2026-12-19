export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const fallbackTrends = [
    { title: 'Best 5G Phones', sub: 'Top value picks in India', prompt: 'Compare the best 5G smartphones under 20000 in India right now' },
    { title: 'Build a Mini Game', sub: 'Playable arcade game in 1 click', prompt: 'Build a modern neon space shooter HTML5 game for mobile' },
    { title: 'Today’s Gold Rate', sub: 'Latest market rates & updates', prompt: 'What are today’s latest gold and silver rates in India?' },
    { title: 'Nearby Top Cafes', sub: 'Best food & hangout spots near me', prompt: 'Find the best cafes and restaurants near me' }
  ];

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

      const items = xml.split('<item>').slice(1);
      const cleanTopics = [];

      for (const item of items) {
        const start = item.indexOf('<title>');
        const end = item.indexOf('</title>');
        if (start === -1 || end === -1) continue;

        let rawTitle = item.slice(start + 7, end)
          .replace('<![CDATA[', '')
          .replace(']]>', '')
          .replace(/&amp;/g, '&')
          .replace(/&#39;|&apos;/g, "'")
          .replace(/&quot;/g, '"')
          .trim();

        const isReadable = /^[A-Za-z0-9\s.,'"&\-:?!()]+$/.test(rawTitle);
        if (rawTitle && isReadable && !cleanTopics.includes(rawTitle)) {
          cleanTopics.push(rawTitle);
        }
        if (cleanTopics.length >= 12) break;
      }
      return cleanTopics;
    }

    let topics = await getCleanTrends(userCountry);
    let regionLabel = userCountry;

    if (topics.length < 4 && userCountry !== 'US') {
      const globalTopics = await getCleanTrends('US');
      for (const t of globalTopics) {
        if (!topics.includes(t)) topics.push(t);
        if (topics.length >= 12) break;
      }
      if (topics.length === 0) regionLabel = 'Global';
    }

    if (topics.length < 4) {
      return res.status(200).json({ trends: fallbackTrends, country: regionLabel });
    }

    // Shuffle top live Google Trends so every reload shows fresh trending cards
    for (let i = topics.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [topics[i], topics[j]] = [topics[j], topics[i]];
    }

    const trends = topics.slice(0, 4).map(topic => ({
      title: topic,
      sub: `Trending in ${regionLabel} • Today`,
      prompt: `Tell me everything about "${topic}" which is trending today — latest updates, key facts, and why it's in the news.`
    }));

    return res.status(200).json({ trends, country: regionLabel });
  } catch (error) {
    return res.status(200).json({ trends: fallbackTrends, country: 'IN' });
  }
}
