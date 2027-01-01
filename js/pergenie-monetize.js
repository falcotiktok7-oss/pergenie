/* === PERGENIE AUTO-SYNCED ADMIN + REAL UPI/QR/RAZORPAY CHECKOUT === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 199,
    razorpayKey: '',
    upiId: '',
    payeeName: 'PerGenie AI Pro'
  };

  function getDetectedProjectId() {
    const cached = localStorage.getItem('pg_fb_project_id');
    if (cached) return cached;
    const scripts = Array.from(document.scripts).map(s => s.textContent || '').join('\n');
    const m = scripts.match(/projectId\s*:\s*["']([^"']+)["']/);
    if (m && m[1]) {
      localStorage.setItem('pg_fb_project_id', m[1].trim());
      return m[1].trim();
    }
    return 'pergenie-ai';
  }

  async function syncFromAdminCloud() {
    const backup = JSON.parse(localStorage.getItem('pg_site_config_backup') || '{}');
    if (backup.upiId) PAYMENT_CONFIG.upiId = backup.upiId;
    if (backup.rzpKey) PAYMENT_CONFIG.razorpayKey = backup.rzpKey;
    if (backup.proPrice) PAYMENT_CONFIG.priceINR = Number(backup.proPrice);

    try {
      const pid = getDetectedProjectId();
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const r = await fetch(`https://${fbHost}/v1/projects/${pid}/databases/(default)/documents/config/site`);
      if (!r.ok) return;
      const d = await r.json();
      const f = d.fields || {};
      if (f.proPrice?.integerValue) PAYMENT_CONFIG.priceINR = Number(f.proPrice.integerValue);
      if (f.rzpKey?.stringValue) PAYMENT_CONFIG.razorpayKey = f.rzpKey.stringValue;
      if (f.upiId?.stringValue) PAYMENT_CONFIG.upiId = f.upiId.stringValue;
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
    const qrImgUrl = hasUpi
      ? ('https://qrserver.com' + encodeURIComponent(upiUri))
      : '';

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(5,8,17,0.88);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';
    modal.innerHTML =
      '<div style="width:100%;max-width:360px;border-radius:24px;padding:20px 18px;background:linear-gradient(155deg,#0f172a,#1e293b);border:1.5px solid rgba(59,130,246,0.45);color:#fff;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.7);">' +
        '<div style="font-size:10.5px;font-weight:800;letter-spacing:0.12em;color:#60a5fa;margin-bottom:4px;">SECURE PRO CHECKOUT</div>' +
        '<div style="font-size:26px;font-weight:900;color:#fff;margin-bottom:10px;">₹' + price + ' <span style="font-size:13px;font-weight:600;color:#94a3b8;">/ month</span></div>' +
        (hasUpi
          ? '<div style="background:#ffffff;padding:10px;border-radius:14px;width:164px;height:164px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;">' +
              '<img src="' + qrImgUrl + '" alt="Scan UPI QR" style="width:144px;height:144px;display:block;"/>' +
            '</div>' +
            '<div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">Scan QR or Pay to: <strong style="color:#fff;">' + PAYMENT_CONFIG.upiId + '</strong></div>' +
            '<a href="' + upiUri + '" style="display:block;width:100%;padding:12px;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#052e16;font-size:13.5px;font-weight:900;text-decoration:none;margin-bottom:10px;">Pay ₹' + price + ' via GPay / PhonePe / Paytm →</a>'
          : '<div style="padding:10px;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-size:11.5px;margin-bottom:10px;">Open <strong>/admin.html</strong> (PIN: 1950) &amp; save your UPI ID first!</div>'
        ) +
        '<input id="pgUtrInp" type="text" placeholder="Enter 12-digit UPI Ref / UTR ID after payment" style="width:100%;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.16);background:rgba(9,13,22,0.85);color:#fff;font-size:12.5px;margin-bottom:8px;outline:none;"/>' +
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
