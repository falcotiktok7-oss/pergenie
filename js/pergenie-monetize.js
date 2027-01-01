/* === PERGENIE GOOGLE-PLAY & UPI AUTOPAY STYLE CHECKOUT === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    razorpayKey: '',
    upiId: 'pergenie@ptyes',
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
        description: 'PerGenie Pro Monthly Subscription',
        handler: function(res) {
          localStorage.setItem('pergenie_pro', '1');
          localStorage.setItem('pg_payment_id', res.razorpay_payment_id || 'paid');
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Payment Successful');
        },
        theme: { color: '#7c3aed' }
      });
      rzp.open();
      return;
    }

    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const upiId = PAYMENT_CONFIG.upiId || 'pergenie@ptyes';
    const baseQuery = 'pa=' + encodeURIComponent(upiId) +
                      '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                      '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';
    const universalUpi = 'upi://pay?' + baseQuery;
    const qrApiUrl = 'https://qrserver.com' + encodeURIComponent(universalUpi);

    const apps = [
      { id: 'phonepe', name: 'PhonePe', scheme: 'phonepe://pay?' + baseQuery, bg: '#5f259f', badge: 'पे' },
      { id: 'gpay', name: 'GPay', scheme: 'tez://upi/pay?' + baseQuery, bg: '#1a73e8', badge: 'G' },
      { id: 'paytm', name: 'Paytm', scheme: 'paytmmp://pay?' + baseQuery, bg: '#00baf2', badge: 'Pay' },
      { id: 'navi', name: 'Navi', scheme: 'upi://pay?' + baseQuery, bg: '#16a34a', badge: 'N' },
      { id: 'mobikwik', name: 'MobiKwik', scheme: 'upi://pay?' + baseQuery, bg: '#2563eb', badge: 'M' },
      { id: 'other', name: 'Scan QR / Other UPI', scheme: universalUpi, bg: '#334155', badge: 'QR' }
    ];

    let selectedApp = apps[0];

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(0,0,0,0.85);backdrop-filter:blur(14px);display:flex;align-items:flex-end;justify-content:center;';

    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:24px 24px 0 0;background:#121214;color:#ffffff;padding:18px 18px 24px;border-top:1px solid rgba(255,255,255,0.12);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    modal.appendChild(sheet);
    document.body.appendChild(modal);

    function renderStep1Selector() {
      sheet.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<button type="button" id="pgPayClose1" style="background:transparent;border:none;color:#e4e4e7;font-size:20px;cursor:pointer;padding:2px 6px;">←</button>' +
            '<div>' +
              '<div style="font-size:16px;font-weight:700;">Choose payment method</div>' +
              '<div style="font-size:11.5px;color:#a1a1aa;">PerGenie Pro • ₹' + price + '/month</div>' +
            '</div>' +
          '</div>' +
          '<span style="font-size:15px;font-weight:800;color:#ffffff;">₹' + price + '</span>' +
        '</div>' +

        '<div style="padding:12px 14px;border-radius:14px;background:#1e1e22;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span style="width:28px;height:28px;border-radius:8px;background:' + selectedApp.bg + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;">' + selectedApp.badge + '</span>' +
            '<span style="font-size:13.5px;font-weight:700;">UPI: ' + selectedApp.name + '</span>' +
          '</div>' +
          '<span style="width:20px;height:20px;border-radius:50%;background:#60a5fa;color:#09090b;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
        '</div>' +

        '<div style="font-size:12.5px;font-weight:700;color:#a1a1aa;margin-bottom:10px;">Pay with UPI</div>' +
        '<div style="display:flex;flex-direction:column;gap:4px;margin-bottom:16px;">' +
          apps.map((app, i) =>
            '<button type="button" data-app-idx="' + i + '" class="pg-upi-row" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:10px 8px;border-radius:12px;border:none;background:' + (selectedApp.id === app.id ? 'rgba(255,255,255,0.07)' : 'transparent') + ';color:#fff;cursor:pointer;text-align:left;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<span style="width:34px;height:34px;border-radius:50%;background:' + app.bg + ';display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;">' + app.badge + '</span>' +
                '<span style="font-size:14.5px;font-weight:600;">' + app.name + '</span>' +
              '</div>' +
              '<span style="font-size:12px;color:#71717a;">›</span>' +
            '</button>'
          ).join('') +
        '</div>' +

        '<button type="button" id="pgProceedStep2Btn" style="width:100%;padding:13px;border-radius:12px;border:none;background:#7c3aed;color:#ffffff;font-size:14px;font-weight:800;cursor:pointer;">Continue with ' + selectedApp.name + ' →</button>';

      document.getElementById('pgPayClose1').onclick = () => modal.remove();
      sheet.querySelectorAll('.pg-upi-row').forEach(btn => {
        btn.onclick = () => {
          selectedApp = apps[Number(btn.dataset.appIdx)];
          renderStep2MandateSummary();
        };
      });
      document.getElementById('pgProceedStep2Btn').onclick = () => renderStep2MandateSummary();
    }

    function renderStep2MandateSummary() {
      const todayStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 10);
      const endStr = endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

      sheet.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<button type="button" id="pgBackStep1" style="background:transparent;border:none;color:#e4e4e7;font-size:20px;cursor:pointer;padding:2px 6px;">←</button>' +
            '<span style="font-size:16.5px;font-weight:700;">Subscription &amp; UPI Pay</span>' +
          '</div>' +
          '<button type="button" id="pgCloseStep2" style="background:transparent;border:none;color:#a1a1aa;font-size:18px;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<div style="display:flex;align-items:center;gap:11px;">' +
            '<div style="width:38px;height:38px;border-radius:10px;background:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;">P</div>' +
            '<div>' +
              '<div style="font-size:14.5px;font-weight:700;">PerGenie AI Pro</div>' +
              '<div style="font-size:12px;color:#a1a1aa;">' + upiId + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:18px;font-weight:800;">₹' + price + '</div>' +
        '</div>' +

        '<div style="border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);margin-bottom:14px;">' +
          '<div style="background:#1e1e22;padding:12px 14px;font-size:12.5px;line-height:1.8;color:#d4d4d8;">' +
            '<div style="font-weight:700;color:#fff;margin-bottom:4px;">Plan settings</div>' +
            '<div style="display:flex;justify-content:space-between;"><span style="color:#a1a1aa;">Repeats</span><span>Monthly</span></div>' +
            '<div style="display:flex;justify-content:space-between;"><span style="color:#a1a1aa;">Start Date</span><span>' + todayStr + '</span></div>' +
            '<div style="display:flex;justify-content:space-between;"><span style="color:#a1a1aa;">Valid Until</span><span>' + endStr + '</span></div>' +
          '</div>' +
          '<div style="background:#171738;padding:10px 14px;font-size:12px;color:#c7d2fe;">' +
            '<div style="font-size:10.5px;color:#93c5fd;">Maximum Plan Limit</div>' +
            'Amount up to <strong>₹' + price + '</strong> per billing cycle' +
          '</div>' +
        '</div>' +

        (selectedApp.id === 'other'
          ? '<div style="background:#fff;padding:10px;border-radius:14px;width:170px;height:170px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;"><img src="' + qrApiUrl + '" alt="UPI QR" style="width:150px;height:150px;"/></div>'
          : ''
        ) +

        '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:#1e1e22;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span style="width:28px;height:28px;border-radius:50%;background:' + selectedApp.bg + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">' + selectedApp.badge + '</span>' +
            '<div>' +
              '<div style="font-size:13px;font-weight:700;">' + selectedApp.name + '</div>' +
              '<div style="font-size:10.5px;color:#a1a1aa;">UPI Instant Checkout</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" id="pgChangeAppBtn" style="background:transparent;border:none;color:#a78bfa;font-size:12.5px;font-weight:700;cursor:pointer;">Change</button>' +
        '</div>' +

        '<a href="' + selectedApp.scheme + '" style="display:block;width:100%;padding:13px;border-radius:12px;background:#7c3aed;color:#ffffff;font-size:14.5px;font-weight:800;text-align:center;text-decoration:none;margin-bottom:10px;">Pay ₹' + price + ' with ' + selectedApp.name + '</a>' +

        '<div style="display:flex;gap:6px;">' +
          '<input id="pgUtrInp" type="text" placeholder="Enter 12-digit UTR / Ref ID after payment" style="flex:1;min-width:0;padding:10px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#1e1e22;color:#fff;font-size:12px;outline:none;"/>' +
          '<button type="button" id="pgVerifyUtrBtn" style="padding:10px 13px;border-radius:10px;border:none;background:#22c55e;color:#052e16;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;">Verify</button>' +
        '</div>';

      document.getElementById('pgBackStep1').onclick = () => renderStep1Selector();
      document.getElementById('pgChangeAppBtn').onclick = () => renderStep1Selector();
      document.getElementById('pgCloseStep2').onclick = () => modal.remove();
      document.getElementById('pgVerifyUtrBtn').onclick = () => {
        const utr = (document.getElementById('pgUtrInp').value || '').trim();
        if (utr.length < 10) {
          if (typeof showPgToast === 'function') showPgToast('Invalid UTR', 'Enter valid 12-digit UPI Ref number');
          return;
        }
        localStorage.setItem('pergenie_pro', '1');
        localStorage.setItem('pg_payment_id', 'UPI_' + utr);
        modal.remove();
        if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Welcome to Pro');
      };
    }

    renderStep1Selector();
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
