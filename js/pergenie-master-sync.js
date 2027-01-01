/* === PERGENIE MASTER ADMIN SITE-WIDE SYNC CONTROLLER === */
(function() {
  if (window.__pgMasterSyncLoaded) return;
  window.__pgMasterSyncLoaded = true;

  function getProjectId() {
    const cached = localStorage.getItem('pg_fb_project_id');
    if (cached) return cached;
    const scripts = Array.from(document.scripts).map(s => s.textContent || '').join('\n');
    const m = scripts.match(/projectId\s*:\s*["']([^"']+)["']/);
    return (m && m[1]) ? m[1].trim() : 'pergenie-ai';
  }

  async function applyMasterAdminSettings() {
    try {
      const pid = getProjectId();
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const r = await fetch(`https://${fbHost}/v1/projects/${pid}/databases/(default)/documents/config/site`);
      if (!r.ok) return;
      const d = await r.json();
      const f = d.fields || {};

      // 1. Maintenance Mode Lock
      if (f.maintMode?.booleanValue === true && !location.pathname.includes('admin')) {
        document.body.innerHTML =
          '<div style="min-height:100vh;background:#070a12;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:sans-serif;">' +
            '<div style="font-size:22px;font-weight:800;color:#60a5fa;margin-bottom:8px;">PerGenie AI is Upgrading</div>' +
            '<div style="font-size:14px;color:#94a3b8;max-width:340px;">We are rolling out new features. Please check back in a few minutes!</div>' +
          '</div>';
        return;
      }

      // 2. Top Announcement Banner
      if (f.topBanner?.stringValue && !document.getElementById('pgMasterTopBanner')) {
        const bar = document.createElement('div');
        bar.id = 'pgMasterTopBanner';
        bar.style.cssText = 'background:linear-gradient(90deg,#1d4ed8,#2563eb);color:#fff;text-align:center;font-size:12px;font-weight:700;padding:7px 12px;cursor:pointer;z-index:9999;position:relative;';
        bar.textContent = f.topBanner.stringValue;
        bar.onclick = () => { if (typeof window.openRealProCheckout === 'function') window.openRealProCheckout(); };
        document.body.prepend(bar);
      }

      // 3. Music & Alarm Studio Toggle
      if (f.studioEnabled?.booleanValue === false) {
        const mb = document.getElementById('pgMusicBar');
        if (mb) mb.style.display = 'none';
      }

      // 4. Contextual Promo Video Ads (Every N Chats)
      const adEnabled = f.adEnabled?.booleanValue ?? true;
      const everyN = Math.max(3, Number(f.adInterval?.integerValue || 4));
      const videoUrl = f.adVideoUrl?.stringValue || '';
      const adTitle = f.adTitle?.stringValue || 'Upgrade to PerGenie Pro • Ad-Free AI';
      const adLink = f.adLink?.stringValue || '#upgrade-pro';
      const customHtml = f.adCustomHtml?.stringValue || '';

      if (adEnabled && localStorage.getItem('pergenie_pro') !== '1') {
        let count = parseInt(sessionStorage.getItem('pg_master_ad_cnt') || '0', 10);
        const seen = new WeakSet();
        const box = document.getElementById('chatMessages') || document.body;
        const obs = new MutationObserver(() => {
          const bubbles = document.querySelectorAll('.ai-bubble');
          if (!bubbles.length) return;
          const last = bubbles[bubbles.length - 1];
          if (!last || seen.has(last)) return;
          const txt = (last.textContent || '').trim();
          if (txt.length > 45 && !txt.includes('Thinking') && !txt.includes('Searching')) {
            seen.add(last);
            count += 1;
            sessionStorage.setItem('pg_master_ad_cnt', String(count));
            if (count % everyN === 0) {
              const card = customHtml || (
                '<div style="margin-top:14px;border-radius:16px;overflow:hidden;background:#0f172a;border:1px solid rgba(59,130,246,0.35);color:#fff;">' +
                  (videoUrl ? '<video src="' + videoUrl + '" autoplay muted loop playsinline style="width:100%;max-height:170px;object-fit:cover;display:block;"></video>' : '') +
                  '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;">' +
                    '<div style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + adTitle.replace(/</g, '&lt;') + '</div>' +
                    '<a href="' + adLink + '" onclick="if(this.getAttribute(\'href\')===\'#upgrade-pro\'){event.preventDefault();if(window.openRealProCheckout)window.openRealProCheckout();}" target="_blank" style="padding:7px 12px;border-radius:9px;background:#2563eb;color:#fff;font-size:11.5px;font-weight:800;text-decoration:none;white-space:nowrap;">Open ↗</a>' +
                  '</div>' +
                '</div>'
              );
              last.insertAdjacentHTML('beforeend', card);
            }
          }
        });
        obs.observe(box, { childList: true, subtree: true, characterData: true });
      }
    } catch (e) {}
  }

  applyMasterAdminSettings();
  const FOUNDER_EMAIL = 'gauravarya9277094@gmail.com';
  let isFounderSession = false;

  function checkFounderAndResetTestPro() {
    try {
      const dump = (JSON.stringify(localStorage) + ' ' + (document.body.innerText || '')).toLowerCase();
      if (dump.includes(FOUNDER_EMAIL)) {
        isFounderSession = true;
        localStorage.removeItem('pergenie_pro');
        localStorage.removeItem('pg_pro_expires_at');
        localStorage.removeItem('isPro');
        localStorage.removeItem('pg_is_pro');
        return true;
      }
      const req = indexedDB.open('firebaseLocalStorageDb');
      req.onsuccess = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) return;
          const tx = db.transaction('firebaseLocalStorage', 'readonly');
          const allReq = tx.objectStore('firebaseLocalStorage').getAll();
          allReq.onsuccess = () => {
            if (JSON.stringify(allReq.result || []).toLowerCase().includes(FOUNDER_EMAIL)) {
              isFounderSession = true;
              localStorage.removeItem('pergenie_pro');
              localStorage.removeItem('pg_pro_expires_at');
              localStorage.removeItem('isPro');
              localStorage.removeItem('pg_is_pro');
            }
          };
        } catch (e) {}
      };
    } catch (e) {}
    return isFounderSession;
  }
  checkFounderAndResetTestPro();

  function hideAllAdsNow() {
    if (checkFounderAndResetTestPro()) return 0;

    const exp = Number(localStorage.getItem('pg_pro_expires_at') || '0');
    if (exp > Date.now()) {
      localStorage.setItem('pergenie_pro', '1');
    } else if (exp > 0 && Date.now() >= exp) {
      localStorage.removeItem('pergenie_pro');
      localStorage.removeItem('pg_pro_expires_at');
    }
    if (localStorage.getItem('pergenie_pro') !== '1') return 0;

    localStorage.setItem('isPro', 'true');
    localStorage.setItem('pg_is_pro', '1');

    document.querySelectorAll('.pg-contextual-promo, [data-ad-slot="true"]').forEach(el => {
      el.style.setProperty('display', 'none', 'important');
    });

    document.querySelectorAll('span, small').forEach(badge => {
      if ((badge.textContent || '').trim() === 'Ad' && badge.children.length === 0 && !badge.closest('button, nav, header')) {
        const card = badge.closest('[class*="card"], [class*="banner"], [class*="promo"]') || badge.parentElement?.parentElement;
        if (card && card !== document.body && card.offsetHeight >= 55 && card.offsetHeight <= 210 && !card.querySelector('input, textarea, nav')) {
          card.style.setProperty('display', 'none', 'important');
        }
      }
    });
  }

  hideAllAdsNow();
  const proDomObserver = new MutationObserver(() => hideAllAdsNow());
  proDomObserver.observe(document.body, { childList: true, subtree: true });

  if (location.search.includes('debugtap=1')) {
    document.addEventListener('click', function(e) {
      const target = e.target;
      const hiddenParent = target && target.closest('[style*="display: none"]');
      alert('Tapped: ' + (target?.tagName || '') + '.' + (target?.className || '') + '\nFounder Mode: ' + isFounderSession + '\nHidden Parent: ' + Boolean(hiddenParent));
    }, true);
  }

  // Floating Smooth Scroll-to-Top Button + Exact Scroll Diagnostic Alert
  (function initScrollToTopBtn() {
    if (document.getElementById('pgScrollTopBtn') || location.pathname.includes('admin')) return;

    const bounceStyle = document.createElement('style');
    bounceStyle.textContent = `
      @keyframes pgSmoothFloatJump {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      #pgScrollTopBtn {
        animation: pgSmoothFloatJump 1.8s ease-in-out infinite;
      }
    `;
    document.head.appendChild(bounceStyle);

    const btn = document.createElement('button');
    btn.id = 'pgScrollTopBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.style.cssText = 'position:fixed;right:18px;bottom:94px;z-index:2147483647;width:36px;height:36px;border:none;background:transparent;padding:0;display:none;align-items:center;justify-content:center;cursor:pointer;';
    btn.innerHTML = '<svg id="pgScrollTopSvg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(btn);

    function syncIconTheme() {
      const svg = document.getElementById('pgScrollTopSvg');
      if (!svg) return;
      const cls = ((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase();
      const attr = (document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || '').toLowerCase();
      const bg = getComputedStyle(document.body).backgroundColor || '';
      const rgb = bg.match(/\d+/g);
      const isDarkBg = rgb ? ((Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000 < 128) : false;
      const isDark = /dark/.test(cls) || /dark/.test(attr) || isDarkBg;

      svg.setAttribute('stroke', isDark ? '#ffffff' : '#0f172a');
      btn.style.filter = isDark
        ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'
        : 'drop-shadow(0 2px 5px rgba(255,255,255,0.85))';
    }

    function updateScrollBtn() {
      syncIconTheme();
      let maxScroll = window.scrollY || document.documentElement.scrollTop || 0;
      document.querySelectorAll('div, main, section').forEach(el => {
        if (el.scrollTop > maxScroll) maxScroll = el.scrollTop;
      });
      btn.style.display = maxScroll > 60 ? 'flex' : 'none';
    }

    btn.onclick = function() {
      document.querySelectorAll('div, main, section').forEach(el => {
        if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: 'smooth' });
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => { btn.style.display = 'none'; }, 400);
    };

    document.addEventListener('scroll', updateScrollBtn, { passive: true, capture: true });
    window.addEventListener('scroll', updateScrollBtn, { passive: true });
    setInterval(updateScrollBtn, 500);
  })();

    // Hide browser vertical scrollbar line across entire app (Native App Look)
  if (!document.getElementById('pgHideScrollbarStyle')) {
    const sbStyle = document.createElement('style');
    sbStyle.id = 'pgHideScrollbarStyle';
    sbStyle.textContent = `
      html, body, div, main, section, aside, ul {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      html::-webkit-scrollbar, body::-webkit-scrollbar, div::-webkit-scrollbar,
      main::-webkit-scrollbar, section::-webkit-scrollbar, aside::-webkit-scrollbar, ul::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
    `;
    document.head.appendChild(sbStyle);
  }

  // Top-Left "Get Pro" Pill Button + Top-to-Bottom PerGenie Pro Page + Bottom Slide-Up Bar
  (function initPerGenieProShowcase() {
    if (document.getElementById('pgTopGetProPill') || location.pathname.includes('admin')) return;

    const animStyle = document.createElement('style');
    animStyle.textContent = `
      @keyframes pgPageSlideDown {
        from { transform: translateY(-100%); opacity: 0.7; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes pgFooterSlideUp {
        from { transform: translateY(100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .pg-pro-page-enter {
        animation: pgPageSlideDown 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .pg-pro-footer-enter {
        animation: pgFooterSlideUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) 0.22s both;
      }
    `;
    document.head.appendChild(animStyle);

    function isPageDark() {
      const cls = ((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase();
      const attr = (document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || '').toLowerCase();
      const bg = getComputedStyle(document.body).backgroundColor || '';
      const rgb = bg.match(/\d+/g);
      const darkBg = rgb ? ((Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000 < 128) : false;
      return /dark/.test(cls) || /dark/.test(attr) || darkBg;
    }

    // Top-Left "Get Pro" Pill next to Menu (=) button
    const pill = document.createElement('button');
    pill.id = 'pgTopGetProPill';
    pill.type = 'button';
    pill.style.cssText = 'position:fixed;top:15px;left:64px;z-index:30;height:36px;padding:0 14px;border-radius:999px;border:none;display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;transition:opacity 0.2s ease;';
    document.body.appendChild(pill);

    function syncPillTheme() {
      const dark = isPageDark();
      const isPro = localStorage.getItem('pergenie_pro') === '1';
      pill.style.background = dark ? 'rgba(37, 99, 235, 0.24)' : '#e8f0fe';
      pill.style.color = dark ? '#93c5fd' : '#1a73e8';
      pill.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/></svg>' +
        '<span>' + (isPro ? 'Pro Active' : 'Get Pro') + '</span>';
    }
    syncPillTheme();
    setInterval(syncPillTheme, 800);

    async function getAdminLivePrice() {
      const cached = JSON.parse(localStorage.getItem('pg_site_config_backup') || '{}');
      let price = Number(cached.proPrice || 99);
      try {
        const pid = localStorage.getItem('pg_fb_project_id') || 'pergenie-ai';
        const fbHost = ['firestore', 'googleapis', 'com'].join('.');
        const r = await fetch(`https://${fbHost}/v1/projects/${pid}/databases/(default)/documents/config/site`);
        if (r.ok) {
          const d = await r.json();
          if (d?.fields?.proPrice?.integerValue) price = Number(d.fields.proPrice.integerValue);
        }
      } catch (e) {}
      return price;
    }

    pill.onclick = async function() {
      const existing = document.getElementById('pgFullProUpgradePage');
      if (existing) existing.remove();

      const dark = isPageDark();
      const livePrice = await getAdminLivePrice();
      const bg = dark ? '#0b0d12' : '#ffffff';
      const cardBg = dark ? '#141720' : '#ffffff';
      const borderCol = dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.09)';
      const titleCol = dark ? '#ffffff' : '#0f172a';
      const subCol = dark ? '#94a3b8' : '#475569';
      const backBtnBg = dark ? '#1e293b' : '#f1f5f9';
      const ctaBg = dark ? '#ffffff' : '#09090b';
      const ctaFg = dark ? '#09090b' : '#ffffff';

      const features = [
        { name: 'Access to PerGenie AI', free: true, pro: true },
        { name: 'Advanced reasoning & fast mode', free: false, pro: true },
        { name: 'Unlimited messages & uploads', free: false, pro: true },
        { name: 'Ad-free workspace experience', free: false, pro: true },
        { name: 'Expanded memory & context', free: false, pro: true },
        { name: 'Early access to new features', free: false, pro: true }
      ];

      const overlay = document.createElement('div');
      overlay.id = 'pgFullProUpgradePage';
      overlay.className = 'pg-pro-page-enter';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:99990;background:' + bg + ';color:' + titleCol + ';display:flex;flex-direction:column;justify-content:space-between;overflow-y:auto;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

      overlay.innerHTML =
        '<div style="padding:16px 20px 140px;">' +
          /* Top Circular Back Button */
          '<button type="button" id="pgCloseProPageBtn" style="width:40px;height:40px;border-radius:50%;border:none;background:' + backBtnBg + ';color:' + titleCol + ';display:inline-flex;align-items:center;justify-content:center;font-size:19px;cursor:pointer;margin-bottom:18px;">←</button>' +

          /* PerGenie Pro Heading */
          '<div style="font-size:30px;font-weight:700;letter-spacing:-0.02em;margin-bottom:8px;">' +
            'PerGenie <span style="color:#1a73e8;">Pro</span>' +
          '</div>' +
          '<div style="font-size:14.5px;color:' + subCol + ';line-height:1.45;margin-bottom:22px;">' +
            'Get more access with advanced intelligence and agents' +
          '</div>' +

          /* Features Comparison Table Card */
          '<div style="border-radius:20px;border:1px solid ' + borderCol + ';background:' + cardBg + ';padding:16px 18px;">' +
            '<div style="display:grid;grid-template-columns:1fr 48px 48px;align-items:center;padding-bottom:12px;border-bottom:1px solid ' + borderCol + ';font-size:13px;font-weight:600;">' +
              '<span style="color:' + subCol + ';">Features</span>' +
              '<span style="text-align:center;color:' + subCol + ';">Free</span>' +
              '<span style="text-align:center;color:#1a73e8;font-weight:700;">Pro</span>' +
            '</div>' +

            features.map(f =>
              '<div style="display:grid;grid-template-columns:1fr 48px 48px;align-items:center;padding:13px 0;border-bottom:1px solid ' + borderCol + ';font-size:13.5px;">' +
                '<span style="color:' + titleCol + ';padding-right:8px;">' + f.name + '</span>' +
                '<span style="text-align:center;color:' + subCol + ';font-weight:700;">' + (f.free ? '✓' : '—') + '</span>' +
                '<span style="text-align:center;color:#1a73e8;font-weight:900;font-size:15px;">✓</span>' +
              '</div>'
            ).join('') +
          '</div>' +
        '</div>' +

        /* Bottom-Up Slide-Up Upgrade Bar */
        '<div class="pg-pro-footer-enter" style="position:fixed;left:0;right:0;bottom:0;padding:14px 20px 22px;background:' + bg + ';border-top:1px solid ' + borderCol + ';text-align:center;">' +
          '<div id="pgRestoreSubTxt" style="font-size:13.5px;font-weight:600;color:' + titleCol + ';margin-bottom:12px;cursor:pointer;">Restore subscription</div>' +
          '<button type="button" id="pgLaunchCheckoutFromPageBtn" style="width:100%;max-width:420px;padding:15px;border-radius:999px;border:none;background:' + ctaBg + ';color:' + ctaFg + ';font-size:15.5px;font-weight:700;cursor:pointer;margin-bottom:10px;">Upgrade for ₹' + livePrice + '.00</button>' +
          '<div style="font-size:11.5px;color:' + subCol + ';">Renews monthly. Cancel anytime.</div>' +
        '</div>';

      document.body.appendChild(overlay);

      document.getElementById('pgCloseProPageBtn').onclick = () => overlay.remove();
      document.getElementById('pgRestoreSubTxt').onclick = () => {
        if (typeof showPgToast === 'function') showPgToast('Checking Subscription...', 'Signed-in account verified');
      };
      document.getElementById('pgLaunchCheckoutFromPageBtn').onclick = () => {
        if (typeof window.openRealProCheckout === 'function') {
          window.openRealProCheckout();
        }
      };
    };
  })(); 

  // Full-App ChatGPT-Style Pure Milk-White + Frosted Glass Light Mode
  (function applyPureMilkWhiteGlassTheme() {
    if (document.getElementById('pgMilkWhiteGlassStyle') || location.pathname.includes('admin')) return;

    const style = document.createElement('style');
    style.id = 'pgMilkWhiteGlassStyle';
    style.textContent = `
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]),
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) body {
        --bg: #ffffff !important;
        --bg-primary: #ffffff !important;
        --bg-secondary: #ffffff !important;
        --bg-tertiary: #f7f7f8 !important;
        --surface: #ffffff !important;
        --sidebar-bg: #ffffff !important;
        background-color: #ffffff !important;
        background: #ffffff !important;
        color: #0d0d0d !important;
      }
      /* Home, New Chat, Splash & Full Side Drawer Pure Milk-White */
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) main,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #app,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #chatContainer,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #chatMessages,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #splashScreen,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) aside,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) aside > div,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="sidebar"],
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="drawer"],
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="drawer"] > div {
        background-color: #ffffff !important;
        background: #ffffff !important;
      }
      /* Frosted Glass Floating Cards, Header & Bottom Composer */
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) header,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) .ai-bubble,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="card"],
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="input"],
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="composer"] {
        background: rgba(255, 255, 255, 0.88) !important;
        backdrop-filter: blur(20px) !important;
        -webkit-backdrop-filter: blur(20px) !important;
        border-color: rgba(0, 0, 0, 0.07) !important;
      }
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) .user-bubble {
        background: #e8f0fe !important;
        color: #0d0d0d !important;
        font-weight: 500 !important;
        border: 1px solid rgba(26, 115, 232, 0.14) !important;
      }
      html.dark .user-bubble,
      html.dark-mode .user-bubble,
      html[data-theme="dark"] .user-bubble {
        background: rgba(37, 99, 235, 0.24) !important;
        color: #f8fafc !important;
        border: 1px solid rgba(147, 197, 253, 0.22) !important;
      }
      aside [class*="chat"], aside [class*="history"] > div,
      [class*="sidebar"] [class*="chat"], [class*="drawer"] [class*="chat"] {
        font-size: 15.5px !important;
        font-weight: 500 !important;
        color: #0f172a !important;
        opacity: 1 !important;
      }
      html.dark aside [class*="chat"], html.dark [class*="drawer"] [class*="chat"] {
        color: #f8fafc !important;
      }
    `;
    document.head.appendChild(style);
    })();
  // ChatGPT-Style 1s Long-Press Menu + Persistent Pinned Drawer (Max 3 + Drag-to-Expand + Bottom-Right Collapse Arrow)
  (function initChatLongPressMenu() {
    if (window.__pgChatHoldMenuLoaded || location.pathname.includes('admin')) return;
    window.__pgChatHoldMenuLoaded = true;

    let isPinnedExpanded = false;

    function getPinnedSet() {
      try {
        return new Set(JSON.parse(localStorage.getItem('pg_pinned_chats') || '[]'));
      } catch (e) { return new Set(); }
    }

    function savePinnedSet(setObj) {
      localStorage.setItem('pg_pinned_chats', JSON.stringify(Array.from(setObj)));
    }

    const style = document.createElement('style');
    style.textContent = `
      aside, aside *, [class*="sidebar"], [class*="sidebar"] *, [class*="drawer"], [class*="drawer"] * {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      .pg-hidden-x-btn {
        display: none !important;
      }
      /* Bigger & Darker Chat Titles */
      aside [class*="chat"], aside [class*="history"] > div,
      [class*="sidebar"] [class*="chat"], [class*="drawer"] [class*="chat"] {
        font-size: 16.5px !important;
        font-weight: 500 !important;
        color: #0d0d0d !important;
        opacity: 1 !important;
      }
      html.dark aside [class*="chat"], html.dark [class*="drawer"] [class*="chat"] {
        color: #f8fafc !important;
      }
      /* Full-Width Horizontal Divider Line matching bottom Theme Settings border */
      #pgPinnedDividerBar {
        width: calc(100% + 32px);
        margin: 8px -16px 10px -16px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4px 0 8px 0;
        cursor: ns-resize;
        touch-action: none;
      }
      html.dark #pgPinnedDividerBar {
        border-bottom-color: rgba(255, 255, 255, 0.10);
      }
      #pgPinnedDragPill {
        width: 36px;
        height: 4px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.18);
      }
      html.dark #pgPinnedDragPill {
        background: rgba(255, 255, 255, 0.24);
      }
      #pgPinnedWrapper {
        overflow-y: auto;
        transition: max-height 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes pgPopContextCard {
        from { opacity: 0; transform: scale(0.92) translateY(-6px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      #pgChatHoldMenuCard {
        animation: pgPopContextCard 0.18s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
    `;
    document.head.appendChild(style);

    function isDarkThemeNow() {
      const cls = ((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase();
      const attr = (document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || '').toLowerCase();
      return /dark/.test(cls) || /dark/.test(attr);
    }

    function getRowTitle(row) {
      const node = Array.from(row.querySelectorAll('span, div, p')).find(n => {
        const tx = (n.textContent || '').trim();
        return tx && tx !== '✕' && tx !== '×' && !n.classList.contains('pg-pin-badge-icon') && n.children.length === 0;
      }) || row;
      return (node.textContent || '').trim();
    }

    function cleanChatRowIcons() {
      const drawer = document.querySelector('aside, [class*="sidebar"], [class*="drawer"]');
      if (!drawer) return;
      drawer.querySelectorAll('[class*="chat"], [class*="history"] > div, li, a').forEach(row => {
        if (row === drawer || row.closest('#pgChatHoldMenuCard')) return;
        const rowTxt = (row.textContent || '').trim();
        if (!rowTxt || /Theme Settings|Sign Out|CHAT HISTORY/i.test(rowTxt)) return;

        Array.from(row.children).forEach((child, idx) => {
          if (child.classList.contains('pg-pin-badge-icon')) return;
          if (idx > 0 || child.tagName === 'BUTTON' || child.tagName === 'I' || child.tagName === 'SVG') {
            child.style.setProperty('display', 'none', 'important');
          }
        });
        row.querySelectorAll('button, i, svg').forEach(ic => {
          if (!ic.closest('.pg-pin-badge-icon')) {
            ic.style.setProperty('display', 'none', 'important');
          }
        });
      });
    }
        let isSyncingPins = false;

    function syncPinnedSectionUI(container) {
      if (!container || isSyncingPins) return;
      isSyncingPins = true;

      try {
        const pinnedSet = getPinnedSet();

        // Unwrap existing wrapper temporarily to gather all chat rows cleanly
        let wrapper = document.getElementById('pgPinnedWrapper');
        let divider = document.getElementById('pgPinnedDividerBar');
        let collapseBtn = document.getElementById('pgPinnedCollapseArrow');

        if (wrapper) {
          Array.from(wrapper.children).forEach(ch => container.insertBefore(ch, wrapper));
          wrapper.remove();
        }
        if (divider) divider.remove();
        if (collapseBtn) collapseBtn.remove();

        const rows = Array.from(container.children).filter(el =>
          el.nodeType === 1 && !/CHAT HISTORY/i.test((el.textContent || '').trim())
        );

        const pinnedRows = [];
        const unpinnedRows = [];

        rows.forEach(r => {
          const title = getRowTitle(r);
          const oldBadge = r.querySelector('.pg-pin-badge-icon');
          if (title && pinnedSet.has(title)) {
            r.dataset.pgPinned = '1';
            pinnedRows.push(r);
            if (!oldBadge) {
              r.style.display = 'flex';
              r.style.alignItems = 'center';
              r.style.justifyContent = 'space-between';
              const badge = document.createElement('span');
              badge.className = 'pg-pin-badge-icon';
              badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;opacity:0.8;margin-left:8px;flex-shrink:0;';
              badge.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>';
              r.appendChild(badge);
            }
          } else {
            r.dataset.pgPinned = '0';
            if (oldBadge) oldBadge.remove();
            unpinnedRows.push(r);
          }
        });

        // Show/hide unpinned rows when Pinned section is expanded full-height
        unpinnedRows.forEach(u => {
          u.style.display = isPinnedExpanded ? 'none' : '';
        });

        if (pinnedRows.length > 0) {
          wrapper = document.createElement('div');
          wrapper.id = 'pgPinnedWrapper';
          // Max 3 pinned chats height (~156px) when compact, or full sidebar height when expanded
          wrapper.style.maxHeight = isPinnedExpanded ? 'calc(100vh - 210px)' : '156px';
          pinnedRows.forEach(p => wrapper.appendChild(p));
          container.prepend(wrapper);

          // Full-width horizontal divider line matching bottom Theme Settings divider
          divider = document.createElement('div');
          divider.id = 'pgPinnedDividerBar';
          divider.innerHTML = pinnedRows.length > 3 ? '<div id="pgPinnedDragPill"></div>' : '';
          wrapper.insertAdjacentElement('afterend', divider);

          // Expand to full sidebar height if user drags divider down or scrolls 4th pinned chat into view
          let startY = 0;
          divider.addEventListener('touchstart', e => {
            startY = e.touches[0].clientY;
          }, { passive: true });
          divider.addEventListener('touchmove', e => {
            if (pinnedRows.length > 3 && (e.touches[0].clientY - startY) > 28 && !isPinnedExpanded) {
              isPinnedExpanded = true;
              syncPinnedSectionUI(container);
            }
          }, { passive: true });

          wrapper.addEventListener('scroll', () => {
            if (pinnedRows.length > 3 && wrapper.scrollTop > 36 && !isPinnedExpanded) {
              isPinnedExpanded = true;
              syncPinnedSectionUI(container);
            }
          }, { passive: true });

          // Bottom-Right Arrow Button to collapse expanded Pinned list back to 3 chats
          if (isPinnedExpanded) {
            const drawer = container.closest('aside, [class*="sidebar"], [class*="drawer"]') || document.body;
            collapseBtn = document.createElement('button');
            collapseBtn.id = 'pgPinnedCollapseArrow';
            collapseBtn.type = 'button';
            collapseBtn.setAttribute('aria-label', 'Collapse pinned chats');
            collapseBtn.style.cssText = 'position:absolute;right:16px;bottom:145px;z-index:50;width:36px;height:36px;border-radius:50%;border:1px solid rgba(128,128,128,0.22);background:' + (isDarkThemeNow() ? '#1e293b' : '#ffffff') + ';color:' + (isDarkThemeNow() ? '#ffffff' : '#0f172a') + ';display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.16);';
            collapseBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
            collapseBtn.onclick = () => {
              isPinnedExpanded = false;
              syncPinnedSectionUI(container);
            };
            drawer.appendChild(collapseBtn);
          }
        } else {
          isPinnedExpanded = false;
        }
      } finally {
        isSyncingPins = false;
      }
    }

    function findHistoryContainer() {
      const drawer = document.querySelector('aside, [class*="sidebar"], [class*="drawer"]');
      if (!drawer) return null;
      const sampleRow = Array.from(drawer.querySelectorAll('[class*="chat"], [class*="history"] > div, li, a')).find(r => {
        const tx = (r.textContent || '').trim();
        return tx && !/New chat|Theme Settings|Sign Out|CHAT HISTORY/i.test(tx);
      });
      return sampleRow ? (sampleRow.closest('#pgPinnedWrapper')?.parentElement || sampleRow.parentElement) : null;
    }

    function refreshDrawerAll() {
      cleanChatRowIcons();
      const cont = findHistoryContainer();
      if (cont) syncPinnedSectionUI(cont);
    }

    refreshDrawerAll();
    new MutationObserver(refreshDrawerAll).observe(document.body, { childList: true, subtree: true });

    function closeHoldMenu() {
      const old = document.getElementById('pgChatHoldMenuCard');
      if (old) old.remove();
      const bd = document.getElementById('pgChatHoldBackdrop');
      if (bd) bd.remove();
    }

    function openChatActionCard(chatRowEl) {
      closeHoldMenu();
      if (navigator.vibrate) navigator.vibrate(25);

      const dark = isDarkThemeNow();
      const rect = chatRowEl.getBoundingClientRect();
      const topPos = Math.min(window.innerHeight - 190, rect.bottom + 6);
      const leftPos = Math.min(window.innerWidth - 220, Math.max(24, rect.left + 36));

      const backdrop = document.createElement('div');
      backdrop.id = 'pgChatHoldBackdrop';
      backdrop.style.cssText = 'position:fixed;inset:0;z-index:2147483645;background:transparent;';
      backdrop.onclick = closeHoldMenu;
      document.body.appendChild(backdrop);

      const titleText = getRowTitle(chatRowEl);
      const pinnedSet = getPinnedSet();
      const isPinned = pinnedSet.has(titleText);

      const menu = document.createElement('div');
      menu.id = 'pgChatHoldMenuCard';
      menu.style.cssText = 'position:fixed;top:' + topPos + 'px;left:' + leftPos + 'px;z-index:2147483646;width:205px;border-radius:20px;padding:8px 0;background:' + (dark ? 'rgba(30,32,40,0.96)' : '#ffffff') + ';color:' + (dark ? '#f8fafc' : '#0f172a') + ';border:1px solid ' + (dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)') + ';box-shadow:0 16px 40px rgba(0,0,0,0.22);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

      const pinSvg = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>';
      const renameSvg = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>';
      const deleteSvg = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';

      menu.innerHTML =
        '<button type="button" id="pgHoldPinBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:inherit;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          pinSvg + '<span>' + (isPinned ? 'Unpin' : 'Pin') + '</span>' +
        '</button>' +
        '<button type="button" id="pgHoldRenameBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:inherit;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          renameSvg + '<span>Rename</span>' +
        '</button>' +
        '<button type="button" id="pgHoldDeleteBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:#ef4444;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          deleteSvg + '<span>Delete</span>' +
        '</button>';

      document.body.appendChild(menu);

      // 1. Persistent Pin / Unpin
      document.getElementById('pgHoldPinBtn').onclick = () => {
        const setNow = getPinnedSet();
        if (isPinned) {
          setNow.delete(titleText);
        } else {
          setNow.add(titleText);
        }
        savePinnedSet(setNow);
        closeHoldMenu();
        refreshDrawerAll();
      };

      // 2. Luxury Custom Rename Modal
      document.getElementById('pgHoldRenameBtn').onclick = () => {
        const titleNode = Array.from(chatRowEl.querySelectorAll('span, div, p')).find(n => {
          const tx = (n.textContent || '').trim();
          return tx && tx !== '✕' && tx !== '×' && !n.classList.contains('pg-pin-badge-icon') && n.children.length === 0;
        }) || chatRowEl;
        const oldName = (titleNode.textContent || '').trim();
        closeHoldMenu();

        const modalBd = document.createElement('div');
        modalBd.id = 'pgLuxuryRenameModal';
        modalBd.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.52);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

        const card = document.createElement('div');
        card.style.cssText = 'width:100%;max-width:340px;border-radius:24px;padding:22px 20px 18px;background:' + (dark ? 'rgba(24,26,34,0.96)' : 'rgba(255,255,255,0.96)') + ';color:' + (dark ? '#f8fafc' : '#0f172a') + ';border:1px solid ' + (dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)') + ';box-shadow:0 24px 60px rgba(0,0,0,0.32);';

        card.innerHTML =
          '<div style="font-size:17.5px;font-weight:700;text-align:left;margin-bottom:14px;">Rename Chat</div>' +
          '<input id="pgLuxuryRenameInp" type="text" value="' + oldName.replace(/"/g, '&quot;') + '" style="width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid ' + (dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)') + ';background:' + (dark ? '#11131a' : '#f8fafc') + ';color:inherit;font-size:15px;outline:none;margin-bottom:18px;box-sizing:border-box;"/>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;">' +
            '<button type="button" id="pgRenameCancelBtn" style="padding:9px 16px;border-radius:12px;border:none;background:transparent;color:#ef4444;font-size:15px;font-weight:700;cursor:pointer;">Cancel</button>' +
            '<button type="button" id="pgRenameSaveBtn" style="padding:9px 20px;border-radius:999px;border:none;background:' + (dark ? 'rgba(37,99,235,0.24)' : '#e8f0fe') + ';color:' + (dark ? '#93c5fd' : '#1a73e8') + ';font-size:15px;font-weight:700;cursor:pointer;">Save</button>' +
          '</div>';

        modalBd.appendChild(card);
        document.body.appendChild(modalBd);

        const inp = document.getElementById('pgLuxuryRenameInp');
        setTimeout(() => { inp.focus(); inp.select(); }, 50);

        document.getElementById('pgRenameCancelBtn').onclick = () => modalBd.remove();
        modalBd.onclick = (ev) => { if (ev.target === modalBd) modalBd.remove(); };
        document.getElementById('pgRenameSaveBtn').onclick = () => {
          const val = (inp.value || '').trim();
          if (val) {
            titleNode.textContent = val;
            const s = getPinnedSet();
            if (s.has(oldName)) {
              s.delete(oldName);
              s.add(val);
              savePinnedSet(s);
            }
          }
          modalBd.remove();
        };
      };

      // 3. Delete Action
      document.getElementById('pgHoldDeleteBtn').onclick = () => {
        const s = getPinnedSet();
        if (s.has(titleText)) {
          s.delete(titleText);
          savePinnedSet(s);
        }
        const hiddenX = Array.from(chatRowEl.querySelectorAll('button, span')).find(b => {
          const tx = (b.textContent || '').trim();
          return tx === '✕' || tx === '×' || tx === 'X';
        });
        closeHoldMenu();
        if (hiddenX) {
          hiddenX.click();
        } else {
          chatRowEl.remove();
        }
        setTimeout(refreshDrawerAll, 60);
      };
    }

    let holdTimer = null;
    function findChatRow(target) {
      const drawer = target && target.closest('aside, [class*="sidebar"], [class*="drawer"]');
      if (!drawer) return null;
      const row = target.closest('[class*="chat"], [class*="history"] > div, li, a');
      if (!row || row === drawer) return null;
      const txt = (row.textContent || '').trim();
      if (!txt || /New chat|Theme Settings|Sign Out|CHAT HISTORY/i.test(txt)) return null;
      return row;
    }

    document.addEventListener('touchstart', function(e) {
      const row = findChatRow(e.target);
      if (!row) return;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => openChatActionCard(row), 1000);
    }, { passive: true });

    document.addEventListener('touchend', () => clearTimeout(holdTimer), { passive: true });
    document.addEventListener('touchmove', () => clearTimeout(holdTimer), { passive: true });

    document.addEventListener('mousedown', function(e) {
      const row = findChatRow(e.target);
      if (!row) return;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => openChatActionCard(row), 1000);
    });
    document.addEventListener('mouseup', () => clearTimeout(holdTimer));
  })();
})();

