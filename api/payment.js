export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const action = String(body.action || 'verify');
    const email = String(body.email || '').trim().toLowerCase();
    const method = String(body.method || 'UPI').trim();
    const txId = String(body.txId || '').trim();
    const amount = Number(body.amount || 99);
    const projectId = String(body.projectId || 'pergenie-ai').trim();

    const fbHost = ['firestore', 'googleapis', 'com'].join('.');

    if (action === 'verify') {
      if (!/^\d{12}$/.test(txId)) {
        return res.status(400).json({ ok: false, error: 'Enter exact 12-digit numeric UPI UTR number' });
      }

      const docId = 'tx_' + txId;
      const docUrl = `https://${fbHost}/v1/projects/${projectId}/databases/(default)/documents/payments/${docId}`;

      const existingRes = await fetch(docUrl);
      if (existingRes.ok) {
        const existingDoc = await existingRes.json();
        const st = existingDoc?.fields?.status?.stringValue || '';
        const owner = existingDoc?.fields?.email?.stringValue || '';
        if (st === 'APPROVED' && owner === email) {
          return res.status(200).json({
            ok: true,
            proActive: true,
            expiresAt: Number(existingDoc?.fields?.expiresAt?.integerValue || (Date.now() + 30 * 86400000))
          });
        }
        return res.status(400).json({ ok: false, error: 'UTR already submitted. Awaiting bank verification.' });
      }

      const now = Date.now();
      const expiresAt = now + (30 * 24 * 60 * 60 * 1000);
      await fetch(docUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            email: { stringValue: email || 'member@pergenie.app' },
            method: { stringValue: method },
            txId: { stringValue: txId },
            amount: { integerValue: String(amount) },
            status: { stringValue: 'PENDING' },
            createdAt: { integerValue: String(now) },
            expiresAt: { integerValue: String(expiresAt) }
          }
        })
      });

      return res.status(202).json({
        ok: false,
        pending: true,
        error: 'Payment submitted! Pro unlocks once ₹' + amount + ' is verified in bank.'
      });
    }

    return res.status(400).json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Payment server error' });
  }
}
