export default async function handler(req, res) {
  const id = String(req.query.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'ai-life-os-nu.vercel.app';
  const proto = host.includes('localhost') ? 'http' : 'https';
  const origin = `${proto}://${host}`;
  const targetUrl = id ? `${origin}/?s=${id}` : origin;

  let q = 'Ask anything — Get instant smart answers free on PerGenie AI';
  if (id) {
    try {
      const fbRes = await fetch(`https://googleapis.com{id}`);
      if (fbRes.ok) {
        const fbData = await fbRes.json();
        const fetchedQ = fbData?.fields?.q?.stringValue;
        if (fetchedQ) q = fetchedQ.slice(0, 110);
      }
    } catch (e) {}
  }

  const safeQ = q.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const ogImg = `${origin}/api/og?q=${encodeURIComponent(q)}`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>${safeQ} — PerGenie AI</title>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="PerGenie AI"/>
  <meta property="og:title" content="${safeQ}"/>
  <meta property="og:description" content="✨ Answered instantly on PerGenie AI (100% Free). Tap to read full reply & ask yours!"/>
  <meta property="og:image" content="${ogImg}"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${safeQ}"/>
  <meta name="twitter:image" content="${ogImg}"/>
  <meta http-equiv="refresh" content="0;url=${targetUrl}"/>
</head>
<body style="background:#060913;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(html);
}
