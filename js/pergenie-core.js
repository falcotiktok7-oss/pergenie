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

  /* === GLASSMORPHIC MOBILE-CHAT SHARE ENGINE (SHINING GLASS + REAL CHAT UI) === */
  const shareStyle = document.createElement('style');
  shareStyle.textContent = `
    .pg-share-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.16));
    }
    .pg-share-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(37, 99, 235, 0.28);
      background: rgba(37, 99, 235, 0.08);
      color: #2563eb;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .pg-share-pill-btn:active { transform: scale(0.94); }

    @keyframes pgShareGlassShine {
      0% { transform: translateX(-140%) skewX(-20deg); }
      100% { transform: translateX(250%) skewX(-20deg); }
    }
    @keyframes pgPhoneFrameIn {
      0% { opacity: 0; transform: translateY(20px) scale(0.95); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes pgBubbleSlideUp {
      0% { opacity: 0; transform: translateY(10px) scale(0.96); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes pgBtnGlowPulse {
      0%, 100% { box-shadow: 0 8px 22px rgba(37, 99, 235, 0.45), 0 0 0 0 rgba(59, 130, 246, 0.5); }
      50% { box-shadow: 0 8px 26px rgba(37, 99, 235, 0.65), 0 0 0 9px rgba(59, 130, 246, 0); }
    }

    #pgShareOverlay {
      position: fixed;
      inset: 0;
      z-index: 100010;
      background: rgba(6, 10, 19, 0.72);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #pgShareOverlay.open { display: flex; }

    .pg-glass-phone-card {
      position: relative;
      width: 100%;
      max-width: 375px;
      border-radius: 30px;
      padding: 16px;
      background: radial-gradient(circle at 20% 0%, rgba(59, 130, 246, 0.28), transparent 60%),
                  linear-gradient(160deg, rgba(15, 23, 42, 0.88) 0%, rgba(9, 13, 22, 0.94) 100%);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      border: 1.5px solid rgba(96, 165, 250, 0.36);
      box-shadow: 0 28px 65px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.22);
      color: #f8fafc;
      overflow: hidden;
      animation: pgPhoneFrameIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .pg-glass-phone-card::before {
      content: "";
      position: absolute;
      top: 0; left: 0;
      width: 52%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent);
      animation: pgShareGlassShine 2.4s infinite ease-in-out;
      pointer-events: none;
      z-index: 2;
    }

    .pg-phone-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 12px;
      margin-bottom: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .pg-chat-stream {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 280px;
      overflow-y: auto;
      padding: 4px 2px 14px;
    }
    .pg-mock-user-msg {
      align-self: flex-end;
      max-width: 82%;
      padding: 10px 14px;
      border-radius: 18px 18px 4px 18px;
      background: linear-gradient(135deg, #2563eb, #3b82f6);
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
      line-height: 1.42;
      box-shadow: 0 6px 18px rgba(37, 99, 235, 0.32);
      animation: pgBubbleSlideUp 0.32s ease-out forwards;
    }
    .pg-mock-ai-wrap {
      align-self: flex-start;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      max-width: 92%;
      opacity: 0;
      animation: pgBubbleSlideUp 0.38s 0.18s ease-out forwards;
    }
    .pg-mock-ai-avatar {
      width: 26px;
      height: 26px;
      min-width: 26px;
      border-radius: 50%;
      background: rgba(59, 130, 246, 0.22);
      border: 1px solid rgba(96, 165, 250, 0.45);
      color: #93c5fd;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      margin-top: 2px;
    }
    .pg-mock-ai-msg {
      padding: 11px 14px;
      border-radius: 18px 18px 18px 4px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #e2e8f0;
      font-size: 13px;
      line-height: 1.5;
    }
    .pg-phone-cta {
      position: relative;
      z-index: 3;
      width: 100%;
      padding: 12px 16px;
      border-radius: 15px;
      border: none;
      background: linear-gradient(135deg, #2563eb, #3b82f6);
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 800;
      cursor: pointer;
      animation: pgBtnGlowPulse 2.2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(shareStyle);

  const shareOverlay = document.createElement('div');
  shareOverlay.id = 'pgShareOverlay';
  document.body.appendChild(shareOverlay);

    function makeShortId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    let id = '';
    for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
    return id;
  }

  async function createShortShareLink(q, a) {
    const baseUrl = window.location.origin || 'https://vercel.app';
    try {
      if (typeof firebase !== 'undefined' && firebase.firestore) {
        const shortId = makeShortId();
        await Promise.race([
          firebase.firestore().collection('shares').doc(shortId).set({
            q: q.slice(0, 180),
            a: a.slice(0, 900),
            ts: Date.now()
          }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2000))
        ]);
          return baseUrl + '/api/share?id=' + shortId + '&q=' + encodeURIComponent(q.slice(0, 80));
      }
    } catch (e) {}
    return baseUrl;
  }

  function openCleanShareModal(q, a, isSender) {
    const safeQ = (q || 'Asked PerGenie').replace(/</g, '&lt;');
    const safeA = (a || '').replace(/</g, '&lt;');

    shareOverlay.innerHTML =
      '<div class="pg-glass-phone-card" onclick="event.stopPropagation()">' +
        '<div class="pg-phone-topbar">' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<span style="width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#2563eb,#3b82f6);display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff;">P</span>' +
            '<div><div style="font-size:13px;font-weight:800;color:#fff;line-height:1.1;">PerGenie</div><div style="font-size:10px;color:#60a5fa;font-weight:600;">● Live AI Chat</div></div>' +
          '</div>' +
          '<button type="button" id="pgCloseShareX" style="background:rgba(255,255,255,0.1);border:none;color:#cbd5e1;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:13px;">✕</button>' +
        '</div>' +
        '<div class="pg-chat-stream">' +
          '<div class="pg-mock-user-msg">' + safeQ + '</div>' +
          '<div class="pg-mock-ai-wrap">' +
            '<div class="pg-mock-ai-avatar">✦</div>' +
            '<div class="pg-mock-ai-msg">' + safeA + '</div>' +
          '</div>' +
        '</div>' +
        (isSender
          ? '<button type="button" class="pg-phone-cta" id="pgTriggerShareBtn">Share Short Link ↗</button>'
          : '<button type="button" class="pg-phone-cta" id="pgTryOwnBtn">Continue Chatting Free →</button>') +
      '</div>';

    shareOverlay.classList.add('open');
    shareOverlay.onclick = () => shareOverlay.classList.remove('open');
    document.getElementById('pgCloseShareX').onclick = () => {
      shareOverlay.classList.remove('open');
      if (window.location.search.includes('s=')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    };

    if (isSender) {
      document.getElementById('pgTriggerShareBtn').onclick = async function() {
        this.textContent = 'Creating Short Link...';
        const shareUrl = await createShortShareLink(q, a);
        const shareText = '✨ ' + q.slice(0, 75) + '\n👉 ' + shareUrl;
        try {
          if (navigator.share) {
            await navigator.share({ title: q.slice(0, 60), text: shareText });
          } else {
            await navigator.clipboard.writeText(shareText);
            this.textContent = '✓ Short Link Copied!';
            setTimeout(() => shareOverlay.classList.remove('open'), 1000);
            return;
          }

        } catch (e) {}
        shareOverlay.classList.remove('open');
      };
    } else {
      document.getElementById('pgTryOwnBtn').onclick = function() {
        shareOverlay.classList.remove('open');
        window.history.replaceState({}, '', window.location.pathname);
        const inp = document.getElementById('chatInput');
        if (inp) inp.focus();
      };
    }
  }

  window.pgShareChatCard = function(btn) {
    const aiRow = btn.closest('.ai');
    const aiBubble = aiRow ? aiRow.querySelector('.ai-bubble') : null;
    if (!aiBubble) return;

    let questionText = 'Asked PerGenie';
    let prev = aiRow.previousElementSibling;
    while (prev) {
      if (prev.classList && prev.classList.contains('user')) {
        const ub = prev.querySelector('.user-bubble');
        if (ub && ub.textContent.trim()) questionText = ub.textContent.trim();
        break;
      }
      prev = prev.previousElementSibling;
    }

    const clone = aiBubble.cloneNode(true);
    clone.querySelectorAll('.pg-share-row, .pg-ad-card, .pg-ad-hr, .pg-deal-box').forEach(el => el.remove());
    const answerText = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (!answerText) return;

    openCleanShareModal(questionText, answerText, true);
  };

  (async function checkIncomingShortLink() {
    try {
      const shortId = new URLSearchParams(window.location.search).get('s');
      if (shortId && typeof firebase !== 'undefined' && firebase.firestore) {
        const doc = await firebase.firestore().collection('shares').doc(shortId).get();
        if (doc.exists) {
          const data = doc.data();
          if (data && data.a) openCleanShareModal(data.q, data.a, false);
        }
      }
    } catch (e) {}
  })();


  setInterval(function() {
    document.querySelectorAll('#chatInner .ai .ai-bubble').forEach(bubble => {
      if (bubble.querySelector('.pg-share-row') || bubble.querySelector('.pg-glass-lock-box')) return;
      const txt = (bubble.textContent || '').trim();
      if (txt.length < 18) return;
      const row = document.createElement('div');
      row.className = 'pg-share-row';
      row.innerHTML = '<button type="button" class="pg-share-pill-btn" onclick="pgShareChatCard(this)"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg><span>Share</span></button>';
      bubble.appendChild(row);
    });
  }, 1200);
  
  
  setTimeout(syncModeIndicator, 250);
})();
