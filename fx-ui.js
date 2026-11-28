(() => {
  const st = document.createElement('style');
  st.textContent = `
    #vxFx{position:fixed;inset:0;pointer-events:none;z-index:85}
    #vxVignette{position:fixed;inset:0;pointer-events:none;z-index:84;opacity:0;transition:opacity .32s ease-out}
    #vxVignette.syn{opacity:1;background:radial-gradient(circle,transparent 46%,rgba(251,146,60,.48) 100%)}
    #vxVignette.hit{opacity:1;background:radial-gradient(circle,transparent 50%,rgba(244,63,94,.4) 100%)}
    @keyframes vxShake{0%,100%{transform:translate3d(0,0,0)}20%{transform:translate3d(-6px,3px,0)}40%{transform:translate3d(6px,-3px,0)}60%{transform:translate3d(-4px,-2px,0)}80%{transform:translate3d(4px,2px,0)}}
    .vx-shake{animation:vxShake .32s cubic-bezier(.36,.07,.19,.97)}
    .cell{position:relative;overflow:hidden;border-radius:9px!important;transition:transform .12s ease,box-shadow .18s ease}
    .cell:active{transform:scale(.93)}
    @keyframes vxCardDrop{0%{transform:scale(1.32);filter:brightness(1.8);opacity:.35}65%{transform:scale(.96);filter:brightness(1.2);opacity:1}100%{transform:scale(1);filter:brightness(1);opacity:1}}
    .b-card{position:relative;z-index:3}
    .b-card.vx-new{animation:vxCardDrop .28s cubic-bezier(.2,1.3,.4,1)}
    .pawn{z-index:5!important;transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease}
    @keyframes vxPawnHit{0%,100%{transform:translateX(0) scale(1)}25%{transform:translateX(-6px) scale(1.18);box-shadow:0 0 18px #f43f5e}50%{transform:translateX(6px) scale(1.1)}75%{transform:translateX(-3px)}}
    .pawn.hit{animation:vxPawnHit .34s ease!important}
    .hp-ghost{background:#fca5a5!important;opacity:.75!important}
    .h-card{transition:transform .2s cubic-bezier(.2,1.32,.4,1),box-shadow .2s ease,opacity .2s ease,filter .2s ease!important}
    .hand-has-sel .h-card:not(.sel){opacity:.74;filter:brightness(.85)}
    .h-card.sel{transform:translateY(-14px) scale(1.07)!important;z-index:12;box-shadow:0 14px 28px rgba(0,0,0,.85),0 0 0 2px #fde047,0 0 22px rgba(250,204,21,.65)!important}
    @keyframes vxFloatPop{0%{opacity:0;transform:translate(-50%,8px) scale(.6)}16%{opacity:1;transform:translate(-50%,-6px) scale(1.2)}100%{opacity:0;transform:translate(-50%,-40px) scale(.95)}}
    .fx-float{font-size:14px!important;font-weight:900!important;letter-spacing:.3px;text-shadow:0 2px 4px #000,0 0 10px rgba(0,0,0,.98)!important;animation:vxFloatPop 1.3s cubic-bezier(.16,1,.3,1) forwards!important}
    @keyframes vxEndPulse{0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.65)}50%{box-shadow:0 0 0 7px rgba(16,185,129,0),0 0 18px rgba(16,185,129,.85)}}
    #endBtn.ready-end{animation:vxEndPulse 1.4s infinite!important}
    @keyframes vxPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}
    .vx-ter::before{content:"";position:absolute;inset:14%;background-repeat:no-repeat;background-position:center;background-size:contain;opacity:.46;pointer-events:none;z-index:1}
    .vx-ter-LAVA{background:radial-gradient(circle at 50% 65%,rgba(249,115,22,.48),rgba(124,45,18,.78))!important;border:1.5px solid #fb923c!important;box-shadow:inset 0 0 15px rgba(234,88,12,.85)!important;animation:vxPulse 2.2s infinite}
    .vx-ter-LAVA::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fb923c'><path d='M12 2c.5 3.2-1.2 5.3-3 7.2-1.6 1.7-3 3.4-3 6.1A6 6 0 0 0 12 21a6 6 0 0 0 6-5.7c0-2.5-1.3-4.6-2.8-6.4-.4 1.5-1.3 2.5-2.3 2.8.4-2.8-.2-6.5-.9-9.7z'/></svg>")}
    .vx-ter-CURSED{background:radial-gradient(circle,rgba(168,85,247,.46),rgba(59,7,100,.8))!important;border:1.5px solid #c084fc!important;box-shadow:inset 0 0 15px rgba(147,51,234,.85)!important;animation:vxPulse 2.5s infinite}
    .vx-ter-CURSED::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c084fc' stroke-width='2.2'><circle cx='12' cy='12' r='9'/><polygon points='12,4 19,17 5,17'/><circle cx='12' cy='13' r='2' fill='%23c084fc'/></svg>")}
    .vx-ter-SANCTUARY{background:radial-gradient(circle,rgba(16,185,129,.44),rgba(6,78,59,.74))!important;border:1.5px solid #34d399!important;box-shadow:inset 0 0 15px rgba(16,185,129,.8)!important;animation:vxPulse 2.8s infinite}
    .vx-ter-SANCTUARY::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2334d399'><path d='M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z'/></svg>")}
    .vx-ter-OVERCHARGE{background:radial-gradient(circle,rgba(14,165,233,.46),rgba(12,74,110,.76))!important;border:1.5px solid #38bdf8!important;box-shadow:inset 0 0 15px rgba(14,165,233,.82)!important;animation:vxPulse 1.9s infinite}
    .vx-ter-OVERCHARGE::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2338bdf8'><path d='M13 2L4 14h6l-1 8 9-12h-6l1-8z'/></svg>")}
    .vx-ter-GRAVITY{background:radial-gradient(circle,rgba(99,102,241,.5),rgba(30,27,75,.82))!important;border:1.5px solid #818cf8!important;box-shadow:inset 0 0 16px rgba(79,70,229,.88)!important}
    .vx-ter-GRAVITY::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23818cf8' stroke-width='2.2'><path d='M12 3a9 9 0 1 0 9 9'/><path d='M12 7a5 5 0 1 0 5 5'/><circle cx='12' cy='12' r='2' fill='%23818cf8'/></svg>")}
    .vx-ter-POISON{background:radial-gradient(circle,rgba(34,197,94,.44),rgba(5,46,22,.78))!important;border:1.5px solid #4ade80!important;box-shadow:inset 0 0 15px rgba(22,163,74,.82)!important}
    .vx-ter-POISON::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234ade80'><path d='M12 2.5S5.5 9.6 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.5 12 2.5z'/></svg>")}
    .vx-tpip{position:absolute;bottom:2px;left:2px;z-index:6;min-width:14px;height:14px;padding:0 4px;border-radius:999px;background:rgba(9,13,24,.88);border:1px solid currentColor;font:900 9px/13px sans-serif;text-align:center;pointer-events:none}
    .vx-ter-LAVA .vx-tpip{color:#fb923c}.vx-ter-CURSED .vx-tpip{color:#c084fc}.vx-ter-SANCTUARY .vx-tpip{color:#34d399}
    .vx-ter-OVERCHARGE .vx-tpip{color:#38bdf8}.vx-ter-GRAVITY .vx-tpip{color:#818cf8}.vx-ter-POISON .vx-tpip{color:#4ade80}
    .cell.mov::after,.cell.any-ok::after,.cell.any-ok-sp::after,.cell.pre::after,.cell.pre-sp::after,.cell.t-card::after,.cell.cfm::after,.cell.cfm-sp::after,.cell.act-z::after{content:"";position:absolute;inset:1px;border-radius:7px;pointer-events:none;z-index:4;transition:all .14s ease}
    .cell.mov::after{border:2px dashed #34d399;background:rgba(16,185,129,.25)}
    .cell.any-ok::after,.cell.any-ok-sp::after{border:1.5px dashed rgba(56,189,248,.75);background:rgba(56,189,248,.14)}
    .cell.pre::after{border:2px solid #38bdf8;background:rgba(56,189,248,.34);box-shadow:inset 0 0 12px rgba(56,189,248,.8)}
    .cell.pre-sp::after{border:2px solid #e879f9;background:rgba(232,121,249,.34);box-shadow:inset 0 0 12px rgba(232,121,249,.8)}
    .cell.t-card::after{border:2px solid #f43f5e;background:rgba(244,63,94,.38);box-shadow:inset 0 0 12px rgba(244,63,94,.85)}
    .cell.cfm::after,.cell.cfm-sp::after{inset:0;border:2.5px solid #fde047;background:rgba(253,224,71,.34);box-shadow:inset 0 0 14px rgba(250,204,21,.9);z-index:5}
    .cell.act-z::after{inset:0;border:2px solid #fff;background:rgba(255,255,255,.45);z-index:5}
    .p-box{transition:opacity .22s,filter .22s,transform .22s,border-color .22s}
    .p-box:not(.act):not(.dead){opacity:.48;filter:brightness(.68) grayscale(.3)}
    .p-box.act{transform:translateY(-2px);box-shadow:0 0 16px rgba(56,189,248,.45);border-color:#38bdf8!important}
  `;
  document.head.appendChild(st);

  const COLORS = { LAVA:'#fb923c', CURSED:'#c084fc', SANCTUARY:'#34d399', OVERCHARGE:'#38bdf8', GRAVITY:'#818cf8', POISON:'#4ade80' };
  const normTer = raw => {
    const s = String(raw || '').toUpperCase();
    if (/LAVA|FIRE|BURN|DUNG/.test(s)) return 'LAVA';
    if (/CURSE|HEX|NGUY/.test(s)) return 'CURSED';
    if (/SANC|HEAL|HOLY|THÁNH/.test(s)) return 'SANCTUARY';
    if (/OVER|ELEC|SIÊU|ĐIỆN/.test(s)) return 'OVERCHARGE';
    if (/GRAV|VOID|TRỌNG/.test(s)) return 'GRAVITY';
    if (/POISON|TOXIC|ĐỘC/.test(s)) return 'POISON';
    return s ? 'OVERCHARGE' : '';
  };

  const vig = document.createElement('div');
  vig.id = 'vxVignette';
  document.body.appendChild(vig);

  function flashVignette(cls) {
    vig.className = cls;
    clearTimeout(vig._t);
    vig._t = setTimeout(() => { vig.className = ''; }, 360);
  }

  const cv = document.createElement('canvas');
  cv.id = 'vxFx';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const pts = [], rings = [], squares = [], slashes = [], bolts = [], spirals = [], runes = [];
  const rsz = () => { cv.width = innerWidth; cv.height = innerHeight; };
  rsz(); addEventListener('resize', rsz);

  function triggerScreenShake() {
    const bEl = document.getElementById('board');
    if (!bEl) return;
    bEl.classList.remove('vx-shake');
    void bEl.offsetWidth;
    bEl.classList.add('vx-shake');
  }

  function pickCardFxStyle(c) {
    if (!c) return { style: 'SQUARE_PULSE', color: '#38bdf8' };
    const tp = c.effect?.type || '';
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (['SET_TERRAIN','SANCTUARY_AEGIS','CORE_REACTOR','GENESIS_FIELD','SHIELD','AEGIS','AEGIS_SHIELD','SHIELD_HEAL','CLEANSE_SHIELD','ANTIMATTER_SHIELD'].includes(tp)) {
      return { style: 'SQUARE_PULSE', color: tp.includes('SANCTUARY') ? '#34d399' : '#38bdf8' };
    }
    if (els.includes('LIGHTNING') || ['EMP_STORM','HIT_DRAW','TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','RECHARGE'].includes(tp)) {
      return { style: 'LIGHTNING_ARC', color: '#38bdf8' };
    }
    if (els.includes('FIRE') || ['BURN','URANIUM_BLAST','DETONATE_TERRAIN','PHOENIX_BREW','SHIELD_BURN'].includes(tp)) {
      return { style: 'FIRE_NOVA', color: '#fb923c' };
    }
    if (els.includes('WATER') || els.includes('HOLY') || ['HEAL','REGEN','POISON','VENOM_SNARE','PLAGUE_SPREAD','CLEAR_TERRAIN','CONVERT_SANCTUARY'].includes(tp)) {
      return { style: 'RIPPLE_WAVE', color: (els.includes('HOLY') || ['HEAL','REGEN'].includes(tp)) ? '#34d399' : '#4ade80' };
    }
    if (els.includes('WIND') || ['DASH','TELEPORT_STEP','SWAP_MIRROR','PULL','KNOCKBACK','PULL_TERRAIN','SINGULARITY','ROTATE_3x3','SWAP_RANDOM_BOARD','TIME_REWIND'].includes(tp)) {
      return { style: 'VORTEX_SPIRAL', color: '#5eead4' };
    }
    if (els.includes('SHADOW') || /^(omg|trk)_/.test(c.id || '') || ['CURSED_STATUE','VOID_LIBRARY','VEX_APOCALYPSE','BLOOD_PACT','NIGHTMARE_HAND'].includes(tp)) {
      return { style: 'RUNE_HEX', color: '#c084fc' };
    }
    return { style: 'CROSS_SLASH', color: '#f43f5e' };
  }

  function spawnRichFx(x, y, style = 'SQUARE_PULSE', color = '#38bdf8') {
    const bEl = document.getElementById('board');
    const cell = bEl?.children?.[y * 5 + x];
    if (!cell) return;
    const r = cell.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, w = r.width;

    if (style === 'SQUARE_PULSE') {
      squares.push({ x: cx, y: cy, sz: w * 0.28, max: w * 1.08, a: 1, rot: 0, c: color });
      squares.push({ x: cx, y: cy, sz: w * 0.14, max: w * 0.78, a: 0.9, rot: 0.785, c: '#fde047' });
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i;
        pts.push({ x: cx, y: cy, vx: Math.cos(ang) * 2.2, vy: Math.sin(ang) * 2.2, a: 1, sz: 2.8, c: color, shape: 'sq' });
      }
    } else if (style === 'RIPPLE_WAVE') {
      rings.push({ x: cx, y: cy, rad: w * 0.1, max: w * 0.96, a: 1, delay: 0, c: color });
      rings.push({ x: cx, y: cy, rad: w * 0.08, max: w * 0.86, a: 0.85, delay: 6, c: '#a7f3d0' });
      rings.push({ x: cx, y: cy, rad: w * 0.06, max: w * 0.72, a: 0.7, delay: 12, c: color });
      for (let i = 0; i < 9; i++) {
        pts.push({ x: cx + (Math.random() - .5) * w * .5, y: cy + (Math.random() - .5) * w * .4, vx: (Math.random() - .5) * .6, vy: -1.1 - Math.random() * 1.4, a: 1, sz: 3, c: color });
      }
    } else if (style === 'CROSS_SLASH') {
      slashes.push({ x: cx, y: cy, len: w * 0.88, ang: -0.785, a: 1, c: color });
      slashes.push({ x: cx, y: cy, len: w * 0.88, ang: 0.785, a: 1, c: '#ffffff' });
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * 3.4;
        pts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, a: 1, sz: 2.6, c: i % 2 ? '#fde047' : color });
      }
    } else if (style === 'LIGHTNING_ARC') {
      for (let b = 0; b < 4; b++) {
        const baseAng = (Math.PI / 2) * b + (Math.random() - .5) * 0.6;
        const segs = [{ x: cx, y: cy }];
        for (let s = 1; s <= 4; s++) {
          const dist = (w * 0.48) * (s / 4);
          const jit = (Math.random() - .5) * 12;
          segs.push({
            x: cx + Math.cos(baseAng) * dist - Math.sin(baseAng) * jit,
            y: cy + Math.sin(baseAng) * dist + Math.cos(baseAng) * jit
          });
        }
        bolts.push({ segs, a: 1, c: b % 2 ? '#ffffff' : color });
      }
      rings.push({ x: cx, y: cy, rad: w * 0.14, max: w * 0.7, a: 0.9, delay: 0, c: color });
    } else if (style === 'VORTEX_SPIRAL') {
      spirals.push({ x: cx, y: cy, rad: w * 0.56, rot: Math.random() * 6.28, a: 1, c: color });
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        pts.push({ x: cx + Math.cos(ang) * w * 0.35, y: cy + Math.sin(ang) * w * 0.35, vx: -Math.sin(ang) * 2.1, vy: Math.cos(ang) * 2.1, a: 1, sz: 2.6, c: color });
      }
    } else if (style === 'RUNE_HEX') {
      runes.push({ x: cx, y: cy, rad: w * 0.22, max: w * 0.62, rot: 0, a: 1, c: color });
      squares.push({ x: cx, y: cy, sz: w * 0.25, max: w * 0.85, a: 0.8, rot: 0.52, c: '#e879f9' });
    } else if (style === 'FIRE_NOVA') {
      rings.push({ x: cx, y: cy, rad: w * 0.12, max: w * 0.92, a: 1, delay: 0, c: '#f97316' });
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 2.6;
        pts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.9, a: 1, sz: 3.4, c: i % 3 === 0 ? '#fde047' : '#fb923c' });
      }
    }
  }

  const knownUids = new Set();
  function paintBoardEnhancements() {
    if (typeof eng === 'undefined' || !eng.board) return;
    const bEl = document.getElementById('board');
    if (!bEl) return;
    const curUids = new Set();
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const cellEl = bEl.children[y * 5 + x];
      if (!cellEl) continue;
      const cd = eng.board[y][x]?.card;
      if (cd?.uid) {
        curUids.add(cd.uid);
        if (!knownUids.has(cd.uid)) {
          knownUids.add(cd.uid);
          const bc = cellEl.querySelector('.b-card');
          if (bc) bc.classList.add('vx-new');
          const fx = pickCardFxStyle(cd);
          spawnRichFx(x, y, fx.style, fx.color); window.VexSfx?.play(fx.style);
        }
      }
      const t = eng.board[y][x]?.terrain;
      const kind = normTer(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id));
      const turns = typeof t === 'object' && t !== null ? (t.turns ?? t.duration ?? t.left ?? '') : '';
      if (kind) {
        cellEl.classList.add('vx-ter', `vx-ter-${kind}`);
        if (turns !== '') {
          const pip = document.createElement('span');
          pip.className = 'vx-tpip';
          pip.textContent = turns;
          cellEl.appendChild(pip);
        }
      }
    }
    for (const id of knownUids) if (!curUids.has(id)) knownUids.delete(id);
  }

  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const bEl = document.getElementById('board');
    if (bEl && typeof eng !== 'undefined' && eng.board && Math.random() < 0.36) {
      const rx = Math.floor(Math.random() * 5), ry = Math.floor(Math.random() * 5);
      const t = eng.board[ry][rx]?.terrain;
      const k = normTer(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id));
      if (k && bEl.children[ry * 5 + rx]) {
        const r = bEl.children[ry * 5 + rx].getBoundingClientRect();
        pts.push({ x: r.left + r.width * (.2 + Math.random() * .6), y: r.top + r.height * .72, vx: (Math.random() - .5) * .35, vy: -0.6 - Math.random() * 0.7, a: 0.95, sz: 2.3, c: COLORS[k] || '#38bdf8' });
      }
    }

    // 1. Expanding Squares
    for (let i = squares.length - 1; i >= 0; i--) {
      const q = squares[i];
      q.sz += (q.max - q.sz) * 0.21;
      q.a -= 0.032;
      if (q.a <= 0) { squares.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      ctx.globalAlpha = q.a;
      ctx.strokeStyle = q.c;
      ctx.lineWidth = 2.8;
      ctx.strokeRect(-q.sz / 2, -q.sz / 2, q.sz, q.sz);
      ctx.restore();
    }

    // 2. Concentric Ripples
    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i];
      if (g.delay > 0) { g.delay--; continue; }
      g.rad += (g.max - g.rad) * 0.19;
      g.a -= 0.03;
      if (g.a <= 0) { rings.splice(i, 1); continue; }
      ctx.globalAlpha = g.a;
      ctx.strokeStyle = g.c;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.rad, 0, 6.28); ctx.stroke();
    }

    // 3. Cross Slashes
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.a -= 0.055;
      if (s.a <= 0) { slashes.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.moveTo(-s.len / 2, 0);
      ctx.quadraticCurveTo(0, -4.5 * s.a, s.len / 2, 0);
      ctx.quadraticCurveTo(0, 4.5 * s.a, -s.len / 2, 0);
      ctx.fill();
      ctx.restore();
    }

    // 4. Lightning Arcs
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.a -= 0.065;
      if (b.a <= 0) { bolts.splice(i, 1); continue; }
      ctx.globalAlpha = b.a;
      ctx.strokeStyle = b.c;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      b.segs.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
    }

    // 5. Vortex Spirals
    for (let i = spirals.length - 1; i >= 0; i--) {
      const sp = spirals[i];
      sp.rot += 0.26;
      sp.rad *= 0.93;
      sp.a -= 0.034;
      if (sp.a <= 0) { spirals.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rot);
      ctx.globalAlpha = sp.a;
      ctx.strokeStyle = sp.c;
      ctx.lineWidth = 2.6;
      for (let arm = 0; arm < 3; arm++) {
        ctx.rotate(2.094);
        ctx.beginPath();
        ctx.arc(0, 0, sp.rad, 0, 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Hex Runes
    for (let i = runes.length - 1; i >= 0; i--) {
      const rn = runes[i];
      rn.rad += (rn.max - rn.rad) * 0.2;
      rn.rot += 0.06;
      rn.a -= 0.03;
      if (rn.a <= 0) { runes.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(rn.x, rn.y);
      ctx.rotate(rn.rot);
      ctx.globalAlpha = rn.a;
      ctx.strokeStyle = rn.c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (Math.PI / 3) * k;
        const px = Math.cos(a) * rn.rad, py = Math.sin(a) * rn.rad;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 7. Particles
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      p.x += (p.vx || 0); p.y += p.vy; p.a -= 0.025;
      if (p.a <= 0) { pts.splice(i, 1); continue; }
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
      if (p.shape === 'sq') {
        ctx.fillRect(p.x - p.sz, p.y - p.sz, p.sz * 2, p.sz * 2);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz || 2.5, 0, 6.28); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })();

  document.addEventListener('click', e => {
    if (e.target.closest('.h-card, .cell')) {
      try { navigator.vibrate?.(15); } catch (_) {}
    }
  }, { passive: true });

  new MutationObserver(() => {
    const sb = document.getElementById('vxSynBanner');
    if (sb?.classList.contains('show')) {
      flashVignette('syn');
      triggerScreenShake();
      try { navigator.vibrate?.([25, 30, 40]); } catch (_) {}
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

  const prevHp = new Map();
  if (typeof window.drawPlayers === 'function') {
    const origDrawP = window.drawPlayers;
    window.drawPlayers = function() {
      const r = origDrawP.apply(this, arguments);
      if (typeof eng !== 'undefined' && eng.players) {
        const boxes = document.querySelectorAll('#pGrid .p-box');
        eng.players.forEach((p, idx) => {
          const old = prevHp.has(p.id) ? prevHp.get(p.id) : p.hp;
          prevHp.set(p.id, p.hp);
          const box = boxes[idx];
          if (!box || old === p.hp) return;
          const oldPct = Math.max(0, Math.min(100, (old / p.maxHp) * 100)) + '%';
          const newPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) + '%';
          const bar = box.querySelector('.hp-bar');
          const ghost = box.querySelector('.hp-ghost');
          if (old > p.hp) {
            bar?.animate([{ width: oldPct }, { width: newPct }], { duration: 240, easing: 'ease-out' });
            ghost?.animate([{ width: oldPct, opacity: 1 }, { width: oldPct, opacity: .85, offset: .3 }, { width: newPct, opacity: .4 }], { duration: 850, easing: 'cubic-bezier(.22,1,.36,1)' });
          } else {
            bar?.animate([{ width: oldPct }, { width: newPct }], { duration: 350, easing: 'ease-out' });
          }
        });
      }
      return r;
    };
  }

  if (typeof window.drawHand === 'function') {
    const origDrawH = window.drawHand;
    window.drawHand = function() {
      const r = origDrawH.apply(this, arguments);
      const hBox = document.getElementById('hand');
      if (hBox) hBox.classList.toggle('hand-has-sel', typeof selIdx !== 'undefined' && selIdx !== null);
      return r;
    };
  }

  if (typeof window.drawBoard === 'function') {
    const origDraw = window.drawBoard;
    window.drawBoard = function() {
      const r = origDraw.apply(this, arguments);
      paintBoardEnhancements();
      return r;
    };
  }

  const diff = new URLSearchParams(location.search).get('diff') || localStorage.getItem('vx_bot_diff') || 'NORMAL';
  if (typeof eng !== 'undefined') {
    eng.botDifficulty = diff;
    paintBoardEnhancements();
    if (eng.ui?.showFloatFx) {
      const _sfx = eng.ui.showFloatFx;
      eng.ui.showFloatFx = function(x, y, text, color = '#fff') {
        const tStr = String(text);
        let fStyle = 'CROSS_SLASH';
        if (/☠️|💚|\+\d+|✨/.test(tStr)) fStyle = 'RIPPLE_WAVE';
        else if (/⚡/.test(tStr)) fStyle = 'LIGHTNING_ARC';
        else if (/🛡|💎|Chặn/.test(tStr)) fStyle = 'SQUARE_PULSE';
        else if (/🔥|💥|Nổ/.test(tStr)) fStyle = 'FIRE_NOVA';
        else if (/🌪️|🌀|Đảo|Đẩy/.test(tStr)) fStyle = 'VORTEX_SPIRAL';
        spawnRichFx(x, y, fStyle, color); window.VexSfx?.play(fStyle);
        if (/[-−]\d{2,}|🔥|⚡|💥/.test(tStr)) {
          triggerScreenShake();
          flashVignette('hit');
          try { navigator.vibrate?.(25); } catch (_) {}
        }
        return _sfx.apply(this, arguments);
      };
    }
    if (eng.ui?.highlightActiveZone) {
      const _haz = eng.ui.highlightActiveZone;
      eng.ui.highlightActiveZone = async function(cs, srcs = []) {
        (cs || []).forEach(c => spawnRichFx(c.x, c.y, 'SQUARE_PULSE', '#38bdf8'));
        (srcs || []).forEach(s => spawnRichFx(s.x, s.y, 'RUNE_HEX', '#fde047'));
        return await _haz.apply(this, arguments);
      };
    }
  }

  if (typeof VexgridEngine !== 'undefined') {
    const _origPlaceFx = VexgridEngine.prototype.placeCard;
    VexgridEngine.prototype.placeCard = async function(idx, x, y) {
      const cardObj = this.currentPlayer?.hand?.[idx] ? { ...this.currentPlayer.hand[idx] } : null;
      const ok = await _origPlaceFx.apply(this, arguments);
      if (ok && cardObj && cardObj.durability === 1) {
        const fx = pickCardFxStyle(cardObj);
        spawnRichFx(x, y, fx.style, fx.color); window.VexSfx?.play(fx.style);
      }
      return ok;
    };

    const fn = VexgridEngine.prototype.takeBotTurn ? 'takeBotTurn' : (VexgridEngine.prototype.runBotTurn ? 'runBotTurn' : null);
    if (fn) {
      const origBot = VexgridEngine.prototype[fn];
      VexgridEngine.prototype[fn] = async function() {
        this.botDifficulty = diff;
        if (diff === 'EASY' && this.currentPlayer?.isBot && Math.random() < 0.45 && this.currentPlayer.hand?.length) {
          const idx = Math.floor(Math.random() * this.currentPlayer.hand.length);
          const emp = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (!this.board[y][x]?.card) emp.push({ x, y });
          if (emp.length) {
            const s = emp[Math.floor(Math.random() * emp.length)];
            if (await this.placeCard(idx, s.x, s.y)) return;
          }
        }
        return await origBot.apply(this, arguments);
      };
    }
  }
})();
