/* === PERGENIE SAAS CORE MODULE (BOTTOM ACTION SHEET, ANIMATED STUDIO LOCK, SAFE SYNC & PRO) === */
(function() {
  const coreStyle = document.createElement('style');
  coreStyle.textContent = `
    #pgModesBar { display: none !important; }
    #chatInner { padding-top: 68px !important; }

    /* Option 1: ChatGPT / iOS Style Bottom Slide-Up Action Sheet */
    #pgSheetBackdrop {
      position: fixed;
      inset: 0;
      z-index: 99996;
      background: rgba(15, 23, 42, 0.46);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.24s ease;
    }
    #pgSheetBackdrop.open { opacity: 1; pointer-events: auto; }

    #pgActionSheet {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 99997;
      max-width: 560px;
      margin: 0 auto;
      background: var(--bg-main, #ffffff);
      color: var(--text-primary, #0f172a);
      border-top: 1px solid var(--border-subtle, rgba(0, 0, 0, 0.1));
      border-radius: 26px 26px 0 0;
      padding: 12px 18px calc(24px + env(safe-area-inset-bottom));
      box-shadow: 0 -14px 40px rgba(15, 23, 42, 0.2);
      transform: translateY(105%);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #pgActionSheet.open { transform: translateY(0); }

    .pg-sheet-handle {
      width: 38px;
      height: 4px;
      border-radius: 999px;
      background: var(--border-subtle, rgba(100, 116, 139, 0.32));
      margin: 0 auto 16px;
    }
    .pg-sheet-top-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .pg-sheet-hero-tile {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      padding: 14px;
      border-radius: 18px;
      background: var(--bg-sidebar, #f8fafc);
      border: 1px solid var(--border-subtle, rgba(0, 0, 0, 0.08));
      cursor: pointer;
      text-align: left;
      color: var(--text-primary, #0f172a);
      transition: transform 0.15s ease;
    }
    .pg-sheet-hero-tile:active { transform: scale(0.97); }
    .pg-sheet-icon-badge {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(37, 99, 235, 0.12);
      color: #2563eb;
    }
    .pg-sheet-sec-title {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: var(--text-secondary, #64748b);
      margin-bottom: 10px;
      padding-left: 2px;
    }
    .pg-sheet-mode-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 9px;
    }
    .pg-mode-tile {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      border-radius: 15px;
      background: var(--bg-sidebar, #f8fafc);
      border: 1.5px solid transparent;
      cursor: pointer;
      color: var(--text-primary, #0f172a);
      text-align: left;
      transition: all 0.16s ease;
    }
    .pg-mode-tile.active-mode {
      background: var(--bg-user-bubble, #e8f1ff);
      border-color: rgba(37, 99, 235, 0.45);
    }
    .pg-mode-tile-title { font-size: 13px; font-weight: 700; display: block; }
    .pg-mode-tile-sub { font-size: 11px; color: var(--text-secondary, #64748b); display: block; }

     #pgActiveModeBadge { display: none !important; }
    #inputPill .plus-btn.pg-mode-on {
      width: 24px !important;
      height: 24px !important;
      min-width: 24px !important;
      min-height: 24px !important;
      margin: 0 6px !important;
      padding: 0 !important;
      background: linear-gradient(135deg, #2563eb, #3b82f6) !important;
      color: #ffffff !important;
      border-radius: 50% !important;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease;
    }
    #inputPill .plus-btn.pg-mode-on svg {
      width: 13px !important;
      height: 13px !important;
    }
    #inputPill .plus-btn.pg-mode-on:active {
      transform: scale(0.9);
    }


    /* Single 1:1 Deep-Midnight Glass Box + Animated Snap-Close Lock */
    @keyframes pgGlassWave {
      0% { transform: translateX(-130%) skewX(-18deg); }
      100% { transform: translateX(230%) skewX(-18deg); }
    }
    @keyframes pgShackleSnap {
      0% { transform: translateY(-5px) rotate(-15deg); transform-origin: 17px 11px; }
      65% { transform: translateY(0.8px) rotate(0deg); transform-origin: 17px 11px; }
      85% { transform: translateY(-0.5px) rotate(0deg); transform-origin: 17px 11px; }
      100% { transform: translateY(0px) rotate(0deg); transform-origin: 17px 11px; }
    }
    @keyframes pgLockBodyBounce {
      0%, 55% { transform: scale(1); }
      70% { transform: scale(0.92, 1.06); }
      85% { transform: scale(1.04, 0.96); }
      100% { transform: scale(1); }
    }
    @keyframes pgPulseGlow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.55); }
      50% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0); }
    }
    @keyframes pgFadeUp {
      0% { opacity: 0; transform: translateY(8px) scale(0.97); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    .pg-glass-lock-box {
      position: relative;
      width: 280px !important;
      height: 280px !important;
      max-width: 100%;
      aspect-ratio: 1 / 1 !important;
      border-radius: 24px;
      background: radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.3), transparent 65%),
                  linear-gradient(160deg, #0b1120 0%, #111827 55%, #0f172a 100%);
      border: 1px solid rgba(96, 165, 250, 0.3);
      box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 22px 18px;
      overflow: hidden;
      margin-top: 6px;
      box-sizing: border-box;
      white-space: normal !important;
    }
    .pg-glass-lock-box::before {
      content: "";
      position: absolute;
      top: 0; left: 0;
      width: 55%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.18), transparent);
      animation: pgGlassWave 2s infinite ease-in-out;
      pointer-events: none;
    }
    .pg-lock-reveal {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      white-space: normal !important;
      animation: pgFadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .pg-lock-circle {
      width: 52px;
      height: 52px;
      min-width: 52px;
      min-height: 52px;
      border-radius: 999px;
      background: linear-gradient(135deg, #2563eb, #3b82f6);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
      animation: pgLockBodyBounce 0.85s ease-out forwards, pgPulseGlow 2.2s 0.85s infinite ease-in-out;
    }
    .pg-lock-shackle {
      animation: pgShackleSnap 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
    .pg-coming-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: #93c5fd;
      background: rgba(37, 99, 235, 0.24);
      padding: 5px 14px;
      border-radius: 999px;
      border: 1px solid rgba(96, 165, 250, 0.4);
      margin-bottom: 10px;
    }

    /* Pro Modal */
    #pgProBackdrop {
      position: fixed;
      inset: 0;
      z-index: 100000;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #pgProBackdrop.open { display: flex; }
    .pg-pro-modal {
      width: 100%;
      max-width: 400px;
      background: var(--bg-main, #ffffff);
      color: var(--text-primary, #0f172a);
      border-radius: 22px;
      padding: 22px 20px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
      border: 1px solid var(--border-subtle, rgba(0, 0, 0, 0.08));
      position: relative;
    }
    .pg-pro-close {
      position: absolute;
      top: 14px;
      right: 14px;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle, rgba(0,0,0,0.1));
      background: var(--bg-surface, #f1f5f9);
      color: var(--text-primary, #0f172a);
      cursor: pointer;
      font-size: 14px;
    }
    .pg-pro-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(37, 99, 235, 0.12);
      color: #2563eb;
      font-size: 11.5px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .pg-pro-title { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
    .pg-pro-price { font-size: 28px; font-weight: 800; color: #2563eb; margin: 10px 0 14px 0; }
    .pg-pro-price span { font-size: 13px; font-weight: 500; color: var(--text-secondary, #64748b); }
    .pg-pro-list {
      list-style: none;
      padding: 0;
      margin: 0 0 18px 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
      font-size: 13.5px;
    }
    .pg-pro-list li { display: flex; align-items: center; gap: 8px; }
    .pg-pro-cta {
      width: 100%;
      padding: 12px;
      border-radius: 12px;
      border: none;
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      color: #ffffff;
      font-size: 14.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(37, 99, 235, 0.28);
    }
  `;
  document.head.appendChild(coreStyle);

  // Build Option 1: Modern Slide-Up Bottom Action Sheet
  const sheetBackdrop = document.createElement('div');
  sheetBackdrop.id = 'pgSheetBackdrop';

  const sheet = document.createElement('div');
  sheet.id = 'pgActionSheet';
  sheet.innerHTML =
    '<div class="pg-sheet-handle"></div>' +
    '<div class="pg-sheet-top-grid">' +
      '<button type="button" class="pg-sheet-hero-tile" data-act="upload">' +
        '<div class="pg-sheet-icon-badge"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>' +
        '<div><strong style="font-size:13.5px;display:block;">Photo / File</strong><span style="font-size:11px;color:var(--text-secondary);">Analyze image or doc</span></div>' +
      '</button>' +
      '<button type="button" class="pg-sheet-hero-tile" data-act="image">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;">' +
          '<div class="pg-sheet-icon-badge" style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);color:#fff;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg></div>' +
          '<span style="font-size:9.5px;font-weight:800;letter-spacing:0.06em;padding:3px 7px;border-radius:999px;background:rgba(37,99,235,0.14);color:#2563eb;">SOON</span>' +
        '</div>' +
        '<div><strong style="font-size:13.5px;display:block;">Create AI Image</strong><span style="font-size:11px;color:var(--text-secondary);">PerGenie Studio</span></div>' +
      '</button>' +
    '</div>' +
    '<div class="pg-sheet-sec-title">Response Intelligence</div>' +
    '<div class="pg-sheet-mode-grid">' +
      '<button type="button" class="pg-mode-tile active-mode" data-mode="fast">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.1"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' +
        '<span><span class="pg-mode-tile-title">Fast Mode</span><span class="pg-mode-tile-sub">Instant answers</span></span>' +
      '</button>' +
      '<button type="button" class="pg-mode-tile" data-mode="deep">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.1"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
        '<span><span class="pg-mode-tile-title">Deep Think</span><span class="pg-mode-tile-sub">Step-by-step logic</span></span>' +
      '</button>' +
      '<button type="button" class="pg-mode-tile" data-mode="deals">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.1"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>' +
        '<span><span class="pg-mode-tile-title">Deal Finder</span><span class="pg-mode-tile-sub">Best price &amp; offers</span></span>' +
      '</button>' +
      '<button type="button" class="pg-mode-tile" data-mode="action">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.1"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' +
        '<span><span class="pg-mode-tile-title">Action OS</span><span class="pg-mode-tile-sub">Plans &amp; checklists</span></span>' +
      '</button>' +
    '</div>';

  document.body.appendChild(sheetBackdrop);
  document.body.appendChild(sheet);

  function closeActionSheet() {
    sheetBackdrop.classList.remove('open');
    sheet.classList.remove('open');
  }
  sheetBackdrop.onclick = closeActionSheet;

    const MODE_ICONS = {
    fast: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    deep: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    deals: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>',
    action: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    image: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>'
  };
  const MODE_NAMES = { fast: '', deep: 'Deep Think', deals: 'Deal Finder', action: 'Action OS', image: 'Create Image' };

  function syncModeIndicator() {
    const inp = document.getElementById('chatInput');
    const plusBtn = document.querySelector('#inputPill .plus-btn');
    if (!inp) return;

    const cur = window._pgActiveMode || 'fast';
    sheet.querySelectorAll('.pg-mode-tile[data-mode]').forEach(b => {
      b.classList.toggle('active-mode', b.getAttribute('data-mode') === cur);
    });

    if (plusBtn) {
      if (cur && cur !== 'fast' && MODE_ICONS[cur]) {
        plusBtn.classList.add('pg-mode-on');
        plusBtn.innerHTML = MODE_ICONS[cur];
      } else {
        plusBtn.classList.remove('pg-mode-on');
        plusBtn.innerHTML = MODE_ICONS.fast;
      }
    }

    if (cur && cur !== 'fast' && MODE_NAMES[cur]) {
      inp.placeholder = cur === 'image' ? 'Describe the image to create...' : 'Ask in ' + MODE_NAMES[cur] + '...';
    } else {
      inp.placeholder = 'Ask questions';
    }
  }

  document.addEventListener('click', function(e) {
    const plusEl = e.target && e.target.closest('#inputPill .plus-btn, #inputPill label');
    if (plusEl) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (sheet.classList.contains('open')) {
        closeActionSheet();
        return;
      }
      syncModeIndicator();
      sheetBackdrop.classList.add('open');
      sheet.classList.add('open');
      return;
    }
  }, true);

  sheet.addEventListener('click', function(e) {
    const item = e.target.closest('[data-act], [data-mode]');
    if (!item) return;
    const act = item.getAttribute('data-act');
    const mode = item.getAttribute('data-mode');
    closeActionSheet();

    if (act === 'upload') {
      const fInp = document.getElementById('fileInput');
      if (fInp) fInp.click();
    } else if (act === 'image') {
      window._pgActiveMode = 'image';
      syncModeIndicator();
      const cInp = document.getElementById('chatInput');
      if (cInp) cInp.focus();
    } else if (mode) {
      window._pgActiveMode = mode;
      localStorage.setItem('pergenie_mode', mode);
      syncModeIndicator();
    }
  });

  // Clean Single 1:1 Midnight Glass Box + 3.5s Snap-Close Lock + 1-Time History Save
  const rxCodeOnly = new RegExp('\\b(code|app|game|website|calculator|script|html|css|js|song|story|essay|email|letter|list|plan)\\b', 'i');
  const rxImgIntent = new RegExp('\\b(generate|create|draw|make|paint)\\s+(an?\\s+)?([a-z0-9\\s]{1,35}\\s+)?(image|picture|photo|wallpaper|logo|art|poster)\\b|\\b(image|photo|tasveer|chitra|logo|wallpaper)\\s+(banao|bana\\s*do|generate\\s*karo)\\b|\\b(ek|a|an)\\s+[a-z0-9\\s]{2,25}\\s+(banao|bana\\s*do|draw\\s*karo)\\b', 'i');

  function isImageGenPrompt(txt) {
    if (window._pgActiveMode === 'image') return true;
    const t = (txt || '').trim();
    if (!t || rxCodeOnly.test(t)) return false;
    return rxImgIntent.test(t);
  }

  const SHIMMER_HTML = '<div class="pg-glass-lock-box"></div>';
  const LOCK_CARD_HTML = '<div class="pg-glass-lock-box" data-pg-locked="1"><div class="pg-lock-reveal"><div class="pg-lock-circle"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible;"><path class="pg-lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="3" y="11" width="18" height="11" rx="2.5" ry="2.5" fill="rgba(255,255,255,0.16)"/><circle cx="12" cy="16.5" r="1.4" fill="#ffffff" stroke="none"/></svg></div><span class="pg-coming-pill">COMING SOON</span><div style="font-size:16.5px;font-weight:700;color:#ffffff;margin:0 0 6px 0;text-align:center;width:100%;">PerGenie Image Studio</div><div style="font-size:12.5px;color:#cbd5e1;line-height:1.45;max-width:225px;margin:0 auto;text-align:center;">HD AI Image Generation is locked and launching soon with PerGenie Pro.</div></div></div>';

  let isImageLockRunning = false;

  function renderGeneratedImageInChat(promptText) {
    if (isImageLockRunning) return;
    isImageLockRunning = true;

    let session = (typeof sessions !== 'undefined' && Array.isArray(sessions)) ? sessions.find(s => s.id === currentSessionId) : null;
    if (!session && typeof createNewChat === 'function') {
      createNewChat();
      session = sessions.find(s => s.id === currentSessionId);
    }
    if (!session) { isImageLockRunning = false; return; }

    if (window._pgActiveMode === 'image') {
      window._pgActiveMode = 'fast';
      syncModeIndicator();
    }

    // Show user message + 0ms 1:1 Frosted Glass Shimmer immediately on screen (saved ONLY after Coming Soon reveals)
    const msgIdx = session.messages.length;
    if (typeof appendMessageUI === 'function') {
      appendMessageUI(promptText, 'user', null, msgIdx);
      const aiRow = appendMessageUI('', 'ai');
      const bubble = aiRow.querySelector('.ai-bubble');
      if (bubble) bubble.innerHTML = SHIMMER_HTML;
    }

    setTimeout(function() {
      const boxes = document.querySelectorAll('.pg-glass-lock-box');
      const latestBox = boxes[boxes.length - 1];
      if (latestBox) latestBox.outerHTML = LOCK_CARD_HTML;

      // Save once to history ONLY AFTER Coming Soon appears
      session.messages.push({ role: 'user', parts: [{ text: promptText }], image: '' });
      session.messages.push({ role: 'model', parts: [{ text: '[PG_IMAGE_LOCK_CARD]' }], image: '' });
      if (!session.title || session.title === 'New chat' || session.title === 'New Chat') {
        session.title = promptText.slice(0, 32);
      }
      session.updatedAt = Date.now();
      if (typeof saveSessions === 'function') saveSessions();
      if (typeof renderHistory === 'function') renderHistory();
      isImageLockRunning = false;
    }, 3500);
  }

  const origFmt = window.formatRichText;
  if (typeof origFmt === 'function') {
    window.formatRichText = function(raw) {
      if (typeof raw === 'string' && raw.includes('[PG_IMAGE_LOCK_CARD]')) {
        return LOCK_CARD_HTML;
      }
      return origFmt.apply(this, arguments);
    };
  }

    function triggerImageIfMatched() {
    const inp = document.getElementById('chatInput');
    const val = inp ? inp.value.trim() : '';
    if (val && isImageGenPrompt(val)) {
      inp.value = '';
      if (typeof syncComposerLayout === 'function') syncComposerLayout();
      if (typeof updateActionIcon === 'function') updateActionIcon();
      renderGeneratedImageInChat(val);
      return true;
    }
    return false;
  }

  document.addEventListener('click', function(e) {
    if (e.target && e.target.closest('#actionBtn')) {
      if (triggerImageIfMatched()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'chatInput') {
      if (triggerImageIfMatched()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

  // Safe Cloud Sync Guard (1MB Firestore Protection)
  window.pgSanitizeSessionsForCloud = function(rawSessions) {
    if (!Array.isArray(rawSessions)) return [];
    return rawSessions.slice(0, 40).map(s => ({
      id: s.id,
      title: s.title || 'New Chat',
      updatedAt: s.updatedAt || Date.now(),
      messages: (s.messages || []).slice(-30).map(m => ({
        role: m.role,
        parts: (m.parts || []).map(p => {
          if (p.inlineData) return { text: '[Image Attachment]' };
          if (p.text && p.text.startsWith('data:image/')) return { text: '[Image Attachment]' };
          return { text: (p.text || '').slice(0, 12000) };
        })
      }))
    }));
  };

  if (typeof firebase !== 'undefined' && firebase.firestore) {
    const origSet = firebase.firestore.DocumentReference.prototype.set;
    firebase.firestore.DocumentReference.prototype.set = function(data, options) {
      if (data && Array.isArray(data.sessions)) {
        data = Object.assign({}, data, {
          sessions: window.pgSanitizeSessionsForCloud(data.sessions)
        });
      }
      return origSet.call(this, data, options);
    };
  }

  // Pro Plan Sync & Upgrade Modal
  function applyProUiState(isPro) {
    if (isPro) {
      localStorage.setItem('pergenie_pro', '1');
      document.querySelectorAll('.pg-ad-hr, .pg-ad-card').forEach(el => el.style.display = 'none');
    } else {
      localStorage.removeItem('pergenie_pro');
      document.querySelectorAll('.pg-ad-hr, .pg-ad-card').forEach(el => el.style.display = '');
    }
  }

  if (typeof firebase !== 'undefined' && firebase.auth && firebase.firestore) {
    firebase.auth().onAuthStateChanged(u => {
      if (u && u.uid) {
        firebase.firestore().collection('users').doc(u.uid).get().then(doc => {
          if (doc.exists && typeof doc.data().isPro === 'boolean') {
            applyProUiState(doc.data().isPro);
          }
        }).catch(() => {});
      }
    });
  }

  const proBackdrop = document.createElement('div');
  proBackdrop.id = 'pgProBackdrop';
  proBackdrop.innerHTML =
    '<div class="pg-pro-modal" onclick="event.stopPropagation()">' +
      '<button type="button" class="pg-pro-close" id="pgProCloseBtn">✕</button>' +
      '<div class="pg-pro-badge">PERGENIE PRO</div>' +
      '<div class="pg-pro-title">Upgrade Your AI Workspace</div>' +
      '<div class="pg-pro-price">₹199 <span>/ month</span></div>' +
      '<ul class="pg-pro-list">' +
        '<li>✓ 100% Ad-Free Experience across all chats</li>' +
        '<li>✓ Priority Deep Think &amp; Full App Builder</li>' +
        '<li>✓ Unlimited Cloud Sync &amp; Voice Replies</li>' +
        '<li>✓ Early Access to Action OS &amp; Robotics Tools</li>' +
      '</ul>' +
      '<button type="button" class="pg-pro-cta" id="pgProActionBtn">Activate Pro Preview (Free Beta)</button>' +
    '</div>';
  document.body.appendChild(proBackdrop);

  window.openPgProModal = function() {
    const isPro = localStorage.getItem('pergenie_pro') === '1';
    const actBtn = document.getElementById('pgProActionBtn');
    if (actBtn) {
      actBtn.textContent = isPro ? 'Pro Active (Tap to Switch to Free)' : 'Activate Pro Preview (Free Beta)';
    }
    proBackdrop.classList.add('open');
  };

  function closePgProModal() { proBackdrop.classList.remove('open'); }
  proBackdrop.onclick = closePgProModal;
  document.getElementById('pgProCloseBtn').onclick = closePgProModal;

  document.getElementById('pgProActionBtn').onclick = function() {
    const nextPro = localStorage.getItem('pergenie_pro') !== '1';
    applyProUiState(nextPro);
    if (typeof firebase !== 'undefined' && firebase.auth && firebase.firestore) {
      const u = firebase.auth().currentUser;
      if (u && u.uid) {
        firebase.firestore().collection('users').doc(u.uid).set({ isPro: nextPro }, { merge: true }).catch(() => {});
      }
    }
    closePgProModal();
  };

  document.addEventListener('click', function(e) {
    const link = e.target && e.target.closest('a[href="#upgrade-pro"]');
    if (link) {
      e.preventDefault();
      window.openPgProModal();
    }
  });

  /* === JARVIS MOBILE ALARM & DYNAMIC NOTIFICATION ENGINE === */
  const alarmStyle = document.createElement('style');
  alarmStyle.textContent = `
    @keyframes pgNotifDrop {
      0% { opacity: 0; transform: translate(-50%, -28px) scale(0.92); }
      100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
    }
    @keyframes pgAlarmPulse {
      0%, 100% { box-shadow: 0 12px 35px rgba(37, 99, 235, 0.45), 0 0 0 0 rgba(59, 130, 246, 0.6); }
      50% { box-shadow: 0 12px 40px rgba(37, 99, 235, 0.7), 0 0 0 12px rgba(59, 130, 246, 0); }
    }
    #pgDynamicNotif {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 100020;
      width: calc(100% - 28px);
      max-width: 390px;
      border-radius: 22px;
      padding: 13px 16px;
      background: rgba(9, 13, 22, 0.94);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1.5px solid rgba(96, 165, 250, 0.45);
      color: #ffffff;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 18px 45px rgba(0, 0, 0, 0.55);
      animation: pgNotifDrop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    #pgDynamicNotif.show { display: flex; }
    #pgDynamicNotif.ringing {
      border-color: #3b82f6;
      animation: pgNotifDrop 0.32s ease forwards, pgAlarmPulse 1.4s infinite;
    }
    .pg-notif-btn {
      padding: 7px 12px;
      border-radius: 999px;
      border: none;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .pg-alarm-card {
      margin-top: 10px;
      padding: 14px;
      border-radius: 18px;
      background: linear-gradient(145deg, #0b1120, #111827);
      border: 1px solid rgba(96, 165, 250, 0.35);
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
  `;
  document.head.appendChild(alarmStyle);

  const dynNotif = document.createElement('div');
  dynNotif.id = 'pgDynamicNotif';
  document.body.appendChild(dynNotif);

  let ringInterval = null;
  let audioCtx = null;

    function unlockPgAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
  }

  function playAlarmChime() {
    try {
      unlockPgAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.35, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.42);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.44);
      });
      if (navigator.vibrate) navigator.vibrate([350, 150, 350, 150, 400]);
    } catch (e) {}
  }

  window.stopPgAlarm = function() {
    if (ringInterval) { clearInterval(ringInterval); ringInterval = null; }
    dynNotif.classList.remove('show', 'ringing');
  };

  window.snoozePgAlarm = function(label) {
    window.stopPgAlarm();
    schedulePgAlarm(Date.now() + 5 * 60 * 1000, label + ' (Snoozed)');
    showPgToast('💤 Snoozed for 5 minutes', label);
  };

  function showPgToast(title, sub) {
    if (ringInterval) return;
    dynNotif.className = 'show';
    dynNotif.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span style="width:30px;height:30px;min-width:30px;border-radius:10px;background:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:800;">✦</span>' +
        '<div><div style="font-size:13px;font-weight:800;">' + title + '</div><div style="font-size:11px;color:#93c5fd;">' + sub + '</div></div>' +
      '</div>' +
      '<button type="button" class="pg-notif-btn" style="background:rgba(255,255,255,0.12);color:#fff;" onclick="document.getElementById(\'pgDynamicNotif\').classList.remove(\'show\')">OK</button>';
    setTimeout(() => { if (!ringInterval) dynNotif.classList.remove('show'); }, 4200);
  }

    const PG_NOTIF_PNG = (function() {
    try {
      const c = document.createElement('canvas');
      c.width = 192; c.height = 192;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 192, 192);
      g.addColorStop(0, '#1d4ed8');
      g.addColorStop(1, '#3b82f6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(0, 0, 192, 192, 46);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 108px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P', 96, 104);
      return c.toDataURL('image/png');
    } catch (e) { return ''; }
  })();

  function cleanAlarmReason(raw) {
    const cleaned = (raw || '')
      .replace(/\b(bhai|please|plz|abhi|ke|ka|ki|ko|pe|per|par|utha|dena|de|alarm|laga|do|set|kar|reminder|yaad|dila|jagana|jagna)\b/gi, '')
      .replace(/(\d{1,2})\s*(?:bajke|bjke|baj\s*kar|bajkar|baje|:)\s*(\d{1,2})?/gi, '')
      .replace(/(\d+)\s*(?:sec|second|seconds|min|minute|minutes|ghante|hour|hours)\s*(?:baad|bad|mein|me)?/gi, '')
      .replace(/[!?.]+/g, '')
      .replace(/\s+/g, ' ').trim();
    return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : 'Tap Stop or Snooze below';
  }

    async function fireSystemNotification(title, body, isAlarm, rawLabel) {
    if (!isAlarm) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const iconUrl = (window.location.origin || 'https://vercel.app') + '/api/og?v=3';
    const opts = {
      body: body,
      icon: iconUrl,
      badge: iconUrl,
      tag: 'pergenie-alarm-' + Math.floor(Date.now() / 60000),
      requireInteraction: true,
      silent: false,
      vibrate: [400, 150, 400, 150, 400],
      data: { label: rawLabel || body },
      actions: [
        { action: 'stop', title: 'Stop Alarm' },
        { action: 'snooze', title: 'Snooze 5m' }
      ]
    };
    try {
      if (navigator.serviceWorker) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return;
        }
      }
      new Notification(title, opts);
    } catch (e) {}
  }

  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener('message', function(event) {
      if (event.data && event.data.type === 'PG_ALARM_ACTION') {
        if (event.data.action === 'snooze') {
          window.snoozePgAlarm(event.data.label || 'PerGenie Alarm');
        } else {
          window.stopPgAlarm();
        }
      }
    });
  }

  function triggerRingingAlarm(label) {
    const smartBody = cleanAlarmReason(label);
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    fireSystemNotification('⏰ ' + timeNow + ' • PerGenie Alarm', smartBody, true, smartBody);

    dynNotif.className = 'show ringing';
    dynNotif.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span style="width:34px;height:34px;min-width:34px;border-radius:11px;background:linear-gradient(135deg,#2563eb,#3b82f6);display:flex;align-items:center;justify-content:center;font-size:17px;">⏰</span>' +
        '<div><div style="font-size:13.5px;font-weight:800;color:#fff;">' + timeNow + ' • PerGenie Alarm</div><div style="font-size:11.5px;color:#93c5fd;">' + smartBody + '</div></div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<button type="button" class="pg-notif-btn" style="background:rgba(255,255,255,0.14);color:#fff;" onclick="snoozePgAlarm(\'' + smartBody.replace(/'/g, '') + '\')">+5m</button>' +
        '<button type="button" class="pg-notif-btn" style="background:#ef4444;color:#fff;" onclick="stopPgAlarm()">Stop</button>' +
      '</div>';
    playAlarmChime();
    if (ringInterval) clearInterval(ringInterval);
    ringInterval = setInterval(playAlarmChime, 1800);
  }

  function schedulePgAlarm(targetMs, label) {
    const list = JSON.parse(localStorage.getItem('pg_alarms') || '[]');
    list.push({ id: Date.now(), time: targetMs, label: label, active: true });
    localStorage.setItem('pg_alarms', JSON.stringify(list));
  }

  function checkDueAlarms() {
    const list = JSON.parse(localStorage.getItem('pg_alarms') || '[]');
    let changed = false;
    const now = Date.now();
    list.forEach(a => {
      if (a.active && now >= a.time) {
        a.active = false;
        changed = true;
        if (now - a.time <= 45000) {
          triggerRingingAlarm(a.label || 'Time is up!');
        }
      }
    });
    if (changed) localStorage.setItem('pg_alarms', JSON.stringify(list.filter(x => x.active)));
  }

  // Background Web Worker Ticker (Prevents Android Chrome from throttling timer when minimized!)
  try {
    const workerBlob = new Blob(['setInterval(() => postMessage(1), 500);'], { type: 'application/javascript' });
    const bgWorker = new Worker(URL.createObjectURL(workerBlob));
    bgWorker.onmessage = checkDueAlarms;
  } catch (e) {
    setInterval(checkDueAlarms, 500);
  }



  // Human-like Hinglish Time Parser ("9 bajke 56", "saade 7", "sawa 8", "paune 6", "10 min baad")
  function parseAlarmCommand(txt) {
    const t = txt.trim();
    const hasAlarmWord = /alarm|utha|reminder|yaad|jagana|jagna|bajke|bjke|baje/i.test(t);
    if (!hasAlarmWord) return null;

    // 1. Relative Seconds ("5 second baad")
    const secMatch = t.match(/(\d+)\s*(sec|second|seconds|sekand)\b/i);
    if (secMatch) {
      const secs = Math.max(2, parseInt(secMatch[1], 10));
      const target = Date.now() + secs * 1000;
      const timeStr = new Date(target).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return { targetMs: target, timeStr, label: t };
    }

    // 2. Relative Minutes ("10 minute baad")
    const minMatch = t.match(/(\d+)\s*(min|minute|minutes|mint)\b/i);
    if (minMatch) {
      const mins = Math.max(1, parseInt(minMatch[1], 10));
      const target = Date.now() + mins * 60 * 1000;
      const timeStr = new Date(target).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return { targetMs: target, timeStr, label: t };
    }

    // 3. Relative Hours ("2 ghante baad")
    const hrRelMatch = t.match(/(\d+)\s*(ghante|ghanta|hour|hours|hr)\b/i);
    if (hrRelMatch) {
      const hrs = Math.max(1, parseInt(hrRelMatch[1], 10));
      const target = Date.now() + hrs * 3600 * 1000;
      const timeStr = new Date(target).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return { targetMs: target, timeStr, label: t };
    }

    // 4. Natural Hinglish Clock ("9 bajke 56", "9 bjke 54", "9 baj kar 30", "7:30 pm", "saade 7", "sawa 8", "paune 9")
    let hr = null;
    let min = 0;

    const hindiFraction = t.match(/\b(saade|sade|sawa|paune|pone)\s*(\d{1,2})\b/i);
    const bajkeMatch = t.match(/(\d{1,2})\s*(?:bajke|bjke|baj\s*kar|bajkar|baje|:)\s*(\d{1,2})?/i);
    const simpleClock = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje)?/i);

    if (hindiFraction) {
      const word = hindiFraction[1].toLowerCase();
      hr = parseInt(hindiFraction[2], 10);
      if (word.startsWith('sa')) min = word.includes('w') ? 15 : 30;
      if (word.startsWith('p')) { hr = hr - 1; min = 45; }
    } else if (bajkeMatch) {
      hr = parseInt(bajkeMatch[1], 10);
      min = bajkeMatch[2] ? parseInt(bajkeMatch[2], 10) : 0;
    } else if (simpleClock) {
      hr = parseInt(simpleClock[1], 10);
      min = simpleClock[2] ? parseInt(simpleClock[2], 10) : 0;
    }

    if (hr !== null && hr >= 0 && hr <= 23 && min >= 0 && min <= 59) {
      const hasPm = /\bpm\b|sham|shaam|raat|evening|night|dopahar/i.test(t);
      const hasAm = /\bam\b|subah|morning/i.test(t);
      const now = new Date();

      if (hasPm && hr < 12) hr += 12;
      else if (hasAm && hr === 12) hr = 0;
      else if (!hasPm && !hasAm && hr < 12) {
        // Smart human inference: if "9 bajke 56" is said at 9:54 AM, pick 9:56 AM (today), else next occurrence
        const candToday = new Date();
        candToday.setHours(hr, min, 0, 0);
        if (candToday.getTime() <= now.getTime()) {
          const candPm = new Date();
          candPm.setHours(hr + 12, min, 0, 0);
          if (candPm.getTime() > now.getTime()) hr += 12;
        }
      }

      const d = new Date();
      d.setHours(hr, min, 0, 0);
      if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return { targetMs: d.getTime(), timeStr, label: t };
    }

    return null;
  }

  function handleAlarmPrompt(val) {
    const parsed = parseAlarmCommand(val);
    if (!parsed) return false;

    unlockPgAudio();
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') fireSystemNotification('⏰ Alarm Set • ' + parsed.timeStr, parsed.label, false);
      }).catch(() => {});
    } else {
      fireSystemNotification('⏰ Alarm Set • ' + parsed.timeStr, parsed.label, false);
    }

    schedulePgAlarm(parsed.targetMs, parsed.label);
    showPgToast('⏰ Alarm Set • ' + parsed.timeStr, 'Alert active in app & notification bar');

    let s = (typeof sessions !== 'undefined' && Array.isArray(sessions)) ? sessions.find(x => x.id === currentSessionId) : null;
    if (!s && typeof createNewChat === 'function') {
      createNewChat();
      s = sessions.find(x => x.id === currentSessionId);
    }
    if (s && typeof appendMessageUI === 'function') {
      const idx = s.messages.length;
      appendMessageUI(val, 'user', null, idx);
      const aiRow = appendMessageUI('', 'ai');
      const bubble = aiRow.querySelector('.ai-bubble');
      if (bubble) {
        bubble.innerHTML =
          '<div style="font-size:14px;font-weight:600;margin-bottom:6px;">Done! Maine aapka alarm set kar diya hai:</div>' +
          '<div class="pg-alarm-card">' +
            '<div>' +
              '<div style="font-size:21px;font-weight:800;color:#60a5fa;line-height:1.1;">' + parsed.timeStr + '</div>' +
              '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;">' + parsed.label.replace(/</g, '&lt;') + '</div>' +
            '</div>' +
            '<span style="white-space:nowrap;padding:5px 12px;border-radius:999px;background:rgba(34,197,94,0.18);color:#4ade80;font-size:11px;font-weight:800;">● ACTIVE</span>' +
          '</div>';
      }
      s.messages.push({ role: 'user', parts: [{ text: val }], image: '' });
      s.messages.push({ role: 'model', parts: [{ text: '⏰ Alarm set for **' + parsed.timeStr + '** — ' + parsed.label }], image: '' });
      if (!s.title || s.title === 'New chat' || s.title === 'New Chat') s.title = 'Alarm ' + parsed.timeStr;
      s.updatedAt = Date.now();
      if (typeof saveSessions === 'function') saveSessions();
      if (typeof renderHistory === 'function') renderHistory();
    }
    return true;
  }
  


  document.addEventListener('click', function(e) {
    if (e.target && e.target.closest('#actionBtn')) {
      const inp = document.getElementById('chatInput');
      const val = inp ? inp.value.trim() : '';
      if (val && handleAlarmPrompt(val)) {
        inp.value = '';
        if (typeof syncComposerLayout === 'function') syncComposerLayout();
        if (typeof updateActionIcon === 'function') updateActionIcon();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'chatInput') {
      const val = e.target.value.trim();
      if (val && handleAlarmPrompt(val)) {
        e.target.value = '';
        if (typeof syncComposerLayout === 'function') syncComposerLayout();
        if (typeof updateActionIcon === 'function') updateActionIcon();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

    /* === PART A: CUSTOM RINGTONE STORAGE & PERGENIE MUSIC UI STYLES === */
  const musicStyle = document.createElement('style');
  musicStyle.textContent = `
    #pgMiniPlayer {
      position: fixed;
      left: 12px;
      right: 12px;
      bottom: 78px;
      z-index: 99985;
      max-width: 540px;
      margin: 0 auto;
      border-radius: 20px;
      padding: 10px 14px;
      background: linear-gradient(135deg, rgba(9, 13, 22, 0.95), rgba(23, 37, 84, 0.94));
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(96, 165, 250, 0.38);
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
      color: #ffffff;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    #pgMiniPlayer.open { display: flex; }
    .pg-mp-art {
      width: 42px;
      height: 42px;
      min-width: 42px;
      border-radius: 12px;
      background: linear-gradient(135deg, #2563eb, #3b82f6);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-size: 18px;
    }
    .pg-mp-art img { width: 100%; height: 100%; object-fit: cover; }
    .pg-mp-ctrl {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      font-size: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pg-mp-ctrl.play { background: #22c55e; color: #052e16; font-weight: 800; }
    .pg-ring-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      flex-wrap: wrap;
    }
    .pg-ring-chip {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(96, 165, 250, 0.35);
      background: rgba(37, 99, 235, 0.16);
      color: #93c5fd;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
  `;
  document.head.appendChild(musicStyle);

  // IndexedDB helper for saving custom MP3 ringtone from phone storage
  function saveRingtoneBlob(blob, name) {
    return new Promise((resolve) => {
      const req = indexedDB.open('PerGenieAudioDB', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('tones');
      req.onsuccess = () => {
        const tx = req.result.transaction('tones', 'readwrite');
        tx.objectStore('tones').put({ blob, name }, 'custom_alarm');
        tx.oncomplete = () => {
          localStorage.setItem('pg_ringtone_name', name);
          resolve(true);
        };
      };
      req.onerror = () => resolve(false);
    });
  }

  function loadRingtoneBlob() {
    return new Promise((resolve) => {
      const req = indexedDB.open('PerGenieAudioDB', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('tones');
      req.onsuccess = () => {
        const tx = req.result.transaction('tones', 'readonly');
        const getReq = tx.objectStore('tones').get('custom_alarm');
        getReq.onsuccess = () => resolve(getReq.result || null);
        getReq.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    });
  }

  let customAlarmAudioEl = null;

  window.pickCustomRingtone = function() {
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = 'audio/*';
    f.onchange = async function() {
      const file = f.files && f.files[0];
      if (!file) return;
      await saveRingtoneBlob(file, file.name);
      showPgToast('🎵 Ringtone Saved!', file.name.slice(0, 32));
      document.querySelectorAll('.pg-ring-name-lbl').forEach(el => {
        el.textContent = '🎵 ' + file.name.slice(0, 22);
      });
    };
    f.click();
  };

  window.resetDefaultRingtone = function() {
    localStorage.removeItem('pg_ringtone_name');
    showPgToast('🔔 Default Chime Active', 'Jarvis Polyphonic Tone');
    document.querySelectorAll('.pg-ring-name-lbl').forEach(el => {
      el.textContent = '🔔 Jarvis Chime';
    });
  };

  // Override playAlarmChime & stopPgAlarm to support Custom Phone Ringtone!
  const origChime = playAlarmChime;
  playAlarmChime = async function() {
    const customName = localStorage.getItem('pg_ringtone_name');
    if (customName) {
      const saved = await loadRingtoneBlob();
      if (saved && saved.blob) {
        try {
          if (!customAlarmAudioEl) {
            customAlarmAudioEl = new Audio(URL.createObjectURL(saved.blob));
            customAlarmAudioEl.loop = true;
          }
          await customAlarmAudioEl.play();
          if (navigator.vibrate) navigator.vibrate([350, 150, 350]);
          return;
        } catch (e) {}
      }
    }
    origChime();
  };

  const origStopAlarm = window.stopPgAlarm;
  window.stopPgAlarm = function() {
    if (customAlarmAudioEl) {
      customAlarmAudioEl.pause();
      customAlarmAudioEl.currentTime = 0;
      customAlarmAudioEl = null;
    }
    origStopAlarm();
  };
  
  /* === BACKGROUND MEDIA KEEP-ALIVE + RINGTONE PICKER + PERGENIE MUSIC === */
  // Keep Android Chrome awake in background while an alarm is armed
  let keepAliveAudio = null;
  function startBackgroundKeepAlive() {
    try {
      if (keepAliveAudio) return;
      // 1-second silent WAV data URI
      const silentWav = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      keepAliveAudio = new Audio(silentWav);
      keepAliveAudio.loop = true;
      keepAliveAudio.volume = 0.01;
      keepAliveAudio.play().catch(() => {});
    } catch (e) {}
  }
  function stopBackgroundKeepAlive() {
    if (keepAliveAudio) {
      keepAliveAudio.pause();
      keepAliveAudio = null;
    }
  }

  const origSchedule = schedulePgAlarm;
  schedulePgAlarm = function(targetMs, label) {
    origSchedule(targetMs, label);
    startBackgroundKeepAlive();
  };

  const origStopAll = window.stopPgAlarm;
  window.stopPgAlarm = function() {
    stopBackgroundKeepAlive();
    origStopAll();
  };

  // Inject Custom Ringtone Picker bar inside every Alarm Card
  setInterval(function() {
    document.querySelectorAll('.pg-alarm-card').forEach(card => {
      if (card.querySelector('.pg-ring-bar')) return;
      const savedName = localStorage.getItem('pg_ringtone_name');
      const bar = document.createElement('div');
      bar.className = 'pg-ring-bar';
      bar.style.width = '100%';
      bar.innerHTML =
        '<button type="button" class="pg-ring-chip" onclick="pickCustomRingtone()">🎵 Set Phone Song / Ringtone</button>' +
        '<span class="pg-ring-name-lbl" style="font-size:11px;color:#93c5fd;">' +
          (savedName ? ('🎵 ' + savedName.slice(0, 20)) : '🔔 Jarvis Chime') +
        '</span>';
      card.style.flexWrap = 'wrap';
      card.appendChild(bar);
    });
  }, 800);

  // PerGenie Spotify-Style Floating Mini Player
  const miniPlayer = document.createElement('div');
  miniPlayer.id = 'pgMiniPlayer';
  miniPlayer.innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">' +
      '<div class="pg-mp-art" id="pgMpArt">🎧</div>' +
      '<div style="min-width:0;flex:1;">' +
        '<div id="pgMpTitle" style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">PerGenie Music</div>' +
        '<div id="pgMpSub" style="font-size:11px;color:#93c5fd;">Background Audio Ready</div>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:7px;">' +
      '<button type="button" class="pg-mp-ctrl play" id="pgMpPlayBtn">⏸</button>' +
      '<button type="button" class="pg-mp-ctrl" id="pgMpCloseBtn">✕</button>' +
    '</div>' +
    '<div id="pgYtHost" style="position:fixed;left:-9999px;width:220px;height:130px;opacity:0.01;pointer-events:none;"></div>';
  document.body.appendChild(miniPlayer);

  let pgIsPlaying = false;
  let pgYtVid = '';

  function extractYouTubeId(url) {
    const m = (url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  window.openPerGenieMusic = function(vidId, titleText) {
    pgYtVid = vidId || 'jfKfPfyJRdk';
    const title = titleText || (vidId ? 'YouTube Background Stream' : 'PerGenie Focus & Chill Beats');
    document.getElementById('pgMpTitle').textContent = title;
    document.getElementById('pgMpSub').textContent = 'Playing in PerGenie Music';
    document.getElementById('pgMpArt').innerHTML = vidId
      ? '<img src="https://ytimg.com' + vidId + '/hqdefault.jpg" alt=""/>'
      : '🎧';
    document.getElementById('pgYtHost').innerHTML =
      '<iframe id="pgYtFrame" width="220" height="130" src="https://youtube.com' + pgYtVid + '?autoplay=1&enablejsapi=1&playsinline=1" allow="autoplay; encrypted-media" frameborder="0"></iframe>';
    miniPlayer.classList.add('open');
    pgIsPlaying = true;
    document.getElementById('pgMpPlayBtn').textContent = '⏸';
  };

  document.getElementById('pgMpPlayBtn').onclick = function() {
    const frame = document.getElementById('pgYtFrame');
    if (!frame || !frame.contentWindow) return;
    if (pgIsPlaying) {
      frame.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
      pgIsPlaying = false;
      this.textContent = '▶';
      document.getElementById('pgMpSub').textContent = 'Paused';
    } else {
      frame.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
      pgIsPlaying = true;
      this.textContent = '⏸';
      document.getElementById('pgMpSub').textContent = 'Playing in PerGenie Music';
    }
  };

  document.getElementById('pgMpCloseBtn').onclick = function() {
    document.getElementById('pgYtHost').innerHTML = '';
    miniPlayer.classList.remove('open');
    pgIsPlaying = false;
  };

  function handleMusicOrYoutubePrompt(val) {
    const t = val.trim();
    const ytId = extractYouTubeId(t);
    const isMusicCmd = ytId || /\b(play\s+song|play\s+music|gana\s+chalao|gaana\s+chalao|open\s+spotify|pergenie\s+music|music\s+chalao|song\s+sunna)\b/i.test(t);
    if (!isMusicCmd) return false;

    const cleanTitle = ytId ? 'YouTube Audio Stream' : t.replace(/play|song|music|gana|gaana|chalao|open|pergenie|sunna|hai/gi, '').trim() || 'PerGenie Chill & Focus Radio';
    window.openPerGenieMusic(ytId, cleanTitle);

    let s = (typeof sessions !== 'undefined' && Array.isArray(sessions)) ? sessions.find(x => x.id === currentSessionId) : null;
    if (!s && typeof createNewChat === 'function') {
      createNewChat();
      s = sessions.find(x => x.id === currentSessionId);
    }
    if (s && typeof appendMessageUI === 'function') {
      const idx = s.messages.length;
      appendMessageUI(val, 'user', null, idx);
      const aiRow = appendMessageUI('', 'ai');
      const bubble = aiRow.querySelector('.ai-bubble');
      if (bubble) {
        bubble.innerHTML =
          '<div style="padding:14px;border-radius:18px;background:linear-gradient(145deg,#0b1120,#172554);border:1px solid rgba(96,165,250,0.35);color:#fff;">' +
            '<div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#4ade80;margin-bottom:4px;">● PERGENIE MUSIC OS</div>' +
            '<div style="font-size:15px;font-weight:800;margin-bottom:8px;">' + cleanTitle.replace(/</g, '&lt;') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="pg-ring-chip" onclick="openPerGenieMusic(\'jfKfPfyJRdk\', \'Lofi Study & Focus Beats\')">🎧 Lofi Beats</button>' +
              '<button type="button" class="pg-ring-chip" onclick="openPerGenieMusic(\'5qap5aO4i9A\', \'Bollywood & Chill Radio\')">🎶 Chill Mix</button>' +
            '</div>' +
          '</div>';
      }
    }
    return true;
  }

  document.addEventListener('click', function(e) {
    if (e.target && e.target.closest('#actionBtn')) {
      const inp = document.getElementById('chatInput');
      const val = inp ? inp.value.trim() : '';
      if (val && handleMusicOrYoutubePrompt(val)) {
        inp.value = '';
        if (typeof syncComposerLayout === 'function') syncComposerLayout();
        if (typeof updateActionIcon === 'function') updateActionIcon();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'chatInput') {
      const val = e.target.value.trim();
      if (val && handleMusicOrYoutubePrompt(val)) {
        e.target.value = '';
        if (typeof syncComposerLayout === 'function') syncComposerLayout();
        if (typeof updateActionIcon === 'function') updateActionIcon();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);
  
  
  setTimeout(syncModeIndicator, 250);
})();
