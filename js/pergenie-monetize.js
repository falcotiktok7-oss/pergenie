/* === PERGENIE MONETIZATION: LIVE VIDEO ADS + REAL PAYMENT GATEWAY + ADMIN SYNC === */
(function() {
  if (window.__pgMonetizeLoaded) return;
  window.__pgMonetizeLoaded = true;

  const DB_DOC = 'https://googleapis.com';
  let siteConfig = {
    adEnabled: true,
    adVideoUrl: 'https://googleapis.com',
    adTitle: 'PerGenie Pro • Unlock Ad-Free Unlimited AI',
    adLink: '#upgrade-pro',
    adCustomHtml: '',
    proPrice: 199,
    rzpKey: '',
    upiId: '',
    topBanner: ''
  };

  function isProUser() {
    return localStorage.getItem('pergenie_pro') === '1';
  }

  function renderVideoAdWidget() {
    // Find existing dummy ad box at bottom of chat or create video ad container
    const dummyAd = Array.from(document.querySelectorAll('div, a')).find(el =>
      el.children.length <= 4 &&
      /Hostinger\s*\/\s*Domains/i.test(el.textContent || '') &&
      el.offsetHeight > 40 && el.offsetHeight < 180
    );

    if (isProUser() || !siteConfig.adEnabled) {
      if (dummyAd) dummyAd.style.display = 'none';
      const existing = document.getElementById('pgLiveVideoAd');
      if (existing) existing.style.display = 'none';
      return;
    }

    const adHtml = siteConfig.adCustomHtml
      ? siteConfig.adCustomHtml
      : (
        '<div id="pgLiveVideoAd" style="margin:12px auto 6px;max-width:520px;border-radius:16px;overflow:hidden;background:#0f172a;border:1px solid rgba(96,165,250,0.32);box-shadow:0 10px 28px rgba(0,0,0,0.28);">' +
          '<div style="position:relative;width:100%;aspect-ratio:16/7;background:#000;overflow:hidden;">' +
            '<video src="' + (siteConfig.adVideoUrl || 'https://googleapis.com') + '" autoplay muted loop playsinline style="width:100%;height:100%;object-fit:cover;"></video>' +
            '<span style="position:absolute;top:8px;left:8px;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,0.72);color:#fbbf24;font-size:10px;font-weight:800;">SPONSORED VIDEO</span>' +
            '<button type="button" onclick="openRealProCheckout()" style="position:absolute;top:8px;right:8px;padding:3px 9px;border-radius:999px;border:none;background:rgba(37,99,235,0.9);color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Remove Ads</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 13px;">' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="font-size:13px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (siteConfig.adTitle || 'Sponsored Partner').replace(/</g, '&lt;') + '</div>' +
              '<div style="font-size:11px;color:#94a3b8;">Tap to explore offer</div>' +
            '</div>' +
            '<a href="' + (siteConfig.adLink || '#') + '" onclick="if(this.getAttribute(\'href\')===\'#upgrade-pro\'){event.preventDefault();openRealProCheckout();}" target="_blank" rel="noopener noreferrer" style="padding:8px 14px;border-radius:10px;background:#2563eb;color:#fff;font-size:12px;font-weight:800;text-decoration:none;white-space:nowrap;">Visit ↗</a>' +
          '</div>' +
        '</div>'
      );

    if (dummyAd && !dummyAd.dataset.pgReplaced) {
      dummyAd.dataset.pgReplaced = '1';
      dummyAd.innerHTML = adHtml;
      dummyAd.style.background = 'transparent';
      dummyAd.style.border = 'none';
      dummyAd.style.padding = '0';
    }
  }

  // Real Payment Checkout (Razorpay Live + UPI Direct Fallback)
  window.openRealProCheckout = function() {
    const price = Number(siteConfig.proPrice || 199);

    if (siteConfig.rzpKey && window.Razorpay) {
      const options = {
        key: siteConfig.rzpKey,
        amount: price * 100,
        currency: 'INR',
        name: 'PerGenie AI Pro',
        description: 'Ad-Free Experience + Priority AI Access',
        handler: function(response) {
          localStorage.setItem('pergenie_pro', '1');
          localStorage.setItem('pg_payment_id', response.razorpay_payment_id || 'paid');
          renderVideoAdWidget();
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'All ads removed permanently');
        },
        theme: { color: '#2563eb' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
      return;
    }

    // Clean Real Payment Modal (UPI / Card Checkout)
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;z-index:100050;background:rgba(5,8,17,0.88);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:18px;';
    const upiLink = siteConfig.upiId
      ? ('upi://pay?pa=' + encodeURIComponent(siteConfig.upiId) + '&pn=PerGenie%20Pro&am=' + price + '&cu=INR')
      : '';

    modal.innerHTML =
      '<div style="width:100%;max-width:360px;border-radius:24px;padding:22px 18px;background:linear-gradient(155deg,#0f172a,#1e293b);border:1.5px solid rgba(96,165,250,0.4);color:#fff;text-align:center;">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:#60a5fa;margin-bottom:6px;">PERGENIE PRO MEMBERSHIP</div>' +
        '<div style="font-size:26px;font-weight:900;color:#fff;margin-bottom:4px;">₹' + price + ' <span style="font-size:13px;font-weight:600;color:#94a3b8;">/ month</span></div>' +
        '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:16px;">100% Ad-Free Chat, Video Ads Removed &amp; Unlimited Fast AI</div>' +
        (upiLink
          ? '<a href="' + upiLink + '" style="display:block;width:100%;padding:12px;border-radius:12px;background:#22c55e;color:#052e16;font-size:13.5px;font-weight:900;text-decoration:none;margin-bottom:8px;">Pay ₹' + price + ' via UPI App →</a>'
          : '<div style="padding:10px;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-size:11.5px;margin-bottom:10px;">Set your Razorpay Key or UPI ID in <strong>/admin.html</strong> to accept live payments!</div>'
        ) +
        '<button type="button" id="pgClosePayBtn" style="width:100%;padding:10px;border-radius:11px;border:1px solid rgba(255,255,255,0.16);background:transparent;color:#cbd5e1;font-weight:700;cursor:pointer;">Cancel</button>' +
      '</div>';
    document.body.appendChild(modal);
    document.getElementById('pgClosePayBtn').onclick = () => modal.remove();
  };

  // Intercept any dummy "Upgrade / Pro" button click across the site
  document.addEventListener('click', function(e) {
    const btn = e.target && e.target.closest('button, a');
    if (!btn) return;
    const label = (btn.textContent || '').trim();
    if (/^(upgrade|get\s*pro|pergenie\s*pro|go\s*pro|subscribe)$/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.openRealProCheckout();
    }
  }, true);

  async function initMonetization() {
    try {
      const r = await fetch(DB_DOC);
      if (r.ok) {
        const d = await r.json();
        const f = d.fields || {};
        siteConfig.adEnabled = f.adEnabled?.booleanValue ?? true;
        if (f.adVideoUrl?.stringValue) siteConfig.adVideoUrl = f.adVideoUrl.stringValue;
        if (f.adTitle?.stringValue) siteConfig.adTitle = f.adTitle.stringValue;
        if (f.adLink?.stringValue) siteConfig.adLink = f.adLink.stringValue;
        if (f.adCustomHtml?.stringValue) siteConfig.adCustomHtml = f.adCustomHtml.stringValue;
        if (f.proPrice?.integerValue) siteConfig.proPrice = Number(f.proPrice.integerValue);
        if (f.rzpKey?.stringValue) siteConfig.rzpKey = f.rzpKey.stringValue;
        if (f.upiId?.stringValue) siteConfig.upiId = f.upiId.stringValue;
        if (f.topBanner?.stringValue) {
          const b = document.createElement('div');
          b.style.cssText = 'background:linear-gradient(90deg,#1d4ed8,#2563eb);color:#fff;text-align:center;font-size:11.5px;font-weight:700;padding:6px 12px;cursor:pointer;';
          b.textContent = f.topBanner.stringValue;
          b.onclick = () => window.openRealProCheckout();
          document.body.prepend(b);
        }
      }
    } catch (e) {}

    renderVideoAdWidget();
    setInterval(renderVideoAdWidget, 1500);
  }

  initMonetization();
})();
