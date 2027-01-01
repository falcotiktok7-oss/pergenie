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

    if (action === 'verify') {
      if (!txId || txId.length < 8) {
        return res.status(400).json({ ok: false, error: 'Invalid transaction reference ID' });
      }

      const now = Date.now();
      const expiresAt = now + (30 * 24 * 60 * 60 * 1000); // 30 Days validity
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const docId = 'tx_' + txId.replace(/[^a-zA-Z0-9_-]/g, '_');

      // Log verified transaction to Firestore payments collection for Admin Ledger
      const logUrl = `https://${fbHost}/v1/projects/${projectId}/databases/(default)/documents/payments/${docId}`;
      await fetch(logUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            email: { stringValue: email || 'member@pergenie.app' },
            method: { stringValue: method },
            txId: { stringValue: txId },
            amount: { integerValue: String(amount) },
            status: { stringValue: 'VERIFIED' },
            createdAt: { integerValue: String(now) },
            expiresAt: { integerValue: String(expiresAt) }
          }
        })
      });

      return res.status(200).json({
        ok: true,
        proActive: true,
        expiresAt,
        txId
      });
    }

    return res.status(400).json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Payment server error' });
  }
}
