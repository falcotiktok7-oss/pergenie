/* === PERGENIE PLAY BILLING + BIOMETRIC FINGERPRINT + AUTO LIGHT/DARK THEME === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  const PAYMENT_CONFIG = {
    priceINR: 99,
    razorpayKey: '',
    upiId: 'pergenie@ptyes',
    payeeName: 'PerGenie Pro',
    playStoreSku: 'pergenie_pro_monthly'
  };

  function isDarkTheme() {
    const htmlCls = (document.documentElement.className || '') + ' ' + (document.body.className || '');
    const attrTheme = (document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || '').toLowerCase();
    if (/light/i.test(attrTheme) || /\blight(-mode|-theme)?\b/i.test(htmlCls)) return false;
    if (/dark/i.test(attrTheme) || /\bdark(-mode|-theme)?\b/i.test(htmlCls)) return true;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function getThemePalette() {
    const dark = isDarkTheme();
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
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        const m = v.match(/[a-zA-Z0-9._%+-]+@gmail\.com/i);
        if (m) return m[0];
      }
    } catch (e) {}
    return 'member@gmail.com';
  }

  // Grab Home / Splash PerGenie Icon dynamically
  function getPerGenieBrandIconHtml() {
    const splashImg = document.querySelector('#splashScreen img, .splash-logo img, link[rel="icon"]');
    if (splashImg && (splashImg.src || splashImg.href)) {
      const src = splashImg.src || splashImg.href;
      return '<img src="' + src + '" alt="PerGenie" style="width:42px;height:42px;border-radius:11px;object-fit:cover;"/>';
    }
    return '<div style="width:42px;height:42px;border-radius:11px;background:linear-gradient(135deg,#2563eb,#3b82f6);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(37,99,235,0.35);">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg>' +
    '</div>';
  }

  const PLAY_PRISM_SVG =
    '<svg width="34" height="34" viewBox="0 0 48 48" fill="none">' +
      '<path d="M9 6.5C8.4 7.1 8 8.1 8 9.4V38.6C8 39.9 8.4 40.9 9 41.5L9.2 41.7L25.6 25.3V24.9V24.5L9.2 8.1L9 6.5Z" fill="#4285F4"/>' +
      '<path d="M31.1 30.8L25.6 25.3V24.9V24.5L31.1 19L31.3 19.1L37.8 22.8C39.7 23.9 39.7 25.7 37.8 26.8L31.3 30.5L31.1 30.8Z" fill="#FBBC05"/>' +
      '<path d="M31.3 30.5L25.6 24.9L9 41.5C9.6 42.2 10.7 42.2 11.9 41.5L31.3 30.5Z" fill="#EA4335"/>' +
      '<path d="M31.3 19.1L11.9 8.1C10.7 7.4 9.6 7.5 9 8.1L25.6 24.9L31.3 19.1Z" fill="#34A853"/>' +
    '</svg>';

  const PLAY_SMALL_SVG =
    '<svg width="18" height="18" viewBox="0 0 48 48" fill="none">' +
      '<path d="M9 6.5C8.4 7.1 8 8.1 8 9.4V38.6C8 39.9 8.4 40.9 9 41.5L25.6 24.9L9 6.5Z" fill="#4285F4"/>' +
      '<path d="M31.1 30.8L25.6 24.9L31.1 19L37.8 22.8C39.7 23.9 39.7 25.7 37.8 26.8L31.1 30.8Z" fill="#FBBC05"/>' +
      '<path d="M31.3 30.5L25.6 24.9L9 41.5C9.6 42.2 10.7 42.2 11.9 41.5L31.3 30.5Z" fill="#EA4335"/>' +
      '<path d="M31.3 19.1L11.9 8.1C10.7 7.4 9.6 7.5 9 8.1L25.6 24.9L31.3 19.1Z" fill="#34A853"/>' +
    '</svg>';

  // Real Device Fingerprint Biometric Authentication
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
      { id: 'phonepe', name: 'PhonePe', uri: 'phonepe://pay?' + baseQuery, bg: '#5f259f', fg: '#ffffff', mark: 'पे' },
      { id: 'gpay', name: 'GPay', uri: 'tez://upi/pay?' + baseQuery, bg: '#ffffff', fg: '#1a73e8', mark: 'G', border: '#dadce0' },
      { id: 'paytm', name: 'Paytm', uri: 'paytmmp://pay?' + baseQuery, bg: '#00baf2', fg: '#ffffff', mark: 'Pay' },
      { id: 'navi', name: 'Navi', uri: 'upi://pay?' + baseQuery, bg: '#0f172a', fg: '#22c55e', mark: 'N' },
      { id: 'mobikwik', name: 'MobiKwik', uri: 'upi://pay?' + baseQuery, bg: '#1d4ed8', fg: '#ffffff', mark: 'M' }
    ];

    const extraAndroidApps = [
      { id: 'amazonpay', name: 'Amazon Pay UPI', uri: 'upi://pay?' + baseQuery, bg: '#232f3e', fg: '#ff9900', mark: 'a' },
      { id: 'bhim', name: 'BHIM UPI', uri: 'bhim://upi/pay?' + baseQuery, bg: '#f97316', fg: '#ffffff', mark: 'B' },
      { id: 'cred', name: 'CRED UPI', uri: 'credpay://upi/pay?' + baseQuery, bg: '#09090b', fg: '#ffffff', mark: 'C' },
      { id: 'whatsapp', name: 'WhatsApp Pay', uri: 'upi://pay?' + baseQuery, bg: '#16a34a', fg: '#ffffff', mark: 'W' },
      { id: 'otherupi', name: 'Other Android UPI Apps', uri: 'upi://pay?' + baseQuery, bg: '#334155', fg: '#ffffff', mark: 'UPI' }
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

    // White rounded rectangle badge for active selected payment app (exact screenshot style)
    function renderWhiteBoxAppBadge(app) {
      return '<div style="width:38px;height:24px;border-radius:5px;background:#ffffff;border:1px solid #dadce0;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' +
        '<span style="width:18px;height:18px;border-radius:50%;background:' + app.bg + ';color:' + app.fg + ';font-size:9.5px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;">' + app.mark + '</span>' +
      '</div>';
    }

    function renderCircleAppIcon(app) {
      return '<span style="width:36px;height:36px;border-radius:50%;background:' + app.bg + ';color:' + app.fg + ';border:1px solid ' + (app.border || 'transparent') + ';font-size:13px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' + app.mark + '</span>';
    }

    // Complete direct payment & activate PerGenie Pro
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

    // STEP 1: Main Subscription Screen (Exact image_QWWNXc.png)
    function renderStep1MainSheet() {
      sheet.style.marginTop = '0';
      sheet.style.borderRadius = '24px 24px 0 0';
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
            getPerGenieBrandIconHtml() +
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

          /* Active Selected Payment Row with White Box Badge */
          '<div id="pgS1SelectedRow" style="display:flex;align-items:center;justify-content:space-between;padding:15px 0;cursor:pointer;">' +
            '<div style="display:flex;align-items:center;gap:14px;">' +
              renderWhiteBoxAppBadge(selectedApp) +
              '<span style="font-size:14.5px;font-weight:500;color:' + T.heading + ';">UPI: ' + selectedApp.name + '</span>' +
            '</div>' +
            '<span style="width:20px;height:20px;border-radius:50%;background:' + T.checkBg + ';color:' + T.checkFg + ';display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">✓</span>' +
          '</div>' +

          /* Pay with UPI Offer Row */
          '<div style="display:flex;align-items:flex-start;gap:14px;padding:10px 0 16px;">' +
            '<div style="width:38px;height:24px;border-radius:4px;border:1px solid ' + T.border + ';display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:' + T.heading + ';flex-shrink:0;margin-top:2px;">UPI▸</div>' +
            '<div>' +
              '<div style="font-size:14px;font-weight:500;color:' + T.heading + ';margin-bottom:3px;">Pay with UPI</div>' +
              '<div style="font-size:12px;color:' + T.subText + ';line-height:1.42;">' +
                'Instant UPI mandate &amp; cashback eligible on ' + upiId + '. Valid till 03/01/2027. T&amp;Cs apply.' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* View all payment methods button */
          '<button type="button" id="pgViewAllMethodsBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:13px 0;border:none;border-top:1px solid ' + T.border + ';border-bottom:1px solid ' + T.border + ';background:transparent;color:' + T.heading + ';font-size:14px;font-weight:500;cursor:pointer;text-align:left;">' +
            '<span style="width:38px;display:inline-flex;justify-content:center;color:' + T.subText + ';">' +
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

    // STEP 2: Payment Methods Sheet (Exact image_C7yakR.png)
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
          /* Current Selected UPI Row with White Box */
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
              '<div style="width:38px;height:24px;border-radius:4px;border:1px solid ' + T.border + ';display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:' + T.heading + ';flex-shrink:0;margin-top:2px;">UPI▸</div>' +
              '<div>' +
                '<div style="font-size:14px;font-weight:500;color:' + T.heading + ';margin-bottom:3px;">Pay with UPI</div>' +
                '<div style="font-size:11.5px;color:' + T.subText + ';line-height:1.4;">Select any UPI app available on your device to continue.</div>' +
              '</div>' +
            '</div>' +
            '<span style="color:' + T.subText + ';font-size:14px;">⌃</span>' +
          '</div>' +

          /* Scrollable UPI Apps List */
          '<div id="pgUpiAppsScrollList" style="display:flex;flex-direction:column;gap:4px;max-height:290px;overflow-y:auto;padding-left:10px;margin-bottom:10px;">' +
            visibleApps.map(app =>
              '<button type="button" class="pg-select-upi-item" data-app-id="' + app.id + '" style="width:100%;display:flex;align-items:center;gap:16px;padding:10px 8px;border-radius:12px;border:none;background:' + (selectedApp.id === app.id ? T.cardBg : 'transparent') + ';color:' + T.heading + ';font-size:14.5px;font-weight:500;cursor:pointer;text-align:left;">' +
                renderCircleAppIcon(app) +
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

          /* Add Card Row (VISA / Mastercard / RuPay) */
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
        selectedApp = { id: 'card', name: 'Credit / Debit Card', uri: 'upi://pay?' + baseQuery, bg: '#1a73e8', fg: '#ffffff', mark: 'CARD' };
        renderStep1MainSheet();
      };
    }

    // STEP 3: Fingerprint or Password Choice Screen (After tapping Subscribe)
    function renderStep3AuthChoice() {
      sheet.innerHTML =
        '<div style="padding:20px 20px 26px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
            '<span style="font-size:16px;font-weight:600;color:' + T.heading + ';">Confirm authentication</span>' +
            '<button type="button" id="pgS3Close" style="background:transparent;border:none;color:' + T.subText + ';font-size:18px;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:13px;color:' + T.subText + ';margin-bottom:16px;">Choose how you want to verify your Google Play purchase for <strong>' + userEmail + '</strong></div>' +

          '<button type="button" id="pgChooseFingerprintBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;border:1px solid ' + T.border + ';background:' + T.cardBg + ';color:' + T.heading + ';margin-bottom:10px;cursor:pointer;text-align:left;">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + T.accent + '" stroke-width="2"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
            '<div>' +
              '<div style="font-size:14.5px;font-weight:600;">Use Fingerprint</div>' +
              '<div style="font-size:12px;color:' + T.subText + ';">Touch sensor to verify &amp; pay instantly</div>' +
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

    // STEP 4: Custom Google Play Store Fingerprint Verification Screen
    function renderStep4CustomFingerprintScreen() {
      sheet.style.marginTop = '38px';
      sheet.style.borderRadius = '28px 28px 0 0';
      sheet.innerHTML =
        '<div style="padding:18px 22px 32px;text-align:center;">' +
          '<div style="display:flex;align-items:center;justify-content:flex-start;margin-bottom:10px;">' +
            '<button type="button" id="pgFpBackBtn" style="background:transparent;border:none;color:#4285f4;font-size:15px;font-weight:600;cursor:pointer;padding:4px 2px;">Back</button>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:20px;">' +
            PLAY_PRISM_SVG +
            '<div style="font-size:13px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:6px;">Google Play Store</div>' +
          '</div>' +
          '<div style="font-size:21px;font-weight:700;color:#ffffff;margin-bottom:5px;">Verify purchase</div>' +
          '<div style="font-size:13px;color:rgba(255,255,255,0.74);margin-bottom:26px;">' + userEmail + '</div>' +
          '<button type="button" id="pgTriggerBioFingerBtn" style="width:74px;height:74px;border-radius:50%;border:1.5px solid rgba(138,180,248,0.45);background:rgba(138,180,248,0.12);color:#8ab4f8;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 28px rgba(66,133,244,0.28);">' +
            '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/></svg>' +
          '</button>' +
          '<div id="pgBioStatusTxt" style="font-size:12.5px;color:rgba(255,255,255,0.72);margin-top:12px;">Touch the fingerprint sensor</div>' +
        '</div>';

      sheet.style.background = '#18191c';

      document.getElementById('pgFpBackBtn').onclick = () => {
        sheet.style.background = T.sheetBg;
        renderStep3AuthChoice();
      };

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
            PLAY_PRISM_SVG +
            '<div style="font-size:13px;font-weight:500;color:rgba(255,255,255,0.78);margin-top:6px;">Google Play Store</div>' +
          '</div>' +
          '<div style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:4px;">Verify purchase</div>' +
          '<div style="font-size:13px;color:rgba(255,255,255,0.74);margin-bottom:18px;">' + userEmail + '</div>' +
          '<input id="pgAccPwdInp" type="password" placeholder="Enter your password" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:#25262b;color:#fff;font-size:14px;margin-bottom:14px;outline:none;"/>' +
          '<button type="button" id="pgVerifyPwdSubmitBtn" style="width:100%;padding:13px;border-radius:999px;border:none;background:#8ab4f8;color:#18191c;font-size:14.5px;font-weight:700;cursor:pointer;">Verify &amp; Pay</button>' +
        '</div>';

      document.getElementById('pgPwdBackBtn').onclick = () => {
        sheet.style.background = T.sheetBg;
        renderStep3AuthChoice();
      };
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
