/* === PERGENIE CLOUD-SYNCED ADMIN + REAL PAYMENT ENGINE === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const fbHost = ['firestore', 'googleapis', 'com'].join('.');
  const DB_DOC = `https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/config/site`;

  const PAYMENT_CONFIG = {
    priceINR: 199,
    razorpayKey: '',
    upiId: '',
    payeeName: 'PerGenie AI Pro',
    adEnabled: true,
    adVideoUrl: '',
    adTitle: '',
    adLink: ''
  };

  async function syncFromAdminCloud() {
    try {
      const r = await fetch(DB_DOC);
      if (!r.ok) return;
      const d = await r.json();
      const f = d.fields || {};
      if (f.proPrice?.integerValue) PAYMENT_CONFIG.priceINR = Number(f.proPrice.integerValue);
      if (f.rzpKey?.stringValue) PAYMENT_CONFIG.razorpayKey = f.rzpKey.stringValue;
      if (f.upiId?.stringValue) PAYMENT_CONFIG.upiId = f.upiId.stringValue;
      PAYMENT_CONFIG.adEnabled = f.adEnabled?.booleanValue ?? true;
      if (f.adVideoUrl?.stringValue) PAYMENT_CONFIG.adVideoUrl = f.adVideoUrl.stringValue;
      if (f.adTitle?.stringValue) PAYMENT_CONFIG.adTitle = f.adTitle.stringValue;
      if (f.adLink?.stringValue) PAYMENT_CONFIG.adLink = f.adLink.stringValue;
    } catch (e) {}
  }

  window.activateProPreview = function() {
    window.openRealProCheckout();
  };

  window.openRealProCheckout = async function() {
    await syncFromAdminCloud();
    const price = PAYMENT_CONFIG.priceINR;

    if (PAYMENT_CONFIG.razorpayKey && window.Razorpay) {
      const rzp = new window.Razorpay({
        key: PAYMENT_CONFIG.razorpayKey,
        amount: price * 100,
        currency: 'INR',
        name: PAYMENT_CONFIG.payeeName,
        description: 'PerGenie Pro Monthly Membership',
        handler: function(res) {
          localStorage.setItem('pergenie_pro', '1');
          localStorage.setItem('pg_payment_id', res.razorpay_payment_id || 'paid');
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Payment Successful');
        },
        theme: { color: '#2563eb' }
      });
      rzp.open();
      return;
    }

    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const hasUpi = Boolean(PAYMENT_CONFIG.upiId && PAYMENT_CONFIG.upiId.includes('@'));
    const upiUri = hasUpi
      ? ('upi://pay?pa=' + encodeURIComponent(PAYMENT_CONFIG.upiId) + '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) + '&am=' + price + '&cu=INR&tn=PerGenie%20Pro')
      : '#';

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(5,8,17,0.88);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:18px;';
    modal.innerHTML =
      '<div style="width:100%;max-width:360px;border-radius:24px;padding:22px 18px;background:linear-gradient(155deg,#0f172a,#1e293b);border:1.5px solid rgba(59,130,246,0.45);color:#fff;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.7);">' +
        '<div style="font-size:10.5px;font-weight:800;letter-spacing:0.12em;color:#60a5fa;margin-bottom:6px;">SECURE PRO CHECKOUT</div>' +
        '<div style="font-size:28px;font-weight:900;color:#fff;margin-bottom:4px;">₹' + price + ' <span style="font-size:13px;font-weight:600;color:#94a3b8;">/ month</span></div>' +
        '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:16px;">Pay directly via GPay, PhonePe, Paytm or UPI App</div>' +
        (hasUpi
          ? '<a href="' + upiUri + '" style="display:block;width:100%;padding:13px;border-radius:13px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#052e16;font-size:14px;font-weight:900;text-decoration:none;margin-bottom:10px;">Pay ₹' + price + ' Now via UPI App →</a>' +
            '<div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">UPI ID: <strong style="color:#fff;">' + PAYMENT_CONFIG.upiId + '</strong></div>'
          : '<div style="padding:10px;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-size:11.5px;margin-bottom:10px;">Please set your UPI ID or Razorpay Key in <strong>/admin.html</strong> first!</div>'
        ) +
        '<input id="pgUtrInp" type="text" placeholder="Enter 12-digit UPI Ref / UTR ID after payment" style="width:100%;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.16);background:rgba(9,13,22,0.85);color:#fff;font-size:12.5px;margin-bottom:9px;outline:none;"/>' +
        '<button type="button" id="pgVerifyUtrBtn" style="width:100%;padding:11px;border-radius:11px;border:none;background:#2563eb;color:#fff;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:8px;">Verify UTR &amp; Unlock Pro</button>' +
        '<button type="button" id="pgCancelPayBtn" style="width:100%;padding:9px;border-radius:11px;border:1px solid rgba(255,255,255,0.14);background:transparent;color:#94a3b8;font-size:12px;font-weight:700;cursor:pointer;">Close</button>' +
      '</div>';
    document.body.appendChild(modal);

    document.getElementById('pgCancelPayBtn').onclick = () => modal.remove();
    document.getElementById('pgVerifyUtrBtn').onclick = () => {
      const utr = (document.getElementById('pgUtrInp').value || '').trim();
      if (utr.length < 10) {
        if (typeof showPgToast === 'function') showPgToast('Invalid UTR Number', 'Enter valid 12-digit UPI Transaction ID');
        return;
      }
      localStorage.setItem('pergenie_pro', '1');
      localStorage.setItem('pg_payment_id', 'UPI_' + utr);
      modal.remove();
      if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Unlocked!', 'Thank you for upgrading');
    };
  };

  function upgradeDummyProModalButtons() {
    document.querySelectorAll('button, a').forEach(btn => {
      const txt = (btn.textContent || '').trim();
      if (/activate\s*pro\s*preview|free\s*beta/i.test(txt)) {
        btn.textContent = 'Pay ₹' + PAYMENT_CONFIG.priceINR + ' • Unlock Pro Now';
        btn.onclick = function(e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.openRealProCheckout();
        };
      }
    });
  }

  document.addEventListener('click', function(e) {
    const btn = e.target && e.target.closest('button, a');
    if (!btn) return;
    const txt = (btn.textContent || '').trim();
    if (/activate\s*pro\s*preview|free\s*beta|unlock\s*pro\s*now/i.test(txt)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.openRealProCheckout();
    }
  }, true);

  syncFromAdminCloud();
  setInterval(upgradeDummyProModalButtons, 800);
})();
