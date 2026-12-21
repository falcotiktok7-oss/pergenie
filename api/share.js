export default async function handler(req, res) {
  const id = String(req.query.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'ai-life-os-nu.vercel.app';
  const proto = host.includes('localhost') ? 'http' : 'https';
  const origin = `${proto}://${host}`;
  const targetUrl = id ? `${origin}/?s=${id}` : origin;

  let q = 'Answered on PerGenie AI — 100% Free Smart Assistant';
  let desc = '✨ Tap to read the full AI answer & ask your own question free!';

  if (id) {
    try {
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const fbRes = await fetch(`https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/shares/${id}`);
      if (fbRes.ok) {
        const fbData = await fbRes.json();
        const fetchedQ = fbData?.fields?.q?.stringValue;
        const fetchedA = fbData?.fields?.a?.stringValue;
        if (fetchedQ) q = fetchedQ.slice(0, 110);
        if (fetchedA) desc = fetchedA.slice(0, 150) + (fetchedA.length > 150 ? '...' : '');
      }
    } catch (e) {}
  }

  const safeQ = q.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeDesc = desc.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const ogImg = `${origin}/api/og?v=2`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>${safeQ} — PerGenie AI</title>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="PerGenie AI"/>
  <meta property="og:title" content="${safeQ}"/>
  <meta property="og:description" content="${safeDesc}"/>
  <meta property="og:image" content="${ogImg}"/>
  <meta property="og:image:type" content="image/png"/>
  <meta property="og:image:width" content="600"/>
  <meta property="og:image:height" content="315"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${safeQ}"/>
  <meta name="twitter:description" content="${safeDesc}"/>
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
