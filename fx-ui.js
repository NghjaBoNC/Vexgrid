(() => {
  const style = document.createElement('style');
  style.textContent = `
    #vxFxCanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:85}
    .vx-hud-bar{position:fixed;top:8px;right:8px;z-index:90;display:flex;gap:6px}
    .vx-mini-btn{background:rgba(15,23,42,.88);color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:5px 9px;font-size:12px;font-weight:800;cursor:pointer;backdrop-filter:blur(6px)}
    .vx-mini-btn:active{transform:scale(.94)}
    .vx-log-drawer{position:fixed;top:44px;right:8px;width:min(310px,90vw);max-height:46vh;background:rgba(15,16,24,.95);border:1px solid #334155;border-radius:12px;padding:10px;z-index:92;display:none;flex-direction:column;box-shadow:0 10px 30px rgba(0,0,0,.75)}
    .vx-log-drawer.open{display:flex}
    .vx-log-list{overflow-y:auto;font-size:11.5px;line-height:1.45;color:#cbd5e1;display:flex;flex-direction:column;gap:4px;margin-top:6px}
    .vx-log-item{background:#181b28;padding:4px 7px;border-radius:6px;border-left:3px solid #38bdf8}
    .vx-ter-badge{position:absolute;bottom:2px;left:2px;font-size:9px;font-weight:800;padding:1px 4px;border-radius:4px;pointer-events:none;z-index:5;line-height:1.1;box-shadow:0 1px 4px rgba(0,0,0,.7)}
    .vx-ter-LAVA{background:rgba(234,88,12,.9);color:#fff;border:1px solid #fdba74}
    .vx-ter-SANCTUARY{background:rgba(5,150,105,.9);color:#fff;border:1px solid #6ee7b7}
    .vx-ter-CURSED{background:rgba(147,51,234,.9);color:#fff;border:1px solid #e9d5ff}
    .vx-ter-OVERCHARGE{background:rgba(2,132,199,.9);color:#fff;border:1px solid #7dd3fc}
    .vx-ter-GRAVITY{background:rgba(79,70,229,.9);color:#fff;border:1px solid #c7d2fe}
    .vx-status-strip{position:fixed;bottom:154px;left:8px;z-index:45;display:flex;flex-wrap:wrap;gap:4px;pointer-events:none;max-width:94vw}
    .vx-st-pill{background:rgba(15,23,42,.88);border:1px solid #334155;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:800;color:#f8fafc}
    @keyframes vxScreenShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-4px,3px)}40%{transform:translate(4px,-3px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(3px,2px)}}
    .vx-shake{animation:vxScreenShake .28s ease}
  `;
  document.head.appendChild(style);

  // 1. Web Audio Synthesizer
  const SFX = {
    ctx: null, muted: localStorage.getItem('vx_muted') === '1',
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, endFreq, dur, type = 'sine', vol = 0.14, delay = 0) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur);
    },
    place() { this.tone(240, 110, 0.09, 'triangle', 0.18); this.tone(520, 680, 0.06, 'sine', 0.08, 0.02); },
    move() { this.tone(320, 480, 0.08, 'sine', 0.1); },
    trigger() { this.tone(420, 860, 0.14, 'sawtooth', 0.08); },
    hit() { this.tone(150, 42, 0.22, 'sawtooth', 0.2); this.tone(95, 35, 0.25, 'square', 0.12); },
    aegis() { this.tone(980, 1480, 0.18, 'sine', 0.14); this.tone(1320, 1760, 0.22, 'triangle', 0.1, 0.04); },
    buff() { this.tone(440, 660, 0.11, 'sine', 0.11); this.tone(660, 880, 0.14, 'sine', 0.11, 0.07); }
  };
  ['pointerdown', 'touchstart', 'click'].forEach(ev => window.addEventListener(ev, () => SFX.unlock(), { once: true }));

  // 2. Canvas Particle & Shockwave Engine
  const canvas = document.createElement('canvas');
  canvas.id = 'vxFxCanvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize(); window.addEventListener('resize', resize);

  const particles = [], rings = [];
  function getCellCenter(x, y) {
    const boardEl = document.getElementById('board') || [...document.querySelectorAll('div')].find(d => d.children.length === 25 && d.offsetWidth > 180);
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
  function loopFx() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.18;
      rg.alpha -= 0.045;
      if (rg.alpha <= 0) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.strokeStyle = rg.color; ctx.globalAlpha = rg.alpha; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= pt.decay;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      ctx.save(); ctx.fillStyle = pt.color; ctx.globalAlpha = pt.life;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(loopFx);
  }
  requestAnimationFrame(loopFx);

  // 3. HUD Buttons, Battle Log Drawer & Status Bar
  const logs = [];
  const hud = document.createElement('div');
  hud.className = 'vx-hud-bar';
  hud.innerHTML = `<button class="vx-mini-btn" id="vxMuteBtn">${SFX.muted ? '🔇' : '🔊'}</button><button class="vx-mini-btn" id="vxLogBtn">📜 Nhật ký</button>`;
  document.body.appendChild(hud);

  const drawer = document.createElement('div');
  drawer.className = 'vx-log-drawer';
  drawer.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;color:#fff"><span>📜 Nhật ký chiến đấu</span><span style="cursor:pointer;color:#94a3b8" onclick="this.closest('.vx-log-drawer').classList.remove('open')">✕</span></div><div class="vx-log-list" id="vxLogList"></div>`;
  document.body.appendChild(drawer);

  const stStrip = document.createElement('div');
  stStrip.className = 'vx-status-strip';
  document.body.appendChild(stStrip);

  document.getElementById('vxMuteBtn').onclick = (e) => {
    SFX.muted = !SFX.muted;
    localStorage.setItem('vx_muted', SFX.muted ? '1' : '0');
    e.currentTarget.textContent = SFX.muted ? '🔇' : '🔊';
    if (!SFX.muted) SFX.buff();
  };
  document.getElementById('vxLogBtn').onclick = () => drawer.classList.toggle('open');

  function pushLog(msg, color = '#38bdf8') {
    if (!msg) return;
    logs.unshift({ msg, color });
    if (logs.length > 35) logs.pop();
    const listEl = document.getElementById('vxLogList');
    if (listEl) listEl.innerHTML = logs.map(l => `<div class="vx-log-item" style="border-left-color:${l.color}">${l.msg}</div>`).join('');
  }

  function decorateBoardAndStatus(eng) {
    if (!eng || !eng.board) return;
    const boardEl = document.getElementById('board') || [...document.querySelectorAll('div')].find(d => d.children.length === 25 && d.offsetWidth > 180);
    const terLabels = { LAVA: '🌋 Nham', SANCTUARY: '⛩️ Thánh', CURSED: '🔮 Nguyền', OVERCHARGE: '⚡ SiêuDẫn', GRAVITY: '🌀 Hút' };
    if (boardEl) {
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const cellEl = boardEl.children[y * 5 + x];
        if (!cellEl) continue;
        const old = cellEl.querySelector('.vx-ter-badge');
        if (old) old.remove();
        const ter = eng.board[y][x]?.terrain;
        if (ter) {
          if (getComputedStyle(cellEl).position === 'static') cellEl.style.position = 'relative';
          const tag = document.createElement('span');
          tag.className = `vx-ter-badge vx-ter-${ter.type}`;
          tag.textContent = `${terLabels[ter.type] || ter.type} (${ter.turns})`;
          cellEl.appendChild(tag);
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
    stStrip.innerHTML = pills.join('');
  }

  // 4. Hook cleanly into VexgridEngine
  if (typeof VexgridEngine !== 'undefined') {
    const origPlace = VexgridEngine.prototype.placeCard;
    VexgridEngine.prototype.placeCard = async function(idx, x, y) {
      hookUi(this);
      const cName = this.currentPlayer?.hand?.[idx]?.name;
      const pName = this.currentPlayer?.name;
      const ok = await origPlace.apply(this, arguments);
      if (ok) {
        SFX.place();
        spawnBurst(x, y, '#38bdf8', 14, true);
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
        SFX.move();
        spawnBurst(x, y, '#34d399', 10, false);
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
          SFX.aegis();
          spawnBurst(p.x, p.y, '#7dd3fc', 22, true);
          pushLog(`💎 <b>${p.name}</b> dùng Khiên Tuyệt Đối chặn đòn!`, '#7dd3fc');
        } else {
          SFX.hit();
          spawnBurst(p.x, p.y, '#ef4444', 24, true);
          pushLog(`💥 <b>${p.name}</b> nhận <b>${rawDmg}</b> sát thương (${mode})`, '#f87171');
          if (rawDmg >= 60) {
            document.body.classList.remove('vx-shake');
            void document.body.offsetWidth;
            document.body.classList.add('vx-shake');
          }
        }
      }
      return res;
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
      if (typeof txt === 'string' && txt.startsWith('+')) {
        SFX.buff();
        spawnBurst(x, y, color || '#4ade80', 12, false);
      }
      if (oFx) return oFx(x, y, txt, color);
    };

    const oLog = ui.onActionLog?.bind(ui);
    ui.onActionLog = function(msg) {
      pushLog(`Vòng ${eng.round}: ${msg}`, '#a855f7');
      if (oLog) return oLog(msg);
    };

    const oRender = ui.render?.bind(ui);
    ui.render = function() {
      const r = oRender ? oRender() : undefined;
      decorateBoardAndStatus(eng);
      return r;
    };
    decorateBoardAndStatus(eng);
  }
})();
