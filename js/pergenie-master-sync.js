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

  // Original PerGenie Zero-Glitch Sidebar (Starred Threads + Timeline + Search + 1s Hold Menu)
  (function initChatDrawerEnhancements() {
    if (window.__pgChatHoldMenuLoaded || location.pathname.includes('admin')) return;
    window.__pgChatHoldMenuLoaded = true;

    let isPinnedExpanded = false;
    let activeChatTitle = '';
    let searchQuery = '';
    let lastSignature = '';

    const drawerCss = document.createElement('style');
    drawerCss.textContent = `
      aside [class*="chat"], aside [class*="history"] > div,
      [class*="sidebar"] [class*="chat"], [class*="drawer"] [class*="chat"] {
        margin-bottom: 8px !important;
        padding: 11px 14px !important;
        border-radius: 14px !important;
        font-size: 15.5px !important;
        font-weight: 500 !important;
        letter-spacing: -0.01em !important;
        line-height: 1.35 !important;
        background: transparent !important;
        background-color: transparent !important;
        transition: background-color 0.15s ease !important;
      }
      aside .pg-active-chat-row, [class*="drawer"] .pg-active-chat-row {
        background: #e8f0fe !important;
        background-color: #e8f0fe !important;
      }
      html.dark aside .pg-active-chat-row, html.dark [class*="drawer"] .pg-active-chat-row {
        background: rgba(37, 99, 235, 0.26) !important;
        background-color: rgba(37, 99, 235, 0.26) !important;
      }
      aside [class*="chat"] svg:not(.pg-keep-svg),
      aside [class*="chat"] i,
      aside [class*="chat"] button,
      [class*="drawer"] [class*="chat"] svg:not(.pg-keep-svg),
      [class*="drawer"] [class*="chat"] i,
      [class*="drawer"] [class*="chat"] button {
        display: none !important;
      }
      .pg-section-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: #64748b;
        padding: 8px 6px 6px 6px;
      }
      html.dark .pg-section-label {
        color: #94a3b8;
      }
    `;
    document.head.appendChild(drawerCss);

    function getPinnedSet() {
      try { return new Set(JSON.parse(localStorage.getItem('pg_pinned_chats') || '[]')); }
      catch (e) { return new Set(); }
    }
    function savePinnedSet(s) {
      localStorage.setItem('pg_pinned_chats', JSON.stringify(Array.from(s)));
    }
    function getRowTitle(row) {
      const node = Array.from(row.querySelectorAll('span, div, p')).find(n => {
        const tx = (n.textContent || '').trim();
        return tx && tx !== '✕' && tx !== '×' && !n.classList.contains('pg-pin-badge-icon') && n.children.length === 0;
      }) || row;
      return (node.textContent || '').trim();
    }

    function injectDrawerSearchBar(drawer) {
      if (document.getElementById('pgDrawerSearchBox')) return;
      const header = drawer.querySelector('div, header');
      if (!header) return;

      const wrap = document.createElement('div');
      wrap.id = 'pgDrawerSearchBox';
      wrap.style.cssText = 'padding:4px 14px 10px 14px;';
      wrap.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px;padding:9px 13px;border-radius:999px;border:1px solid rgba(128,128,128,0.18);background:rgba(128,128,128,0.06);">' +
          '<svg class="pg-keep-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
          '<input id="pgDrawerSearchInp" type="text" placeholder="Filter conversations..." style="width:100%;border:none;background:transparent;color:inherit;font-size:13.5px;outline:none;"/>' +
        '</div>';
      header.insertAdjacentElement('afterend', wrap);

      document.getElementById('pgDrawerSearchInp').addEventListener('input', e => {
        searchQuery = (e.target.value || '').trim().toLowerCase();
        lastSignature = '';
        renderPinnedAndActiveState(true);
      });
    }

    function renderPinnedAndActiveState(force) {
      const drawer = document.querySelector('aside, [class*="sidebar"], [class*="drawer"]');
      if (!drawer) return;

      injectDrawerSearchBar(drawer);

      // Hide native 'CHAT HISTORY' label & '✕' icons cleanly
      drawer.querySelectorAll('div, span, p, button').forEach(el => {
        const tx = (el.textContent || '').trim();
        if (tx === 'CHAT HISTORY' && el.children.length === 0) {
          el.style.setProperty('display', 'none', 'important');
        }
        if ((tx === '✕' || tx === '×' || tx === 'X') && el.children.length === 0) {
          el.style.setProperty('display', 'none', 'important');
        }
      });

      const allRows = Array.from(drawer.querySelectorAll('[class*="chat"], [class*="history"] > div, li, a')).filter(r => {
        const tx = (r.textContent || '').trim();
        return tx && !/New chat|Theme Settings|Sign Out|CHAT HISTORY|Starred Threads|Timeline|Browse archive/i.test(tx) && r !== drawer;
      });
      if (!allRows.length) return;

      if (!activeChatTitle) activeChatTitle = getRowTitle(allRows[0]);

      const pinnedSet = getPinnedSet();
      const sig = allRows.map(getRowTitle).join('|') + '::' + Array.from(pinnedSet).join(',') + '::' + activeChatTitle + '::' + isPinnedExpanded + '::' + searchQuery;
      if (!force && sig === lastSignature) return;
      lastSignature = sig;

      const container = allRows[0].closest('#pgPinnedWrapper')?.parentElement || allRows[0].parentElement;
      if (!container) return;

      const oldWrap = document.getElementById('pgPinnedWrapper');
      if (oldWrap) {
        Array.from(oldWrap.children).forEach(ch => container.insertBefore(ch, oldWrap));
        oldWrap.remove();
      }
      ['pgPinnedHeading', 'pgRecentHeading', 'pgPinnedDividerBar', 'pgPinnedCollapseArrow', 'pgBrowseArchiveLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });

      const freshRows = Array.from(container.children).filter(el =>
        el.nodeType === 1 && !/CHAT HISTORY/i.test((el.textContent || '').trim())
      );

      const pinnedRows = [];
      const unpinnedRows = [];
      let singleActiveAssigned = false;

      freshRows.forEach(r => {
        const title = getRowTitle(r);
        const matchesSearch = !searchQuery || title.toLowerCase().includes(searchQuery);

        const isThisActive = !singleActiveAssigned && Boolean(activeChatTitle && title === activeChatTitle);
        if (isThisActive) singleActiveAssigned = true;
        r.classList.toggle('pg-active-chat-row', isThisActive);

        Array.from(r.children).forEach((ch, idx) => {
          if (ch.classList.contains('pg-pin-badge-icon')) return;
          if (idx > 0) ch.style.setProperty('display', 'none', 'important');
        });

        if (!matchesSearch) {
          r.style.display = 'none';
          return;
        }

        const oldBadge = r.querySelector('.pg-pin-badge-icon');
        if (title && pinnedSet.has(title)) {
          pinnedRows.push(r);
          if (!oldBadge) {
            r.style.display = 'flex';
            r.style.alignItems = 'center';
            r.style.justifyContent = 'space-between';
            const badge = document.createElement('span');
            badge.className = 'pg-pin-badge-icon';
            badge.style.cssText = 'display:inline-flex;align-items:center;opacity:0.82;margin-left:8px;flex-shrink:0;';
            badge.innerHTML = '<svg class="pg-keep-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>';
            r.appendChild(badge);
          }
        } else {
          if (oldBadge) oldBadge.remove();
          unpinnedRows.push(r);
        }
      });

      unpinnedRows.forEach(u => {
        u.style.display = isPinnedExpanded ? 'none' : '';
      });

      // Original PerGenie Heading 2: "Timeline" (above unpinned chats)
      if (!isPinnedExpanded && unpinnedRows.length > 0) {
        const recHead = document.createElement('div');
        recHead.id = 'pgRecentHeading';
        recHead.className = 'pg-section-label';
        recHead.textContent = 'Timeline';
        unpinnedRows[0].insertAdjacentElement('beforebegin', recHead);

        if (unpinnedRows.length > 6) {
          const arch = document.createElement('div');
          arch.id = 'pgBrowseArchiveLink';
          arch.style.cssText = 'font-size:13.5px;font-weight:600;color:#64748b;padding:6px 14px 12px;cursor:pointer;';
          arch.textContent = 'Browse archive →';
          arch.onclick = () => {
            const inp = document.getElementById('pgDrawerSearchInp');
            if (inp) inp.focus();
          };
          unpinnedRows[unpinnedRows.length - 1].insertAdjacentElement('afterend', arch);
        }
      }

      // Original PerGenie Heading 1: "Starred Threads" (with Pin icon)
      if (pinnedRows.length > 0) {
        const pinHead = document.createElement('div');
        pinHead.id = 'pgPinnedHeading';
        pinHead.className = 'pg-section-label';
        pinHead.innerHTML =
          '<svg class="pg-keep-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>' +
          '<span>Starred Threads</span>';

        const wrapper = document.createElement('div');
        wrapper.id = 'pgPinnedWrapper';
        wrapper.style.maxHeight = isPinnedExpanded ? 'calc(100vh - 240px)' : '168px';
        pinnedRows.forEach(p => wrapper.appendChild(p));

        container.prepend(wrapper);
        container.prepend(pinHead);

        const divider = document.createElement('div');
        divider.id = 'pgPinnedDividerBar';
        divider.innerHTML = pinnedRows.length > 3 ? '<div id="pgPinnedDragPill"></div>' : '';
        wrapper.insertAdjacentElement('afterend', divider);

        let startY = 0;
        divider.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
        divider.addEventListener('touchmove', e => {
          if (pinnedRows.length > 3 && (e.touches[0].clientY - startY) > 26 && !isPinnedExpanded) {
            isPinnedExpanded = true;
            renderPinnedAndActiveState(true);
          }
        }, { passive: true });

        wrapper.addEventListener('scroll', () => {
          if (pinnedRows.length > 3 && wrapper.scrollTop > 34 && !isPinnedExpanded) {
            isPinnedExpanded = true;
            renderPinnedAndActiveState(true);
          }
        }, { passive: true });

        if (isPinnedExpanded) {
          const colBtn = document.createElement('button');
          colBtn.id = 'pgPinnedCollapseArrow';
          colBtn.type = 'button';
          colBtn.style.cssText = 'position:absolute;right:16px;bottom:145px;z-index:50;width:36px;height:36px;border-radius:50%;border:1px solid rgba(128,128,128,0.22);background:#ffffff;color:#0f172a;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.16);';
          colBtn.innerHTML = '<svg class="pg-keep-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
          colBtn.onclick = () => { isPinnedExpanded = false; renderPinnedAndActiveState(true); };
          drawer.appendChild(colBtn);
        }
      }
    }

    function openChatMenu(row) {
      const old = document.getElementById('pgChatHoldMenuCard');
      if (old) old.remove();
      const oldBd = document.getElementById('pgChatHoldBackdrop');
      if (oldBd) oldBd.remove();

      const title = getRowTitle(row);
      activeChatTitle = title;
      renderPinnedAndActiveState(true);

      const dark = /dark/.test(((document.documentElement.className || '') + ' ' + (document.body.className || '')).toLowerCase());
      const rect = row.getBoundingClientRect();
      const topPos = Math.min(window.innerHeight - 190, rect.bottom + 6);
      const leftPos = Math.min(window.innerWidth - 220, Math.max(24, rect.left + 36));

      const bd = document.createElement('div');
      bd.id = 'pgChatHoldBackdrop';
      bd.style.cssText = 'position:fixed;inset:0;z-index:2147483645;';
      bd.onclick = () => { bd.remove(); menu.remove(); };
      document.body.appendChild(bd);

      const pinnedSet = getPinnedSet();
      const isPinned = pinnedSet.has(title);

      const menu = document.createElement('div');
      menu.id = 'pgChatHoldMenuCard';
      menu.style.cssText = 'position:fixed;top:' + topPos + 'px;left:' + leftPos + 'px;z-index:2147483646;width:205px;border-radius:20px;padding:8px 0;background:' + (dark ? '#1e2028' : '#ffffff') + ';color:' + (dark ? '#f8fafc' : '#0f172a') + ';border:1px solid rgba(128,128,128,0.16);box-shadow:0 16px 40px rgba(0,0,0,0.22);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

      menu.innerHTML =
        '<button type="button" id="pgHoldPinBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:inherit;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          '<svg class="pg-keep-svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>' +
          '<span>' + (isPinned ? 'Unpin' : 'Pin') + '</span>' +
        '</button>' +
        '<button type="button" id="pgHoldRenameBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:inherit;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          '<svg class="pg-keep-svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>' +
          '<span>Rename</span>' +
        '</button>' +
        '<button type="button" id="pgHoldDeleteBtn" style="width:100%;display:flex;align-items:center;gap:14px;padding:12px 18px;border:none;background:transparent;color:#ef4444;font-size:15px;font-weight:500;cursor:pointer;text-align:left;">' +
          '<svg class="pg-keep-svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>' +
          '<span>Delete</span>' +
        '</button>';

      document.body.appendChild(menu);

      document.getElementById('pgHoldPinBtn').onclick = () => {
        const s = getPinnedSet();
        if (isPinned) s.delete(title); else s.add(title);
        savePinnedSet(s);
        bd.remove(); menu.remove();
        renderPinnedAndActiveState(true);
      };

      document.getElementById('pgHoldRenameBtn').onclick = () => {
        bd.remove(); menu.remove();
        const modalBd = document.createElement('div');
        modalBd.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.52);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
        const card = document.createElement('div');
        card.style.cssText = 'width:100%;max-width:340px;border-radius:24px;padding:22px 20px 18px;background:' + (dark ? '#181a22' : '#ffffff') + ';color:' + (dark ? '#f8fafc' : '#0f172a') + ';box-shadow:0 24px 60px rgba(0,0,0,0.32);';
        card.innerHTML =
          '<div style="font-size:17.5px;font-weight:700;margin-bottom:14px;">Rename Chat</div>' +
          '<input id="pgLuxuryRenameInp" type="text" value="' + title.replace(/"/g, '&quot;') + '" style="width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid rgba(128,128,128,0.22);background:transparent;color:inherit;font-size:15px;outline:none;margin-bottom:18px;box-sizing:border-box;"/>' +
          '<div style="display:flex;justify-content:space-between;">' +
            '<button type="button" id="pgRenameCancelBtn" style="padding:9px 16px;border:none;background:transparent;color:#ef4444;font-size:15px;font-weight:700;cursor:pointer;">Cancel</button>' +
            '<button type="button" id="pgRenameSaveBtn" style="padding:9px 20px;border-radius:999px;border:none;background:#e8f0fe;color:#1a73e8;font-size:15px;font-weight:700;cursor:pointer;">Save</button>' +
          '</div>';
        modalBd.appendChild(card);
        document.body.appendChild(modalBd);
        const inp = document.getElementById('pgLuxuryRenameInp');
        setTimeout(() => { inp.focus(); inp.select(); }, 40);
        document.getElementById('pgRenameCancelBtn').onclick = () => modalBd.remove();
        document.getElementById('pgRenameSaveBtn').onclick = () => {
          const val = (inp.value || '').trim();
          if (val) {
            const node = Array.from(row.querySelectorAll('span, div, p')).find(n => (n.textContent || '').trim() === title) || row;
            node.textContent = val;
            const s = getPinnedSet();
            if (s.has(title)) { s.delete(title); s.add(val); savePinnedSet(s); }
            if (activeChatTitle === title) activeChatTitle = val;
            renderPinnedAndActiveState(true);
          }
          modalBd.remove();
        };
      };

      document.getElementById('pgHoldDeleteBtn').onclick = () => {
        const s = getPinnedSet();
        s.delete(title);
        savePinnedSet(s);
        bd.remove(); menu.remove();
        const delBtn = row.querySelector('button');
        if (delBtn) delBtn.click(); else row.remove();
        setTimeout(() => renderPinnedAndActiveState(true), 60);
      };
    }

    let holdTimer = null;
    let holdStartX = 0;
    let holdStartY = 0;

    function cancelHoldTimer() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    }

    function findRow(t) {
      const drawer = t && t.closest('aside, [class*="sidebar"], [class*="drawer"]');
      if (!drawer) return null;
      const r = t.closest('[class*="chat"], [class*="history"] > div, li, a');
      if (!r || r === drawer) return null;
      const tx = (r.textContent || '').trim();
      if (!tx || /New chat|Theme Settings|Sign Out|CHAT HISTORY|Starred Threads|Timeline|Browse archive/i.test(tx)) return null;
      return r;
    }

    document.addEventListener('click', e => {
      const r = findRow(e.target);
      if (r) {
        activeChatTitle = getRowTitle(r);
        renderPinnedAndActiveState(true);
      }
    }, true);

    document.addEventListener('touchstart', e => {
      cancelHoldTimer();
      if (!e.touches || e.touches.length !== 1) return;
      const r = findRow(e.target);
      if (!r) return;
      holdStartX = e.touches[0].clientX;
      holdStartY = e.touches[0].clientY;
      holdTimer = setTimeout(() => {
        holdTimer = null;
        openChatMenu(r);
      }, 1000);
    }, { passive: true });

    document.addEventListener('touchmove', e => {
      if (!holdTimer || !e.touches || e.touches.length !== 1) {
        cancelHoldTimer();
        return;
      }
      if (Math.abs(e.touches[0].clientX - holdStartX) > 5 || Math.abs(e.touches[0].clientY - holdStartY) > 5) {
        cancelHoldTimer();
      }
    }, { passive: true });

    document.addEventListener('touchend', cancelHoldTimer, { passive: true });
    document.addEventListener('touchcancel', cancelHoldTimer, { passive: true });
    window.addEventListener('blur', cancelHoldTimer);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelHoldTimer(); });

    setInterval(() => renderPinnedAndActiveState(false), 700);
  })();
})();
