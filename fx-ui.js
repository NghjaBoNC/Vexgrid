(() => {
  const st = document.createElement('style');
  st.textContent = `
    #vxFx{position:fixed;inset:0;pointer-events:none;z-index:85}
    .cell{position:relative;overflow:hidden;border-radius:9px!important}
    .b-card{position:relative;z-index:3}
    .pawn{z-index:5!important}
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
    .cell.mov::after,.cell.any-ok::after,.cell.any-ok-sp::after,.cell.pre::after,.cell.pre-sp::after,.cell.t-card::after,.cell.cfm::after,.cell.cfm-sp::after,.cell.act-z::after{content:"";position:absolute;inset:1px;border-radius:7px;pointer-events:none;z-index:4}.cell.mov::after{border:2px dashed #34d399;background:rgba(16,185,129,.25)}.cell.any-ok::after,.cell.any-ok-sp::after{border:1.5px dashed rgba(56,189,248,.75);background:rgba(56,189,248,.14)}.cell.pre::after{border:2px solid #38bdf8;background:rgba(56,189,248,.34);box-shadow:inset 0 0 12px rgba(56,189,248,.8)}.cell.pre-sp::after{border:2px solid #e879f9;background:rgba(232,121,249,.34);box-shadow:inset 0 0 12px rgba(232,121,249,.8)}.cell.t-card::after{border:2px solid #f43f5e;background:rgba(244,63,94,.38);box-shadow:inset 0 0 12px rgba(244,63,94,.85)}.cell.cfm::after,.cell.cfm-sp::after{inset:0;border:2.5px solid #fde047;background:rgba(253,224,71,.34);box-shadow:inset 0 0 14px rgba(250,204,21,.9);z-index:5}.cell.act-z::after{inset:0;border:2px solid #fff;background:rgba(255,255,255,.45);z-index:5}.p-box{transition:opacity .22s,filter .22s,transform .22s}
    .p-box:not(.act):not(.dead){opacity:.48;filter:brightness(.68) grayscale(.3)}
    .p-box.act{box-shadow:0 0 14px rgba(56,189,248,.35);border-color:#38bdf8!important}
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

  const ver = document.createElement('div');
  document.body.appendChild(ver);

  const cv = document.createElement('canvas');
  cv.id = 'vxFx';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), pts = [];
  const rsz = () => { cv.width = innerWidth; cv.height = innerHeight; };
  rsz(); addEventListener('resize', rsz);

  function paintTerrains() {
    if (typeof eng === 'undefined' || !eng.board) return;
    const bEl = document.getElementById('board');
    if (!bEl) return;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const cellEl = bEl.children[y * 5 + x];
      if (!cellEl) continue;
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
  }

  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const bEl = document.getElementById('board');
    if (bEl && typeof eng !== 'undefined' && eng.board && Math.random() < 0.3) {
      const rx = Math.floor(Math.random() * 5), ry = Math.floor(Math.random() * 5);
      const t = eng.board[ry][rx]?.terrain;
      const k = normTer(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id));
      if (k && bEl.children[ry * 5 + rx]) {
        const r = bEl.children[ry * 5 + rx].getBoundingClientRect();
        pts.push({ x: r.left + r.width * (.2 + Math.random() * .6), y: r.top + r.height * .7, vy: -0.5 - Math.random() * 0.6, a: 0.9, c: COLORS[k] || '#38bdf8' });
      }
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i]; p.y += p.vy; p.a -= 0.024;
      if (p.a <= 0) { pts.splice(i, 1); continue; }
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })();

  if (typeof window.drawBoard === 'function') {
    const origDraw = window.drawBoard;
    window.drawBoard = function() {
      const r = origDraw.apply(this, arguments);
      paintTerrains();
      return r;
    };
  }

  const diff = new URLSearchParams(location.search).get('diff') || localStorage.getItem('vx_bot_diff') || 'NORMAL';
  if (typeof eng !== 'undefined') {
    eng.botDifficulty = diff;
    paintTerrains();
  }
  if (typeof VexgridEngine !== 'undefined') {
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
