/* === PERGENIE SAAS CORE MODULE (SAFE CLOUD SYNC + FIRESTORE PRO SYNC + ZERO-LAG) === */
(function() {
  // 1. Safe Cloud Sync Guard: Strip heavy base64 images before Firestore save so 1MB limit NEVER crashes sync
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

  // Automatically sanitize sessions right before Firestore set() runs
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

  // 2. Sync Pro Status with Firebase Firestore on Login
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

  // 3. PerGenie Pro Modal (Opens smoothly when user clicks #upgrade-pro on Ad Card)
  const proStyle = document.createElement('style');
  proStyle.textContent = `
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
  document.head.appendChild(proStyle);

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
})();
