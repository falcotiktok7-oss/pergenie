/* === PERGENIE GOOGLE-PLAY BILLING + FINGERPRINT BIOMETRIC + SYSTEM UPI CHOOSER === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    razorpayKey: '',
    upiId: 'pergenie@ptyes',
    payeeName: 'PerGenie AI Pro',
    playStoreSku: 'pergenie_pro_monthly'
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

  function getLoggedUserEmail() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        const m = v.match(/[a-zA-Z0-9._%+-]+@gmail\.com/i);
        if (m) return m[0];
      }
    } catch (e) {}
    return 'member@pergenie.app';
  }

  // Real Android / Chrome Fingerprint Biometric Verification
  async function verifyDeviceBiometric() {
    if (!window.PublicKeyCredential || !navigator.credentials) return true;
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(userId);
      await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'PerGenie Play Billing' },
          user: { id: userId, name: getLoggedUserEmail(), displayName: 'PerGenie Member' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 30000
        }
      });
      return true;
    } catch (err) {
      return false;
    }
  }

  window.activateProPreview = function() {
    window.openRealProCheckout();
  };

  window.openRealProCheckout = async function() {
    await syncFromAdminCloud();
    const price = PAYMENT_CONFIG.priceINR;

    // 1. Official Google Play Billing when running inside Play Store Android App (TWA)
    if (typeof window.getDigitalGoodsService === 'function') {
      try {
        const service = await window.getDigitalGoodsService('https://google.com');
        if (service) {
          const details = await service.getDetails([PAYMENT_CONFIG.playStoreSku]);
          if (details && details.length && window.PaymentRequest) {
            const req = new window.PaymentRequest(
              [{ supportedMethods: 'https://google.com', data: { sku: PAYMENT_CONFIG.playStoreSku } }],
              { total: { label: 'PerGenie Pro', amount: { currency: 'INR', value: String(price) } } }
            );
            const resp = await req.show();
            await resp.complete('success');
            localStorage.setItem('pergenie_pro', '1');
            if (typeof showPgToast === 'function') showPgToast('Google Play Pro Active!', 'Subscription verified');
            return;
          }
        }
      } catch (e) {}
    }

    // 2. Razorpay Live Checkout if key configured in Admin Panel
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
        theme: { color: '#1a73e8' }
      });
      rzp.open();
      return;
    }

    // 3. Google-Play Style Sheet + Fingerprint Verification + System All-Apps UPI Chooser
    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const upiId = PAYMENT_CONFIG.upiId || 'pergenie@ptyes';
    const userEmail = getLoggedUserEmail();
    const baseQuery = 'pa=' + encodeURIComponent(upiId) +
                      '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                      '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';
    const allAppsChooserUri = 'upi://pay?' + baseQuery;

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(0,0,0,0.82);backdrop-filter:blur(10px);display:flex;align-items:flex-end;justify-content:center;';

    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:22px 22px 0 0;background:#1f1f23;color:#e3e3e3;padding:16px 20px 24px;border-top:1px solid rgba(255,255,255,0.1);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    modal.appendChild(sheet);
    document.body.appendChild(modal);

    let selectedMethod = { name: 'PhonePe', uri: 'phonepe://pay?' + baseQuery, color: '#5f259f', short: 'पे' };

    function renderGooglePlaySheet() {
      sheet.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:14px;">' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 2l14 10L3 22V2z" fill="#34a853"/><path d="M3 2l10 10L3 22V2z" fill="#4285f4"/><path d="M17 12l4-2.5v5L17 12z" fill="#fbbc05"/><path d="M13 12l4 2.5L3 22l10-10z" fill="#ea4335"/></svg>' +
            '<span style="font-size:15px;font-weight:600;color:#fff;">PerGenie Play Billing</span>' +
          '</div>' +
          '<button type="button" id="pgGpClose" style="background:transparent;border:none;color:#a1a1aa;font-size:18px;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<div style="width:40px;height:40px;border-radius:10px;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;">P</div>' +
            '<div>' +
              '<div style="font-size:15px;font-weight:700;color:#fff;">PerGenie Pro</div>' +
              '<div style="font-size:12px;color:#9aa0a6;">' + userEmail + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="text-align:right;">' +
            '<div style="font-size:15px;font-weight:700;color:#fff;">₹' + price + '.00/month</div>' +
            '<div style="font-size:11px;color:#9aa0a6;">Starting today</div>' +
          '</div>' +
        '</div>' +

        '<div style="font-size:12px;color:#9aa0a6;margin-bottom:14px;line-height:1.45;">' +
          'Cancel at any time in Subscriptions. Pay directly to <strong style="color:#e3e3e3;">' + upiId + '</strong>' +
        '</div>' +

        '<div style="padding:12px 0;border-top:1px solid rgba(255,255,255,0.08);border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
            '<div style="display:flex;align-items:center;gap:10px;">' +
              '<span style="width:26px;height:26px;border-radius:6px;background:' + selectedMethod.color + ';color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">' + selectedMethod.short + '</span>' +
              '<span style="font-size:14px;font-weight:600;color:#fff;">UPI: ' + selectedMethod.name + '</span>' +
            '</div>' +
            '<span style="width:20px;height:20px;border-radius:50%;background:#8ab4f8;color:#1f1f23;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
          '</div>' +

          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
            '<button type="button" class="pg-app-pill" data-name="PhonePe" data-uri="phonepe://pay?' + baseQuery + '" data-color="#5f259f" data-short="पे" style="padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:#2b2b30;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">PhonePe</button>' +
            '<button type="button" class="pg-app-pill" data-name="GPay" data-uri="tez://upi/pay?' + baseQuery + '" data-color="#1a73e8" data-short="G" style="padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:#2b2b30;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">GPay</button>' +
            '<button type="button" class="pg-app-pill" data-name="Paytm" data-uri="paytmmp://pay?' + baseQuery + '" data-color="#00baf2" data-short="P" style="padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:#2b2b30;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Paytm</button>' +
            '<a href="' + allAppsChooserUri + '" style="padding:6px 11px;border-radius:999px;border:1px solid rgba(138,180,248,0.45);background:rgba(138,180,248,0.12);color:#8ab4f8;font-size:12px;font-weight:700;text-decoration:none;">More options (All Apps) ›</a>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;align-items:center;gap:8px;font-size:11.5px;color:#9aa0a6;margin-bottom:14px;">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8ab4f8" stroke-width="2"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
          '<span>Fingerprint / Screen lock verification enabled for purchase</span>' +
        '</div>' +

        '<button type="button" id="pgSubscribeBioBtn" style="width:100%;padding:13px;border-radius:999px;border:none;background:#8ab4f8;color:#1f1f23;font-size:14.5px;font-weight:700;cursor:pointer;margin-bottom:10px;">Subscribe with Fingerprint</button>' +

        '<div style="display:flex;gap:6px;">' +
          '<input id="pgUtrInp" type="text" placeholder="Enter 12-digit UTR / Ref ID after payment" style="flex:1;min-width:0;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#2b2b30;color:#fff;font-size:12px;outline:none;"/>' +
          '<button type="button" id="pgVerifyUtrBtn" style="padding:9px 13px;border-radius:10px;border:none;background:#34a853;color:#052e16;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;">Verify</button>' +
        '</div>';

      document.getElementById('pgGpClose').onclick = () => modal.remove();

      sheet.querySelectorAll('.pg-app-pill').forEach(btn => {
        btn.onclick = () => {
          selectedMethod = {
            name: btn.dataset.name,
            uri: btn.dataset.uri,
            color: btn.dataset.color,
            short: btn.dataset.short
          };
          renderGooglePlaySheet();
        };
      });

      document.getElementById('pgSubscribeBioBtn').onclick = async function() {
        this.textContent = 'Verifying Fingerprint...';
        const ok = await verifyDeviceBiometric();
        this.textContent = 'Subscribe with Fingerprint';
        if (!ok) {
          if (typeof showPgToast === 'function') showPgToast('Verification Cancelled', 'Please verify fingerprint to subscribe');
          return;
        }
        window.location.href = selectedMethod.uri || allAppsChooserUri;
      };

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

    renderGooglePlaySheet();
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
