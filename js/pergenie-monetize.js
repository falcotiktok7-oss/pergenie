/* === PERGENIE SMART CONTEXTUAL VIDEO PROMO (EVERY 4-5 CHATS + KEEPS NATIVE CARDS) === */
(function() {
  if (window.__pgMonetizeLoaded) return;
  window.__pgMonetizeLoaded = true;

  const fbHost = ['firestore', 'googleapis', 'com'].join('.');
  const DB_DOC = `https://${fbHost}/v1/projects/pergenie-ai/databases/(default)/documents/config/site`;

  let siteConfig = {
    adEnabled: true,
    adInterval: 4, // Show promotional video once every 4-5 AI replies
    adVideoUrl: '',
    adTitle: '',
    adLink: '',
    adCustomHtml: '',
    proPrice: 199,
    rzpKey: '',
    upiId: '',
    topBanner: ''
  };

  function isProUser() {
    return localStorage.getItem('pergenie_pro') === '1';
  }

  // Pick smart promotional video & offer based on user's recent chat topic
  function getContextualPromo(chatText) {
    const t = (chatText || '').toLowerCase();

    if (siteConfig.adVideoUrl && siteConfig.adTitle) {
      return {
        tag: 'SPONSORED PROMO',
        title: siteConfig.adTitle,
        sub: 'Featured partner offer on PerGenie',
        video: siteConfig.adVideoUrl,
        cta: 'Explore Offer ↗',
        link: siteConfig.adLink || '#upgrade-pro'
      };
    }

    if (/domain|hosting|website|vercel|server|code|app|startup|business/i.test(t)) {
      return {
        tag: 'HOSTINGER PARTNER PROMO',
        title: 'Launch Your Website & Domain in 60 Seconds',
        sub: 'Free SSL, 1-Click Cloud Hosting & .com Deals',
        video: 'https://mixkit.co',
        cta: 'Claim Hosting Deal ↗',
        link: 'https://hostinger.in'
      };
    }

    if (/phone|mobile|laptop|watch|shoes|buy|shopping|price|sasta|orbi195|deal/i.test(t)) {
      return {
        tag: 'ORBI195 GLOBAL STORE',
        title: 'Shop Trending Tech & Lifestyle Across 195 Nations',
        sub: 'Verified Global Deals & Express Delivery',
        video: 'https://mixkit.co',
        cta: 'Open Store ↗',
        link: '#open-orbi195'
      };
    }

    return {
      tag: 'PERGENIE PRO PROMO',
      title: 'Upgrade to PerGenie Pro • Ad-Free & Ultra-Fast AI',
      sub: 'Zero Promo Breaks • Priority AI • Full Studio Access',
      video: 'https://mixkit.co',
      cta: 'Go Pro • ₹' + (siteConfig.proPrice || 199),
      link: '#upgrade-pro'
    };
  }

  function buildPromoVideoCard(chatText) {
    if (siteConfig.adCustomHtml) return siteConfig.adCustomHtml;
    const promo = getContextualPromo(chatText);
    const uid = 'pg_vid_' + Date.now();

    return (
      '<div class="pg-contextual-promo" style="margin-top:14px;border-radius:16px;overflow:hidden;background:linear-gradient(155deg,#0f172a,#1e293b);border:1px solid rgba(96,165,250,0.34);box-shadow:0 10px 26px rgba(0,0,0,0.22);">' +
        '<div style="position:relative;width:100%;aspect-ratio:16/8;background:#090d16;overflow:hidden;">' +
          '<video id="' + uid + '" src="' + promo.video + '" autoplay muted loop playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover;display:block;"></video>' +
          '<span style="position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:999px;background:rgba(5,8,17,0.78);backdrop-filter:blur(6px);color:#fbbf24;font-size:9.5px;font-weight:800;letter-spacing:0.05em;">' + promo.tag + '</span>' +
          '<button type="button" onclick="openRealProCheckout()" style="position:absolute;top:8px;right:8px;padding:3px 9px;border-radius:999px;border:none;background:rgba(37,99,235,0.92);color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Ad-Free</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;">' +
          '<div style="min-width:0;flex:1;">' +
            '<div style="font-size:13px;font-weight:800;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + promo.title + '</div>' +
            '<div style="font-size:11px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + promo.sub + '</div>' +
          '</div>' +
          '<a href="' + promo.link + '" onclick="handlePromoCtaClick(event, this.getAttribute(\'href\'))" target="_blank" rel="noopener noreferrer" style="padding:8px 13px;border-radius:10px;background:#2563eb;color:#ffffff;font-size:11.5px;font-weight:800;text-decoration:none;white-space:nowrap;flex-shrink:0;">' + promo.cta + '</a>' +
        '</div>' +
      '</div>'
    );
  }

  window.handlePromoCtaClick = function(e, href) {
    if (href === '#upgrade-pro') {
      e.preventDefault();
      window.openRealProCheckout();
    } else if (href === '#open-orbi195') {
      e.preventDefault();
      if (typeof window.openOrbiStoreApp === 'function') window.openOrbiStoreApp('');
    }
  };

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
          document.querySelectorAll('.pg-contextual-promo').forEach(el => el.remove());
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'All promotional ads removed');
        },
        theme: { color: '#2563eb' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
      return;
    }

    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;z-index:100050;background:rgba(5,8,17,0.88);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:18px;';
    const upiLink = siteConfig.upiId
      ? ('upi://pay?pa=' + encodeURIComponent(siteConfig.upiId) + '&pn=PerGenie%20Pro&am=' + price + '&cu=INR')
      : '';

    modal.innerHTML =
      '<div style="width:100%;max-width:360px;border-radius:24px;padding:22px 18px;background:linear-gradient(155deg,#0f172a,#1e293b);border:1.5px solid rgba(96,165,250,0.4);color:#fff;text-align:center;">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:#60a5fa;margin-bottom:6px;">PERGENIE PRO MEMBERSHIP</div>' +
        '<div style="font-size:26px;font-weight:900;color:#fff;margin-bottom:4px;">₹' + price + ' <span style="font-size:13px;font-weight:600;color:#94a3b8;">/ month</span></div>' +
        '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:16px;">100% Ad-Free Chat, Promo Videos Removed &amp; Priority AI</div>' +
        (upiLink
          ? '<a href="' + upiLink + '" style="display:block;width:100%;padding:12px;border-radius:12px;background:#22c55e;color:#052e16;font-size:13.5px;font-weight:900;text-decoration:none;margin-bottom:8px;">Pay ₹' + price + ' via UPI App →</a>'
          : '<div style="padding:10px;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-size:11.5px;margin-bottom:10px;">Set your Razorpay Key or UPI ID in <strong>/admin.html</strong> to accept live payments!</div>'
        ) +
        '<button type="button" id="pgClosePayBtn" style="width:100%;padding:10px;border-radius:11px;border:1px solid rgba(255,255,255,0.16);background:transparent;color:#cbd5e1;font-weight:700;cursor:pointer;">Cancel</button>' +
      '</div>';
    document.body.appendChild(modal);
    document.getElementById('pgClosePayBtn').onclick = () => modal.remove();
  };

  // Intercept dummy "Upgrade / Pro" clicks so they open Real Checkout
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

  // Inject Contextual Promotional Video ONLY once every 4-5 AI replies (leaving native cards untouched!)
  let aiReplyCounter = parseInt(sessionStorage.getItem('pg_ai_reply_cnt') || '0', 10);
  const processedBubbles = new WeakSet();

  const chatContainer = document.getElementById('chatMessages') || document.body;
  const obs = new MutationObserver(() => {
    if (isProUser() || !siteConfig.adEnabled) return;
    const bubbles = document.querySelectorAll('.ai-bubble');
    if (!bubbles.length) return;
    const lastBubble = bubbles[bubbles.length - 1];
    if (!lastBubble || processedBubbles.has(lastBubble)) return;

    const txt = (lastBubble.textContent || '').trim();
    if (txt.length > 45 && !txt.includes('Thinking') && !txt.includes('Searching')) {
      processedBubbles.add(lastBubble);
      aiReplyCounter += 1;
      sessionStorage.setItem('pg_ai_reply_cnt', String(aiReplyCounter));

      const everyN = Math.max(3, Number(siteConfig.adInterval || 4));
      if (aiReplyCounter % everyN === 0) {
        lastBubble.insertAdjacentHTML('beforeend', buildPromoVideoCard(txt));
      }
    }
  });
  obs.observe(chatContainer, { childList: true, subtree: true, characterData: true });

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
  }

  initMonetization();
})();
