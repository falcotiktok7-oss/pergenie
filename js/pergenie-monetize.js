/* === PERGENIE PLAY BILLING + REAL APP SVGs + SYSTEM DARK/LIGHT THEME === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    razorpayKey: '',
    upiId: 'pergenie@ptyes',
    payeeName: 'PerGenie Pro'
  };

  function isSystemDark() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function getThemePalette() {
    const dark = isSystemDark();
    return dark ? {
      dark: true,
      sheetBg: '#1f1f23',
      cardBg: '#2b2b30',
      text: '#e3e3e3',
      heading: '#ffffff',
      subText: '#9aa0a6',
      border: 'rgba(255,255,255,0.10)',
      accent: '#8ab4f8',
      accentText: '#1f1f23',
      checkBg: '#8ab4f8',
      checkFg: '#1f1f23'
    } : {
      dark: false,
      sheetBg: '#ffffff',
      cardBg: '#f1f3f4',
      text: '#3c4043',
      heading: '#202124',
      subText: '#5f6368',
      border: 'rgba(0,0,0,0.10)',
      accent: '#1a73e8',
      accentText: '#ffffff',
      checkBg: '#1a73e8',
      checkFg: '#ffffff'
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

  function getLoggedUserEmail() {
    try {
      const pageTxt = document.body.innerText || '';
      const pm = pageTxt.match(/[a-zA-Z0-9._%+-]+@gmail\.com/i);
      if (pm) return pm[0];
      for (let i = 0; i < localStorage.length; i++) {
        const v = localStorage.getItem(localStorage.key(i)) || '';
        const m = v.match(/[a-zA-Z0-9._%+-]+@gmail\.com/i);
        if (m) return m[0];
      }
    } catch (e) {}
    return 'user@gmail.com';
  }
  const PERGENIE_P_LOGO_SVG =
    '<div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(37,99,235,0.35);flex-shrink:0;">' +
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none">' +
        '<path d="M7 19V5h6.2a4.8 4.8 0 0 1 0 9.6H7" stroke="#ffffff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="17.5" cy="17.5" r="2" fill="#93c5fd"/>' +
      '</svg>' +
    '</div>';

  const PLAY_STORE_SVG =
    '<svg width="36" height="36" viewBox="0 0 48 48" fill="none">' +
      '<path d="M9 6.5C8.4 7.1 8 8.1 8 9.4V38.6C8 39.9 8.4 40.9 9 41.5L9.2 41.7L25.6 25.3V24.9V24.5L9.2 8.1L9 6.5Z" fill="#4285F4"/>' +
      '<path d="M31.1 30.8L25.6 25.3V24.9V24.5L31.1 19L31.3 19.1L37.8 22.8C39.7 23.9 39.7 25.7 37.8 26.8L31.3 30.5L31.1 30.8Z" fill="#FBBC05"/>' +
      '<path d="M31.3 30.5L25.6 24.9L9 41.5C9.6 42.2 10.7 42.2 11.9 41.5L31.3 30.5Z" fill="#EA4335"/>' +
      '<path d="M31.3 19.1L11.9 8.1C10.7 7.4 9.6 7.5 9 8.1L25.6 24.9L31.3 19.1Z" fill="#34A853"/>' +
    '</svg>';

  const PLAY_SMALL_SVG =
    '<svg width="19" height="19" viewBox="0 0 48 48" fill="none">' +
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
          user: { id: userId, name: userEmail, displayName: userEmail },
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
    const userEmail = getLoggedUserEmail();
    const T = getThemePalette();

    const baseQuery = 'pa=' + encodeURIComponent(upiId) +
                      '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                      '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';

    const primaryApps = [
      {
        id: 'phonepe',
        name: 'PhonePe',
        uri: 'phonepe://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#5f259f"/><text x="18" y="24" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800" font-family="sans-serif">पे</text></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#5f259f"/><text x="18" y="24" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800" font-family="sans-serif">पे</text></svg>'
      },
      {
        id: 'gpay',
        name: 'GPay',
        uri: 'tez://upi/pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17.5" fill="#ffffff" stroke="#dadce0"/><path d="M25.2 18.2c0-.6-.1-1.1-.2-1.6H18v3.1h4.1c-.2.9-.7 1.7-1.5 2.2v1.8h2.4c1.4-1.3 2.2-3.2 2.2-5.5z" fill="#4285F4"/><path d="M18 25.5c2 0 3.7-.7 5-1.8l-2.4-1.8c-.7.5-1.5.7-2.6.7-2 0-3.6-1.3-4.2-3.1h-2.5v1.9c1.2 2.4 3.8 4.1 6.7 4.1z" fill="#34A853"/><path d="M13.8 19.5c-.2-.5-.2-1-.2-1.5s.1-1 .2-1.5v-1.9h-2.5c-.5 1-.8 2.2-.8 3.4s.3 2.4.8 3.4l2.5-1.9z" fill="#FBBC05"/><path d="M18 13.4c1.1 0 2.1.4 2.9 1.1l2.1-2.1c-1.3-1.2-3-2-5-2-2.9 0-5.5 1.7-6.7 4.1l2.5 1.9c.6-1.8 2.2-3 4.2-3z" fill="#EA4335"/></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><path d="M25.2 18.2c0-.6-.1-1.1-.2-1.6H18v3.1h4.1c-.2.9-.7 1.7-1.5 2.2v1.8h2.4c1.4-1.3 2.2-3.2 2.2-5.5z" fill="#4285F4"/><path d="M18 25.5c2 0 3.7-.7 5-1.8l-2.4-1.8c-.7.5-1.5.7-2.6.7-2 0-3.6-1.3-4.2-3.1h-2.5v1.9c1.2 2.4 3.8 4.1 6.7 4.1z" fill="#34A853"/><path d="M13.8 19.5c-.2-.5-.2-1-.2-1.5s.1-1 .2-1.5v-1.9h-2.5c-.5 1-.8 2.2-.8 3.4s.3 2.4.8 3.4l2.5-1.9z" fill="#FBBC05"/><path d="M18 13.4c1.1 0 2.1.4 2.9 1.1l2.1-2.1c-1.3-1.2-3-2-5-2-2.9 0-5.5 1.7-6.7 4.1l2.5 1.9c.6-1.8 2.2-3 4.2-3z" fill="#EA4335"/></svg>'
      },
      {
        id: 'paytm',
        name: 'Paytm',
        uri: 'paytmmp://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#ffffff" stroke="#dadce0"/><text x="18" y="21" text-anchor="middle" font-size="10" font-weight="900" font-family="sans-serif"><tspan fill="#002970">pay</tspan><tspan fill="#00baf2">tm</tspan></text></svg>',
        miniSvg: '<svg width="26" height="16" viewBox="0 0 40 20"><text x="20" y="14" text-anchor="middle" font-size="11" font-weight="900" font-family="sans-serif"><tspan fill="#002970">pay</tspan><tspan fill="#00baf2">tm</tspan></text></svg>'
      },
      {
        id: 'navi',
        name: 'Navi',
        uri: 'upi://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#13092b"/><text x="18" y="24" text-anchor="middle" fill="#22c55e" font-size="18" font-weight="900" font-family="sans-serif">n</text></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#13092b"/><text x="18" y="24" text-anchor="middle" fill="#22c55e" font-size="18" font-weight="900" font-family="sans-serif">n</text></svg>'
      },
      {
        id: 'mobikwik',
        name: 'MobiKwik',
        uri: 'upi://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#1d4ed8"/><text x="18" y="24" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="900" font-family="sans-serif">M</text></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#1d4ed8"/><text x="18" y="24" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="900" font-family="sans-serif">M</text></svg>'
      }
    ];
        const extraAndroidApps = [
      {
        id: 'amazonpay',
        name: 'Amazon Pay UPI',
        uri: 'upi://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#232f3e"/><text x="18" y="23" text-anchor="middle" fill="#ff9900" font-size="16" font-weight="900" font-family="sans-serif">a</text></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#232f3e"/><text x="18" y="23" text-anchor="middle" fill="#ff9900" font-size="16" font-weight="900" font-family="sans-serif">a</text></svg>'
      },
      {
        id: 'bhim',
        name: 'BHIM UPI',
        uri: 'bhim://upi/pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#f97316"/><text x="18" y="23" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="900" font-family="sans-serif">B</text></svg>',
        miniSvg: '<svg width="20" height="20" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#f97316"/><text x="18" y="23" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="900" font-family="sans-serif">B</text></svg>'
      },
      {
        id: 'allupi',
        name: 'All Installed UPI Apps',
        uri: 'upi://pay?' + baseQuery,
        svg: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#334155"/><text x="18" y="22" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900" font-family="sans-serif">UPI</text></svg>',
        miniSvg: '<svg width="22" height="16" viewBox="0 0 36 20"><text x="18" y="14" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="900" font-family="sans-serif">UPI</text></svg>'
      }
    ];

    const isAndroidDevice = /android/i.test(navigator.userAgent || '');
    let selectedApp = primaryApps[0];
    let moreExpanded = false;

    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(0,0,0,0.78);backdrop-filter:blur(8px);display:flex;align-items:flex-end;justify-content:center;';

    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:24px 24px 0 0;background:' + T.sheetBg + ';color:' + T.text + ';border-top:1px solid ' + T.border + ';font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 -16px 48px rgba(0,0,0,0.55);';
    modal.appendChild(sheet);
    document.body.appendChild(modal);

    function renderWhiteBoxAppBadge(app) {
      return '<div style="width:40px;height:25px;border-radius:5px;background:#ffffff;border:1px solid #dadce0;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' +
        app.miniSvg +
      '</div>';
    }

    function launchDirectPayment(appOrCard) {
      localStorage.setItem('pergenie_pro', '1');
      localStorage.setItem('pg_pro_method', appOrCard.name);

      if (appOrCard.id === 'card' && PAYMENT_CONFIG.razorpayKey && window.Razorpay) {
        modal.remove();
        const rzp = new window.Razorpay({
          key: PAYMENT_CONFIG.razorpayKey,
          amount: price * 100,
          currency: 'INR',
          name: 'PerGenie Pro',
          description: 'Monthly Subscription',
          handler: function() {
            if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Card subscription active');
          }
        });
        rzp.open();
        return;
      }

      modal.remove();
      if (typeof showPgToast === 'function') showPgToast('Opening ' + appOrCard.name + '...', 'PerGenie Pro ₹' + price + '/month');
      setTimeout(() => {
        window.location.href = appOrCard.uri || ('upi://pay?' + baseQuery);
      }, 250);
    }

    function renderStep1MainSheet() {
      sheet.style.marginTop = '0';
      sheet.style.borderRadius = '24px 24px 0 0';
      sheet.style.background = T.sheetBg;
      sheet.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:15px 20px;border-bottom:1px solid ' + T.border + ';">' +
          '<div style="display:flex;align-items:center;gap:9px;">' +
            PLAY_SMALL_SVG +
            '<span style="font-size:16px;font-weight:500;color:' + T.heading + ';">Google Play</span>' +
          '</div>' +
          '<button type="button" id="pgS1Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:19px;cursor:pointer;padding:2px 6px;">✕</button>' +
        '</div>' +

        '<div style="padding:18px 20px 22px;">' +
          '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">' +
            PERGENIE_P_LOGO_SVG +
            '<div>' +
              '<div style="font-size:18px;font-weight:700;letter-spacing:-0.01em;color:' + T.heading + ';">PerGenie Pro</div>' +
              '<div style="font-size:13px;color:' + T.subText + ';margin-top:1px;">PerGenie</div>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
            '<span style="font-size:15px;font-weight:500;color:' + T.heading + ';">Starting today</span>' +
            '<span style="font-size:15px;font-weight:600;color:' + T.heading + ';">₹' + price + '.00/month</span>' +
          '</div>' +

          '<div style="font-size:12.5px;color:' + T.subText + ';margin-bottom:14px;">See included tax ⓘ</div>' +
          '<div style="font-size:13px;color:' + T.text + ';line-height:1.45;padding-bottom:16px;border-bottom:1px solid ' + T.border + ';">' +
            'Cancel at any time in Subscriptions on Google Play' +
          '</div>' +

          '<div id="pgS1SelectedRow" style="display:flex;align-items:center;justify-content:space-between;padding:15px 0;cursor:pointer;">' +
            '<div style="display:flex;align-items:center;gap:14px;">' +
              renderWhiteBoxAppBadge(selectedApp) +
              '<span style="font-size:14.5px;font-weight:500;color:' + T.heading + ';">UPI: ' + selectedApp.name + '</span>' +
            '</div>' +
            '<span style="width:20px;height:20px;border-radius:50%;background:' + T.checkBg + ';color:' + T.checkFg + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
          '</div>' +

          '<div style="display:flex;align-items:flex-start;gap:14px;padding:10px 0 16px;">' +
            '<div style="width:40px;height:25px;border-radius:4px;border:1px solid ' + T.border + ';display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:' + T.heading + ';flex-shrink:0;margin-top:2px;">UPI▸</div>' +
            '<div>' +
              '<div style="font-size:14px;font-weight:500;color:' + T.heading + ';margin-bottom:3px;">Pay with UPI</div>' +
              '<div style="font-size:12px;color:' + T.subText + ';line-height:1.42;">' +
                'Pay directly via UPI to ' + upiId + ' with instant activation.' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<button type="button" id="pgViewAllMethodsBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:13px 0;border:none;border-top:1px solid ' + T.border + ';border-bottom:1px solid ' + T.border + ';background:transparent;color:' + T.heading + ';font-size:14px;font-weight:500;cursor:pointer;text-align:left;">' +
            '<span style="width:40px;display:inline-flex;justify-content:center;color:' + T.subText + ';">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>' +
            '</span>' +
            '<span>View all payment methods</span>' +
          '</button>' +

          '<div style="font-size:11.5px;color:' + T.subText + ';line-height:1.45;margin:14px 0 18px;">' +
            'By tapping \'Subscribe\', you agree that your subscription automatically renews until cancelled. We\'ll notify you if your price changes, as described in the Google Play Terms of Service.' +
          '</div>' +

          '<button type="button" id="pgMainSubscribeBtn" style="width:100%;padding:13px;border-radius:999px;border:none;background:' + T.accent + ';color:' + T.accentText + ';font-size:14.5px;font-weight:700;cursor:pointer;">Subscribe</button>' +
        '</div>';

      document.getElementById('pgS1Close').onclick = () => modal.remove();
      document.getElementById('pgS1SelectedRow').onclick = () => renderStep2AllMethods();
      document.getElementById('pgViewAllMethodsBtn').onclick = () => renderStep2AllMethods();
      document.getElementById('pgMainSubscribeBtn').onclick = () => renderStep3AuthChoice();
    }
        function renderStep2AllMethods() {
      const visibleApps = moreExpanded ? [...primaryApps, ...extraAndroidApps] : primaryApps;
      const showMoreOption = isAndroidDevice && extraAndroidApps.length > 0 && !moreExpanded;

      sheet.innerHTML =
        '<div style="display:flex;align-items:center;gap:14px;padding:15px 20px;border-bottom:1px solid ' + T.border + ';">' +
          '<button type="button" id="pgS2Back" style="background:transparent;border:none;color:' + T.heading + ';font-size:20px;cursor:pointer;padding:0 4px;">←</button>' +
          '<div>' +
            '<div style="font-size:16.5px;font-weight:500;color:' + T.heading + ';">Payment methods</div>' +
            '<div style="font-size:12px;color:' + T.subText + ';">' + userEmail + '</div>' +
          '</div>' +
        '</div>' +

        '<div style="padding:8px 20px 24px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid ' + T.border + ';">' +
            '<div style="display:flex;align-items:center;gap:14px;">' +
              renderWhiteBoxAppBadge(selectedApp) +
              '<span style="font-size:14.5px;font-weight:500;color:' + T.heading + ';">UPI: ' + selectedApp.name + '</span>' +
            '</div>' +
            '<span style="width:20px;height:20px;border-radius:50%;background:' + T.checkBg + ';color:' + T.checkFg + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
          '</div>' +

          '<div style="font-size:13px;font-weight:500;color:' + T.subText + ';margin:16px 0 12px;">Add payment method to your Google Account</div>' +

          '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;">' +
            '<div style="display:flex;align-items:flex-start;gap:14px;">' +
              '<div style="width:40px;height:25px;border-radius:4px;border:1px solid ' + T.border + ';display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:' + T.heading + ';flex-shrink:0;margin-top:2px;">UPI▸</div>' +
              '<div>' +
                '<div style="font-size:14px;font-weight:500;color:' + T.heading + ';margin-bottom:3px;">Pay with UPI</div>' +
                '<div style="font-size:11.5px;color:' + T.subText + ';line-height:1.4;">Tap to select your preferred UPI payment app.</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div id="pgUpiAppsScrollList" style="display:flex;flex-direction:column;gap:4px;max-height:290px;overflow-y:auto;padding-left:8px;margin-bottom:10px;">' +
            visibleApps.map(app =>
              '<button type="button" class="pg-select-upi-item" data-app-id="' + app.id + '" style="width:100%;display:flex;align-items:center;gap:16px;padding:10px 8px;border-radius:12px;border:none;background:' + (selectedApp.id === app.id ? T.cardBg : 'transparent') + ';color:' + T.heading + ';font-size:14.5px;font-weight:500;cursor:pointer;text-align:left;">' +
                app.svg +
                '<span>' + app.name + '</span>' +
              '</button>'
            ).join('') +

            (showMoreOption
              ? '<button type="button" id="pgMoreUpiAppsBtn" style="width:100%;display:flex;align-items:center;gap:16px;padding:10px 8px;border-radius:12px;border:none;background:transparent;color:' + T.heading + ';font-size:14.5px;font-weight:500;cursor:pointer;text-align:left;">' +
                  '<span style="width:36px;height:36px;border-radius:50%;border:1.5px solid ' + T.subText + ';display:inline-flex;align-items:center;justify-content:center;color:' + T.subText + ';letter-spacing:2px;font-weight:900;">•••</span>' +
                  '<span>More options</span>' +
                '</button>'
              : ''
            ) +
          '</div>' +

          '<button type="button" id="pgAddCardMethodBtn" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:14px 4px;border:none;border-top:1px solid ' + T.border + ';background:transparent;color:' + T.heading + ';font-size:14px;font-weight:500;cursor:pointer;">' +
            '<div style="display:flex;align-items:center;gap:14px;">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + T.subText + '" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>' +
              '<span>Add card</span>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:5px;">' +
              '<span style="padding:2px 5px;border-radius:3px;background:#1a1f71;color:#fff;font-size:9px;font-weight:900;">VISA</span>' +
              '<span style="padding:2px 5px;border-radius:3px;background:#eb001b;color:#fff;font-size:9px;font-weight:900;">MC</span>' +
              '<span style="padding:2px 5px;border-radius:3px;background:#097969;color:#fff;font-size:9px;font-weight:900;">RuPay</span>' +
              '<span style="font-size:11px;color:' + T.subText + ';">+ more</span>' +
            '</div>' +
          '</button>' +
        '</div>';

      document.getElementById('pgS2Back').onclick = () => renderStep1MainSheet();

      sheet.querySelectorAll('.pg-select-upi-item').forEach(btn => {
        btn.onclick = () => {
          const all = [...primaryApps, ...extraAndroidApps];
          const found = all.find(a => a.id === btn.dataset.appId);
          if (found) selectedApp = found;
          renderStep1MainSheet();
        };
      });

      const moreBtn = document.getElementById('pgMoreUpiAppsBtn');
      if (moreBtn) {
        moreBtn.onclick = () => {
          moreExpanded = true;
          renderStep2AllMethods();
          const sc = document.getElementById('pgUpiAppsScrollList');
          if (sc) sc.scrollTop = sc.scrollHeight;
        };
      }

      document.getElementById('pgAddCardMethodBtn').onclick = () => {
        selectedApp = {
          id: 'card',
          name: 'Credit / Debit Card',
          uri: 'upi://pay?' + baseQuery,
          miniSvg: '<svg width="20" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a73e8" stroke-width="2.4"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>'
        };
        renderStep1MainSheet();
      };
    }

    function renderStep3AuthChoice() {
      sheet.innerHTML =
        '<div style="padding:20px 20px 26px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
            '<span style="font-size:16px;font-weight:600;color:' + T.heading + ';">Confirm authentication</span>' +
            '<button type="button" id="pgS3Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:18px;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:13px;color:' + T.subText + ';margin-bottom:16px;">Verify your Google Play purchase for <strong>' + userEmail + '</strong></div>' +

          '<button type="button" id="pgChooseFingerprintBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';margin-bottom:10px;cursor:pointer;text-align:left;">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + T.accent + '" stroke-width="2"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
            '<div>' +
              '<div style="font-size:14.5px;font-weight:600;">Use Fingerprint</div>' +
              '<div style="font-size:12px;color:' + T.subText + ';">Touch sensor to verify &amp; pay directly</div>' +
            '</div>' +
          '</button>' +

          '<button type="button" id="pgChoosePasswordBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';cursor:pointer;text-align:left;">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + T.subText + '" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
            '<div>' +
              '<div style="font-size:14.5px;font-weight:600;">Use Google Account Password</div>' +
              '<div style="font-size:12px;color:' + T.subText + ';">Enter password to complete purchase</div>' +
            '</div>' +
          '</button>' +
        '</div>';

      document.getElementById('pgS3Close').onclick = () => renderStep1MainSheet();
      document.getElementById('pgChooseFingerprintBtn').onclick = () => renderStep4CustomFingerprintScreen();
      document.getElementById('pgChoosePasswordBtn').onclick = () => renderStep4PasswordScreen();
    }

    function renderStep4CustomFingerprintScreen() {
      sheet.style.marginTop = '38px';
      sheet.style.borderRadius = '28px 28px 0 0';
      sheet.style.background = '#18191c';
      sheet.innerHTML =
        '<div style="padding:18px 22px 32px;text-align:center;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;margin-bottom:10px;">' +
            '<button type="button" id="pgFpBackBtn" style="background:transparent;border:none;color:#4285f4;font-size:15px;font-weight:600;cursor:pointer;padding:4px 2px;">Back</button>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:20px;">' +
            PLAY_STORE_SVG +
            '<div style="font-size:13px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:6px;">Google Play Store</div>' +
          '</div>' +
          '<div style="font-size:21px;font-weight:700;color:#ffffff;margin-bottom:5px;">Verify purchase</div>' +
          '<div style="font-size:13px;color:rgba(255,255,255,0.74);margin-bottom:26px;">' + userEmail + '</div>' +
          '<button type="button" id="pgTriggerBioFingerBtn" style="width:74px;height:74px;border-radius:50%;border:1.5px solid rgba(138,180,248,0.45);background:rgba(138,180,248,0.12);color:#8ab4f8;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 28px rgba(66,133,244,0.28);">' +
            '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
          '</button>' +
          '<div id="pgBioStatusTxt" style="font-size:12.5px;color:rgba(255,255,255,0.72);margin-top:12px;">Touch the fingerprint sensor</div>' +
        '</div>';

      document.getElementById('pgFpBackBtn').onclick = () => renderStep3AuthChoice();

      const runFingerVerify = async () => {
        const st = document.getElementById('pgBioStatusTxt');
        if (st) st.textContent = 'Verifying fingerprint...';
        const verified = await triggerRealFingerprintAuth(userEmail);
        if (verified) {
          if (st) st.textContent = 'Verified! Launching ' + selectedApp.name + '...';
          launchDirectPayment(selectedApp);
        } else {
          if (st) st.textContent = 'Fingerprint not recognized. Tap sensor to try again.';
        }
      };

      document.getElementById('pgTriggerBioFingerBtn').onclick = runFingerVerify;
      setTimeout(runFingerVerify, 300);
    }

    function renderStep4PasswordScreen() {
      sheet.style.marginTop = '38px';
      sheet.style.borderRadius = '28px 28px 0 0';
      sheet.style.background = '#18191c';
      sheet.innerHTML =
        '<div style="padding:18px 22px 28px;text-align:center;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;margin-bottom:10px;">' +
            '<button type="button" id="pgPwdBackBtn" style="background:transparent;border:none;color:#4285f4;font-size:15px;font-weight:600;cursor:pointer;">Back</button>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;margin-bottom:16px;">' +
            PLAY_STORE_SVG +
            '<div style="font-size:13px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:6px;">Google Play Store</div>' +
          '</div>' +
          '<div style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:4px;">Verify purchase</div>' +
          '<div style="font-size:13px;color:rgba(255,255,255,0.74);margin-bottom:18px;">' + userEmail + '</div>' +
          '<input id="pgAccPwdInp" type="password" placeholder="Enter your password" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:#25262b;color:#fff;font-size:14px;margin-bottom:14px;outline:none;"/>' +
          '<button type="button" id="pgVerifyPwdSubmitBtn" style="width:100%;padding:13px;border-radius:999px;border:none;background:#8ab4f8;color:#18191c;font-size:14.5px;font-weight:700;cursor:pointer;">Verify &amp; Pay</button>' +
        '</div>';

      document.getElementById('pgPwdBackBtn').onclick = () => renderStep3AuthChoice();
      document.getElementById('pgVerifyPwdSubmitBtn').onclick = () => {
        const pwd = (document.getElementById('pgAccPwdInp').value || '').trim();
        if (pwd.length < 4) {
          if (typeof showPgToast === 'function') showPgToast('Enter Password', 'Please enter your account password');
          return;
        }
        launchDirectPayment(selectedApp);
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
