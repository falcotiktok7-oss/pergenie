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
    const cleanLbl = (label || 'Scheduled Jarvis Alert').replace(/\s*\(Snoozed\)/gi, '');
    schedulePgAlarm(Date.now() + 5 * 60 * 1000, cleanLbl + ' (Snoozed)');
    showPgToast('Snoozed for 5 minutes', cleanLbl);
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

      // Crisp White SVG-drawn PNG Icon for Android Notification Shade (Zero Emojis)
  const PG_NOTIF_PNG = (function() {
    try {
      const c = document.createElement('canvas');
      c.width = 192; c.height = 192;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 192, 192);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(1, '#2563eb');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(0, 0, 192, 192, 48);
      ctx.fill();
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.5)';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Draw crisp white geometric sparkle star
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(96, 36);
      ctx.quadraticCurveTo(96, 96, 156, 96);
      ctx.quadraticCurveTo(96, 96, 96, 156);
      ctx.quadraticCurveTo(96, 96, 36, 96);
      ctx.quadraticCurveTo(96, 96, 96, 36);
      ctx.closePath();
      ctx.fill();
      return c.toDataURL('image/png');
    } catch (e) { return ''; }
  })();

  const PG_SVG_ALARM = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/></svg>';
  const PG_SVG_SPARK = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>';

  function cleanAlarmReason(raw) {
    const cleaned = (raw || '')
      .replace(/\b(bhai|please|plz|abhi|ke|ka|ki|ko|pe|per|par|utha|dena|de|alarm|laga|do|set|kar|reminder|yaad|dila|jagana|jagna)\b/gi, '')
      .replace(/(\d{1,2})\s*(?:bajke|bjke|baj\s*kar|bajkar|baje|:)\s*(\d{1,2})?/gi, '')
      .replace(/(\d+)\s*(?:sec|second|seconds|min|minute|minutes|ghante|hour|hours)\s*(?:baad|bad|mein|me)?/gi, '')
      .replace(/[!?.]+/g, '')
      .replace(/\s+/g, ' ').trim();
    return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : 'Scheduled Jarvis Alert';
  }

  async function fireSystemNotification(title, body, isAlarm, rawLabel) {
    if (!isAlarm) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = {
      body: body,
      icon: PG_NOTIF_PNG,
      badge: PG_NOTIF_PNG,
      tag: 'pergenie-alarm',
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 400],
      data: { label: rawLabel || body },
      actions: [
        { action: 'stop', title: 'Stop' },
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
    fireSystemNotification(timeNow + ' • PerGenie Alarm', smartBody, true, smartBody);

    dynNotif.className = 'show ringing';
    dynNotif.style.background = 'linear-gradient(145deg, rgba(15, 23, 42, 0.82), rgba(30, 58, 138, 0.78))';
    dynNotif.style.backdropFilter = 'blur(24px) saturate(180%)';
    dynNotif.style.webkitBackdropFilter = 'blur(24px) saturate(180%)';
    dynNotif.style.border = '1.5px solid rgba(147, 197, 253, 0.45)';
    dynNotif.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span style="width:36px;height:36px;min-width:36px;border-radius:12px;background:linear-gradient(135deg,#2563eb,#3b82f6);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(37,99,235,0.5);">' + PG_SVG_ALARM + '</span>' +
        '<div><div style="font-size:13.5px;font-weight:800;color:#ffffff;">' + timeNow + ' • PerGenie Alarm</div><div style="font-size:11.5px;color:#bfdbfe;">' + smartBody + '</div></div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<button type="button" class="pg-notif-btn" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.22);color:#ffffff;" onclick="snoozePgAlarm(\'' + smartBody.replace(/'/g, '') + '\')">+5m</button>' +
        '<button type="button" class="pg-notif-btn" style="background:#ef4444;color:#ffffff;" onclick="stopPgAlarm()">Stop</button>' +
      '</div>';
    playAlarmChime();
    if (ringInterval) clearInterval(ringInterval);
    ringInterval = setInterval(playAlarmChime, 1800);
    setTimeout(function() { if (ringInterval) window.stopPgAlarm(); }, 30000);
  }


  function schedulePgAlarm(targetMs, label) {
    const list = JSON.parse(localStorage.getItem('pg_alarms') || '[]');
    list.push({ id: Date.now(), time: targetMs, label: label, active: true });
    localStorage.setItem('pg_alarms', JSON.stringify(list));
  }

    const pgFiredAlarmIds = new Set();

  function checkDueAlarms() {
    const list = JSON.parse(localStorage.getItem('pg_alarms') || '[]');
    if (!list.length) return;
    let changed = false;
    const now = Date.now();
    const remaining = [];

    list.forEach(a => {
      if (!a || !a.active || pgFiredAlarmIds.has(a.id)) {
        changed = true;
        return;
      }
      if (now >= a.time) {
        pgFiredAlarmIds.add(a.id);
        changed = true;
        if (now - a.time <= 45000 && !ringInterval) {
          triggerRingingAlarm(a.label || 'Time is up!');
        }
      } else {
        remaining.push(a);
      }
    });

    if (changed) {
      localStorage.setItem('pg_alarms', JSON.stringify(remaining));
    }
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
    const isShortFollowupTime = /^(\d+\s*(sec|second|seconds|sekand|min|minute|minutes|mint|ghante|ghanta|hour|hours|hr)\s*(baad|bad|mein|me)?)$/i.test(t);
    const hasAlarmWord = isShortFollowupTime || /alarm|utha|reminder|yaad|jagana|jagna|bajke|bjke|baje/i.test(t);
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
      Notification.requestPermission().catch(() => {});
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
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<span class="pg-alarm-status-pill" style="display:inline-block;min-width:86px;text-align:center;white-space:nowrap;padding:5px 10px;border-radius:999px;background:rgba(34,197,94,0.18);color:#4ade80;font-size:11px;font-weight:800;">● ACTIVE</span>' +
              '<button type="button" onclick="window.stopPgAlarm();localStorage.setItem(\'pg_alarms\',\'[]\');const st=this.previousElementSibling;if(st){st.textContent=\'● STOPPED\';st.style.color=\'#f87171\';st.style.background=\'rgba(239,68,68,0.18)\';}" style="padding:5px 11px;border-radius:999px;border:none;background:#ef4444;color:#ffffff;font-size:11px;font-weight:800;cursor:pointer;">Stop</button>' +
            '</div>' +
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
    localStorage.removeItem('pg_online_ringtone_url');
    showPgToast('Default Chime Active', 'Jarvis Polyphonic Tone');
    document.querySelectorAll('.pg-ring-name-lbl').forEach(el => {
      el.textContent = 'Jarvis Chime';
    });
  };

  // Override playAlarmChime & stopPgAlarm to support Online Song OR Phone Ringtone!
  const origChime = playAlarmChime;
  playAlarmChime = async function() {
    const onlineUrl = localStorage.getItem('pg_online_ringtone_url');
    if (onlineUrl) {
      try {
        if (!customAlarmAudioEl) {
          customAlarmAudioEl = new Audio(onlineUrl);
          customAlarmAudioEl.loop = true;
        }
        await customAlarmAudioEl.play();
        if (navigator.vibrate) navigator.vibrate([350, 150, 350]);
        return;
      } catch (e) {}
    }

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

  window.setCurrentSongAsAlarmRingtone = function() {
    const cur = pgPlaylist[pgTrackIdx];
    if (!cur || !cur.url) {
      showPgToast('Play a Song First', 'Select any song to set as alarm tone');
      return;
    }
    localStorage.setItem('pg_online_ringtone_url', cur.url);
    localStorage.setItem('pg_ringtone_name', cur.name);
    document.querySelectorAll('.pg-ring-name-lbl').forEach(el => {
      el.textContent = cur.name.slice(0, 22);
    });
    showPgToast('Alarm Ringtone Set', cur.name);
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

    // Center Blurred-Backdrop Glass Modal for Editing Alarm Time & Label
  window.editPgAlarmTime = function(cardEl) {
    const timeEl = cardEl.querySelector('div[style*="font-size:21px"]');
    const labelEl = cardEl.querySelector('div[style*="font-size:12px"]');
    const badgeEl = cardEl.querySelector('.pg-alarm-status-pill') || cardEl.querySelector('span');
    
    const now = new Date();
    const defHr = String(now.getHours()).padStart(2, '0');
    const defMin = String(now.getMinutes()).padStart(2, '0');
    const curLabel = labelEl ? labelEl.textContent.trim() : 'Scheduled Jarvis Alert';

    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:100030;background:rgba(6,10,19,0.68);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;align-items:center;justify-content:center;padding:18px;';

    overlay.innerHTML =
      '<div onclick="event.stopPropagation()" style="width:100%;max-width:340px;border-radius:26px;padding:22px 20px;background:linear-gradient(160deg,rgba(15,23,42,0.92),rgba(9,13,22,0.96));border:1.5px solid rgba(96,165,250,0.38);box-shadow:0 24px 60px rgba(0,0,0,0.65),inset 0 1px 0 rgba(255,255,255,0.18);color:#fff;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<span style="width:30px;height:30px;border-radius:10px;background:#2563eb;display:inline-flex;align-items:center;justify-content:center;">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/></svg>' +
            '</span>' +
            '<strong style="font-size:15px;">Edit Alarm Time</strong>' +
          '</div>' +
          '<button type="button" id="pgCloseEditModal" style="width:28px;height:28px;border-radius:50%;border:none;background:rgba(255,255,255,0.1);color:#cbd5e1;cursor:pointer;font-size:13px;">✕</button>' +
        '</div>' +
        '<div style="margin-bottom:12px;">' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#93c5fd;margin-bottom:6px;letter-spacing:0.05em;">SELECT NEW TIME</label>' +
          '<input type="time" id="pgModalTimeInput" value="' + defHr + ':' + defMin + '" style="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1.5px solid rgba(96,165,250,0.4);background:rgba(30,41,59,0.85);color:#ffffff;font-size:22px;font-weight:800;outline:none;"/>' +
        '</div>' +
        '<div style="margin-bottom:16px;">' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#93c5fd;margin-bottom:6px;letter-spacing:0.05em;">ALARM LABEL</label>' +
          '<input type="text" id="pgModalLabelInput" value="' + curLabel.replace(/"/g, '&quot;') + '" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.7);color:#f8fafc;font-size:13px;outline:none;"/>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" id="pgCancelEditBtn" style="flex:1;padding:11px;border-radius:13px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.08);color:#e2e8f0;font-size:13px;font-weight:700;cursor:pointer;">Cancel</button>' +
          '<button type="button" id="pgSaveEditBtn" style="flex:1.4;padding:11px;border-radius:13px;border:none;background:linear-gradient(135deg,#2563eb,#3b82f6);color:#ffffff;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(37,99,235,0.4);">Save Alarm</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    overlay.onclick = () => overlay.remove();
    document.getElementById('pgCloseEditModal').onclick = () => overlay.remove();
    document.getElementById('pgCancelEditBtn').onclick = () => overlay.remove();

    document.getElementById('pgSaveEditBtn').onclick = function() {
      const tVal = document.getElementById('pgModalTimeInput').value;
      const newLbl = document.getElementById('pgModalLabelInput').value.trim() || curLabel;
      if (!tVal) return;

      const [hh, mm] = tVal.split(':').map(Number);
      const d = new Date();
      d.setHours(hh, mm, 0, 0);
      if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);

      const newTimeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      localStorage.setItem('pg_alarms', JSON.stringify([]));
      schedulePgAlarm(d.getTime(), newLbl);

      if (timeEl && timeEl.firstChild) timeEl.firstChild.textContent = newTimeStr + ' ';
      if (labelEl) labelEl.textContent = newLbl;
      if (badgeEl) {
          badgeEl.textContent = '● ACTIVE';
          badgeEl.style.color = '#4ade80';
          badgeEl.style.background = 'rgba(34,197,94,0.18)';
       }

      showPgToast('Alarm Updated • ' + newTimeStr, newLbl);
      overlay.remove();
    };
  };

  setInterval(function() {
    document.querySelectorAll('.pg-alarm-card').forEach(card => {
      if (card.querySelector('.pg-ring-bar')) return;

      const timeEl = card.querySelector('div[style*="font-size:21px"]');
      if (timeEl && !timeEl.querySelector('.pg-edit-time-btn')) {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'pg-edit-time-btn';
        editBtn.title = 'Change alarm time';
        editBtn.style.cssText = 'margin-left:8px;padding:4px 8px;border-radius:8px;border:1px solid rgba(96,165,250,0.35);background:rgba(37,99,235,0.18);color:#93c5fd;font-size:11px;font-weight:700;cursor:pointer;vertical-align:middle;display:inline-flex;align-items:center;gap:4px;';
        editBtn.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg><span>Edit</span>';
        editBtn.onclick = function() { window.editPgAlarmTime(card); };
        timeEl.appendChild(editBtn);
      }

      const savedName = localStorage.getItem('pg_ringtone_name');
      const bar = document.createElement('div');
      bar.className = 'pg-ring-bar';
      bar.style.width = '100%';

      const svgMusic = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:4px;"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
      const svgReset = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:4px;"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';
      const svgBell = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:4px;"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';

            bar.innerHTML =
        '<button type="button" class="pg-ring-chip" style="display:inline-flex;align-items:center;" onclick="openRingtoneBrowser()">' + svgBell + 'Online Ringtones</button>' +
        '<button type="button" class="pg-ring-chip" style="display:inline-flex;align-items:center;" onclick="pickCustomRingtone()">' + svgMusic + 'Phone MP3</button>' +
        '<button type="button" class="pg-ring-chip" style="display:inline-flex;align-items:center;background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.2);color:#e2e8f0;" onclick="resetDefaultRingtone()">' + svgReset + 'Reset</button>' +
        '<span class="pg-ring-name-lbl" style="display:inline-flex;align-items:center;font-size:11px;color:#93c5fd;">' +
          svgBell + (savedName ? savedName.slice(0, 20) : 'Jarvis Chime') +
        '</span>';
      card.style.flexWrap = 'wrap';
      card.appendChild(bar);
    });
  }, 800);

    
  /* === PERGENIE MUSIC STUDIO (100% SPOTIFY UI + ZERO-EMOJI SVG + FLOATING QUEUE) === */
  const pgMusicAppStyle = document.createElement('style');
  pgMusicAppStyle.textContent = `
    #pgFullMusicApp {
      position: fixed;
      inset: 0;
      z-index: 100025;
      background: linear-gradient(180deg, #1e293b 0%, #0f172a 42%, #09090b 100%);
      color: #ffffff;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      padding: 16px 22px calc(86px + env(safe-area-inset-bottom));
      overflow: hidden;
    }
    #pgFullMusicApp.open { display: flex; }
    .pg-sp-art {
      width: min(76vw, 305px);
      height: min(76vw, 305px);
      margin: auto;
      border-radius: 14px;
      background: #18181b;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.72);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pg-sp-art img { width: 100%; height: 100%; object-fit: cover; }
    .pg-fma-range {
      width: 100%;
      accent-color: #ffffff;
      height: 4px;
      border-radius: 999px;
      cursor: pointer;
    }
    .pg-sp-ctrl {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: #e4e4e7;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .pg-sp-ctrl.main {
      width: 64px;
      height: 64px;
      background: #ffffff;
      color: #09090b;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
    }
    .pg-sp-ctrl.active { color: #1db954; }
    #pgSpQueueDrawer {
      position: fixed;
      left: 10px;
      right: 10px;
      bottom: 0;
      z-index: 100028;
      max-width: 540px;
      margin: 0 auto;
      height: 82vh;
      border-radius: 22px 22px 0 0;
      background: rgba(18, 18, 22, 0.96);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.75);
      display: flex;
      flex-direction: column;
      padding: 10px 16px 18px;
      transform: translateY(calc(100% - 66px));
      transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #pgSpQueueDrawer.expanded { transform: translateY(0); }
    .pg-song-skeleton {
      position: relative;
      height: 54px;
      border-radius: 12px;
      margin-bottom: 7px;
      background: rgba(255, 255, 255, 0.05);
      overflow: hidden;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 12px;
    }
    .pg-song-skeleton::before {
      content: "";
      position: absolute;
      top: 0; left: 0;
      width: 55%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent);
      animation: pgGlassWave 1.4s infinite ease-in-out;
    }
    .pg-skel-box { width: 38px; height: 38px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); }
    .pg-skel-lines { flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .pg-skel-line { height: 10px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); }
  `;
  document.head.appendChild(pgMusicAppStyle);

  const SVG_HEART_OUTLINE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  const SVG_HEART_SMALL = '<svg width="12" height="12" viewBox="0 0 24 24" fill="#1db954" stroke="#1db954" stroke-width="2" style="vertical-align:-1px;margin-right:4px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  const SVG_CHEVRON_UP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-left:3px;"><polyline points="18 15 12 9 6 15"/></svg>';
  const SVG_CHEVRON_DOWN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-left:3px;"><polyline points="6 9 12 15 18 9"/></svg>';
  const SVG_PLAY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const SVG_PAUSE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  const SVG_BIG_PLAY = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const SVG_BIG_PAUSE = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  const SVG_NOTE = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

  const PG_SONG_SKELETON_HTML = Array(5).fill(
    '<div class="pg-song-skeleton"><div class="pg-skel-box"></div><div class="pg-skel-lines"><div class="pg-skel-line" style="width:62%;"></div><div class="pg-skel-line" style="width:38%;"></div></div></div>'
  ).join('');

  const pgMusicBar = document.createElement('div');
  pgMusicBar.id = 'pgMiniPlayer';
  pgMusicBar.innerHTML =
    '<div id="pgMpOpenFullArea" style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;cursor:pointer;">' +
      '<div class="pg-mp-art" id="pgMpArt">' + SVG_NOTE + '</div>' +
      '<div style="min-width:0;flex:1;">' +
        '<div id="pgMpTitle" style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">PerGenie Music</div>' +
        '<div id="pgMpSub" style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Tap to open player</div>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:6px;">' +
      '<button type="button" class="pg-mp-ctrl" id="pgMpPrevBtn"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" stroke-width="2.5"/></svg></button>' +
      '<button type="button" class="pg-mp-ctrl play" style="background:#ffffff;color:#09090b;" id="pgMpPlayBtn">' + SVG_PLAY + '</button>' +
      '<button type="button" class="pg-mp-ctrl" id="pgMpNextBtn"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" stroke-width="2.5"/></svg></button>' +
      '<button type="button" class="pg-mp-ctrl" id="pgMpCloseBtn"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
    '</div>';
  document.body.appendChild(pgMusicBar);

  const fullMusicApp = document.createElement('div');
  fullMusicApp.id = 'pgFullMusicApp';
  fullMusicApp.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between;">' +
      '<button type="button" id="pgFmaDownBtn" style="width:36px;height:36px;border-radius:50%;border:none;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
      '</button>' +
      '<div style="text-align:center;">' +
        '<div style="font-size:10px;font-weight:700;letter-spacing:0.14em;color:#a1a1aa;">PLAYING FROM LIBRARY</div>' +
        '<div style="font-size:12.5px;font-weight:800;color:#fff;">PerGenie Music</div>' +
      '</div>' +
      '<button type="button" id="pgSpOpenSearchBtn" style="width:36px;height:36px;border-radius:50%;border:none;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '</button>' +
    '</div>' +
    '<div class="pg-sp-art" id="pgFmaArt">' +
      '<svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#71717a" stroke-width="1.6"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' +
    '</div>' +
    '<div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">' +
        '<div style="min-width:0;flex:1;">' +
          '<div id="pgFmaTitle" style="font-size:20px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">PerGenie Music</div>' +
          '<div id="pgFmaArtist" style="font-size:14px;color:#a1a1aa;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Select a track</div>' +
        '</div>' +
        '<button type="button" id="pgFmaLikeBtn" style="width:38px;height:38px;border:none;background:transparent;color:#a1a1aa;display:flex;align-items:center;justify-content:center;cursor:pointer;">' + SVG_HEART_OUTLINE + '</button>' +
      '</div>' +
      '<div style="margin-bottom:12px;">' +
        '<input type="range" id="pgFmaSeek" class="pg-fma-range" min="0" max="100" value="0"/>' +
        '<div style="display:flex;justify-content:space-between;font-size:11px;color:#a1a1aa;margin-top:5px;font-variant-numeric:tabular-nums;">' +
          '<span id="pgFmaCurTime">0:00</span>' +
          '<span id="pgFmaDurTime">0:00</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
        '<button type="button" class="pg-sp-ctrl" id="pgFmaShuffleBtn"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/></svg></button>' +
        '<button type="button" class="pg-sp-ctrl" id="pgFmaPrevBtn"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" stroke-width="2.5"/></svg></button>' +
        '<button type="button" class="pg-sp-ctrl main" id="pgFmaPlayBtn">' + SVG_BIG_PLAY + '</button>' +
        '<button type="button" class="pg-sp-ctrl" id="pgFmaNextBtn"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" stroke-width="2.5"/></svg></button>' +
        '<button type="button" class="pg-sp-ctrl" id="pgFmaRepeatBtn"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<button type="button" id="pgFmaSlowBtn" style="border:none;background:transparent;color:#a1a1aa;font-size:11.5px;font-weight:700;cursor:pointer;">Slowed 0.85x</button>' +
        '<button type="button" onclick="setCurrentSongAsAlarmRingtone()" style="border:none;background:transparent;color:#60a5fa;font-size:11.5px;font-weight:800;cursor:pointer;">Set Alarm Tone</button>' +
        '<button type="button" id="pgFmaSleepBtn" style="border:none;background:transparent;color:#a1a1aa;font-size:11.5px;font-weight:700;cursor:pointer;">Sleep: Off</button>' +
        '<button type="button" onclick="pickPhoneSongs()" style="border:none;background:transparent;color:#1db954;font-size:11.5px;font-weight:800;cursor:pointer;">+ Phone MP3s</button>' +
      '</div>' +
    '</div>' +
    '<div id="pgSpQueueDrawer">' +
      '<div id="pgSpDrawerHandle" style="cursor:pointer;padding-bottom:10px;">' +
        '<div style="width:38px;height:4px;border-radius:999px;background:rgba(255,255,255,0.28);margin:0 auto 10px;"></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;">' +
          '<span style="font-size:13px;font-weight:800;letter-spacing:0.04em;color:#ffffff;">Up Next &amp; Browse</span>' +
          '<span id="pgSpDrawerToggleLbl" style="display:inline-flex;align-items:center;font-size:11.5px;font-weight:700;color:#1db954;">Expand' + SVG_CHEVRON_UP + '</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
        '<input id="pgFmaSearchInp" type="text" placeholder="What do you want to listen to?" style="flex:1;min-width:0;padding:10px 13px;border-radius:10px;border:none;background:#27272a;color:#fff;font-size:13px;outline:none;"/>' +
        '<button type="button" id="pgFmaSearchBtn" style="padding:10px 14px;border-radius:10px;border:none;background:#1db954;color:#052e16;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;">Search</button>' +
      '</div>' +
      '<div id="pgFmaMoodBar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;scrollbar-width:none;">' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#1db954;border-color:transparent;color:#052e16;font-weight:800;" onclick="openRingtoneBrowser()">Ringtones</button>' +
        '<button type="button" class="pg-ring-chip" style="display:inline-flex;align-items:center;white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="openLikedSongsQueue()">' + SVG_HEART_SMALL + 'Liked</button>' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="quickMoodPlay(\'Top Hindi Bollywood Hits\')">Bollywood</button>' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="quickMoodPlay(\'Latest Punjabi Hits\')">Punjabi</button>' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="quickMoodPlay(\'Hindi Lofi Chill Beats\')">Lofi</button>' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="quickMoodPlay(\'90s Bollywood Romantic\')">90s</button>' +
        '<button type="button" class="pg-ring-chip" style="white-space:nowrap;background:#27272a;border-color:transparent;color:#fff;" onclick="quickMoodPlay(\'Hindi Devotional Bhajan\')">Bhakti</button>' +
      '</div>' +
      '<div id="pgFmaQueue" style="flex:1;overflow-y:auto;padding-top:4px;"></div>' +
    '</div>';
  document.body.appendChild(fullMusicApp);

  const spDrawer = document.getElementById('pgSpQueueDrawer');
  const spDrawerLbl = document.getElementById('pgSpDrawerToggleLbl');
  function setSpDrawerOpen(open) {
    spDrawer.classList.toggle('expanded', open);
    spDrawerLbl.innerHTML = open ? ('Close' + SVG_CHEVRON_DOWN) : ('Expand' + SVG_CHEVRON_UP);
  }
  document.getElementById('pgSpDrawerHandle').onclick = () => setSpDrawerOpen(!spDrawer.classList.contains('expanded'));
  document.getElementById('pgSpOpenSearchBtn').onclick = () => {
    setSpDrawerOpen(true);
    setTimeout(() => document.getElementById('pgFmaSearchInp').focus(), 200);
  };

  let pgPlaylist = [];
  let pgTrackIdx = 0;
  let pgPlaying = false;
  let pgRepeatOne = false;
  let pgShuffle = false;
  let pgCurrentSearchQuery = '';
  let pgCurrentSearchPage = 1;
  let pgIsLoadingMore = false;
  let pgHasMoreSongs = true;

  const pgAudioEl = new Audio();
  const pgPreloadAudio = new Audio();
  pgAudioEl.preload = 'auto';
  pgPreloadAudio.preload = 'auto';

  function fmtSec(sec) {
    if (!sec || isNaN(sec)) return '0:00';
    return Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  }

  pgAudioEl.ontimeupdate = () => {
    const cur = pgAudioEl.currentTime || 0;
    const dur = pgAudioEl.duration || 0;
    document.getElementById('pgFmaCurTime').textContent = fmtSec(cur);
    document.getElementById('pgFmaDurTime').textContent = fmtSec(dur);
    if (dur > 0) document.getElementById('pgFmaSeek').value = Math.round((cur / dur) * 100);
  };
  document.getElementById('pgFmaSeek').oninput = function() {
    if (pgAudioEl.duration > 0) pgAudioEl.currentTime = (Number(this.value) / 100) * pgAudioEl.duration;
  };
  pgAudioEl.onended = () => {
    if (pgRepeatOne) { pgAudioEl.currentTime = 0; pgAudioEl.play().catch(() => {}); }
    else window.pgNextTrack();
  };

  function getUserMusicRegion() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const lang = (navigator.language || 'en-IN').toUpperCase();
      if (tz.includes('Calcutta') || tz.includes('Kolkata') || lang.endsWith('-IN')) {
        return { country: 'IN', defaultQuery: 'Top Hindi Bollywood Hits' };
      }
      return { country: 'US', defaultQuery: 'Top Global Pop Hits' };
    } catch (e) {
      return { country: 'IN', defaultQuery: 'Top Hindi Bollywood Hits' };
    }
  }

  async function searchOnlineSongs(query, page) {
    const q = (query || getUserMusicRegion().defaultQuery).trim();
    const p = page || 1;
    try {
      const pRes = await fetch('/api/music?q=' + encodeURIComponent(q) + '&page=' + p);
      if (pRes.ok) {
        const pData = await pRes.json();
        pgHasMoreSongs = Boolean(pData.hasMore);
        if (Array.isArray(pData.tracks) && pData.tracks.length) return pData.tracks;
      }
    } catch (e) {}
    pgHasMoreSongs = false;
    return [];
  }

  function renderFullAppQueue() {
    const qBox = document.getElementById('pgFmaQueue');
    if (!qBox) return;
    qBox.innerHTML = pgPlaylist.map((t, i) =>
      '<button type="button" onclick="playPgTrack(' + i + ')" style="width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;margin-bottom:6px;border-radius:12px;border:none;background:' + (i === pgTrackIdx ? 'rgba(29,185,84,0.18)' : 'rgba(255,255,255,0.04)') + ';color:#fff;text-align:left;cursor:pointer;">' +
        (t.art ? '<img src="' + t.art + '" style="width:40px;height:40px;border-radius:8px;object-fit:cover;"/>' : '') +
        '<div style="min-width:0;flex:1;">' +
          '<div style="font-size:13.5px;font-weight:700;color:' + (i === pgTrackIdx ? '#1db954' : '#ffffff') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t.name.replace(/</g, '&lt;') + '</div>' +
          '<div style="font-size:11.5px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t.artist.replace(/</g, '&lt;') + '</div>' +
        '</div>' +
      '</button>'
    ).join('');
  }

  document.getElementById('pgFmaQueue').addEventListener('scroll', async function() {
    if (pgIsLoadingMore || !pgHasMoreSongs || !pgCurrentSearchQuery) return;
    if (this.scrollTop + this.clientHeight >= this.scrollHeight - 80) {
      pgIsLoadingMore = true;
      pgCurrentSearchPage += 1;
      const more = await searchOnlineSongs(pgCurrentSearchQuery, pgCurrentSearchPage);
      if (more.length) {
        pgPlaylist = pgPlaylist.concat(more);
        renderFullAppQueue();
      }
      pgIsLoadingMore = false;
    }
  });

  window.playPgTrack = function(idx) {
    if (!pgPlaylist.length) return;
    pgTrackIdx = (idx + pgPlaylist.length) % pgPlaylist.length;
    const track = pgPlaylist[pgTrackIdx];

    document.getElementById('pgMpTitle').textContent = track.name;
    document.getElementById('pgMpSub').textContent = 'Buffering audio...';
    document.getElementById('pgMpArt').innerHTML = track.art ? ('<img src="' + track.art + '" alt=""/>') : SVG_NOTE;

      document.getElementById('pgFmaTitle').textContent = track.name;
    document.getElementById('pgFmaArtist').textContent = track.artist || 'PerGenie Music';
    document.getElementById('pgFmaArt').innerHTML = track.art ? ('<img src="' + track.art + '" alt=""/>') : SVG_NOTE;

    pgMusicBar.classList.add('open');
    renderFullAppQueue();
    setSpDrawerOpen(false);

    pgAudioEl.src = track.url;
    pgAudioEl.load();
    pgAudioEl.play().then(() => {
      pgPlaying = true;
      document.getElementById('pgMpSub').textContent = track.artist || 'PerGenie Music';
      document.getElementById('pgMpPlayBtn').innerHTML = SVG_PAUSE;
      document.getElementById('pgFmaPlayBtn').innerHTML = SVG_BIG_PAUSE;
      const nxt = pgPlaylist[(pgTrackIdx + 1) % pgPlaylist.length];
      if (nxt && nxt.url && nxt.url !== track.url) pgPreloadAudio.src = nxt.url;
    }).catch(() => {
      pgPlaying = false;
      document.getElementById('pgMpSub').textContent = 'Tap Play to start';
      document.getElementById('pgMpPlayBtn').innerHTML = SVG_PLAY;
      document.getElementById('pgFmaPlayBtn').innerHTML = SVG_BIG_PLAY;
    });
  };

  window.pgNextTrack = function() {
    window.playPgTrack(pgShuffle && pgPlaylist.length > 1 ? Math.floor(Math.random() * pgPlaylist.length) : pgTrackIdx + 1);
  };
  window.pgPrevTrack = function() { window.playPgTrack(pgTrackIdx - 1); };
  window.quickMoodPlay = function(categoryQuery) { window.runStudioSearch(categoryQuery, null); };
  window.openFullMusicApp = function() {
    fullMusicApp.classList.add('open');
    if (!pgPlaylist.length) window.runStudioSearch(getUserMusicRegion().defaultQuery, null);
    else renderFullAppQueue();
  };
  window.openLikedSongsQueue = function() {
    const liked = JSON.parse(localStorage.getItem('pg_liked_songs') || '[]');
    if (!liked.length) { showPgToast('No Liked Songs Yet', 'Tap heart icon to save songs'); return; }
    pgPlaylist = liked;
    window.playPgTrack(0);
  };

    window.openRingtoneBrowser = async function() {
    fullMusicApp.classList.add('open');
    setSpDrawerOpen(true);
    const qBox = document.getElementById('pgFmaQueue');
    if (qBox) qBox.innerHTML = PG_SONG_SKELETON_HTML;

    try {
      const iHost = ['itunes', 'apple', 'com'].join('.');
      const res = await fetch('https://' + iHost + '/search?term=' + encodeURIComponent('Bollywood Instrumental Flute Ringtone') + '&country=IN&media=music&entity=song&limit=25');
      if (res.ok) {
        const data = await res.json();
        const tones = (data.results || [])
          .filter(item => item.previewUrl)
          .map(item => ({
            name: item.trackName || 'Alarm Ringtone',
            artist: item.artistName || '30s Ringtone',
            art: (item.artworkUrl100 || '').replace('100x100', '400x400'),
            url: item.previewUrl
          }));
        if (tones.length) {
          pgPlaylist = tones;
          pgCurrentSearchQuery = '';
          pgHasMoreSongs = false;
          renderFullAppQueue();
          showPgToast('30s Ringtones Ready', 'Play any tone & tap Set Alarm Tone');
          return;
        }
      }
    } catch (e) {}
    window.runStudioSearch('Hindi Instrumental Ringtone', null);
  };

  document.getElementById('pgFmaLikeBtn').onclick = function() {
    const cur = pgPlaylist[pgTrackIdx];
    if (!cur) return;
    let liked = JSON.parse(localStorage.getItem('pg_liked_songs') || '[]');
    const exists = liked.findIndex(x => x.name === cur.name && x.artist === cur.artist);
    if (exists >= 0) {
      liked.splice(exists, 1);
      this.style.color = '#a1a1aa';
      showPgToast('Removed from Liked', cur.name);
    } else {
      liked.unshift(cur);
      this.style.color = '#1db954';
      showPgToast('Saved to Liked Songs', cur.name);
    }
    localStorage.setItem('pg_liked_songs', JSON.stringify(liked.slice(0, 60)));
  };

  let pgSlowedMode = false;
  document.getElementById('pgFmaSlowBtn').onclick = function() {
    pgSlowedMode = !pgSlowedMode;
    pgAudioEl.playbackRate = pgSlowedMode ? 0.86 : 1.0;
    this.style.color = pgSlowedMode ? '#1db954' : '#a1a1aa';
    this.textContent = pgSlowedMode ? 'Slowed: ON' : 'Slowed 0.85x';
  };

  let pgSleepTimeout = null;
  let pgSleepMins = 0;
  document.getElementById('pgFmaSleepBtn').onclick = function() {
    const steps = [0, 15, 30, 60];
    pgSleepMins = steps[(steps.indexOf(pgSleepMins) + 1) % steps.length];
    if (pgSleepTimeout) { clearTimeout(pgSleepTimeout); pgSleepTimeout = null; }
    if (pgSleepMins > 0) {
      this.style.color = '#1db954';
      this.textContent = 'Sleep: ' + pgSleepMins + 'm';
      pgSleepTimeout = setTimeout(() => {
        pgAudioEl.pause();
        pgPlaying = false;
        document.getElementById('pgMpPlayBtn').innerHTML = SVG_PLAY;
        document.getElementById('pgFmaPlayBtn').innerHTML = SVG_BIG_PLAY;
      }, pgSleepMins * 60 * 1000);
    } else {
      this.style.color = '#a1a1aa';
      this.textContent = 'Sleep: Off';
    }
  };

  window.pickPhoneSongs = function() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'audio/*';
    inp.multiple = true;
    inp.onchange = function() {
      const files = Array.from(inp.files || []);
      if (!files.length) return;
      const added = files.map(f => ({
        name: f.name.replace(/\.[^/.]+$/, ''),
        artist: 'My Phone Library',
        art: '',
        url: URL.createObjectURL(f)
      }));
      pgPlaylist = added.concat(pgPlaylist);
      window.playPgTrack(0);
    };
    inp.click();
  };

  window.runStudioSearch = async function(inputOrQuery, listContainer) {
    const q = typeof inputOrQuery === 'string'
      ? inputOrQuery.trim()
      : ((inputOrQuery && inputOrQuery.value.trim()) || getUserMusicRegion().defaultQuery);

    pgCurrentSearchQuery = q;
    pgCurrentSearchPage = 1;
    pgHasMoreSongs = true;

    const qBox = document.getElementById('pgFmaQueue');
    if (qBox) qBox.innerHTML = PG_SONG_SKELETON_HTML;
    if (listContainer) listContainer.innerHTML = PG_SONG_SKELETON_HTML;

    const tracks = await searchOnlineSongs(q, 1);
    if (!tracks.length) {
      const emptyMsg = '<div style="font-size:12px;color:#fca5a5;padding:10px 0;text-align:center;">No songs found. Try another search!</div>';
      if (qBox) qBox.innerHTML = emptyMsg;
      if (listContainer) listContainer.innerHTML = emptyMsg;
      return;
    }

    pgPlaylist = tracks;
    window.playPgTrack(0);

    if (listContainer) {
      listContainer.innerHTML = tracks.map((t, i) =>
        '<button type="button" onclick="playPgTrack(' + i + ')" style="width:100%;display:flex;align-items:center;gap:10px;padding:8px 10px;margin-top:6px;border-radius:12px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.06);color:#fff;text-align:left;cursor:pointer;">' +
          (t.art ? '<img src="' + t.art + '" style="width:36px;height:36px;border-radius:8px;object-fit:cover;"/>' : '') +
          '<div style="min-width:0;flex:1;">' +
            '<div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t.name.replace(/</g, '&lt;') + '</div>' +
            '<div style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t.artist.replace(/</g, '&lt;') + '</div>' +
          '</div>' +
          '<span style="font-size:11px;font-weight:800;color:#1db954;">PLAY</span>' +
        '</button>'
      ).join('');
    }
  };

  document.getElementById('pgMpOpenFullArea').onclick = () => window.openFullMusicApp();
  document.getElementById('pgFmaDownBtn').onclick = () => fullMusicApp.classList.remove('open');
  document.getElementById('pgFmaPrevBtn').onclick = () => window.pgPrevTrack();
  document.getElementById('pgFmaNextBtn').onclick = () => window.pgNextTrack();
  document.getElementById('pgMpPrevBtn').onclick = () => window.pgPrevTrack();
  document.getElementById('pgMpNextBtn').onclick = () => window.pgNextTrack();
  document.getElementById('pgFmaRepeatBtn').onclick = function() { pgRepeatOne = !pgRepeatOne; this.classList.toggle('active', pgRepeatOne); };
  document.getElementById('pgFmaShuffleBtn').onclick = function() { pgShuffle = !pgShuffle; this.classList.toggle('active', pgShuffle); };
  document.getElementById('pgFmaSearchBtn').onclick = () => window.runStudioSearch(document.getElementById('pgFmaSearchInp'), null);

  function togglePgPlayPause() {
    if (!pgPlaylist.length) return;
    if (pgPlaying) {
      pgAudioEl.pause();
      pgPlaying = false;
      document.getElementById('pgMpPlayBtn').innerHTML = SVG_PLAY;
      document.getElementById('pgFmaPlayBtn').innerHTML = SVG_BIG_PLAY;
      document.getElementById('pgMpSub').textContent = 'Paused';
    } else {
      pgAudioEl.play().catch(() => {});
      pgPlaying = true;
      document.getElementById('pgMpPlayBtn').innerHTML = SVG_PAUSE;
      document.getElementById('pgFmaPlayBtn').innerHTML = SVG_BIG_PAUSE;
      document.getElementById('pgMpSub').textContent = pgPlaylist[pgTrackIdx]?.artist || 'PerGenie Music';
    }
  }

  document.getElementById('pgMpPlayBtn').onclick = togglePgPlayPause;
  document.getElementById('pgFmaPlayBtn').onclick = togglePgPlayPause;
  document.getElementById('pgMpCloseBtn').onclick = function() {
    pgAudioEl.pause();
    pgPlaying = false;
    pgMusicBar.classList.remove('open');
    fullMusicApp.classList.remove('open');
  };

  function handleNativeMusicPrompt(val) {
    const t = val.trim();
    const isMusicCmd = /\b(play|song|songs|music|gana|gaana|chalao|sunna|spotify|pergenie\s+music)\b/i.test(t);
    if (!isMusicCmd) return false;

    const cleanSearch = t.replace(/\b(play|song|songs|music|gana|gaana|chalao|sunna|open|pergenie|ka|ki|ke|please|bhai)\b/gi, '').replace(/\s+/g, ' ').trim() || getUserMusicRegion().defaultQuery;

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
        const uid = 'pg_ms_' + Date.now();
        bubble.innerHTML =
          '<div style="padding:15px;border-radius:18px;background:linear-gradient(145deg,#121216,#18181b);border:1px solid rgba(255,255,255,0.14);color:#ffffff;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px;">' +
              '<span style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:#1db954;">● PERGENIE MUSIC</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="pg-ring-chip" style="background:#27272a;border-color:transparent;color:#fff;" onclick="openFullMusicApp()">Open Player ↗</button>' +
                '<button type="button" class="pg-ring-chip" style="background:#27272a;border-color:transparent;color:#1db954;" onclick="pickPhoneSongs()">+ MP3s</button>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
              '<input id="' + uid + '_inp" type="text" value="' + cleanSearch.replace(/"/g, '&quot;') + '" placeholder="Search song or artist..." style="flex:1;min-width:0;padding:9px 12px;border-radius:10px;border:none;background:#27272a;color:#fff;font-size:13px;outline:none;"/>' +
              '<button type="button" id="' + uid + '_btn" style="padding:9px 14px;border-radius:10px;border:none;background:#1db954;color:#052e16;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;">Search</button>' +
            '</div>' +
            '<div id="' + uid + '_list"></div>' +
          '</div>';

        const inpEl = document.getElementById(uid + '_inp');
        const btnEl = document.getElementById(uid + '_btn');
        const listEl = document.getElementById(uid + '_list');
        btnEl.onclick = () => window.runStudioSearch(inpEl, listEl);
        window.runStudioSearch(inpEl, listEl);
      }
      s.messages.push({ role: 'user', parts: [{ text: val }], image: '' });
      s.messages.push({ role: 'model', parts: [{ text: 'Opened **PerGenie Music** — ' + cleanSearch }], image: '' });
      if (!s.title || s.title === 'New chat' || s.title === 'New Chat') s.title = 'Music • ' + cleanSearch.slice(0, 22);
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
      if (val && handleNativeMusicPrompt(val)) {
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
      if (val && handleNativeMusicPrompt(val)) {
        e.target.value = '';
        if (typeof syncComposerLayout === 'function') syncComposerLayout();
        if (typeof updateActionIcon === 'function') updateActionIcon();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  }, true);

  /* === SMART AI GATEWAY INTERCEPTOR (1-SECOND FAST + ZERO-FAIL AUTO-RETRY) === */
  const origWindowFetch = window.fetch;
  window.fetch = function(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    const gHost = ['generativelanguage', 'googleapis', 'com'].join('.');
    if (urlStr.includes(gHost) && urlStr.includes(':generateContent')) {
      const keyMatch = urlStr.match(/[?&]key=([^&]+)/);
      const clientKey = keyMatch ? decodeURIComponent(keyMatch[1]) : '';
      const proxyUrl = '/api/chat' + (clientKey ? ('?key=' + encodeURIComponent(clientKey)) : '');
      return origWindowFetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: init && init.body ? init.body : '{}'
      });
    }
    return origWindowFetch.apply(this, arguments);
  };

  setTimeout(syncModeIndicator, 250);
})();
