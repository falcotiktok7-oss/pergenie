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
    if (!document.getElementById('pgLegalFooterLinks') && !location.pathname.includes('admin')) {
    const ftr = document.createElement('div');
    ftr.id = 'pgLegalFooterLinks';
    ftr.style.cssText = 'position:fixed;bottom:4px;right:10px;z-index:90;font-size:10px;opacity:0.65;';
    ftr.innerHTML = '<a href="/legal.html#privacy" style="color:inherit;text-decoration:none;">Privacy</a> • <a href="/legal.html#terms" style="color:inherit;text-decoration:none;">Terms</a> • <a href="/legal.html#refund" style="color:inherit;text-decoration:none;">Refund</a>';
    document.body.appendChild(ftr);
    }
   const FOUNDER_EMAIL = 'gauravarya9277094@gmail.com';

  // Deep-check Firebase IndexedDB & localStorage so Founder Gmail is detected immediately without opening menu
  function checkFounderAndResetTestPro() {
    try {
      const dump = JSON.stringify(localStorage) + ' ' + (document.body.innerText || '');
      if (dump.toLowerCase().includes(FOUNDER_EMAIL)) {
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
            const idbStr = JSON.stringify(allReq.result || []).toLowerCase();
            if (idbStr.includes(FOUNDER_EMAIL)) {
              localStorage.removeItem('pergenie_pro');
              localStorage.removeItem('pg_pro_expires_at');
              localStorage.removeItem('isPro');
              localStorage.removeItem('pg_is_pro');
            }
          };
        } catch (e) {}
      };
    } catch (e) {}
    return false;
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


    // Sync common Pro flags so index.html native code also knows user is Pro
    localStorage.setItem('isPro', 'true');
    localStorage.setItem('pg_is_pro', '1');

    let hiddenCount = 0;

    // 1. Kill any card containing the exact "Ad" pill badge (works across chat history & new chats!)
    document.querySelectorAll('span, div, small, b').forEach(el => {
      if ((el.textContent || '').trim() === 'Ad' && el.children.length === 0) {
        let box = el.parentElement;
        for (let i = 0; i < 5 && box && box !== document.body; i++) {
          const h = box.offsetHeight;
          const w = box.offsetWidth;
          if (h >= 55 && h <= 240 && w >= 180) {
            if (box.style.display !== 'none') {
              box.style.setProperty('display', 'none', 'important');
              hiddenCount++;
            }
            break;
          }
          box = box.parentElement;
        }
      }
    });

    // 2. Kill any class/id named ad-card, sponsor-card, native-ad, promo-card
    document.querySelectorAll('[class*="ad-card"], [class*="adCard"], [id*="adCard"], [id*="nativeAd"], .pg-contextual-promo').forEach(el => {
      if (el.style.display !== 'none') {
        el.style.setProperty('display', 'none', 'important');
        hiddenCount++;
      }
    });

    // 3. Close any open upgrade modal automatically
    document.querySelectorAll('div').forEach(el => {
      const txt = (el.innerText || '').trim();
      if (/Upgrade Your AI Workspace/i.test(txt) && el.offsetHeight > 250 && el.offsetHeight < 650) {
        const closeBtn = el.querySelector('button');
        if (closeBtn && closeBtn.textContent.trim() === '✕') closeBtn.click();
      }
    });

    // 4. Update "Upgrade" buttons to "Pro Active ✓"
    document.querySelectorAll('button').forEach(btn => {
      const t = (btn.textContent || '').trim();
      if (/^upgrade$|^get\s*pro$/i.test(t)) {
        btn.textContent = 'Pro Active ✓';
        btn.style.background = '#16a34a';
        btn.style.color = '#ffffff';
      }
    });

    return hiddenCount;
  }

  // Run immediately + watch every DOM change (Chat History & New Messages) in real time!
  hideAllAdsNow();
  const proDomObserver = new MutationObserver(() => hideAllAdsNow());
  proDomObserver.observe(document.documentElement, { childList: true, subtree: true });

  // Diagnostic check helper (adds ?checkpro=1 to URL to see exact status alert)
  if (location.search.includes('checkpro=1')) {
    setTimeout(() => {
      const status = localStorage.getItem('pergenie_pro') === '1' ? 'ACTIVE (1)' : 'NOT ACTIVE (0)';
      const removed = hideAllAdsNow() || 0;
      alert('PerGenie Pro Status: ' + status + '\nAds Blocked on Screen: ' + removed + '\nExpires: ' + (localStorage.getItem('pg_pro_expires_at') || 'N/A'));
    }, 1200);
  }
})();
