export default async function handler(req, res) {
  try {
    const gHost = ['trends', 'google', 'com'].join('.');
    const rssUrl = `https://${gHost}/trending/rss?geo=IN`;

    const response = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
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

    const trends = titles.slice(0, 4).map(topic => ({
      title: '🔥 ' + topic,
      sub: 'Trending on Google today',
      prompt: `Tell me latest news, details, and key facts about "${topic}" trending today.`
    }));

    return res.status(200).json({ trends });
  } catch (error) {
    return res.status(200).json({ trends: [] });
  }
}
