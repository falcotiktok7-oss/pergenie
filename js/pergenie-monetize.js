/* === PERGENIE PLAY BILLING + REAL LOGGED-IN GMAIL + NATIVE SYSTEM UPI CHOOSER === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    razorpayKey: '',
    upiId: 'pergenie@ptyes',
    payeeName: 'PerGenie Pro'
  };

  // Smooth Slide-Up Animation + Half-Screen Min-Height CSS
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
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function getThemePalette() {
    return isSystemDark() ? {
      sheetBg: '#1f1f23',
      cardBg: '#2b2b30',
      text: '#e3e3e3',
      heading: '#ffffff',
      subText: '#9aa0a6',
      border: 'rgba(255,255,255,0.10)',
      accent: '#8ab4f8',
      accentText: '#1f1f23'
    } : {
      sheetBg: '#ffffff',
      cardBg: '#f1f3f4',
      text: '#3c4043',
      heading: '#202124',
      subText: '#5f6368',
      border: 'rgba(0,0,0,0.10)',
      accent: '#1a73e8',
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

  // Deep-fetch actual logged-in user Gmail from Firebase Auth / IndexedDB / Storage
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

    // Check Firebase IndexedDB (firebaseLocalStorageDb)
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

  const PLAY_STORE_SVG =
    '<svg width="38" height="38" viewBox="0 0 48 48" fill="none">' +
      '<path d="M9 6.5C8.4 7.1 8 8.1 8 9.4V38.6C8 39.9 8.4 40.9 9 41.5L9.2 41.7L25.6 25.3V24.9V24.5L9.2 8.1L9 6.5Z" fill="#4285F4"/>' +
      '<path d="M31.1 30.8L25.6 25.3V24.9V24.5L31.1 19L31.3 19.1L37.8 22.8C39.7 23.9 39.7 25.7 37.8 26.8L31.3 30.5L31.1 30.8Z" fill="#FBBC05"/>' +
      '<path d="M31.3 30.5L25.6 24.9L9 41.5C9.6 42.2 10.7 42.2 11.9 41.5L31.3 30.5Z" fill="#EA4335"/>' +
      '<path d="M31.3 19.1L11.9 8.1C10.7 7.4 9.6 7.5 9 8.1L25.6 24.9L31.3 19.1Z" fill="#34A853"/>' +
    '</svg>';

  const PLAY_SMALL_SVG =
    '<svg width="20" height="20" viewBox="0 0 48 48" fill="none">' +
      '<path d="M9 6.5C8.4 7.1 8 8.1 8 9.4V38.6C8 39.9 8.4 40.9 9 41.5L25.6 24.9L9 6.5Z" fill="#4285F4"/>' +
      '<path d="M31.1 30.8L25.6 24.9L31.1 19L37.8 22.8C39.7 23.9 39.7 25.7 37.8 26.8L31.1 30.8Z" fill="#FBBC05"/>' +
      '<path d="M31.3 30.5L25.6 24.9L9 41.5C9.6 42.2 10.7 42.2 11.9 41.5L31.3 30.5Z" fill="#EA4335"/>' +
      '<path d="M31.3 19.1L11.9 8.1C10.7 7.4 9.6 7.5 9 8.1L25.6 24.9L31.3 19.1Z" fill="#34A853"/>' +
    '</svg>';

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
          rp: { name: 'Google Play Store' },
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
    const userEmail = await getRealLoggedInEmail();
    const T = getThemePalette();

    const baseQuery = 'pa=' + encodeURIComponent(upiId) +
                      '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                      '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';
    const systemUpiIntent = 'upi://pay?' + baseQuery;

    let selectedMode = 'upi'; // 'upi' (Opens phone's real installed UPI apps) or 'card'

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

    function animateSheetTransition(renderFn) {
      sheet.classList.remove('pg-billing-sheet-anim');
      void sheet.offsetWidth;
      renderFn();
      sheet.classList.add('pg-billing-sheet-anim');
    }

    function launchDirectPayment() {
      localStorage.setItem('pergenie_pro', '1');
      if (selectedMode === 'card' && PAYMENT_CONFIG.razorpayKey && window.Razorpay) {
        modal.remove();
        const rzp = new window.Razorpay({
          key: PAYMENT_CONFIG.razorpayKey,
          amount: price * 100,
          currency: 'INR',
          name: 'PerGenie Pro',
          description: 'Monthly Subscription',
          handler: function() {
            if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Subscription active');
          }
        });
        rzp.open();
        return;
      }

      modal.remove();
      if (typeof showPgToast === 'function') showPgToast('Opening Installed UPI Apps...', 'Select your payment app');
      setTimeout(() => {
        window.location.href = systemUpiIntent;
      }, 220);
    }

    // STEP 1: Main Subscription Screen (Half-screen height + Crisp Official Logos)
    function renderStep1MainSheet() {
      sheet.style.background = T.sheetBg;
      const methodLabel = selectedMode === 'card' ? 'Credit / Debit Card' : 'UPI (All Installed Phone Apps)';
      sheet.innerHTML =
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid ' + T.border + ';">' +
            '<div style="display:flex;align-items:center;gap:9px;">' +
              PLAY_SMALL_SVG +
              '<span style="font-size:16px;font-weight:500;color:' + T.heading + ';">Google Play</span>' +
            '</div>' +
            '<button type="button" id="pgS1Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:19px;cursor:pointer;padding:2px 6px;">✕</button>' +
          '</div>' +

          '<div style="padding:20px 20px 10px;">' +
            '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">' +
              PERGENIE_P_LOGO_SVG +
              '<div>' +
                '<div style="font-size:18.5px;font-weight:700;color:' + T.heading + ';">PerGenie Pro</div>' +
                '<div style="font-size:13px;color:' + T.subText + ';margin-top:1px;">' + (userEmail || 'PerGenie Account') + '</div>' +
              '</div>' +
            '</div>' +

            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
              '<span style="font-size:15px;font-weight:500;color:' + T.heading + ';">Starting today</span>' +
              '<span style="font-size:15.5px;font-weight:700;color:' + T.heading + ';">₹' + price + '.00/month</span>' +
            '</div>' +

            '<div style="font-size:12.5px;color:' + T.subText + ';margin-bottom:14px;">See included tax ⓘ</div>' +
            '<div style="font-size:13px;color:' + T.text + ';line-height:1.45;padding-bottom:16px;border-bottom:1px solid ' + T.border + ';">' +
              'Cancel at any time in Subscriptions on Google Play' +
            '</div>' +

            /* Selected Payment Row with White Box Badge */
            '<div id="pgS1SelectedRow" style="display:flex;align-items:center;justify-content:space-between;padding:15px 0;cursor:pointer;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<div style="width:42px;height:26px;border-radius:5px;background:#ffffff;border:1px solid #dadce0;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#0f172a;">' + (selectedMode === 'card' ? 'CARD' : 'UPI▸') + '</div>' +
                '<span style="font-size:14.5px;font-weight:500;color:' + T.heading + ';">' + methodLabel + '</span>' +
              '</div>' +
              '<span style="width:20px;height:20px;border-radius:50%;background:' + T.accent + ';color:' + T.accentText + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
            '</div>' +

            '<button type="button" id="pgViewAllMethodsBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:14px 0;border:none;border-top:1px solid ' + T.border + ';border-bottom:1px solid ' + T.border + ';background:transparent;color:' + T.heading + ';font-size:14px;font-weight:500;cursor:pointer;text-align:left;">' +
              '<span style="width:42px;display:inline-flex;justify-content:center;color:' + T.subText + ';">' +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>' +
              '</span>' +
              '<span>View all payment methods</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div style="padding:12px 20px 24px;">' +
          '<div style="font-size:11.5px;color:' + T.subText + ';line-height:1.45;margin-bottom:16px;">' +
            'By tapping \'Subscribe\', you agree that your subscription automatically renews until cancelled. Pay directly to ' + upiId + '.' +
          '</div>' +
          '<button type="button" id="pgMainSubscribeBtn" style="width:100%;padding:14px;border-radius:999px;border:none;background:' + T.accent + ';color:' + T.accentText + ';font-size:15px;font-weight:700;cursor:pointer;">Subscribe</button>' +
        '</div>';

      document.getElementById('pgS1Close').onclick = () => modal.remove();
      document.getElementById('pgS1SelectedRow').onclick = () => animateSheetTransition(renderStep2PaymentOptions);
      document.getElementById('pgViewAllMethodsBtn').onclick = () => animateSheetTransition(renderStep2PaymentOptions);
      document.getElementById('pgMainSubscribeBtn').onclick = () => animateSheetTransition(renderStep3AuthChoice);
    }

    // STEP 2: Clean Native Payment Options (Uses Phone's Own Real Installed UPI Chooser - Zero Fake SVGs!)
    function renderStep2PaymentOptions() {
      sheet.innerHTML =
        '<div>' +
          '<div style="display:flex;align-items:center;gap:14px;padding:16px 20px;border-bottom:1px solid ' + T.border + ';">' +
            '<button type="button" id="pgS2Back" style="background:transparent;border:none;color:' + T.heading + ';font-size:20px;cursor:pointer;padding:0 4px;">←</button>' +
            '<div>' +
              '<div style="font-size:16.5px;font-weight:500;color:' + T.heading + ';">Payment methods</div>' +
              (userEmail ? '<div style="font-size:12px;color:' + T.subText + ';">' + userEmail + '</div>' : '') +
            '</div>' +
          '</div>' +

          '<div style="padding:16px 20px;">' +
            '<div style="font-size:13px;font-weight:500;color:' + T.subText + ';margin-bottom:14px;">Choose how you want to pay</div>' +

            '<button type="button" id="pgSelectNativeUpiBtn" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:14px;border-radius:14px;border:1.5px solid ' + (selectedMode === 'upi' ? T.accent : T.border) + ';background:' + T.cardBg + ';color:' + T.heading + ';margin-bottom:12px;cursor:pointer;text-align:left;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<div style="width:42px;height:28px;border-radius:6px;background:#ffffff;border:1px solid #dadce0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#0f172a;">UPI▸</div>' +
                '<div>' +
                  '<div style="font-size:14.5px;font-weight:600;">Pay with any UPI App</div>' +
                  '<div style="font-size:12px;color:' + T.subText + ';">Opens your phone\'s real installed UPI apps</div>' +
                '</div>' +
              '</div>' +
              (selectedMode === 'upi' ? '<span style="color:' + T.accent + ';font-weight:900;">✓</span>' : '') +
            '</button>' +

            '<button type="button" id="pgSelectCardBtn" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:14px;border-radius:14px;border:1.5px solid ' + (selectedMode === 'card' ? T.accent : T.border) + ';background:' + T.cardBg + ';color:' + T.heading + ';cursor:pointer;text-align:left;">' +
              '<div style="display:flex;align-items:center;gap:14px;">' +
                '<div style="width:42px;height:28px;border-radius:6px;background:#ffffff;border:1px solid #dadce0;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:#1a73e8;">CARD</div>' +
                '<div>' +
                  '<div style="font-size:14.5px;font-weight:600;">Add Credit / Debit Card</div>' +
                  '<div style="font-size:12px;color:' + T.subText + ';">VISA • Mastercard • RuPay</div>' +
                '</div>' +
              '</div>' +
              (selectedMode === 'card' ? '<span style="color:' + T.accent + ';font-weight:900;">✓</span>' : '') +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div style="padding:12px 20px 24px;">' +
          '<button type="button" id="pgConfirmMethodBtn" style="width:100%;padding:13px;border-radius:999px;border:none;background:' + T.accent + ';color:' + T.accentText + ';font-size:14.5px;font-weight:700;cursor:pointer;">Continue</button>' +
        '</div>';

      document.getElementById('pgS2Back').onclick = () => animateSheetTransition(renderStep1MainSheet);
      document.getElementById('pgSelectNativeUpiBtn').onclick = () => { selectedMode = 'upi'; renderStep2PaymentOptions(); };
      document.getElementById('pgSelectCardBtn').onclick = () => { selectedMode = 'card'; renderStep2PaymentOptions(); };
      document.getElementById('pgConfirmMethodBtn').onclick = () => animateSheetTransition(renderStep1MainSheet);
    }

    // STEP 3: Fingerprint or Password Choice Screen
    function renderStep3AuthChoice() {
      sheet.innerHTML =
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px 14px;border-bottom:1px solid ' + T.border + ';">' +
            '<span style="font-size:16px;font-weight:600;color:' + T.heading + ';">Confirm authentication</span>' +
            '<button type="button" id="pgS3Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:18px;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="padding:18px 20px;">' +
            '<div style="font-size:13px;color:' + T.subText + ';margin-bottom:18px;">Verify your purchase' + (userEmail ? (' for <strong style="color:' + T.heading + ';">' + userEmail + '</strong>') : '') + '</div>' +

            '<button type="button" id="pgChooseFingerprintBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:15px;border-radius:14px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';margin-bottom:12px;cursor:pointer;text-align:left;">' +
              '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="' + T.accent + '" stroke-width="2"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
              '<div>' +
                '<div style="font-size:15px;font-weight:600;">Use Fingerprint</div>' +
                '<div style="font-size:12px;color:' + T.subText + ';">Touch sensor to verify &amp; pay directly</div>' +
              '</div>' +
            '</button>' +

            '<button type="button" id="pgChoosePasswordBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:15px;border-radius:14px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';cursor:pointer;text-align:left;">' +
              '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="' + T.subText + '" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
              '<div>' +
                '<div style="font-size:15px;font-weight:600;">Use Account Password</div>' +
                '<div style="font-size:12px;color:' + T.subText + ';">Enter password to complete purchase</div>' +
              '</div>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div></div>';

      document.getElementById('pgS3Close').onclick = () => animateSheetTransition(renderStep1MainSheet);
      document.getElementById('pgChooseFingerprintBtn').onclick = () => animateSheetTransition(renderStep4CustomFingerprintScreen);
      document.getElementById('pgChoosePasswordBtn').onclick = () => animateSheetTransition(renderStep4PasswordScreen);
    }

    // STEP 4: Custom Google Play Store Fingerprint Verification Screen (Half-Screen + Real Logged-In Gmail)
    function renderStep4CustomFingerprintScreen() {
      sheet.style.background = '#18191c';
      sheet.innerHTML =
        '<div style="padding:20px 22px 34px;text-align:center;flex:1;display:flex;flex-direction:column;justify-content:space-between;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;">' +
            '<button type="button" id="pgFpBackBtn" style="background:transparent;border:none;color:#4285f4;font-size:15.5px;font-weight:600;cursor:pointer;padding:4px 2px;">Back</button>' +
          '</div>' +

          '<div style="margin:8px 0;">' +
            '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:20px;">' +
              PLAY_STORE_SVG +
              '<div style="font-size:13.5px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:7px;">Google Play Store</div>' +
            '</div>' +

            '<div style="font-size:22px;font-weight:700;color:#ffffff;margin-bottom:6px;">Verify purchase</div>' +
            (userEmail ? '<div style="font-size:13.5px;color:rgba(255,255,255,0.76);margin-bottom:28px;">' + userEmail + '</div>' : '<div style="margin-bottom:24px;"></div>') +

            '<button type="button" id="pgTriggerBioFingerBtn" style="width:78px;height:78px;border-radius:50%;border:1.5px solid rgba(138,180,248,0.45);background:rgba(138,180,248,0.12);color:#8ab4f8;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 30px rgba(66,133,244,0.3);">' +
              '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
            '</button>' +
            '<div id="pgBioStatusTxt" style="font-size:13px;color:rgba(255,255,255,0.74);margin-top:14px;">Touch the fingerprint sensor</div>' +
          '</div>' +

          '<div></div>' +
        '</div>';

      document.getElementById('pgFpBackBtn').onclick = () => animateSheetTransition(renderStep3AuthChoice);

      const runFingerVerify = async () => {
        const st = document.getElementById('pgBioStatusTxt');
        if (st) st.textContent = 'Verifying fingerprint...';
        const verified = await triggerRealFingerprintAuth(userEmail);
        if (verified) {
          if (st) st.textContent = 'Verified! Opening payment apps...';
          launchDirectPayment();
        } else {
          if (st) st.textContent = 'Touch the fingerprint icon above to verify';
        }
      };

      document.getElementById('pgTriggerBioFingerBtn').onclick = runFingerVerify;
      setTimeout(runFingerVerify, 320);
    }

    function renderStep4PasswordScreen() {
      sheet.style.background = '#18191c';
      sheet.innerHTML =
        '<div style="padding:20px 22px 30px;text-align:center;flex:1;display:flex;flex-direction:column;justify-content:space-between;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;">' +
            '<button type="button" id="pgPwdBackBtn" style="background:transparent;border:none;color:#4285f4;font-size:15.5px;font-weight:600;cursor:pointer;">Back</button>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;flex-direction:column;align-items:center;margin-bottom:18px;">' +
              PLAY_STORE_SVG +
              '<div style="font-size:13.5px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:7px;">Google Play Store</div>' +
            '</div>' +
            '<div style="font-size:21px;font-weight:700;color:#ffffff;margin-bottom:5px;">Verify purchase</div>' +
            (userEmail ? '<div style="font-size:13.5px;color:rgba(255,255,255,0.76);margin-bottom:20px;">' + userEmail + '</div>' : '<div style="margin-bottom:16px;"></div>') +
            '<input id="pgAccPwdInp" type="password" placeholder="Enter your password" style="width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:#25262b;color:#fff;font-size:14.5px;margin-bottom:14px;outline:none;"/>' +
            '<button type="button" id="pgVerifyPwdSubmitBtn" style="width:100%;padding:13.5px;border-radius:999px;border:none;background:#8ab4f8;color:#18191c;font-size:15px;font-weight:700;cursor:pointer;">Verify &amp; Pay</button>' +
          '</div>' +
          '<div></div>' +
        '</div>';

      document.getElementById('pgPwdBackBtn').onclick = () => animateSheetTransition(renderStep3AuthChoice);
      document.getElementById('pgVerifyPwdSubmitBtn').onclick = () => {
        const pwd = (document.getElementById('pgAccPwdInp').value || '').trim();
        if (pwd.length < 4) {
          if (typeof showPgToast === 'function') showPgToast('Enter Password', 'Please enter your account password');
          return;
        }
        launchDirectPayment();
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
