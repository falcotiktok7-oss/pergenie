/* === PERGENIE MASTER SITE-WIDE SYNC CONTROLLER (100% CLEAN & ZERO-LAG) === */
(function() {
  if (window.__pgMasterSyncLoaded) return;
  window.__pgMasterSyncLoaded = true;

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

  function getProjectId() {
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

  async function applyMasterAdminSettings() {
    try {
      const pid = getProjectId();
      const fbHost = ['firestore', 'googleapis', 'com'].join('.');
      const r = await fetch(`https://${fbHost}/v1/projects/${pid}/databases/(default)/documents/config/site`);
      if (!r.ok) return;
      const d = await r.json();
      const f = d.fields || {};

      if (f.maintMode?.booleanValue === true && !location.pathname.includes('admin')) {
        document.body.innerHTML =
          '<div style="min-height:100vh;background:#070a12;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:sans-serif;">' +
            '<div style="font-size:22px;font-weight:800;color:#60a5fa;margin-bottom:8px;">PerGenie AI is Upgrading</div>' +
            '<div style="font-size:14px;color:#94a3b8;max-width:340px;">We are rolling out new features. Please check back shortly.</div>' +
          '</div>';
        return;
      }

      if (f.topBanner?.stringValue && !document.getElementById('pgMasterTopBanner')) {
        const bar = document.createElement('div');
        bar.id = 'pgMasterTopBanner';
        bar.style.cssText = 'background:linear-gradient(90deg,#1d4ed8,#2563eb);color:#fff;text-align:center;font-size:12px;font-weight:700;padding:7px 12px;cursor:pointer;z-index:9999;position:relative;';
        bar.textContent = f.topBanner.stringValue;
        bar.onclick = () => { if (typeof window.openRealProCheckout === 'function') window.openRealProCheckout(); };
        document.body.prepend(bar);
      }

      if (f.studioEnabled?.booleanValue === false) {
        const mb = document.getElementById('pgMusicBar');
        if (mb) mb.style.display = 'none';
      }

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
                '<div class="pg-contextual-promo" style="margin-top:14px;border-radius:16px;overflow:hidden;background:#0f172a;border:1px solid rgba(59,130,246,0.28);">' +
                  (videoUrl ? '<video src="' + videoUrl + '" autoplay muted loop playsinline style="width:100%;max-height:170px;object-fit:cover;display:block;"></video>' : '') +
                  '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;">' +
                    '<div style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f8fafc;">' + adTitle + '</div>' +
                    '<a href="' + adLink + '" onclick="if(this.getAttribute(\'href\')===\'#upgrade-pro\'){event.preventDefault();if(window.openRealProCheckout)window.openRealProCheckout();}" style="background:#2563eb;color:#fff;font-size:11.5px;font-weight:800;padding:7px 13px;border-radius:999px;text-decoration:none;flex-shrink:0;">Upgrade</a>' +
                  '</div>' +
                '</div>'
              );
              last.insertAdjacentHTML('beforeend', card);
            }
          }
        });
        obs.observe(box, { childList: true, subtree: true });
      }
    } catch (e) {}
  }
  applyMasterAdminSettings();

  // Unified Master CSS (Pure Milk-White Light Mode, Scrollbar Hider, Soft-Blue User Bubble, Active Chat Blue, '✕' Hider)
  if (!document.getElementById('pgMasterUnifiedCss') && !location.pathname.includes('admin')) {
    const style = document.createElement('style');
    style.id = 'pgMasterUnifiedCss';
    style.textContent = `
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
      aside, aside *, [class*="sidebar"], [class*="sidebar"] *, [class*="drawer"], [class*="drawer"] * {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      /* Hide '✕' and native edit icons inside sidebar rows */
      aside [class*="chat"] button, aside [class*="chat"] svg:not(.pg-keep-svg), aside [class*="chat"] i,
      aside [class*="history"] > div button, aside [class*="history"] > div svg:not(.pg-keep-svg),
      [class*="drawer"] [class*="chat"] button, [class*="drawer"] [class*="chat"] svg:not(.pg-keep-svg) {
        display: none !important;
      }
      /* Bigger & Crisp Dark Chat History Titles */
      aside [class*="chat"], aside [class*="history"] > div,
      [class*="sidebar"] [class*="chat"], [class*="drawer"] [class*="chat"] {
        font-size: 16.5px !important;
        font-weight: 500 !important;
        color: #0d0d0d !important;
        opacity: 1 !important;
        border-radius: 14px !important;
        transition: background 0.16s ease !important;
      }
      html.dark aside [class*="chat"], html.dark [class*="drawer"] [class*="chat"] {
        color: #f8fafc !important;
      }
      /* Active / Held Chat Soft Blue Highlight */
      .pg-active-chat-row {
        background: #e8f0fe !important;
        background-color: #e8f0fe !important;
      }
      html.dark .pg-active-chat-row {
        background: rgba(37, 99, 235, 0.24) !important;
        background-color: rgba(37, 99, 235, 0.24) !important;
      }
      /* Full-Width Horizontal Divider Line matching bottom Theme Settings border */
      #pgPinnedDividerBar {
        width: calc(100% + 32px);
        margin: 6px -16px 8px -16px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.08);
        display: flex;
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
        max-height: 156px;
      }
      /* Full-App Pure Milk-White Light Mode + Soft-Blue User Bubble with Dark Text */
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]),
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) body,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) main,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #app,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #chatContainer,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) #chatMessages,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) aside,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) aside > div,
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="drawer"],
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) [class*="drawer"] > div {
        background-color: #ffffff !important;
        background: #ffffff !important;
      }
      html:not(.dark):not(.dark-mode):not([data-theme="dark"]) .user-bubble {
        background: #e8f0fe !important;
        color: #0d0d0d !important;
        font-weight: 500 !important;
        border: 1px solid rgba(26, 115, 232, 0.14) !important;
      }
      html.dark .user-bubble, html.dark-mode .user-bubble, html[data-theme="dark"] .user-bubble {
        background: rgba(37, 99, 235, 0.24) !important;
        color: #f8fafc !important;
        border: 1px solid rgba(147, 197, 253, 0.22) !important;
      }
      @keyframes pgSmoothFloatJump {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      #pgScrollTopBtn {
        animation: pgSmoothFloatJump 1.8s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }
   // Paid Non-Founder Pro Ad Hider
  function hideAllAdsNow() {
    if (checkFounderAndResetTestPro()) return;
    const exp = Number(localStorage.getItem('pg_pro_expires_at') || '0');
    if (exp > Date.now()) localStorage.setItem('pergenie_pro', '1');
    if (localStorage.getItem('pergenie_pro') !== '1') return;
    document.querySelectorAll('.pg-contextual-promo, [data-ad-slot="true"]').forEach(el => {
      el.style.setProperty('display', 'none', 'important');
    });
  }
  setInterval(hideAllAdsNow, 1500);

  // Floating Smooth Scroll-to-Top Only-Icon Button (Auto Light/Dark)
  (function initScrollToTopBtn() {
    if (document.getElementById('pgScrollTopBtn') || location.pathname.includes('admin')) return;
    const btn = document.createElement('button');
    btn.id = 'pgScrollTopBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.style.cssText = 'position:fixed;right:18px;bottom:94px;z-index:2147483647;width:36px;height:36px;border:none;background:transparent;padding:0;display:none;align-items:center;justify-content:center;cursor:pointer;';
    btn.innerHTML = '<svg id="pgScrollTopSvg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(btn);

    function updateScrollBtn() {
      const svg = document.getElementById('pgScrollTopSvg');
      const isDark = /dark/.test(((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase());
      if (svg) svg.setAttribute('stroke', isDark ? '#ffffff' : '#0f172a');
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
    setInterval(updateScrollBtn, 600);
  })();

  // Top-Left "Get Pro" Pill + Single-Instance Top-to-Bottom Upgrade Page
  (function initPerGenieProShowcase() {
    if (document.getElementById('pgTopGetProPill') || location.pathname.includes('admin')) return;
    const pill = document.createElement('button');
    pill.id = 'pgTopGetProPill';
    pill.type = 'button';
    pill.style.cssText = 'position:fixed;top:15px;left:64px;z-index:30;height:36px;padding:0 14px;border-radius:999px;border:none;display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    document.body.appendChild(pill);

    function isDarkNow() {
      return /dark/.test(((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase());
    }
    function syncPill() {
      const dark = isDarkNow();
      const isPro = localStorage.getItem('pergenie_pro') === '1';
      pill.style.background = dark ? 'rgba(37, 99, 235, 0.24)' : '#e8f0fe';
      pill.style.color = dark ? '#93c5fd' : '#1a73e8';
      pill.innerHTML =
        '<svg class="pg-keep-svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/></svg>' +
        '<span>' + (isPro ? 'Pro Active' : 'Get Pro') + '</span>';
    }
    syncPill();
    setInterval(syncPill, 1200);

    let isOpeningPro = false;
    pill.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (isOpeningPro || document.getElementById('pgFullProUpgradePage')) return;
      isOpeningPro = true;

      try {
        const dark = isDarkNow();
        const cached = JSON.parse(localStorage.getItem('pg_site_config_backup') || '{}');
        const livePrice = Number(cached.proPrice || 99);
        const bg = dark ? '#0b0d12' : '#ffffff';
        const cardBg = dark ? '#141720' : '#ffffff';
        const borderCol = dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.09)';
        const titleCol = dark ? '#ffffff' : '#0f172a';
        const subCol = dark ? '#94a3b8' : '#475569';

        const features = [
          { name: 'Access to PerGenie AI', free: true },
          { name: 'Advanced reasoning & fast mode', free: false },
          { name: 'Unlimited messages & uploads', free: false },
          { name: 'Ad-free workspace experience', free: false },
          { name: 'Expanded memory & context', free: false }
        ];

        const overlay = document.createElement('div');
        overlay.id = 'pgFullProUpgradePage';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:99990;background:' + bg + ';color:' + titleCol + ';display:flex;flex-direction:column;justify-content:space-between;overflow-y:auto;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;transform:translateY(-100%);transition:transform 0.34s cubic-bezier(0.22,1,0.36,1);';

        overlay.innerHTML =
          '<div style="padding:16px 20px 140px;">' +
            '<button type="button" id="pgCloseProPageBtn" style="width:40px;height:40px;border-radius:50%;border:none;background:' + (dark ? '#1e293b' : '#f1f5f9') + ';color:' + titleCol + ';display:inline-flex;align-items:center;justify-content:center;font-size:19px;cursor:pointer;margin-bottom:18px;">←</button>' +
            '<div style="font-size:30px;font-weight:700;margin-bottom:8px;">PerGenie <span style="color:#1a73e8;">Pro</span></div>' +
            '<div style="font-size:14.5px;color:' + subCol + ';margin-bottom:22px;">Get more access with advanced intelligence and agents</div>' +
            '<div style="border-radius:20px;border:1px solid ' + borderCol + ';background:' + cardBg + ';padding:16px 18px;">' +
              '<div style="display:grid;grid-template-columns:1fr 48px 48px;padding-bottom:12px;border-bottom:1px solid ' + borderCol + ';font-size:13px;font-weight:600;">' +
                '<span style="color:' + subCol + ';">Features</span><span style="text-align:center;color:' + subCol + ';">Free</span><span style="text-align:center;color:#1a73e8;">Pro</span>' +
              '</div>' +
              features.map(f =>
                '<div style="display:grid;grid-template-columns:1fr 48px 48px;padding:13px 0;border-bottom:1px solid ' + borderCol + ';font-size:13.5px;">' +
                  '<span>' + f.name + '</span><span style="text-align:center;color:' + subCol + ';">' + (f.free ? '✓' : '—') + '</span><span style="text-align:center;color:#1a73e8;font-weight:900;">✓</span>' +
                '</div>'
              ).join('') +
            '</div>' +
          '</div>' +
          '<div id="pgProFooterBar" style="position:fixed;left:0;right:0;bottom:0;padding:14px 20px 22px;background:' + bg + ';border-top:1px solid ' + borderCol + ';text-align:center;transform:translateY(100%);transition:transform 0.3s cubic-bezier(0.22,1,0.36,1);">' +
            '<div style="font-size:13.5px;font-weight:600;margin-bottom:12px;">Restore subscription</div>' +
            '<button type="button" id="pgLaunchCheckoutFromPageBtn" style="width:100%;max-width:420px;padding:15px;border-radius:999px;border:none;background:' + (dark ? '#ffffff' : '#09090b') + ';color:' + (dark ? '#09090b' : '#ffffff') + ';font-size:15.5px;font-weight:700;cursor:pointer;margin-bottom:10px;">Upgrade for ₹' + livePrice + '.00</button>' +
            '<div style="font-size:11.5px;color:' + subCol + ';">Renews monthly. Cancel anytime.</div>' +
          '</div>';

        document.body.appendChild(overlay);
        requestAnimationFrame(() => {
          overlay.style.transform = 'translateY(0)';
          setTimeout(() => {
            const ft = document.getElementById('pgProFooterBar');
            if (ft) ft.style.transform = 'translateY(0)';
          }, 220);
        });

        document.getElementById('pgCloseProPageBtn').onclick = () => {
          document.querySelectorAll('#pgFullProUpgradePage').forEach(el => el.remove());
        };
        document.getElementById('pgLaunchCheckoutFromPageBtn').onclick = () => {
          if (typeof window.openRealProCheckout === 'function') window.openRealProCheckout();
        };
      } finally {
        setTimeout(() => { isOpeningPro = false; }, 500);
      }
    };
  })();
})();
