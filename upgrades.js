/* YPM Studios Universe: Upgrade + Motion & FX Layer. Load AFTER the main script. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const h = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 1. Branding: real logo, favicon, theme-color */
  const LOGO = 'logo.png';
  document.head.insertAdjacentHTML('beforeend',
    `<link rel="icon" href="favicon.png"><meta name="theme-color" content="#060512">`);
  const brand = () => {
    const slot = $('#logoSlot');
    if (slot) {
      slot.className = 'relative h-10 flex items-center';
      slot.innerHTML = `<img src="${LOGO}" alt="YPM Studios" class="h-full w-auto object-contain">`;
    }
    const r = $('#rootsBody img[alt="YPM Studios"]');
    if (r) r.src = LOGO;
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', brand) : brand();
  const _roots = window.renderRoots;
  if (_roots) window.renderRoots = function () { _roots(); brand(); };

  /* 2. Storage: loud quota errors instead of silent failure */
  window.saveStore = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); }
    catch (e) { showToast('Storage full. Export a backup and use smaller images.', 'info'); }
  };

  /* 3. Backup / Restore */
  function backup() {
    const o = {};
    Object.keys(localStorage).filter(k => k.startsWith('ypm_')).forEach(k => o[k] = localStorage.getItem(k));
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([JSON.stringify({ v: 1, data: o }, null, 2)], { type: 'application/json' })),
      download: 'ypm-backup-' + new Date().toISOString().slice(0, 10) + '.json'
    });
    a.click();
    showToast('Backup downloaded', 'success');
  }
  function restore() {
    const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json' });
    i.onchange = async () => {
      try {
        const j = JSON.parse(await i.files[0].text());
        if (!j.data) throw 0;
        Object.entries(j.data).forEach(([k, v]) => k.startsWith('ypm_') && localStorage.setItem(k, v));
        location.reload();
      } catch { showToast('That file is not a YPM backup.', 'info'); }
    };
    i.click();
  }

  /* 4. Undo toast for deletes */
  function undoToast(msg, fn) {
    const t = document.createElement('div');
    t.className = 'glass-panel px-4 py-3 rounded-xl text-xs flex items-center gap-3 pointer-events-auto';
    t.innerHTML = `<span>${h(msg)}</span><button class="btn-accent">Undo</button>`;
    t.querySelector('button').onclick = () => { fn(); t.remove(); };
    $('#toastContainer').appendChild(t);
    setTimeout(() => t.remove(), 6000);
  }
  const _del = window.delChar;
  if (_del) {
    window.delChar = id => {
      const i = characters.findIndex(c => c.id === id);
      const snap = characters[i];
      _del(id);
      if (snap) undoToast(`${snap.shortName} deleted`, () => {
        characters.splice(i, 0, snap); saveAll(); renderCodex();
        if (curTab === 'story') renderChars();
      });
    };
  }

  /* 5. Command palette (Ctrl/Cmd+K) */
  const TABS = [['hub', 'Hub'], ['forge', 'Characters'], ['story', 'Story Studio'], ['stage', 'Stage & Audio'],
    ['lore', 'Atlas & Lore'], ['kingdoms', 'Seven Kingdoms'], ['aa', 'Adventurer Association'], ['powers', 'Powers Library'], ['roots', 'Universe Roots']];
  const items = () => [
    ...TABS.map(([id, n], i) => ({ g: 'Go to', n, hint: 'Alt+' + (i + 1), run: () => switchTab(id) })),
    ...characters.map(c => ({ g: 'Character', n: `${c.emoji} ${c.name}`, run: () => openProfileModal(c.id) })),
    ...arcs.map((a, i) => ({ g: 'Episode', n: `Ep ${i + 1}: ${a.title}`, run: () => { sIdx = i; switchTab('story'); } })),
    ...SEVEN_KINGDOMS.map(k => ({ g: 'Kingdom', n: k.name, run: () => { window._ks = k.id; switchTab('kingdoms'); } })),
    { g: 'Action', n: 'Toggle night / day', run: toggleDayNight },
    { g: 'Action', n: 'Toggle Season 1 skin', run: toggleSkin },
    { g: 'Action', n: 'Download backup', run: backup },
    { g: 'Action', n: 'Restore from backup', run: restore }
  ];
  let sel = 0, shown = [];
  const pal = document.createElement('div');
  pal.id = 'palette'; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-label', 'Command palette');
  pal.innerHTML = `<div class="pal-box glass-panel"><input id="palIn" class="ui-input" placeholder="Search tabs, characters, episodes, kingdoms…" aria-label="Search"><div id="palList" role="listbox"></div></div>`;
  document.body.appendChild(pal);
  const paint = () => {
    const q = $('#palIn').value.toLowerCase();
    shown = items().filter(x => (x.g + ' ' + x.n).toLowerCase().includes(q)).slice(0, 12);
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    $('#palList').innerHTML = shown.map((x, i) =>
      `<div role="option" aria-selected="${i === sel}" class="pal-row${i === sel ? ' on' : ''}" data-i="${i}"><span>${h(x.n)}</span><small>${h(x.hint || x.g)}</small></div>`).join('')
      || '<div class="pal-row">No match. Try a character or tab name.</div>';
  };
  const openPal = () => { pal.classList.add('open'); $('#palIn').value = ''; sel = 0; paint(); $('#palIn').focus(); };
  const closePal = () => pal.classList.remove('open');
  const runSel = () => { const x = shown[sel]; if (x) { closePal(); x.run(); } };
  $('#palIn').addEventListener('input', () => { sel = 0; paint(); });
  $('#palIn').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; paint(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % shown.length; paint(); e.preventDefault(); }
    if (e.key === 'Enter') runSel();
  });
  $('#palList').addEventListener('click', e => { const r = e.target.closest('[data-i]'); if (r) { sel = +r.dataset.i; runSel(); } });
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });

  /* 6. Keyboard shortcuts */
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? closePal() : openPal(); }
    else if (e.key === 'Escape') closePal();
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && curTab === 'story') { e.preventDefault(); stSave(); }
    else if (e.altKey && /^[1-9]$/.test(e.key)) { e.preventDefault(); switchTab(TABS[e.key - 1][0]); }
    else if (e.key === '/' && !typing) { const s = $('#codexSearch') || $('#pwSearch'); if (s) { e.preventDefault(); s.focus(); } }
  });
  window.addEventListener('hashchange', () => {
    const t = location.hash.slice(1);
    if (t && t !== curTab && document.getElementById('tab-' + t)) switchTab(t, true);
  });

  /* 7. Audio drama: stop-safe playback, pause/resume, emotion tags */
  let token = 0;
  const EMO = { happy: [1.15, 1.1], angry: [0.9, 1.25], sad: [0.85, 0.8], surprised: [1.3, 1.15], whispers: [1.0, 0.85], shouts: [1.0, 1.3] };
  window.playAudioDrama = function () {
    if (!('speechSynthesis' in window)) return showToast('Speech Synthesis is not supported here.', 'info');
    speechSynthesis.cancel();
    const my = ++token;
    const lines = (ep().script || '').split('\n').filter(l => l.trim());
    if (!lines.length) return showToast('Script is empty!', 'info');
    const base = parseFloat($('#ttsRateSlider').value) || 1;
    const badge = $('#ttsStatusBadge');
    badge.textContent = 'PLAYING';
    let i = 0;
    const next = () => {
      if (my !== token) return;
      if (i >= lines.length) { badge.textContent = 'FINISHED'; return; }
      const raw = lines[i], c = raw.indexOf(':');
      let text = raw, pitch = 1, rate = base;
      if (c > 0 && c < 28) {
        const who = raw.slice(0, c).trim(), body = raw.slice(c + 1);
        const tag = (body.match(/\[(\w+)\]/) || [])[1];
        text = body.replace(/\[[^\]]+\]|\([^)]+\)/g, '').trim();
        const ch = fc(who); if (ch) pitch = ch.voicePitch;
        if (EMO[tag]) { pitch *= EMO[tag][0]; rate *= EMO[tag][1]; }
      }
      document.querySelectorAll('[id^="stage-line-"]').forEach(el => el.classList.remove('ring-2', 'ring-cyan-400'));
      const el = document.getElementById('stage-line-' + i);
      if (el) { el.classList.add('ring-2', 'ring-cyan-400'); el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      const u = new SpeechSynthesisUtterance(text);
      u.pitch = Math.min(pitch, 2); u.rate = Math.min(rate, 2);
      u.onend = () => { if (my === token) { i++; next(); } };
      speechSynthesis.speak(u);
    };
    next();
  };
  const _stop = window.stopAudioDrama;
  window.stopAudioDrama = () => { token++; if (_stop) _stop(); };
  window.pauseAudioDrama = () => {
    const b = $('#ttsPauseBtn');
    if (speechSynthesis.paused) { speechSynthesis.resume(); b.textContent = '⏸ Pause'; }
    else { speechSynthesis.pause(); b.textContent = '▶ Resume'; }
  };
  const stopBtn = $('button[onclick="stopAudioDrama()"]');
  if (stopBtn) stopBtn.insertAdjacentHTML('beforebegin', '<button id="ttsPauseBtn" class="btn-chip py-2.5 px-4" onclick="pauseAudioDrama()">⏸ Pause</button>');

  /* 8. Story Studio: character autocomplete (type a name, press Tab) */
  const box = document.createElement('div');
  box.id = 'acBox'; document.body.appendChild(box);
  let acList = [];
  const acHide = () => { box.style.display = 'none'; acList = []; };
  document.addEventListener('input', e => {
    if (e.target.id !== 'stTa') return;
    const ta = e.target, line = ta.value.slice(0, ta.selectionStart).split('\n').pop();
    if (line.includes(':') || line.trim().length < 2) return acHide();
    const q = line.trim().replace(/^@/, '').toLowerCase();
    acList = characters.filter(c => c.shortName.toLowerCase().startsWith(q) && c.shortName.toLowerCase() !== q).slice(0, 5);
    if (!acList.length) return acHide();
    const r = ta.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: r.left + 16 + 'px', top: r.bottom - 8 + 'px' });
    box.innerHTML = acList.map((c, i) => `<div class="pal-row${i ? '' : ' on'}" data-i="${i}">${c.emoji} ${h(c.shortName)} <small>Tab</small></div>`).join('');
  });
  const acPick = i => {
    const ta = $('#stTa'), c = acList[i]; if (!c) return;
    const start = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    ta.setRangeText(c.shortName + ': ', start, ta.selectionStart, 'end');
    stText(ta.value); acHide(); ta.focus();
  };
  document.addEventListener('keydown', e => {
    if (e.target.id === 'stTa' && acList.length && (e.key === 'Tab' || e.key === 'Enter')) { e.preventDefault(); acPick(0); }
    if (e.key === 'Escape') acHide();
  }, true);
  box.addEventListener('mousedown', e => { const r = e.target.closest('[data-i]'); if (r) { e.preventDefault(); acPick(+r.dataset.i); } });

  /* 9. Dynamic Motion & 3D Card FX Engine */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          setTimeout(() => { entry.target.style.transitionDelay = '0ms'; }, 650);
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    const bindCardFX = (card) => {
      if (card.dataset.ypmBound) return;
      card.dataset.ypmBound = '1';
      card.classList.add('ypm-fx-card');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rx = ((y - cy) / cy) * -3.5;
        const ry = ((x - cx) / cx) * 3.5;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    };

    const enhanceDOM = () => {
      // Attach 3D tilt + spotlight to interactive cards (skip modals/header)
      document.querySelectorAll('main .kcard, main .runic-glow, main .surface-card.rounded-xl, main .surface-card.rounded-2xl').forEach((card, idx) => {
        bindCardFX(card);
        if (!card.dataset.ypmRevealed) {
          card.dataset.ypmRevealed = '1';
          card.classList.add('ypm-reveal');
          card.style.transitionDelay = `${(idx % 6) * 45}ms`;
          revealObs.observe(card);
        }
      });
    };

    // Run initially and watch dynamic tab/filter/gacha re-renders
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', enhanceDOM) : enhanceDOM();
    let timer = null;
    const mo = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(enhanceDOM, 60);
    });
    const startObs = () => {
      const main = document.querySelector('main') || document.body;
      mo.observe(main, { childList: true, subtree: true });
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', startObs) : startObs();
  }
})();
