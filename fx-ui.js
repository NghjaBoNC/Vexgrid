(() => {
  const APP_VERSION = 'Beta - 1.27';
  const style = document.createElement('style');
  style.textContent = `
    body{background:radial-gradient(circle at 50% 18%,#182238 0%,#0b0e17 58%,#07090f 100%)!important;color:#f1f5f9;margin:0}
    body::before{content:"";position:fixed;inset:0;background-image:linear-gradient(rgba(56,189,248,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.035) 1px,transparent 1px);background-size:26px 26px;pointer-events:none;z-index:0}
    #vxFxCanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:85}

    .vx-ver-arena{position:fixed;bottom:3px;right:8px;z-index:42;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:800;letter-spacing:.4px;color:rgba(148,163,184,.58);pointer-events:none}

    @media (min-width: 768px) {
      body{display:flex;flex-direction:column;align-items:center;min-height:100vh;padding:10px 0}
      body > *:not(#vxFxCanvas):not(.vx-log-drawer):not(.vx-ver-arena):not(script):not(style){width:100%;max-width:540px!important;box-sizing:border-box}
      .top-bar,.topbar,header{border-radius:14px 14px 0 0;border-left:1px solid rgba(56,189,248,.25);border-right:1px solid rgba(56,189,248,.25)}
    }

    .top-bar,.topbar,header{background:rgba(13,18,30,.9)!important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(56,189,248,.25)!important;box-shadow:0 4px 20px rgba(0,0,0,.45)}
    button{transition:transform .12s ease,box-shadow .15s ease,filter .15s ease}
    button:active{transform:scale(.95)}

    /* 5x5 Board & Terrain Tile Shaders */
    .board,#board{background:linear-gradient(160deg,rgba(15,23,42,.92),rgba(9,13,24,.96))!important;border:1.5px solid rgba(56,189,248,.32)!important;border-radius:14px!important;padding:6px!important;box-shadow:0 0 28px rgba(56,189,248,.12),inset 0 0 18px rgba(0,0,0,.75)!important;transition:box-shadow .25s ease,border-color .25s ease}
    .board.vx-chain-glow,#board.vx-chain-glow{border-color:#e879f9!important;box-shadow:0 0 34px rgba(232,121,249,.45),inset 0 0 18px rgba(232,121,249,.2)!important}
    .cell[class="cell"]:not([style*="background"]){background:linear-gradient(180deg,#171d2e,#111624);border:1px solid rgba(148,163,184,.18)}
    .cell[class="cell"]:hover{border-color:rgba(56,189,248,.55)}
    .cell{border-radius:9px!important;transition:border-color .15s,box-shadow .15s,transform .12s}

    @keyframes vxTerPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.22)}}
    .vx-cell-ter-LAVA{background:radial-gradient(circle at 50% 60%,rgba(234,88,12,.38),rgba(124,45,18,.62))!important;border:1.5px solid rgba(251,146,60,.75)!important;box-shadow:inset 0 0 14px rgba(234,88,12,.75)!important;animation:vxTerPulse 2.4s infinite}
    .vx-cell-ter-SANCTUARY{background:radial-gradient(circle at 50% 50%,rgba(16,185,129,.34),rgba(6,78,59,.58))!important;border:1.5px solid rgba(52,211,153,.75)!important;box-shadow:inset 0 0 14px rgba(16,185,129,.7)!important;animation:vxTerPulse 2.8s infinite}
    .vx-cell-ter-CURSED{background:radial-gradient(circle at 50% 50%,rgba(147,51,234,.38),rgba(59,7,100,.66))!important;border:1.5px solid rgba(192,132,252,.75)!important;box-shadow:inset 0 0 15px rgba(147,51,234,.75)!important;animation:vxTerPulse 2.5s infinite}
    .vx-cell-ter-OVERCHARGE{background:radial-gradient(circle at 50% 50%,rgba(14,165,233,.36),rgba(12,74,110,.62))!important;border:1.5px solid rgba(56,189,248,.8)!important;box-shadow:inset 0 0 14px rgba(14,165,233,.72)!important;animation:vxTerPulse 2s infinite}
    .vx-cell-ter-GRAVITY{background:radial-gradient(circle at 50% 50%,rgba(99,102,241,.42),rgba(30,27,75,.72))!important;border:1.5px solid rgba(129,140,248,.75)!important;box-shadow:inset 0 0 16px rgba(79,70,229,.8)!important}

    .cell [class*="ter"]:not(.vx-ter-pip){display:none!important}
    .vx-ter-pip{position:absolute;bottom:2px;left:2px;font-size:9px;font-weight:900;padding:1px 4px;border-radius:999px;background:rgba(9,13,24,.78);color:#f8fafc;border:1px solid rgba(255,255,255,.22);pointer-events:none;z-index:6;line-height:1.1;backdrop-filter:blur(2px)}

    /* Cards & HP Spotlight */
    .b-card{background:linear-gradient(165deg,#1e263b,#121726)!important;box-shadow:0 3px 10px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.14)!important;border-radius:8px!important}
    .b-card.sp-board{background:linear-gradient(165deg,#2d1c3e,#171326)!important}
    .h-card{background:linear-gradient(175deg,#1e2538,#121622)!important;box-shadow:0 4px 12px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.14)!important;border-radius:11px!important;transition:transform .16s ease,box-shadow .16s ease}
    .h-card.is-sp{background:linear-gradient(175deg,#2c1b3d,#151224)!important}
    .h-card.sel{transform:translateY(-7px) scale(1.03)!important;box-shadow:0 8px 22px rgba(56,189,248,.35),0 0 0 2px #38bdf8!important}

    .vx-hp-plate{position:relative;border-radius:11px!important;transition:opacity .25s ease,filter .25s ease,transform .25s ease,box-shadow .25s ease,border-color .25s ease!important}
    .vx-hp-active{opacity:1!important;filter:brightness(1.08)!important;transform:translateY(-2px);border:1.5px solid var(--vx-pcolor,#38bdf8)!important;box-shadow:0 0 16px rgba(56,189,248,.32),inset 0 1px 0 rgba(255,255,255,.18)!important;background:linear-gradient(180deg,rgba(26,36,58,.96),rgba(15,21,36,.98))!important}
    .vx-hp-dim{opacity:.44!important;filter:brightness(.62) grayscale(.35)!important;transform:scale(.985);border:1px solid rgba(100,116,139,.2)!important;background:rgba(12,16,26,.85)!important}
    .vx-hp-all-lit{opacity:1!important;filter:brightness(1.12)!important;border:1.5px solid #f59e0b!important;box-shadow:0 0 18px rgba(245,158,11,.35)!important;background:linear-gradient(180deg,rgba(38,28,24,.95),rgba(18,16,26,.98))!important}
    .vx-hp-dead{opacity:.28!important;filter:grayscale(1) brightness(.5)!important;border:1px dashed #475569!important}
    .vx-p-sub{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:800;color:#94a3b8;margin-top:4px;padding-top:3px;border-top:1px solid rgba(148,163,184,.14)}

    .vx-hand-wrap{position:relative;transition:opacity .22s ease,filter .22s ease}
    .vx-hand-wrap.vx-hand-dim{opacity:.44!important;filter:brightness(.65) grayscale(.4)!important;pointer-events:none!important}
    .vx-hand-banner{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(11,15,26,.92);border:1px solid rgba(56,189,248,.45);color:#e2e8f0;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:900;white-space:nowrap;z-index:30;box-shadow:0 6px 20px rgba(0,0,0,.8);pointer-events:none;display:none}
    .vx-hand-wrap.vx-hand-dim .vx-hand-banner{display:block}

    .vx-cmd-bar{position:relative;z-index:20;display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;max-width:520px;margin:4px auto;padding:5px 10px;background:rgba(15,23,42,.85);border:1px solid rgba(56,189,248,.22);border-radius:10px;backdrop-filter:blur(8px)}
    .vx-status-inline{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:11px;color:#94a3b8;min-height:20px;flex:1;overflow:hidden}
    .vx-st-pill{background:rgba(30,41,59,.92);border:1px solid #475569;border-radius:999px;padding:1px 7px;font-size:10.5px;font-weight:800;color:#f8fafc;white-space:nowrap}
    .vx-tools-inline{display:flex;align-items:center;gap:5px;flex-shrink:0}
    .vx-mini-btn{background:linear-gradient(180deg,#1e293b,#0f172a);color:#e2e8f0;border:1px solid rgba(56,189,248,.35);border-radius:8px;padding:4px 9px;font-size:11.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:4px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
    .vx-badge-dot{background:#ef4444;color:#fff;font-size:9.5px;font-weight:900;padding:0 5px;border-radius:999px;display:none}
    .vx-badge-dot.show{display:inline-block}

    .vx-log-drawer{position:fixed;bottom:186px;right:10px;width:min(320px,92vw);max-height:42vh;background:rgba(11,15,26,.96);border:1px solid rgba(56,189,248,.4);border-radius:12px;padding:10px;z-index:92;display:none;flex-direction:column;box-shadow:0 12px 32px rgba(0,0,0,.85);backdrop-filter:blur(10px)}
    .vx-log-drawer.open{display:flex}
    .vx-log-list{overflow-y:auto;font-size:11.5px;line-height:1.45;color:#cbd5e1;display:flex;flex-direction:column;gap:4px;margin-top:6px}
    .vx-log-item{background:#161d30;padding:5px 8px;border-radius:6px;border-left:3px solid #38bdf8}

    @keyframes vxScreenShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-4px,3px)}40%{transform:translate(4px,-3px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(3px,2px)}}
    .vx-shake{animation:vxScreenShake .28s ease}
  `;
  document.head.appendChild(style);

  const verArena = document.createElement('div');
  verArena.className = 'vx-ver-arena';
  verArena.textContent = APP_VERSION;
  document.body.appendChild(verArena);

  const SFX = {
    ctx: null, muted: localStorage.getItem('vx_muted') === '1',
    unlock() {
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, endFreq, dur, type = 'sine', vol = 0.14, delay = 0) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur);
    },
    place() { this.tone(240, 110, 0.09, 'triangle', 0.18); this.tone(520, 680, 0.06, 'sine', 0.08, 0.02); },
    move() { this.tone(320, 480, 0.08, 'sine', 0.1); },
    trigger() { this.tone(420, 860, 0.14, 'sawtooth', 0.08); },
    hit() { this.tone(150, 42, 0.22, 'sawtooth', 0.2); this.tone(95, 35, 0.25, 'square', 0.12); },
    aegis() { this.tone(980, 1480, 0.18, 'sine', 0.14); this.tone(1320, 1760, 0.22, 'triangle', 0.1, 0.04); },
    buff() { this.tone(440, 660, 0.11, 'sine', 0.11); this.tone(660, 880, 0.14, 'sine', 0.11, 0.07); },
    win() { this.tone(523, 523, 0.14, 'triangle', 0.16, 0); this.tone(659, 659, 0.14, 'triangle', 0.16, 0.12); this.tone(784, 784, 0.16, 'triangle', 0.16, 0.24); this.tone(1046, 1046, 0.36, 'sine', 0.18, 0.36); },
    lose() { this.tone(330, 294, 0.18, 'sawtooth', 0.12, 0); this.tone(277, 220, 0.22, 'sawtooth', 0.12, 0.16); this.tone(196, 130, 0.4, 'sawtooth', 0.14, 0.34); }
  };
  ['pointerdown', 'touchstart', 'click'].forEach(ev => window.addEventListener(ev, () => SFX.unlock(), { once: true }));

  const canvas = document.createElement('canvas');
  canvas.id = 'vxFxCanvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize(); window.addEventListener('resize', resize);

  const particles = [], rings = [];
  let activeEngRef = null;
  function getBoardEl() {
    return document.getElementById('board') || [...document.querySelectorAll('div')].find(d => d.children.length === 25 && d.offsetWidth > 180);
  }
  function getCellCenter(x, y) {
    const boardEl = getBoardEl();
    if (!boardEl || !boardEl.children[y * 5 + x]) return { cx: window.innerWidth / 2, cy: window.innerHeight * 0.42 };
    const r = boardEl.children[y * 5 + x].getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  }
  function spawnBurst(x, y, color = '#38bdf8', count = 18, withRing = true) {
    const { cx, cy } = getCellCenter(x, y);
    if (withRing) rings.push({ x: cx, y: cy, r: 6, maxR: 46, alpha: 0.9, color });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 1.6 + Math.random() * 4.2;
      particles.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, decay: 0.028 + Math.random() * 0.025, size: 2.2 + Math.random() * 2.8, color });
    }
  }
  (function loopFx() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (activeEngRef?.board && Math.random() < 0.25) {
      const rx = Math.floor(Math.random() * 5), ry = Math.floor(Math.random() * 5);
      const ter = activeEngRef.board[ry][rx]?.terrain;
      if (ter) {
        const colors = { LAVA: '#fb923c', SANCTUARY: '#34d399', CURSED: '#c084fc', OVERCHARGE: '#38bdf8', GRAVITY: '#818cf8' };
        const { cx, cy } = getCellCenter(rx, ry);
        particles.push({ x: cx + (Math.random()-0.5)*22, y: cy + (Math.random()-0.5)*22, vx: (Math.random()-0.5)*0.4, vy: -0.6 - Math.random()*0.6, life: 0.85, decay: 0.022, size: 1.8, color: colors[ter.type] || '#38bdf8' });
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i]; rg.r += (rg.maxR - rg.r) * 0.18; rg.alpha -= 0.045;
      if (rg.alpha <= 0) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.strokeStyle = rg.color; ctx.globalAlpha = rg.alpha; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= pt.decay;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      ctx.save(); ctx.fillStyle = pt.color; ctx.globalAlpha = pt.life;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(loopFx);
  })();

  const logs = []; let unread = 0;
  const cmdBar = document.createElement('div');
  cmdBar.className = 'vx-cmd-bar';
  cmdBar.innerHTML = `
    <div class="vx-status-inline" id="vxStatusInline"><span>⚔️ Sẵn sàng tác chiến</span></div>
    <div class="vx-tools-inline">
      <button class="vx-mini-btn" id="vxMuteBtn">${SFX.muted ? '🔇' : '🔊'}</button>
      <button class="vx-mini-btn" id="vxLogBtn">📜 Nhật ký <span class="vx-badge-dot" id="vxUnread">0</span></button>
    </div>
  `;
  const handEl = document.getElementById('hand') || document.querySelector('.hand,.hand-wrap,.cards-row');
  if (handEl && handEl.parentNode) handEl.parentNode.insertBefore(cmdBar, handEl);
  else document.body.appendChild(cmdBar);

  const drawer = document.createElement('div');
  drawer.className = 'vx-log-drawer';
  drawer.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;color:#fff"><span>📜 Nhật ký chiến đấu</span><span style="cursor:pointer;color:#94a3b8;padding:2px 6px" onclick="this.closest('.vx-log-drawer').classList.remove('open')">✕</span></div><div class="vx-log-list" id="vxLogList"></div>`;
  document.body.appendChild(drawer);

  document.getElementById('vxMuteBtn').onclick = (e) => {
    SFX.muted = !SFX.muted;
    localStorage.setItem('vx_muted', SFX.muted ? '1' : '0');
    e.currentTarget.textContent = SFX.muted ? '🔇' : '🔊';
    if (!SFX.muted) SFX.buff();
  };
  document.getElementById('vxLogBtn').onclick = () => {
    drawer.classList.toggle('open');
    if (drawer.classList.contains('open')) {
      unread = 0;
      const dot = document.getElementById('vxUnread');
      if (dot) dot.classList.remove('show');
    }
  };

  function pushLog(msg, color = '#38bdf8') {
    if (!msg) return;
    logs.unshift({ msg, color });
    if (logs.length > 40) logs.pop();
    const listEl = document.getElementById('vxLogList');
    if (listEl) listEl.innerHTML = logs.map(l => `<div class="vx-log-item" style="border-left-color:${l.color}">${l.msg}</div>`).join('');
    if (!drawer.classList.contains('open')) {
      unread++;
      const dot = document.getElementById('vxUnread');
      if (dot) { dot.textContent = unread > 9 ? '9+' : unread; dot.classList.add('show'); }
    }
  }

  function updateHpSpotlightAndHand(eng) {
    if (!eng || !eng.players) return;
    let plates = [...document.querySelectorAll('#players > div, .players > div, .p-card, .player-card')];
    if (plates.length !== eng.players.length) {
      const container = [...document.querySelectorAll('div')].find(d =>
        d.children.length === eng.players.length && [...d.children].every(ch => ch.textContent.includes('HP'))
      );
      if (container) plates = [...container.children];
    }

    plates.forEach((box, idx) => {
      const p = eng.players[idx];
      if (!p) return;
      box.classList.add('vx-hp-plate');
      box.style.setProperty('--vx-pcolor', p.color || '#38bdf8');
      box.classList.remove('vx-hp-active', 'vx-hp-dim', 'vx-hp-all-lit', 'vx-hp-dead');

      if (!p.alive) box.classList.add('vx-hp-dead');
      else if (eng.isRoundEndResolving) box.classList.add('vx-hp-all-lit');
      else if (p.id === eng.currentPlayer?.id) box.classList.add('vx-hp-active');
      else box.classList.add('vx-hp-dim');

      let sub = box.querySelector('.vx-p-sub');
      if (!sub) { sub = document.createElement('div'); sub.className = 'vx-p-sub'; box.appendChild(sub); }
      const pityTxt = !p.isBot && (p.pityCounter || 0) >= 3 ? ' • 🎯Sắp nổ công' : '';
      sub.innerHTML = `<span>🃏 ${p.hand.length} lá${pityTxt}</span><span>🛡 ${p.shield}${p.aegis > 0 ? ` • 💎${p.aegis}` : ''}</span>`;
    });

    const hBox = document.getElementById('hand') || document.querySelector('.hand,.hand-wrap,.cards-row');
    if (hBox) {
      hBox.classList.add('vx-hand-wrap');
      let banner = hBox.querySelector('.vx-hand-banner');
      if (!banner) { banner = document.createElement('div'); banner.className = 'vx-hand-banner'; hBox.appendChild(banner); }
      const locked = !eng.gameOver && (eng.isResolving || eng.isBotActing || eng.currentPlayer?.isBot);
      if (locked) {
        hBox.classList.add('vx-hand-dim');
        banner.textContent = eng.isRoundEndResolving
          ? '⚡ Đang kích hoạt tổng lực cuối vòng...'
          : (eng.currentPlayer?.isBot ? `🤖 Chưa tới lượt bạn — ${eng.currentPlayer.name} đang đánh...` : '⏳ Đang xử lý hiệu ứng...');
      } else {
        hBox.classList.remove('vx-hand-dim');
      }
    }
  }

  function decorateBoardAndStatus(eng) {
    if (!eng || !eng.board) return;
    activeEngRef = eng;
    const boardEl = getBoardEl();
    const terIcons = { LAVA: '🌋', SANCTUARY: '⛩️', CURSED: '🔮', OVERCHARGE: '⚡', GRAVITY: '🌀' };
    const terClasses = ['vx-cell-ter-LAVA','vx-cell-ter-SANCTUARY','vx-cell-ter-CURSED','vx-cell-ter-OVERCHARGE','vx-cell-ter-GRAVITY'];
    if (boardEl) {
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const cellEl = boardEl.children[y * 5 + x];
        if (!cellEl) continue;
        cellEl.classList.remove(...terClasses);
        const old = cellEl.querySelector('.vx-ter-pip');
        if (old) old.remove();
        const ter = eng.board[y][x]?.terrain;
        if (ter) {
          if (getComputedStyle(cellEl).position === 'static') cellEl.style.position = 'relative';
          cellEl.classList.add(`vx-cell-ter-${ter.type}`);
          const pip = document.createElement('span');
          pip.className = 'vx-ter-pip';
          pip.textContent = `${terIcons[ter.type] || '❖'}${ter.turns}`;
          cellEl.appendChild(pip);
        }
      }
    }
    const pills = [];
    eng.players?.forEach(p => {
      if (!p.alive) return;
      const st = [];
      if (p.poison > 0) st.push(`☠️${p.poison}`);
      if (p.burn > 0) st.push(`🔥${p.burn}`);
      if (p.regen > 0) st.push(`🌿${p.regen}`);
      if (p.thorns > 0) st.push(`🌵${p.thorns}`);
      if (st.length) pills.push(`<span class="vx-st-pill" style="border-color:${p.color}">${p.symbol}${p.name}: ${st.join(' ')}</span>`);
    });
    const stEl = document.getElementById('vxStatusInline');
    if (stEl) {
      const cur = eng.currentPlayer;
      const pityInfo = cur && !cur.isBot ? ` • 🎯Pity ${cur.pityCounter || 0}/3` : '';
      stEl.innerHTML = pills.length ? pills.join('') : `<span>⚡ Vòng ${eng.round}${pityInfo}</span>`;
    }
    updateHpSpotlightAndHand(eng);
  }

  if (typeof VexgridEngine !== 'undefined') {
    const origPlace = VexgridEngine.prototype.placeCard;
    VexgridEngine.prototype.placeCard = async function(idx, x, y) {
      hookUi(this);
      const cName = this.currentPlayer?.hand?.[idx]?.name, pName = this.currentPlayer?.name;
      const ok = await origPlace.apply(this, arguments);
      if (ok) {
        SFX.place(); spawnBurst(x, y, '#38bdf8', 14, true);
        if (cName) pushLog(`<b>${pName}</b> đặt <b>[${cName}]</b> tại (${x+1},${y+1})`, '#38bdf8');
        decorateBoardAndStatus(this);
      }
      return ok;
    };
    const origMove = VexgridEngine.prototype.movePlayer;
    VexgridEngine.prototype.movePlayer = function(x, y) {
      hookUi(this);
      const pName = this.currentPlayer?.name;
      const ok = origMove.apply(this, arguments);
      if (ok) {
        SFX.move(); spawnBurst(x, y, '#34d399', 10, false);
        pushLog(`🏃 <b>${pName}</b> dịch chuyển tới (${x+1},${y+1})`, '#34d399');
        decorateBoardAndStatus(this);
      }
      return ok;
    };
    const origHit = VexgridEngine.prototype.applyDamageHit;
    VexgridEngine.prototype.applyDamageHit = function(p, rawDmg, mode, attacker, isThorns) {
      hookUi(this);
      const hadAegis = p && p.aegis > 0;
      const res = origHit.apply(this, arguments);
      if (res && p) {
        if (hadAegis) {
          SFX.aegis(); spawnBurst(p.x, p.y, '#7dd3fc', 22, true);
          pushLog(`💎 <b>${p.name}</b> dùng Khiên Tuyệt Đối chặn đòn!`, '#7dd3fc');
        } else {
          SFX.hit(); spawnBurst(p.x, p.y, '#ef4444', 24, true);
          pushLog(`💥 <b>${p.name}</b> nhận <b>${rawDmg}</b> sát thương (${mode})`, '#f87171');
          if (rawDmg >= 60) { document.body.classList.remove('vx-shake'); void document.body.offsetWidth; document.body.classList.add('vx-shake'); }
        }
      }
      return res;
    };
    const origBatch = VexgridEngine.prototype.resolveBatch;
    VexgridEngine.prototype.resolveBatch = async function(cards, depth, opts) {
      if (depth >= 2) {
        const bEl = getBoardEl();
        if (bEl) { bEl.classList.add('vx-chain-glow'); setTimeout(() => bEl.classList.remove('vx-chain-glow'), 550); }
      }
      return await origBatch.apply(this, arguments);
    };
  }

  function hookUi(eng) {
    const ui = eng?.ui;
    if (!ui || ui._vxHooked) return;
    ui._vxHooked = true;
    const oZone = ui.highlightActiveZone?.bind(ui);
    ui.highlightActiveZone = async function(targets, origins) {
      SFX.trigger();
      origins?.forEach(o => spawnBurst(o.x, o.y, '#e879f9', 16, true));
      targets?.slice(0, 9).forEach(t => spawnBurst(t.x, t.y, '#38bdf8', 7, false));
      if (oZone) return await oZone(targets, origins);
    };
    const oFx = ui.showFloatFx?.bind(ui);
    ui.showFloatFx = function(x, y, txt, color) {
      if (typeof txt === 'string' && txt.startsWith('+')) { SFX.buff(); spawnBurst(x, y, color || '#4ade80', 12, false); }
      if (oFx) return oFx(x, y, txt, color);
    };
    const oLog = ui.onActionLog?.bind(ui);
    ui.onActionLog = function(msg) { pushLog(`Vòng ${eng.round}: ${msg}`, '#a855f7'); if (oLog) return oLog(msg); };
    const oOver = ui.onGameOver?.bind(ui);
    ui.onGameOver = function(res) {
      const p0Won = res?.type === 'WIN' && res?.winners?.some(w => w.id === 0);
      if (p0Won) SFX.win();
      else SFX.lose();
      if (oOver) return oOver(res);
    };
    const oRender = ui.render?.bind(ui);
    ui.render = function() { const r = oRender ? oRender() : undefined; decorateBoardAndStatus(eng); return r; };
    decorateBoardAndStatus(eng);
  }
})();
