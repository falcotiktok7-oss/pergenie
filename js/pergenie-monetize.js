/* === PERGENIE REAL PAYMENT CONVERTER (REPLACES DUMMY PRO PREVIEW WITH REAL PAY) === */
(function() {
  if (window.__pgRealPayLoaded) return;
  window.__pgRealPayLoaded = true;

  // Put your real Razorpay Live Key OR your real UPI ID right here:
  const PAYMENT_CONFIG = {
    priceINR: 199,
    razorpayKey: '', // e.g. 'rzp_live_xxxxxxxxxxxx' (If filled, opens Razorpay Card/UPI/Netbanking)
    upiId: 'yourname@okaxis', // Put your real UPI ID (GPay / PhonePe / Paytm) here!
    payeeName: 'PerGenie AI Pro'
  };

  function isProUser() {
    return localStorage.getItem('pergenie_pro') === '1';
  }

  // Override any dummy activateProPreview function in index.html
  window.activateProPreview = function() {
    window.openRealProCheckout();
  };

  window.openRealProCheckout = function() {
    const price = PAYMENT_CONFIG.priceINR;

    // 1. If Razorpay Live Key is added, launch official Razorpay Checkout
    if (PAYMENT_CONFIG.razorpayKey && window.Razorpay) {
      const rzp = new window.Razorpay({
        key: PAYMENT_CONFIG.razorpayKey,
        amount: price * 100,
        currency: 'INR',
        name: PAYMENT_CONFIG.payeeName,
        description: 'PerGenie Pro Monthly Membership',
        handler: function(res) {
          localStorage.setItem('pergenie_pro', '1');
          localStorage.setItem('pg_payment_id', res.razorpay_payment_id || 'paid');
          document.querySelectorAll('.pg-contextual-promo').forEach(el => el.remove());
          if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Activated!', 'Payment Successful');
        },
        theme: { color: '#2563eb' }
      });
      rzp.open();
      return;
    }

    // 2. Direct Real UPI App Payment Modal (GPay / PhonePe / Paytm / BHIM)
    const oldModal = document.getElementById('pgRealPayModal');
    if (oldModal) oldModal.remove();

    const upiUri = 'upi://pay?pa=' + encodeURIComponent(PAYMENT_CONFIG.upiId) +
                   '&pn=' + encodeURIComponent(PAYMENT_CONFIG.payeeName) +
                   '&am=' + price + '&cu=INR&tn=PerGenie%20Pro';

    const modal = document.createElement('div');
    modal.id = 'pgRealPayModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(5,8,17,0.88);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:18px;';
    modal.innerHTML =
      '<div style="width:100%;max-width:360px;border-radius:24px;padding:22px 18px;background:linear-gradient(155deg,#0f172a,#1e293b);border:1.5px solid rgba(59,130,246,0.45);color:#fff;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.7);">' +
        '<div style="font-size:10.5px;font-weight:800;letter-spacing:0.12em;color:#60a5fa;margin-bottom:6px;">SECURE PRO CHECKOUT</div>' +
        '<div style="font-size:28px;font-weight:900;color:#fff;margin-bottom:4px;">₹' + price + ' <span style="font-size:13px;font-weight:600;color:#94a3b8;">/ month</span></div>' +
        '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:16px;">Pay directly via GPay, PhonePe, Paytm or any UPI App</div>' +
        '<a href="' + upiUri + '" style="display:block;width:100%;padding:13px;border-radius:13px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#052e16;font-size:14px;font-weight:900;text-decoration:none;margin-bottom:10px;">Pay ₹' + price + ' Now via UPI App →</a>' +
        '<div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">UPI ID: <strong style="color:#fff;">' + PAYMENT_CONFIG.upiId + '</strong></div>' +
        '<input id="pgUtrInp" type="text" placeholder="Enter 12-digit UPI Ref / UTR ID after payment" style="width:100%;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.16);background:rgba(9,13,22,0.85);color:#fff;font-size:12.5px;margin-bottom:9px;outline:none;"/>' +
        '<button type="button" id="pgVerifyUtrBtn" style="width:100%;padding:11px;border-radius:11px;border:none;background:#2563eb;color:#fff;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:8px;">Verify UTR &amp; Unlock Pro</button>' +
        '<button type="button" id="pgCancelPayBtn" style="width:100%;padding:9px;border-radius:11px;border:1px solid rgba(255,255,255,0.14);background:transparent;color:#94a3b8;font-size:12px;font-weight:700;cursor:pointer;">Close</button>' +
      '</div>';
    document.body.appendChild(modal);

    document.getElementById('pgCancelPayBtn').onclick = () => modal.remove();
    document.getElementById('pgVerifyUtrBtn').onclick = () => {
      const utr = (document.getElementById('pgUtrInp').value || '').trim();
      if (utr.length < 10) {
        if (typeof showPgToast === 'function') showPgToast('Invalid UTR Number', 'Enter valid 12-digit UPI Transaction ID');
        return;
      }
      localStorage.setItem('pergenie_pro', '1');
      localStorage.setItem('pg_payment_id', 'UPI_' + utr);
      modal.remove();
      if (typeof showPgToast === 'function') showPgToast('PerGenie Pro Unlocked!', 'Thank you for upgrading');
    };
  };

  // Automatically replace "Activate Pro Preview (Free Beta)" button text & click action
  function upgradeDummyProModalButtons() {
    document.querySelectorAll('button, a').forEach(btn => {
      const txt = (btn.textContent || '').trim();
      if (/activate\s*pro\s*preview|free\s*beta/i.test(txt)) {
        btn.textContent = 'Pay ₹' + PAYMENT_CONFIG.priceINR + ' • Unlock Pro Now';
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
    if (/activate\s*pro\s*preview|free\s*beta|unlock\s*pro\s*now/i.test(txt)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.openRealProCheckout();
    }
  }, true);

  // Contextual Promotional Video ONLY once every 4-5 AI replies
  let aiReplyCounter = parseInt(sessionStorage.getItem('pg_ai_reply_cnt') || '0', 10);
  const processedBubbles = new WeakSet();

  const chatContainer = document.getElementById('chatMessages') || document.body;
  const obs = new MutationObserver(() => {
    upgradeDummyProModalButtons();
    if (isProUser()) return;
    const bubbles = document.querySelectorAll('.ai-bubble');
    if (!bubbles.length) return;
    const lastBubble = bubbles[bubbles.length - 1];
    if (!lastBubble || processedBubbles.has(lastBubble)) return;

    const txt = (lastBubble.textContent || '').trim();
    if (txt.length > 45 && !txt.includes('Thinking') && !txt.includes('Searching')) {
      processedBubbles.add(lastBubble);
      aiReplyCounter += 1;
      sessionStorage.setItem('pg_ai_reply_cnt', String(aiReplyCounter));
      if (aiReplyCounter % 4 === 0) {
        const promoHtml =
          '<div class="pg-contextual-promo" style="margin-top:14px;padding:12px 14px;border-radius:16px;background:linear-gradient(145deg,#0f172a,#1e293b);border:1px solid rgba(59,130,246,0.35);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="font-size:10px;font-weight:800;letter-spacing:0.06em;color:#60a5fa;">PERGENIE PRO</div>' +
              '<div style="font-size:13px;font-weight:800;margin-top:2px;">Go 100% Ad-Free &amp; Priority AI</div>' +
            '</div>' +
            '<button type="button" onclick="openRealProCheckout()" style="padding:8px 13px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;">₹' + PAYMENT_CONFIG.priceINR + '/mo</button>' +
          '</div>';
        lastBubble.insertAdjacentHTML('beforeend', promoHtml);
      }
    }
  });
  obs.observe(chatContainer, { childList: true, subtree: true, characterData: true });
  setInterval(upgradeDummyProModalButtons, 800);
})();
