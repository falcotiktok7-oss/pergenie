export default function handler(req, res) {
  const qRaw = String(req.query.q || 'Ask anything — Get instant smart answers free').trim();
  const q = qRaw.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const line1 = q.slice(0, 44);
  const line2 = q.length > 44 ? (q.slice(44, 86) + (q.length > 86 ? '...' : '')) : '';

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://w3.org">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#060913"/>
        <stop offset="55%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#172554"/>
      </linearGradient>
      <linearGradient id="btn" x1="80" y1="465" x2="740" y2="543" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#2563eb"/>
        <stop offset="100%" stop-color="#3b82f6"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect x="36" y="36" width="1128" height="558" rx="36" fill="none" stroke="#3b82f6" stroke-opacity="0.38" stroke-width="3"/>
    <rect x="80" y="76" width="58" height="58" rx="16" fill="#2563eb"/>
    <text x="109" y="116" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="800">P</text>
    <text x="158" y="115" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="800">PerGenie AI</text>
    <rect x="850" y="80" width="270" height="48" rx="24" fill="#1e3a8a"/>
    <text x="985" y="111" text-anchor="middle" fill="#93c5fd" font-family="sans-serif" font-size="20" font-weight="700">100% FREE AI APP</text>
    <text x="82" y="205" fill="#60a5fa" font-family="sans-serif" font-size="22" font-weight="700" letter-spacing="2">ASKED ON PERGENIE</text>
    <text x="82" y="275" fill="#ffffff" font-family="sans-serif" font-size="44" font-weight="800">${line1}</text>
    <text x="82" y="335" fill="#e2e8f0" font-family="sans-serif" font-size="44" font-weight="800">${line2}</text>
    <rect x="80" y="465" width="660" height="78" rx="22" fill="url(#btn)"/>
    <text x="410" y="514" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="27" font-weight="800">✨ Tap to View Full Answer &amp; Chat Free →</text>
  </svg>`;

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.status(200).send(svg);
}
