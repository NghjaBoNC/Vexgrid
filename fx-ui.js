(() => {
  const st = document.createElement('style');
  st.textContent = `
    #vxFx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:85}
    #fxLayer{display:none!important}
    .top,.p-box,.desc-bar,.modal,.vx-drawer{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
    .b-card .vx-svg-ico{filter:none!important}
    #vxVignette{position:fixed;inset:0;pointer-events:none;z-index:84;opacity:0;transition:opacity .24s ease-out}
    #vxVignette.syn{opacity:1;background:radial-gradient(circle,transparent 50%,rgba(166,108,255,.32) 100%)}
    #vxVignette.hit{opacity:1;background:radial-gradient(circle,transparent 52%,rgba(241,93,121,.32) 100%)}
    @keyframes vxShake{0%,100%{transform:translate3d(0,0,0)}30%{transform:translate3d(-4px,2px,0)}65%{transform:translate3d(4px,-2px,0)}}
    .vx-shake{animation:vxShake .24s ease-out}
    .cell{position:relative;overflow:hidden;border-radius:8px!important;transition:none!important}
    .b-card{position:relative;z-index:3;transition:transform .16s ease-out!important}
    .pawn{z-index:5!important;transition:transform .18s ease-out}
    @keyframes vxPawnHit{0%,100%{transform:translate3d(0,0,0)}35%{transform:translate3d(-5px,0,0)}70%{transform:translate3d(5px,0,0)}}
    .pawn.hit{animation:vxPawnHit .24s ease-out!important}
    .h-card{transition:transform .15s ease-out,opacity .15s ease-out!important}
    .hand-has-sel .h-card:not(.sel){opacity:.75}
    .h-card.sel{transform:translateY(-10px) scale(1.04)!important;z-index:12;box-shadow:0 6px 14px rgba(0,0,0,.7),0 0 0 2px #42CFFF!important}
    .vx-ter::before{content:"";position:absolute;inset:16%;background-repeat:no-repeat;background-position:center;background-size:contain;opacity:.4;pointer-events:none;z-index:1}
    .vx-ter-LAVA{background:rgba(154,52,18,.52)!important;border:1.5px solid #fb923c!important}
    .vx-ter-LAVA::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fb923c'><path d='M12 2c.5 3.2-1.2 5.3-3 7.2-1.6 1.7-3 3.4-3 6.1A6 6 0 0 0 12 21a6 6 0 0 0 6-5.7c0-2.5-1.3-4.6-2.8-6.4-.4 1.5-1.3 2.5-2.3 2.8.4-2.8-.2-6.5-.9-9.7z'/></svg>")}
    .vx-ter-CURSED{background:rgba(88,28,135,.52)!important;border:1.5px solid #c084fc!important}
    .vx-ter-CURSED::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c084fc' stroke-width='2.2'><circle cx='12' cy='12' r='9'/><polygon points='12,4 19,17 5,17'/></svg>")}
    .vx-ter-SANCTUARY{background:rgba(6,95,70,.5)!important;border:1.5px solid #34d399!important}
    .vx-ter-SANCTUARY::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2334d399'><path d='M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z'/></svg>")}
    .vx-ter-OVERCHARGE{background:rgba(12,74,110,.52)!important;border:1.5px solid #38bdf8!important}
    .vx-ter-OVERCHARGE::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2338bdf8'><path d='M13 2L4 14h6l-1 8 9-12h-6l1-8z'/></svg>")}
    .vx-ter-GRAVITY{background:rgba(49,46,129,.54)!important;border:1.5px solid #818cf8!important}
    .vx-ter-GRAVITY::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23818cf8' stroke-width='2.2'><circle cx='12' cy='12' r='8'/><circle cx='12' cy='12' r='3' fill='%23818cf8'/></svg>")}
    .vx-ter-POISON{background:rgba(20,83,45,.52)!important;border:1.5px solid #4ade80!important}
    .vx-ter-POISON::before{background-image:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234ade80'><path d='M12 2.5S5.5 9.6 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.5 12 2.5z'/></svg>")}
    .vx-tpip{position:absolute;bottom:2px;left:2px;z-index:6;min-width:14px;height:14px;padding:0 4px;border-radius:999px;background:#090d18;border:1px solid currentColor;font:900 9px/13px sans-serif;text-align:center;pointer-events:none}
    .vx-ter-LAVA .vx-tpip{color:#fb923c}.vx-ter-CURSED .vx-tpip{color:#c084fc}.vx-ter-SANCTUARY .vx-tpip{color:#34d399}
    .vx-ter-OVERCHARGE .vx-tpip{color:#38bdf8}.vx-ter-GRAVITY .vx-tpip{color:#818cf8}.vx-ter-POISON .vx-tpip{color:#4ade80}
  `;
  document.head.appendChild(st);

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
  const flashVignette = cls => {
    vig.className = cls;
    clearTimeout(vig._t);
    vig._t = setTimeout(() => { vig.className = ''; }, 240);
  };

  const cv = document.createElement('canvas');
  cv.id = 'vxFx';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const dpr = innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const pts = [], rings = [], squares = [], slashes = [], bolts = [], spirals = [], runes = [], floats = [], sweeps = [];
  let fxRunning = false, cachedBoardEl = null, cellMetrics = null, boardRect = null, lastShakeAt = 0;

  const getBoardEl = () => (cachedBoardEl && cachedBoardEl.isConnected) ? cachedBoardEl : (cachedBoardEl = document.getElementById('board'));

  function refreshCellMetrics() {
    const bEl = getBoardEl();
    if (!bEl || bEl.children.length < 25) return null;
    const br = bEl.getBoundingClientRect();
    boardRect = { left: br.left, top: br.top, width: br.width, height: br.height, cx: br.left + br.width * 0.5, cy: br.top + br.height * 0.5 };
    const arr = new Array(25);
    for (let i = 0; i < 25; i++) {
      const r = bEl.children[i].getBoundingClientRect();
      arr[i] = { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, w: r.width };
    }
    cellMetrics = arr;
    return arr;
  }

  const rsz = () => {
    cv.width = Math.floor(innerWidth * dpr);
    cv.height = Math.floor(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellMetrics = null;
    boardRect = null;
  };
  rsz();
  addEventListener('resize', rsz);

  if (typeof window.fitBoard === 'function') {
    const _origFit = window.fitBoard;
    let lastW = 0, lastH = 0;
    window.fitBoard = function(force) {
      const wrap = document.getElementById('boardWrap');
      if (!wrap) return;
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!force && w === lastW && h === lastH) return;
      lastW = w; lastH = h;
      _origFit.apply(this, arguments);
      cellMetrics = null;
      boardRect = null;
    };
  }

  function triggerScreenShake() {
    const now = performance.now();
    if (now - lastShakeAt < 260) return;
    lastShakeAt = now;
    const bEl = getBoardEl();
    if (!bEl) return;
    bEl.classList.remove('vx-shake');
    void bEl.offsetWidth;
    bEl.classList.add('vx-shake');
  }

  window.onVexSynergyFx = () => {
    flashVignette('syn');
    triggerScreenShake();
  };

  function wakeFxLoop() {
    if (fxRunning) return;
    fxRunning = true;
    requestAnimationFrame(loop);
  }
  function spawnGlobalSweep(color = '#A66CFF') {
    if (!boardRect) refreshCellMetrics();
    if (!boardRect) return;
    sweeps.push({ ...boardRect, prog: 0, a: 1, c: color });
    rings.push({ x: boardRect.cx, y: boardRect.cy, rad: boardRect.width * 0.1, max: boardRect.width * 0.66, a: 0.9, delay: 0, c: color });
    if (sweeps.length > 3) sweeps.shift();
    wakeFxLoop();
  }

  function pickCardFxStyle(c) {
    if (!c) return { style: 'SQUARE_PULSE', color: '#42CFFF' };
    const tp = c.effect?.type || '';
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (['SET_TERRAIN','SANCTUARY_AEGIS','CORE_REACTOR','GENESIS_FIELD','SHIELD','AEGIS','AEGIS_SHIELD','SHIELD_HEAL','CLEANSE_SHIELD','ANTIMATTER_SHIELD'].includes(tp)) return { style: 'SQUARE_PULSE', color: tp.includes('SANCTUARY') ? '#34d399' : '#42CFFF' };
    if (els.includes('LIGHTNING') || ['EMP_STORM','HIT_DRAW','TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','RECHARGE'].includes(tp)) return { style: 'LIGHTNING_ARC', color: '#42CFFF' };
    if (els.includes('FIRE') || ['BURN','URANIUM_BLAST','DETONATE_TERRAIN','PHOENIX_BREW','SHIELD_BURN'].includes(tp)) return { style: 'FIRE_NOVA', color: '#fb923c' };
    if (els.includes('WATER') || els.includes('HOLY') || ['HEAL','REGEN','POISON','VENOM_SNARE','PLAGUE_SPREAD','CLEAR_TERRAIN','CONVERT_SANCTUARY'].includes(tp)) return { style: 'RIPPLE_WAVE', color: (els.includes('HOLY') || ['HEAL','REGEN'].includes(tp)) ? '#34d399' : '#4ade80' };
    if (els.includes('WIND') || ['DASH','TELEPORT_STEP','SWAP_MIRROR','PULL','KNOCKBACK','PULL_TERRAIN','SINGULARITY','ROTATE_3x3','SWAP_RANDOM_BOARD','TIME_REWIND'].includes(tp)) return { style: 'VORTEX_SPIRAL', color: '#5eead4' };
    if (els.includes('SHADOW') || /^(omg|trk)_/.test(c.id || '') || ['CURSED_STATUE','VOID_LIBRARY','VEX_APOCALYPSE','BLOOD_PACT','NIGHTMARE_HAND'].includes(tp)) return { style: 'RUNE_HEX', color: '#A66CFF' };
    return { style: 'CROSS_SLASH', color: '#F15D79' };
  }

  function getCellPos(x, y) {
    const m = cellMetrics || refreshCellMetrics();
    if (!m) return null;
    const xi = Number(x), yi = Number(y);
    if (!Number.isFinite(xi) || !Number.isFinite(yi) || xi < 0 || xi > 4 || yi < 0 || yi > 4) return m[12];
    return m[yi * 5 + xi] || m[12];
  }

  function spawnRichFx(x, y, style = 'SQUARE_PULSE', color = '#42CFFF', lite = false) {
    const pos = getCellPos(x, y);
    if (!pos) return;
    const { cx, cy, w } = pos;
    if (style === 'SQUARE_PULSE') {
      squares.push({ x: cx, y: cy, sz: w * 0.3, max: w * 0.96, a: lite ? 0.7 : 1, rot: 0, c: color });
      if (!lite) for (let i = 0; i < 4; i++) { const ang = (Math.PI / 2) * i; pts.push({ x: cx, y: cy, vx: Math.cos(ang) * 2.2, vy: Math.sin(ang) * 2.2, a: 1, sz: 2.5, c: color, shape: 'sq' }); }
    } else if (style === 'RIPPLE_WAVE') {
      rings.push({ x: cx, y: cy, rad: w * 0.14, max: w * 0.88, a: 1, delay: 0, c: color });
      if (!lite) for (let i = 0; i < 4; i++) pts.push({ x: cx + (Math.random() - .5) * w * .4, y: cy, vx: 0, vy: -1.2 - Math.random(), a: 1, sz: 2.5, c: color });
    } else if (style === 'CROSS_SLASH') {
      slashes.push({ x: cx, y: cy, len: w * 0.84, ang: -0.785, a: 1, c: color });
      slashes.push({ x: cx, y: cy, len: w * 0.84, ang: 0.785, a: 1, c: '#ffffff' });
      if (!lite) for (let i = 0; i < 5; i++) { const ang = Math.random() * 6.28, spd = 2 + Math.random() * 2.5; pts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, a: 1, sz: 2.4, c: i % 2 ? '#F5B94D' : color }); }
    } else if (style === 'LIGHTNING_ARC') {
      for (let b = 0; b < (lite ? 2 : 3); b++) {
        const baseAng = (Math.PI * 2 / 3) * b + (Math.random() - .5) * 0.4, segs = [{ x: cx, y: cy }];
        for (let s = 1; s <= 3; s++) { const dist = (w * 0.45) * (s / 3), jit = (Math.random() - .5) * 9; segs.push({ x: cx + Math.cos(baseAng) * dist - Math.sin(baseAng) * jit, y: cy + Math.sin(baseAng) * dist + Math.cos(baseAng) * jit }); }
        bolts.push({ segs, a: 1, c: b === 0 ? '#ffffff' : color });
      }
    } else if (style === 'VORTEX_SPIRAL') {
      spirals.push({ x: cx, y: cy, rad: w * 0.5, rot: Math.random() * 6.28, a: 1, c: color });
    } else if (style === 'RUNE_HEX') {
      runes.push({ x: cx, y: cy, rad: w * 0.24, max: w * 0.6, rot: 0, a: 1, c: color });
    } else if (style === 'FIRE_NOVA') {
      rings.push({ x: cx, y: cy, rad: w * 0.14, max: w * 0.86, a: 1, delay: 0, c: '#f97316' });
      if (!lite) for (let i = 0; i < 6; i++) { const ang = Math.random() * 6.28, spd = 1.5 + Math.random() * 2; pts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.6, a: 1, sz: 2.8, c: i % 2 ? '#F5B94D' : '#fb923c' }); }
    }
    if (pts.length > 75) pts.splice(0, pts.length - 75);
    if (rings.length > 30) rings.splice(0, rings.length - 30);
    if (squares.length > 30) squares.splice(0, squares.length - 30);
    wakeFxLoop();
  }

  function spawnCanvasFloat(x, y, text, color) {
    const pos = getCellPos(x, y);
    if (!pos) return;
    const key = `${x},${y}`;
    const sameCellCount = floats.filter(f => f.cellKey === key && f.a > 0.55).length;
    floats.push({ x: pos.cx, y: pos.cy - 6 - sameCellCount * 14, vy: -0.7, text: String(text), color: color || '#DDE8F5', a: 1, cellKey: key });
    if (floats.length > 26) floats.shift();
    wakeFxLoop();
  }

  function loop() {
    if (!sweeps.length && !pts.length && !rings.length && !squares.length && !slashes.length && !bolts.length && !spirals.length && !runes.length && !floats.length) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      fxRunning = false;
      return;
    }
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = sweeps.length - 1; i >= 0; i--) {
      const sw = sweeps[i]; sw.prog += 0.06; sw.a -= 0.036;
      if (sw.a <= 0) { sweeps.splice(i, 1); continue; }
      const scanY = sw.top + sw.height * Math.min(1, sw.prog);
      ctx.globalAlpha = sw.a * 0.18; ctx.fillStyle = sw.c; ctx.fillRect(sw.left, sw.top, sw.width, sw.height);
      ctx.globalAlpha = sw.a; ctx.strokeStyle = sw.c; ctx.lineWidth = 2.4; ctx.strokeRect(sw.left, sw.top, sw.width, sw.height);
      ctx.beginPath(); ctx.moveTo(sw.left, scanY); ctx.lineTo(sw.left + sw.width, scanY); ctx.stroke();
    }
    for (let i = squares.length - 1; i >= 0; i--) {
      const q = squares[i]; q.sz += (q.max - q.sz) * 0.25; q.a -= 0.046;
      if (q.a <= 0) { squares.splice(i, 1); continue; }
      ctx.globalAlpha = q.a; ctx.strokeStyle = q.c; ctx.lineWidth = 2;
      ctx.strokeRect(q.x - q.sz * 0.5, q.y - q.sz * 0.5, q.sz, q.sz);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i]; if (g.delay > 0) { g.delay--; continue; }
      g.rad += (g.max - g.rad) * 0.24; g.a -= 0.044;
      if (g.a <= 0) { rings.splice(i, 1); continue; }
      ctx.globalAlpha = g.a; ctx.strokeStyle = g.c; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.rad, 0, 6.28); ctx.stroke();
    }
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i]; s.a -= 0.075;
      if (s.a <= 0) { slashes.splice(i, 1); continue; }
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang); ctx.globalAlpha = s.a; ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.moveTo(-s.len / 2, 0); ctx.quadraticCurveTo(0, -3.5 * s.a, s.len / 2, 0); ctx.quadraticCurveTo(0, 3.5 * s.a, -s.len / 2, 0); ctx.fill(); ctx.restore();
    }
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]; b.a -= 0.08;
      if (b.a <= 0) { bolts.splice(i, 1); continue; }
      ctx.globalAlpha = b.a; ctx.strokeStyle = b.c; ctx.lineWidth = 2;
      ctx.beginPath(); b.segs.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)); ctx.stroke();
    }
    for (let i = spirals.length - 1; i >= 0; i--) {
      const sp = spirals[i]; sp.rot += 0.3; sp.rad *= 0.9; sp.a -= 0.05;
      if (sp.a <= 0) { spirals.splice(i, 1); continue; }
      ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot); ctx.globalAlpha = sp.a; ctx.strokeStyle = sp.c; ctx.lineWidth = 2.2;
      for (let arm = 0; arm < 3; arm++) { ctx.rotate(2.094); ctx.beginPath(); ctx.arc(0, 0, sp.rad, 0, 1.45); ctx.stroke(); }
      ctx.restore();
    }
    for (let i = runes.length - 1; i >= 0; i--) {
      const rn = runes[i]; rn.rad += (rn.max - rn.rad) * 0.24; rn.rot += 0.06; rn.a -= 0.045;
      if (rn.a <= 0) { runes.splice(i, 1); continue; }
      ctx.save(); ctx.translate(rn.x, rn.y); ctx.rotate(rn.rot); ctx.globalAlpha = rn.a; ctx.strokeStyle = rn.c; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) { const a = (Math.PI / 3) * k, px = Math.cos(a) * rn.rad, py = Math.sin(a) * rn.rad; k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
      ctx.stroke(); ctx.restore();
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i]; p.x += (p.vx || 0); p.y += p.vy; p.a -= 0.04;
      if (p.a <= 0) { pts.splice(i, 1); continue; }
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
      ctx.fillRect(p.x - p.sz, p.y - p.sz, p.sz * 2, p.sz * 2);
    }
    ctx.font = '900 13px system-ui,-apple-system,sans-serif';
    ctx.textAlign = 'center';
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i]; f.y += f.vy; f.a -= 0.025;
      if (f.a <= 0) { floats.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, f.a * 1.3);
      ctx.fillStyle = '#070B14';
      ctx.fillText(f.text, f.x + 1.2, f.y + 1.4);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  // PERSISTENT 25-CELL DOM DIFFING (ELIMINATES FULL-BOARD REBUILD LAG)
  const knownUids = new Set();
  window.drawBoard = function() {
    const bEl = getBoardEl();
    if (!bEl || typeof eng === 'undefined' || !eng.board) return;
    if (bEl.children.length !== 25) {
      bEl.innerHTML = '';
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const el = document.createElement('div');
        el.className = 'cell';
        el.onclick = () => tapCell(x, y);
        bEl.appendChild(el);
      }
      cellMetrics = null;
    }

    let pre = [], tCards = [], isAnyCell = false, spSel = false;
    const selCard = (!eng.isBusy && typeof selIdx !== 'undefined' && selIdx !== null) ? eng.currentPlayer?.hand?.[selIdx] : null;
    if (selCard) {
      spSel = isSpecialCard(selCard);
      const sc = getCardScope(selCard);
      isAnyCell = (sc.type === 'SELF_BUFF' || sc.type === 'GLOBAL' || sc.type === 'RANDOM') && eng.cardsPlayedThisTurn < eng.maxCardsPerTurn;
      if (!isAnyCell && typeof anchor !== 'undefined' && anchor) {
        const pv = getPreviewInfo(selCard, anchor.x, anchor.y, eng.board, eng.players, eng.currentPlayer.id);
        pre = pv.zones; tCards = pv.targetCards;
      }
    }
    const moves = (!eng.isBusy && (typeof selIdx === 'undefined' || selIdx === null)) ? eng.getValidMoves() : [];
    const curUids = new Set();

    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const idx = y * 5 + x;
      const el = bEl.children[idx];
      const cell = eng.board[y][x];
      const cd = cell.card;
      const k = `${x},${y}`;

      const t = cell.terrain;
      const kind = normTer(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id));
      const turns = typeof t === 'object' && t !== null ? (t.turns ?? t.duration ?? t.left ?? '') : '';

      let cls = 'cell';
      if (kind) cls += ` vx-ter vx-ter-${kind}`;
      if (moves.some(m => m.x === x && m.y === y)) cls += ' mov';
      if (isAnyCell && !cd) cls += spSel ? ' any-ok-sp' : ' any-ok';
      const isHaz = eng.hazardCells?.some(h => h.x === x && h.y === y);
      const isRft = eng.riftCells?.some(r => r.x === x && r.y === y);
      if (isHaz) cls += ' haz';
      if (eng.boss?.alive && eng.boss.intent?.cells?.some(c => c.x === x && c.y === y)) cls += ' boss-warn';
      if (eng.boss?.alive && eng.boss.charge === 1 && eng.boss.intent?.cells?.some(c => c.x === x && c.y === y)) cls += ' imminent';
      if (isRft) cls += ' rft';
      if (pre.some(c => c.x === x && c.y === y)) cls += spSel ? ' pre-sp' : ' pre';
      if (tCards.some(c => c.x === x && c.y === y)) cls += ' t-card';
      if (typeof anchor !== 'undefined' && anchor && anchor.x === x && anchor.y === y) cls += spSel ? ' cfm-sp' : ' cfm';
      if (typeof actSet !== 'undefined' && actSet.has(k)) cls += ' act-z';

      let html = '';
      if (cd) {
        if (cd.uid) {
          curUids.add(cd.uid);
          if (!knownUids.has(cd.uid)) {
            knownUids.add(cd.uid);
            const fx = pickCardFxStyle(cd);
            spawnRichFx(x, y, fx.style, fx.color);
            window.VexSfx?.play(fx.style);
          }
        }
        html += CardUI.renderBoardCard(cd, typeof srcSet !== 'undefined' && srcSet.has(k));
      }
      if (kind && turns !== '') html += `<span class="vx-tpip">${turns}</span>`;
      if (isHaz) html += `<span class="c-mark">☄️</span>`;
      else if (isRft) html += `<span class="c-mark">💠</span>`;
      if (window.BossRaid) html += BossRaid.renderCellOverlay(x, y, cd, eng, typeof hitSet !== 'undefined' ? hitSet : new Set());
      const pw = eng.players.find(p => p.alive && p.x === x && p.y === y);
      if (pw) html += window.renderHexPawn(pw, cd, eng, typeof hitSet !== 'undefined' ? hitSet : new Set());

      if (el._prevCls !== cls) { el.className = cls; el._prevCls = cls; }
      if (el._prevHtml !== html) { el.innerHTML = html; el._prevHtml = html; }
    }
    for (const id of knownUids) if (!curUids.has(id)) knownUids.delete(id);
  };

  // MEMOIZED PLAYER HUD & HAND RENDERING
  const prevHp = new Map();
  if (typeof window.drawPlayers === 'function') {
    const origDrawP = window.drawPlayers;
    let lastPSig = '';
    window.drawPlayers = function() {
      const pGridEl = document.getElementById('pGrid');
      if (pGridEl && typeof eng !== 'undefined' && eng.players) {
        const sig = eng.players.map(p => `${p.id}:${p.hp}:${p.shield}:${p.aegis}:${p.movesLeft}:${p.alive}:${p.id===eng.currentPlayer?.id}`).join('|');
        if (sig === lastPSig) return;
        lastPSig = sig;
      }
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
          const bar = box.querySelector('.hp-bar'), ghost = box.querySelector('.hp-ghost');
          if (old > p.hp) {
            bar?.animate([{ width: oldPct }, { width: newPct }], { duration: 200, easing: 'ease-out' });
            ghost?.animate([{ width: oldPct, opacity: 0.9 }, { width: newPct, opacity: 0.35 }], { duration: 680, easing: 'ease-out' });
          } else {
            bar?.animate([{ width: oldPct }, { width: newPct }], { duration: 260, easing: 'ease-out' });
          }
        });
      }
      return r;
    };
  }

  if (typeof window.drawHand === 'function') {
    const origDrawH = window.drawHand;
    let lastHSig = '';
    window.drawHand = function() {
      const hBox = document.getElementById('hand');
      if (hBox && typeof eng !== 'undefined' && eng.currentPlayer) {
        const p = eng.currentPlayer;
        const me = window.getLocalVexPlayer ? window.getLocalVexPlayer(eng) : p;
        const isMyTurn = !!(me && p && me.id === p.id && me.alive);
        if (typeof tLbl !== 'undefined') tLbl.textContent = `🏁 V${eng.round}.${eng.turnIndex+1} • ${p.name}`;
        if (typeof qLbl !== 'undefined') qLbl.textContent = `🃏 ${eng.cardsPlayedThisTurn}/${eng.maxCardsPerTurn}` + (p.movesLeft>0 ? ` • 🏃${p.movesLeft}` : '');
        if (typeof endBtn !== 'undefined') {
          endBtn.disabled = eng.isBusy || !isMyTurn;
          const outOfMoves = isMyTurn && !eng.isBusy && eng.cardsPlayedThisTurn >= eng.maxCardsPerTurn && (p.movesLeft || 0) <= 0;
          endBtn.classList.toggle('ready-end', outOfMoves);
        }
        if (typeof evBar !== 'undefined') {
          if (eng.activeEvent) { evBar.classList.add('show'); evTitle.textContent = `${eng.activeEvent.icon} ${eng.activeEvent.name}:`; evDesc.textContent = eng.activeEvent.desc; }
          else evBar.classList.remove('show');
        }
        if (!isMyTurn && typeof selIdx !== 'undefined' && selIdx !== null) { selIdx = null; if (typeof anchor !== 'undefined') anchor = null; }
        hBox.classList.toggle('hand-has-sel', typeof selIdx !== 'undefined' && selIdx !== null);

        const viewP = (eng.isOnline || p.isBot) ? (me || p) : p;
        const sig = `${p.id}|${isMyTurn}|${typeof selIdx !== 'undefined' ? selIdx : ''}|${eng.isBusy}|${(viewP?.hand || []).map(c => `${c.uid||c.id}:${c.durability}`).join(',')}`;
        if (sig === lastHSig) return;
        lastHSig = sig;
      }
      return origDrawH.apply(this, arguments);
    };
  }

  const diff = new URLSearchParams(location.search).get('diff') || localStorage.getItem('vx_bot_diff') || 'NORMAL';
  if (typeof eng !== 'undefined') {
    eng.botDifficulty = diff;
    if (eng.ui) {
      eng.ui.showFloatFx = function(x, y, text, color = '#DDE8F5') {
        const tStr = String(text);
        let fStyle = 'CROSS_SLASH';
        if (/☠️|💚|\+\d+|✨/.test(tStr)) fStyle = 'RIPPLE_WAVE';
        else if (/⚡/.test(tStr)) fStyle = 'LIGHTNING_ARC';
        else if (/🛡|💎|Chặn/.test(tStr)) fStyle = 'SQUARE_PULSE';
        else if (/🔥|💥|Nổ/.test(tStr)) fStyle = 'FIRE_NOVA';
        else if (/🌪️|🌀|Đảo|Đẩy/.test(tStr)) fStyle = 'VORTEX_SPIRAL';
        spawnRichFx(x, y, fStyle, color);
        spawnCanvasFloat(x, y, tStr, color);
        window.VexSfx?.play(fStyle);
        if (/[-−]\d{2,}|🔥|⚡|💥/.test(tStr)) {
          triggerScreenShake();
          flashVignette('hit');
        }
      };
      if (eng.ui.highlightActiveZone) {
        const _haz = eng.ui.highlightActiveZone;
        eng.ui.highlightActiveZone = async function(cs, srcs = []) {
          const list = cs || [];
          if (list.length >= 15) {
            spawnGlobalSweep('#A66CFF');
            list.forEach(c => spawnRichFx(c.x, c.y, 'SQUARE_PULSE', '#42CFFF', true));
          } else {
            list.forEach(c => spawnRichFx(c.x, c.y, 'SQUARE_PULSE', '#42CFFF'));
          }
          (srcs || []).forEach(s => spawnRichFx(s.x, s.y, 'RUNE_HEX', '#F5B94D'));
          return await _haz.apply(this, arguments);
        };
      }
    }
    window.drawBoard();
  }

  if (typeof VexgridEngine !== 'undefined') {
    const _origPlaceFx = VexgridEngine.prototype.placeCard;
    VexgridEngine.prototype.placeCard = async function(idx, x, y) {
      const cardObj = this.currentPlayer?.hand?.[idx] ? { ...this.currentPlayer.hand[idx] } : null;
      const ok = await _origPlaceFx.apply(this, arguments);
      if (ok && cardObj && cardObj.durability === 1) {
        const scope = typeof getCardScope === 'function' ? getCardScope(cardObj) : null;
        if (scope?.type === 'GLOBAL') spawnGlobalSweep('#A66CFF');
        const fx = pickCardFxStyle(cardObj);
        spawnRichFx(x, y, fx.style, fx.color);
        window.VexSfx?.play(fx.style);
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
