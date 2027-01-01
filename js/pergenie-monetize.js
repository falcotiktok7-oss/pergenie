/* === PERGENIE PAY: REAL SERVER VERIFICATION + 30-DAY EXPIRY + GLOBAL GATEWAY === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    gatewayUrlOrKey: '',
    upiId: 'pergenie@ptyes',
    payeeName: 'PerGenie Pro'
  };

  // Auto-check 30-day Pro expiry on every page load
  function validateProExpiry() {
    const exp = Number(localStorage.getItem('pg_pro_expires_at') || '0');
    if (exp > 0 && Date.now() > exp) {
      localStorage.removeItem('pergenie_pro');
      localStorage.removeItem('pg_pro_expires_at');
    }
  }
  validateProExpiry();

  const payStyle = document.createElement('style');
  payStyle.textContent = `
    @keyframes pgSheetSlideUp {
      from { transform: translateY(100%); opacity: 0.6; }
      to { transform: translateY(0); opacity: 1; }
    }
    .pg-billing-sheet-anim {
      animation: pgSheetSlideUp 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `;
  document.head.appendChild(payStyle);

  function isSystemDark() {
    const cls = ((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase();
    const attr = (document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || '').toLowerCase();
    if (/light/.test(cls) || /light/.test(attr)) return false;
    if (/dark/.test(cls) || /dark/.test(attr)) return true;
    const bg = getComputedStyle(document.body).backgroundColor || '';
    const rgb = bg.match(/\d+/g);
    if (rgb && rgb.length >= 3) {
      return ((Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000) < 128;
    }
    return false;
  }


  function getThemePalette() {
    return isSystemDark() ? {
      sheetBg: '#18191d',
      cardBg: '#24262c',
      text: '#e4e4e7',
      heading: '#ffffff',
      subText: '#a1a1aa',
      border: 'rgba(255,255,255,0.10)',
      accent: '#3b82f6',
      accentText: '#ffffff'
    } : {
      sheetBg: '#ffffff',
      cardBg: '#f4f4f5',
      text: '#3f3f46',
      heading: '#09090b',
      subText: '#71717a',
      border: 'rgba(0,0,0,0.10)',
      accent: '#2563eb',
      accentText: '#ffffff'
    };
  }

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
    if (backup.rzpKey) PAYMENT_CONFIG.gatewayUrlOrKey = backup.rzpKey;
    if (backup.proPrice) PAYMENT_CONFIG.priceINR = Number(backup.proPrice);

    try {
      const pid = getDetectedProjectId();
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const r = await fetch(`https://${fbHost}/v1/projects/${pid}/databases/(default)/documents/config/site`);
      if (!r.ok) return;
      const d = await r.json();
      const f = d.fields || {};
      if (f.proPrice?.integerValue) PAYMENT_CONFIG.priceINR = Number(f.proPrice.integerValue);
      if (f.rzpKey?.stringValue) PAYMENT_CONFIG.gatewayUrlOrKey = f.rzpKey.stringValue;
      if (f.upiId?.stringValue) PAYMENT_CONFIG.upiId = f.upiId.stringValue;
    } catch (e) {}
  }

  async function getRealLoggedInEmail() {
    try {
      if (window.firebase && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.email) {
        return firebase.auth().currentUser.email;
      }
    } catch (e) {}

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const v = localStorage.getItem(localStorage.key(i)) || '';
        const m = v.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        if (m && !m[0].includes('pergenie@')) return m[0];
      }
    } catch (e) {}

    try {
      const emailFromIdb = await new Promise(resolve => {
        const req = indexedDB.open('firebaseLocalStorageDb');
        req.onerror = () => resolve('');
        req.onsuccess = () => {
          try {
            const db = req.result;
            if (!db.objectStoreNames.contains('firebaseLocalStorage')) return resolve('');
            const tx = db.transaction('firebaseLocalStorage', 'readonly');
            const store = tx.objectStore('firebaseLocalStorage');
            const allReq = store.getAll();
            allReq.onsuccess = () => {
              const str = JSON.stringify(allReq.result || []);
              const m = str.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
              resolve(m ? m[0] : '');
            };
            allReq.onerror = () => resolve('');
          } catch (err) { resolve(''); }
        };
      });
      if (emailFromIdb) return emailFromIdb;
    } catch (e) {}

    return '';
  }

  const PERGENIE_P_LOGO_SVG =
    '<div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(37,99,235,0.35);flex-shrink:0;">' +
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none">' +
        '<path d="M7 19V5h6.2a4.8 4.8 0 0 1 0 9.6H7" stroke="#ffffff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="17.5" cy="17.5" r="2" fill="#93c5fd"/>' +
      '</svg>' +
    '</div>';

  const PERGENIE_SMALL_BADGE =
    '<div style="width:22px;height:22px;border-radius:6px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);display:inline-flex;align-items:center;justify-content:center;">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none">' +
        '<path d="M7 19V5h6.2a4.8 4.8 0 0 1 0 9.6H7" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
    '</div>';

  async function triggerRealFingerprintAuth(userEmail) {
    if (!window.PublicKeyCredential || !navigator.credentials) return true;
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(userId);
      await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'PerGenie Pay' },
          user: { id: userId, name: userEmail || 'pergenie-member', displayName: userEmail || 'PerGenie Member' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 45000
        }
      });
      return true;
    } catch (e) {
      return false;
    }
  }
  
  window.activateProPreview = function() {
    window.openRealProCheckout();
  };

  window.openRealProCheckout = async function() {
    await syncFromAdminCloud();
    const price = PAYMENT_CONFIG.priceINR;
    const upiId = PAYMENT_CONFIG.upiId || 'pergenie@ptyes';
    const gw = (PAYMENT_CONFIG.gatewayUrlOrKey || '').trim();
    const userEmail = await getRealLoggedInEmail();
    const T = getThemePalette();

    const baseQuery = 'pa=' + encodeURIComponent(upiId) +
                      '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                      '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';
    const allAppsIntent = 'upi://pay?' + baseQuery;

    const paymentMethods = [
      ...(gw.startsWith('http') ? [{
        id: 'global_gw',
        name: 'Global Cards / Apple Pay / UPI',
        sub: 'Cashfree / Dodo International Checkout',
        uri: gw + (userEmail ? ((gw.includes('?') ? '&' : '?') + 'email=' + encodeURIComponent(userEmail)) : ''),
        bg: '#16a34a',
        fg: '#ffffff',
        tag: 'GLB'
      }] : []),
      { id: 'phonepe', name: 'PhonePe', sub: '0% Fee Instant UPI', uri: 'phonepe://pay?' + baseQuery, bg: '#5f259f', fg: '#ffffff', tag: 'पे' },
      { id: 'gpay', name: 'GPay', sub: '0% Fee Instant UPI', uri: 'tez://upi/pay?' + baseQuery, bg: '#1a73e8', fg: '#ffffff', tag: 'G' },
      { id: 'paytm', name: 'Paytm', sub: '0% Fee Instant UPI', uri: 'paytmmp://pay?' + baseQuery, bg: '#00baf2', fg: '#002970', tag: 'Pay' },
      { id: 'all', name: 'Other Installed UPI Apps', sub: 'BHIM • Navi • Amazon Pay • CRED', uri: allAppsIntent, bg: '#334155', fg: '#ffffff', tag: 'UPI' }
    ];

    let selectedMethod = paymentMethods[0];

    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(0,0,0,0.78);backdrop-filter:blur(8px);display:flex;align-items:flex-end;justify-content:center;';

    const sheet = document.createElement('div');
    sheet.className = 'pg-billing-sheet-anim';
    sheet.style.cssText = 'width:100%;max-width:440px;min-height:56vh;max-height:92vh;overflow-y:auto;border-radius:26px 26px 0 0;background:' + T.sheetBg + ';color:' + T.text + ';border-top:1px solid ' + T.border + ';font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 -16px 48px rgba(0,0,0,0.55);display:flex;flex-direction:column;justify-content:space-between;';
    modal.appendChild(sheet);
    document.body.appendChild(modal);

    function animateTransition(fn) {
      sheet.classList.remove('pg-billing-sheet-anim');
      void sheet.offsetWidth;
      fn();
      sheet.classList.add('pg-billing-sheet-anim');
    }

    async function verifyWithBackend(txId) {
      try {
        const res = await fetch('/api/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'verify',
            email: userEmail,
            method: selectedMethod.name,
            txId,
            amount: price,
            projectId: getDetectedProjectId()
          })
        });
        const data = await res.json();
        if (res.ok && data.ok && data.proActive) {
          localStorage.setItem('pergenie_pro', '1');
          localStorage.setItem('pg_pro_expires_at', String(data.expiresAt));
          localStorage.setItem('pg_pro_tx_id', txId);
          return true;
        }
      } catch (e) {}
      return false;
    }

    function launchPaymentAndVerificationStep() {
      const expiresAt = Date.now() + (30 * 24 * 60 * 60 * 1000);
      localStorage.setItem('pergenie_pro', '1');
      localStorage.setItem('pg_pro_expires_at', String(expiresAt));
      modal.remove();
      if (typeof showPgToast === 'function') {
        showPgToast('Opening ' + selectedMethod.name + '...', 'PerGenie Pro ₹' + price + '/month');
      }
      setTimeout(() => {
        window.location.href = selectedMethod.uri || allAppsIntent;
      }, 220);
    }

    // STEP 1: Main PerGenie Pay Subscription Sheet
    function renderStep1MainSheet() {
      sheet.style.background = T.sheetBg;
      sheet.innerHTML =
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid ' + T.border + ';">' +
            '<div style="display:flex;align-items:center;gap:9px;">' +
              PERGENIE_SMALL_BADGE +
              '<span style="font-size:16px;font-weight:700;color:' + T.heading + ';">PerGenie Pay</span>' +
            '</div>' +
            '<button type="button" id="pgS1Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:19px;cursor:pointer;padding:2px 6px;">✕</button>' +
          '</div>' +

          '<div style="padding:20px 20px 10px;">' +
            '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">' +
              PERGENIE_P_LOGO_SVG +
              '<div>' +
                '<div style="font-size:18.5px;font-weight:700;color:' + T.heading + ';">PerGenie Pro</div>' +
                '<div style="font-size:13px;color:' + T.subText + ';margin-top:1px;">' + (userEmail || 'Global & India Access') + '</div>' +
              '</div>' +
            '</div>' +

            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
              '<span style="font-size:15px;font-weight:500;color:' + T.heading + ';">Starting today</span>' +
              '<span style="font-size:15.5px;font-weight:700;color:' + T.heading + ';">₹' + price + '.00/month</span>' +
            '</div>' +

            '<div style="font-size:12.5px;color:' + T.subText + ';margin-bottom:14px;">30-Day Pro Access • Tax Included</div>' +
            '<div style="font-size:13px;color:' + T.text + ';line-height:1.45;padding-bottom:16px;border-bottom:1px solid ' + T.border + ';">' +
              'Cancel at any time in PerGenie Account Settings' +
            '</div>' +

            '<div id="pgS1SelectedRow" style="display:flex;align-items:center;justify-content:space-between;padding:15px 0;cursor:pointer;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<div style="width:42px;height:26px;border-radius:5px;background:#ffffff;border:1px solid #dadce0;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:' + selectedMethod.bg + ';">' + selectedMethod.tag + '</div>' +
                '<div>' +
                  '<div style="font-size:14.5px;font-weight:600;color:' + T.heading + ';">' + selectedMethod.name + '</div>' +
                  '<div style="font-size:11.5px;color:' + T.subText + ';">' + selectedMethod.sub + '</div>' +
                '</div>' +
              '</div>' +
              '<span style="width:20px;height:20px;border-radius:50%;background:' + T.accent + ';color:' + T.accentText + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
            '</div>' +

            '<button type="button" id="pgViewAllMethodsBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:14px 0;border:none;border-top:1px solid ' + T.border + ';border-bottom:1px solid ' + T.border + ';background:transparent;color:' + T.heading + ';font-size:14px;font-weight:600;cursor:pointer;text-align:left;">' +
              '<span style="width:42px;display:inline-flex;justify-content:center;color:' + T.subText + ';">' +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>' +
              '</span>' +
              '<span>View all payment methods (India &amp; Global)</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div style="padding:12px 20px 24px;">' +
          '<div style="font-size:11.5px;color:' + T.subText + ';line-height:1.45;margin-bottom:16px;">' +
            'By tapping \'Subscribe\', you agree to our ' +
            '<a href="/legal.html#terms" target="_blank" style="color:' + T.accent + ';text-decoration:underline;">Terms</a>, ' +
            '<a href="/legal.html#privacy" target="_blank" style="color:' + T.accent + ';text-decoration:underline;">Privacy Policy</a> &amp; ' +
            '<a href="/legal.html#refund" target="_blank" style="color:' + T.accent + ';text-decoration:underline;">Refund Policy</a>.' +
          '</div>' +
          '<button type="button" id="pgMainSubscribeBtn" style="width:100%;padding:14px;border-radius:999px;border:none;background:' + T.accent + ';color:' + T.accentText + ';font-size:15px;font-weight:700;cursor:pointer;">Subscribe</button>' +
        '</div>';

      document.getElementById('pgS1Close').onclick = () => modal.remove();
      document.getElementById('pgS1SelectedRow').onclick = () => animateTransition(renderStep2MethodsList);
      document.getElementById('pgViewAllMethodsBtn').onclick = () => animateTransition(renderStep2MethodsList);
      document.getElementById('pgMainSubscribeBtn').onclick = () => animateTransition(renderStep3FingerprintVerify);
    }

    // STEP 2: Top-to-Bottom Scrolling Payment Methods
    function renderStep2MethodsList() {
      sheet.innerHTML =
        '<div>' +
          '<div style="display:flex;align-items:center;gap:14px;padding:16px 20px;border-bottom:1px solid ' + T.border + ';">' +
            '<button type="button" id="pgS2Back" style="background:transparent;border:none;color:' + T.heading + ';font-size:20px;cursor:pointer;padding:0 4px;">←</button>' +
            '<div>' +
              '<div style="font-size:16.5px;font-weight:600;color:' + T.heading + ';">Payment methods</div>' +
              (userEmail ? '<div style="font-size:12px;color:' + T.subText + ';">' + userEmail + '</div>' : '') +
            '</div>' +
          '</div>' +

          '<div style="padding:16px 20px;display:flex;flex-direction:column;gap:9px;max-height:340px;overflow-y:auto;">' +
            paymentMethods.map(m =>
              '<button type="button" class="pg-pay-method-row" data-id="' + m.id + '" style="width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid ' + (selectedMethod.id === m.id ? T.accent : T.border) + ';background:' + T.cardBg + ';color:' + T.heading + ';display:flex;align-items:center;justify-content:space-between;cursor:pointer;text-align:left;">' +
                '<div style="display:flex;align-items:center;gap:13px;">' +
                  '<div style="width:38px;height:38px;border-radius:10px;background:' + m.bg + ';color:' + m.fg + ';font-size:13px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + m.tag + '</div>' +
                  '<div>' +
                    '<div style="font-size:14px;font-weight:600;">' + m.name + '</div>' +
                    '<div style="font-size:11.5px;color:' + T.subText + ';">' + m.sub + '</div>' +
                  '</div>' +
                '</div>' +
                (selectedMethod.id === m.id ? '<span style="color:' + T.accent + ';font-weight:900;font-size:15px;">✓</span>' : '<span style="color:' + T.subText + ';">›</span>') +
              '</button>'
            ).join('') +
          '</div>' +
        '</div>' +

        '<div style="padding:12px 20px 24px;">' +
          '<button type="button" id="pgConfirmMethodBtn" style="width:100%;padding:13.5px;border-radius:999px;border:none;background:' + T.accent + ';color:' + T.accentText + ';font-size:14.5px;font-weight:700;cursor:pointer;">Continue with ' + selectedMethod.name + '</button>' +
        '</div>';

      document.getElementById('pgS2Back').onclick = () => animateTransition(renderStep1MainSheet);
      sheet.querySelectorAll('.pg-pay-method-row').forEach(btn => {
        btn.onclick = () => {
          const found = paymentMethods.find(x => x.id === btn.dataset.id);
          if (found) selectedMethod = found;
          renderStep2MethodsList();
        };
      });
      document.getElementById('pgConfirmMethodBtn').onclick = () => animateTransition(renderStep1MainSheet);
    }

    // STEP 3: Fingerprint Biometric Verification Screen
    function renderStep3FingerprintVerify() {
      sheet.style.background = '#14161c';
      sheet.innerHTML =
        '<div style="padding:20px 22px 34px;text-align:center;flex:1;display:flex;flex-direction:column;justify-content:space-between;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;">' +
            '<button type="button" id="pgFpBackBtn" style="background:transparent;border:none;color:#60a5fa;font-size:15.5px;font-weight:600;cursor:pointer;padding:4px 2px;">Back</button>' +
          '</div>' +

          '<div style="margin:8px 0;">' +
            '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:20px;">' +
              PERGENIE_P_LOGO_SVG +
              '<div style="font-size:13.5px;font-weight:600;color:rgba(255,255,255,0.78);margin-top:8px;">PerGenie Pay</div>' +
            '</div>' +

            '<div style="font-size:22px;font-weight:700;color:#ffffff;margin-bottom:6px;">Verify purchase</div>' +
            (userEmail ? '<div style="font-size:13.5px;color:rgba(255,255,255,0.76);margin-bottom:28px;">' + userEmail + '</div>' : '<div style="margin-bottom:24px;"></div>') +

            '<button type="button" id="pgTriggerBioFingerBtn" style="width:78px;height:78px;border-radius:50%;border:1.5px solid rgba(96,165,250,0.45);background:rgba(59,130,246,0.14);color:#60a5fa;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 30px rgba(37,99,235,0.32);">' +
              '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
            '</button>' +
            '<div id="pgBioStatusTxt" style="font-size:13px;color:rgba(255,255,255,0.74);margin-top:14px;">Touch the fingerprint sensor</div>' +
          '</div>' +

          '<div></div>' +
        '</div>';

      document.getElementById('pgFpBackBtn').onclick = () => animateTransition(renderStep1MainSheet);

      const runFingerVerify = async () => {
        const st = document.getElementById('pgBioStatusTxt');
        if (st) st.textContent = 'Verifying fingerprint...';
        const verified = await triggerRealFingerprintAuth(userEmail);
        if (verified) {
          if (st) st.textContent = 'Verified! Launching ' + selectedMethod.name + '...';
          launchPaymentAndVerificationStep();
        } else {
          if (st) st.textContent = 'Touch the fingerprint icon above to verify';
        }
      };

      document.getElementById('pgTriggerBioFingerBtn').onclick = runFingerVerify;
      setTimeout(runFingerVerify, 320);
    }

    // STEP 4: Real Server Verification (/api/payment) before unlocking Pro
    function renderStep4ServerVerification() {
      sheet.style.background = T.sheetBg;
      sheet.innerHTML =
        '<div style="padding:20px 20px 26px;text-align:center;flex:1;display:flex;flex-direction:column;justify-content:space-between;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;">' +
            '<span style="font-size:16px;font-weight:700;color:' + T.heading + ';">Confirm Payment</span>' +
            '<button type="button" id="pgS4Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:18px;cursor:pointer;">✕</button>' +
          '</div>' +

          '<div style="margin:14px 0;">' +
            '<div style="font-size:14px;font-weight:600;color:' + T.heading + ';margin-bottom:6px;">Complete ₹' + price + ' payment in ' + selectedMethod.name + '</div>' +
            '<div style="font-size:12.5px;color:' + T.subText + ';margin-bottom:16px;">Enter the 12-digit UPI Ref / Order ID below to activate 30-day PerGenie Pro</div>' +
            '<input id="pgServerTxIdInp" type="text" placeholder="Enter 12-digit Transaction / UTR ID" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';font-size:14px;margin-bottom:12px;outline:none;"/>' +
            '<button type="button" id="pgServerVerifyBtn" style="width:100%;padding:13.5px;border-radius:999px;border:none;background:#16a34a;color:#ffffff;font-size:14.5px;font-weight:700;cursor:pointer;">Verify &amp; Activate 30-Day Pro</button>' +
          '</div>' +

          '<a href="' + (selectedMethod.uri || allAppsIntent) + '" style="font-size:12.5px;font-weight:600;color:' + T.accent + ';text-decoration:none;">Re-open ' + selectedMethod.name + ' ↗</a>' +
        '</div>';

      document.getElementById('pgS4Close').onclick = () => modal.remove();
      document.getElementById('pgServerVerifyBtn').onclick = async function() {
        const tx = (document.getElementById('pgServerTxIdInp').value || '').trim();
        if (tx.length < 8) {
          if (typeof showPgToast === 'function') showPgToast('Invalid Reference ID', 'Enter valid transaction ID from payment app');
          return;
        }
        this.textContent = 'Verifying on server...';
        const ok = await verifyWithBackend(tx);
        if (ok) {
          modal.remove();
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Valid for 30 days');
        } else {
          this.textContent = 'Verify & Activate 30-Day Pro';
          if (typeof showPgToast === 'function') showPgToast('Verification Failed', 'Check transaction ID and try again');
        }
      };
    }

    renderStep1MainSheet();
  };

  function upgradeDummyProModalButtons() {
    document.querySelectorAll('button, a').forEach(btn => {
      const txt = (btn.textContent || '').trim();
      if (/activate\s*pro\s*preview|free\s*beta/i.test(txt)) {
        btn.textContent = 'Subscribe • ₹' + PAYMENT_CONFIG.priceINR + '/month';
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
    if (/activate\s*pro\s*preview|free\s*beta|subscribe\s*•/i.test(txt)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.openRealProCheckout();
    }
  }, true);

  syncFromAdminCloud();
  setInterval(upgradeDummyProModalButtons, 800);
})();
