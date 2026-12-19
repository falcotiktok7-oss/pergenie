/* === PERGENIE SAAS CORE MODULE (CLEAN + MENU, RELIABLE AI IMAGE, SAFE SYNC & PRO) === */
(function() {
  const coreStyle = document.createElement('style');
  coreStyle.textContent = `
    #pgModesBar { display: none !important; }
    #chatInner { padding-top: 68px !important; }

    #pgPlusPopover {
      position: fixed;
      z-index: 99997;
      min-width: 225px;
      background: var(--bg-main, #ffffff);
      color: var(--text-primary, #0f172a);
      border: 1px solid var(--border-subtle, rgba(0, 0, 0, 0.1));
      border-radius: 18px;
      padding: 6px;
      box-shadow: 0 14px 38px rgba(0, 0, 0, 0.18);
      display: none;
      flex-direction: column;
      gap: 2px;
    }
    #pgPlusPopover.open { display: flex; }
    .pg-plus-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      border: none;
      background: transparent;
      color: inherit;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      width: 100%;
    }
    .pg-plus-item:hover, .pg-plus-item:active { background: var(--bg-surface, #f1f5f9); }
    .pg-plus-item.active-mode { background: rgba(37, 99, 235, 0.1); color: #2563eb; }
    .pg-plus-sep { height: 1px; background: var(--border-subtle, rgba(0, 0, 0, 0.08)); margin: 4px 8px; }

    #pgActiveModeBadge {
      display: none;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(37, 99, 235, 0.12);
      color: #2563eb;
      font-size: 11.5px;
      font-weight: 700;
      margin: 0 auto 6px auto;
      max-width: 720px;
      width: fit-content;
      cursor: pointer;
    }
    .pg-gen-img-card {
      margin-top: 8px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--border-subtle, rgba(0,0,0,0.1));
      background: var(--bg-surface, #f8fafc);
      max-width: 340px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.08);
    }
    .pg-gen-img-card img {
      width: 100%;
      min-height: 240px;
      display: block;
      aspect-ratio: 1 / 1;
      object-fit: cover;
      background: #0f172a;
    }
    .pg-gen-img-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 9px 12px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-primary, #0f172a);
    }
    .pg-gen-dl-btn {
      padding: 6px 12px;
      border-radius: 9px;
      background: #2563eb !important;
      color: #ffffff !important;
      text-decoration: none !important;
      border-bottom: none !important;
      font-size: 12px;
      font-weight: 700;
      display: inline-block;
    }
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

  // '+' Action Popover Menu
  const pop = document.createElement('div');
  pop.id = 'pgPlusPopover';
  pop.innerHTML =
    '<button type="button" class="pg-plus-item" data-act="upload">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' +
      '<span>Upload Photo / File</span>' +
    '</button>' +
    '<button type="button" class="pg-plus-item" data-act="image">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>' +
      '<span>Create AI Image</span>' +
    '</button>' +
    '<div class="pg-plus-sep"></div>' +
    '<button type="button" class="pg-plus-item" data-mode="fast">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' +
      '<span>Fast Mode (Default)</span>' +
    '</button>' +
    '<button type="button" class="pg-plus-item" data-mode="deep">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
      '<span>Deep Think</span>' +
    '</button>' +
    '<button type="button" class="pg-plus-item" data-mode="deals">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>' +
      '<span>Deal Finder</span>' +
    '</button>' +
    '<button type="button" class="pg-plus-item" data-mode="action">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' +
      '<span>Action OS</span>' +
    '</button>';
  document.body.appendChild(pop);

  const MODE_NAMES = { fast: '', deep: 'Deep Think', deals: 'Deal Finder', action: 'Action OS', image: 'Create Image' };

  function syncModeIndicator() {
    const inp = document.getElementById('chatInput');
    const pill = document.getElementById('inputPill');
    if (!inp || !pill) return;

    let badge = document.getElementById('pgActiveModeBadge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'pgActiveModeBadge';
      badge.title = 'Tap to reset mode';
      badge.onclick = function() {
        window._pgActiveMode = 'fast';
        localStorage.setItem('pergenie_mode', 'fast');
        inp.placeholder = 'Ask questions';
        syncModeIndicator();
      };
      pill.parentNode.insertBefore(badge, pill);
    }

    const cur = window._pgActiveMode || 'fast';
    pop.querySelectorAll('.pg-plus-item[data-mode]').forEach(b => {
      b.classList.toggle('active-mode', b.getAttribute('data-mode') === cur);
    });

    if (cur && cur !== 'fast' && MODE_NAMES[cur]) {
      badge.textContent = MODE_NAMES[cur] + ' ×';
      badge.style.display = 'flex';
      inp.placeholder = cur === 'image' ? 'Describe the image to generate...' : 'Ask in ' + MODE_NAMES[cur] + '...';
    } else {
      badge.style.display = 'none';
      inp.placeholder = 'Ask questions';
    }
  }

  document.addEventListener('click', function(e) {
    const plusEl = e.target && e.target.closest('#inputPill .plus-btn, #inputPill label');
    if (plusEl) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (pop.classList.contains('open')) {
        pop.classList.remove('open');
        return;
      }
      const rect = plusEl.getBoundingClientRect();
      pop.style.left = Math.max(12, rect.left) + 'px';
      pop.style.bottom = (window.innerHeight - rect.top + 10) + 'px';
      pop.classList.add('open');
      syncModeIndicator();
      return;
    }
    if (!e.target.closest('#pgPlusPopover')) {
      pop.classList.remove('open');
    }
  }, true);

  pop.addEventListener('click', function(e) {
    const item = e.target.closest('.pg-plus-item');
    if (!item) return;
    const act = item.getAttribute('data-act');
    const mode = item.getAttribute('data-mode');
    pop.classList.remove('open');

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

  // Reliable AI Image Generator (#actionBtn + Enter + Direct Prompts)
  const rxCodeOnly = new RegExp('\\b(code|app|game|website|calculator|script|html|css|js|song|story|essay|email|letter|list|plan)\\b', 'i');
  const rxImgIntent = new RegExp('\\b(generate|create|draw|make|paint)\\s+(an?\\s+)?([a-z0-9\\s]{1,35}\\s+)?(image|picture|photo|wallpaper|logo|art|poster)\\b|\\b(image|photo|tasveer|chitra|logo|wallpaper)\\s+(banao|bana\\s*do|generate\\s*karo)\\b|\\b(ek|a|an)\\s+[a-z0-9\\s]{2,25}\\s+(banao|bana\\s*do|draw\\s*karo)\\b', 'i');

  function isImageGenPrompt(txt) {
    if (window._pgActiveMode === 'image') return true;
    const t = (txt || '').trim();
    if (!t || rxCodeOnly.test(t)) return false;
    return rxImgIntent.test(t);
  }

    window.pgDownloadBrandedImg = function(cid, slugName) {
    const imgEl = document.getElementById(cid);
    if (!imgEl || !imgEl.src) return;
    const a = document.createElement('a');
    a.href = imgEl.src;
    a.download = 'pergenie-' + (slugName || 'studio-hd') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  function bakePerGenieWatermark(rawDataUrl, cb) {
    const img = new Image();
    img.onload = function() {
      const w = img.width || 1024;
      const h = img.height || 1024;
      // Crop bottom 4.5% so any third-party corner tag is 100% removed
      const cropH = Math.round(h * 0.955);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = cropH;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, cropH, 0, 0, w, cropH);

      // Bake PerGenie Blue Opacity + Gemini Sparkle Pill at bottom-right
      const pad = Math.round(w * 0.025);
      const pillW = Math.round(w * 0.21);
      const pillH = Math.round(w * 0.056);
      const x = w - pillW - pad;
      const y = cropH - pillH - pad;
      const r = Math.round(pillH / 2);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, pillW, pillH, r);
      ctx.fillStyle = 'rgba(37, 99, 235, 0.28)';
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, w * 0.002);
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
      ctx.stroke();

      // 4-point Gemini Sparkle Star
      const cx = x + Math.round(pillH * 0.55);
      const cy = y + Math.round(pillH * 0.5);
      const sr = Math.round(pillH * 0.26);
      ctx.beginPath();
      ctx.moveTo(cx, cy - sr);
      ctx.quadraticCurveTo(cx, cy, cx + sr, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + sr);
      ctx.quadraticCurveTo(cx, cy, cx - sr, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - sr);
      ctx.fillStyle = '#2563eb';
      ctx.fill();

      // 'PerGenie' Brand Label
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 ' + Math.round(pillH * 0.44) + 'px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('PerGenie', cx + sr + Math.round(pillH * 0.22), cy + 1);
      ctx.restore();

      cb(canvas.toDataURL('image/png', 0.95));
    };
    img.onerror = function() { cb(rawDataUrl); };
    img.src = rawDataUrl;
  }

  async function renderGeneratedImageInChat(promptText) {
    const cleanSubject = promptText
      .replace(/^(create|generate|draw|make|paint|bana|banao|ek)\s+(an?\s+)?/i, '')
      .replace(/\b(image|picture|photo|art|wallpaper|tasveer|chitra|banao|bana\s*do|generate|ka|ki|ke)\b/gi, '')
      .replace(/\s+/g, ' ').trim() || promptText;

    let session = (typeof sessions !== 'undefined' && Array.isArray(sessions)) ? sessions.find(s => s.id === currentSessionId) : null;
    if (!session && typeof createNewChat === 'function') {
      createNewChat();
      session = sessions.find(s => s.id === currentSessionId);
    }
    if (!session) return;

    session.messages.push({ role: 'user', parts: [{ text: promptText }] });
    const pendingTag = '[PG_GEN_LOADING]' + cleanSubject + '[/PG_GEN_LOADING]';
    session.messages.push({ role: 'model', parts: [{ text: pendingTag }] });

    if (window._pgActiveMode === 'image') {
      window._pgActiveMode = 'fast';
      syncModeIndicator();
    }
    if (typeof renderMessages === 'function') renderMessages();

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: cleanSubject })
      });
      const data = await res.json();
      if (!res.ok || !data.imageDataUrl) throw new Error(data.error || 'Failed');

      bakePerGenieWatermark(data.imageDataUrl, function(brandedDataUrl) {
        const lastMsg = session.messages[session.messages.length - 1];
        if (lastMsg && lastMsg.role === 'model') {
          lastMsg.parts = [{ text: '[PG_GEN_IMG]' + brandedDataUrl + '|' + cleanSubject + '[/PG_GEN_IMG]' }];
        }
        if (typeof saveSessions === 'function') saveSessions();
        if (typeof renderMessages === 'function') renderMessages();
      });
    } catch (e) {
      const lastMsg = session.messages[session.messages.length - 1];
      if (lastMsg && lastMsg.role === 'model') {
        lastMsg.parts = [{ text: 'Could not generate image right now. Please try again.' }];
      }
      if (typeof renderMessages === 'function') renderMessages();
    }
  }

  const origFmt = window.formatRichText;
  if (typeof origFmt === 'function') {
    const loadRx = new RegExp('\\[PG_GEN_LOADING\\]([\\s\\S]*?)\\[\\/PG_GEN_LOADING\\]', 'g');
    const imgTagRx = new RegExp('\\[PG_GEN_IMG\\]([\\s\\S]*?)\\|([\\s\\S]*?)\\[\\/PG_GEN_IMG\\]', 'g');
    let genCardCount = 0;

    window.formatRichText = function(raw) {
      if (!raw || typeof raw !== 'string') return origFmt.apply(this, arguments);
      const cards = [];

      let cleanedRaw = raw.replace(loadRx, function(_, cap) {
        const tok = 'PGGENLOADTOKEN' + cards.length + 'END';
        cards.push({
          tok: tok,
          html: '<div class="pg-gen-img-card" style="padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:260px;background:linear-gradient(135deg,rgba(37,99,235,0.08),rgba(37,99,235,0.18));gap:10px;">' +
                  '<div style="width:34px;height:34px;border-radius:50%;border:3px solid rgba(37,99,235,0.2);border-top-color:#2563eb;animation:pgSpinPrev 0.75s linear infinite;"></div>' +
                  '<span style="font-size:12.5px;font-weight:700;color:#2563eb;">Creating "' + (cap || 'HD Art').trim() + '"...</span>' +
                '</div>'
        });
        return '\n' + tok + '\n';
      });

      cleanedRaw = cleanedRaw.replace(imgTagRx, function(_, rawUrl, rawCap) {
        const cleanUrl = (rawUrl || '').replace(/<[^>]*>/g, '').replace(/\s+/g, '').trim();
        const cleanCap = (rawCap || 'AI Art').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        const slug = cleanCap.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'art';
        const cid = 'pgGenImg_' + (++genCardCount);
        const tok = 'PGGENIMGTOKEN' + cards.length + 'END';

        cards.push({
          tok: tok,
          html: '<div class="pg-gen-img-card">' +
                  '<img id="' + cid + '" src="' + cleanUrl + '" alt="' + cleanCap + '" onclick="if(typeof openFullImageViewer===\'function\')openFullImageViewer(this.src)" style="width:100%;display:block;aspect-ratio:1/1;object-fit:cover;cursor:zoom-in;">' +
                  '<div class="pg-gen-img-bar">' +
                    '<span>PerGenie Studio</span>' +
                    '<button type="button" class="pg-gen-dl-btn" style="border:none;cursor:pointer;" onclick="pgDownloadBrandedImg(\'' + cid + '\',\'' + slug + '\')">Save HD</button>' +
                  '</div>' +
                '</div>'
        });
        return '\n' + tok + '\n';
      });

      let out = origFmt.call(this, cleanedRaw);
      cards.forEach(c => { out = out.replace(c.tok, c.html); });
      return out;
    };
  }


  function triggerImageIfMatched() {
    const inp = document.getElementById('chatInput');
    const val = inp ? inp.value.trim() : '';
    if (val && isImageGenPrompt(val)) {
      inp.value = '';
      if (typeof autoGrowBox === 'function') autoGrowBox(inp);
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

  setTimeout(syncModeIndicator, 250);
})();

