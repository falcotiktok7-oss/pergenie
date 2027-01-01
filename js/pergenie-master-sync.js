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
  
})();
