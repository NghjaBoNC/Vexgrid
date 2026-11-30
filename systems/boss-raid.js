(() => {
  const qs = new URLSearchParams(location.search);
  const isBossMode = qs.get('boss') === '1';
  window.__vxBossActive = isBossMode;
  if (!isBossMode) return;

  const DIFF_MULT = { EASY: 0.75, NORMAL: 1.0, HARD: 1.5, NIGHTMARE: 2.0 };
  const DIFF_DMG  = { EASY: 0.75, NORMAL: 1.0, HARD: 1.25, NIGHTMARE: 1.5 };
  const bossDiff = (qs.get('bdiff') || localStorage.getItem('vx_boss_diff') || 'NORMAL').toUpperCase();

  const st = document.createElement('style');
  st.textContent = `
body.boss-mode .main{height:100dvh;max-height:100dvh;justify-content:space-between}
body.boss-mode .hand{padding-top:10px!important;padding-bottom:6px!important;align-items:center}
body.boss-mode #pBar,body.boss-mode .p-list,body.boss-mode .players{
  display:flex!important;flex-direction:row!important;gap:5px!important}
body.boss-mode #pBar>*,body.boss-mode .p-list>*,body.boss-mode .players>*{
  flex:1;min-width:0;margin:0!important}
.cell.haz{box-shadow:inset 0 0 12px rgba(245,158,11,.75)!important;border-color:#f59e0b!important}
.cell.boss-warn{background:rgba(239,68,68,.24)!important;border:2px solid #ef4444!important;
  box-shadow:inset 0 0 14px rgba(239,68,68,.8),0 0 8px rgba(239,68,68,.5)!important}
.boss-bang{position:absolute;top:2px;left:2px;z-index:28;background:#dc2626;color:#fff;
  font:900 9.5px/1 sans-serif;padding:2px 4px;border-radius:4px;border:1px solid #fecaca;
  box-shadow:0 0 6px #ef4444;pointer-events:none;animation:bangPulse 1s infinite}
@keyframes bangPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.16)}}
.boss-hex{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:34;
  width:42px;height:46px;padding:2.5px;pointer-events:none;
  clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);
  background:conic-gradient(#f43f5e var(--hp-deg,360deg),#334155 0);
  filter:drop-shadow(0 0 8px rgba(244,63,94,.85))}
.boss-hex.p2{background:conic-gradient(#e879f9 var(--hp-deg,360deg),#334155 0);
  filter:drop-shadow(0 0 11px rgba(232,121,249,.95))}
.boss-hex-in{width:100%;height:100%;
  clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);
  background:radial-gradient(circle at 35% 25%,#3b0a18,#070a12 86%);
  display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fda4af}
.boss-hex.p2 .boss-hex-in{background:radial-gradient(circle at 35% 25%,#2e1065,#070a12 86%);color:#f5d0fe}
.boss-svg{width:18px;height:18px;margin-bottom:1px}
.boss-hex b{font:900 8.5px/1 monospace;color:#fff;text-shadow:0 1px 3px #000}
@media(min-width:768px){.boss-hex{width:52px;height:56px}.boss-svg{width:22px;height:22px}.boss-hex b{font-size:10px}}
.boss-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:32;
  width:34px;height:34px;padding:2px;pointer-events:none;
  clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);background:#c084fc;
  filter:drop-shadow(0 0 8px rgba(192,132,252,.9))}
.boss-core-in{width:100%;height:100%;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);
  background:#140926;display:flex;flex-direction:column;align-items:center;justify-content:center}
.boss-core b{font:900 7.5px/1 monospace;color:#f5d0fe}
.revive-tag{position:absolute;bottom:2px;right:2px;z-index:36;background:#059669;color:#ecfdf5;
  font:900 9px/1 sans-serif;padding:2px 4px;border-radius:5px;border:1px solid #6ee7b7;
  pointer-events:none;animation:bangPulse 1.1s infinite}
#vxBossHud{position:relative;overflow:hidden;
  background:linear-gradient(90deg,#2a0a14,#111827 55%,#0c192c);
  border:1px solid #f43f5e;border-radius:8px;padding:5px 9px 7px;margin-bottom:5px;
  color:#f8fafc;font-family:system-ui,sans-serif;box-shadow:0 2px 10px rgba(225,29,72,.28)}
.bh-row{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;font-weight:900}
.bh-tag{font-size:10px;font-weight:800;color:#7dd3fc;background:rgba(14,165,233,.14);
  border:1px solid rgba(56,189,248,.35);padding:1px 6px;border-radius:999px;white-space:nowrap}
.bh-tag.p2{color:#f5d0fe;background:rgba(192,132,252,.18);border-color:#c084fc}
.bh-tracks{position:absolute;left:0;right:0;bottom:0;height:4px;background:#090d16;display:flex;flex-direction:column}
.bh-hp{height:2.5px;background:linear-gradient(90deg,#f43f5e,#fb923c);transition:width .25s}
.bh-cap{height:1.5px;background:#38bdf8;transition:width .2s}`;
  document.head.appendChild(st);

  function computeBossStats(eng) {
    const c = (typeof loadVexConfig === 'function') ? loadVexConfig() : {};
    const P = Math.max(1, eng.playerCount || eng.players.length);
    const HP = Math.max(50, parseInt(c.maxHp) || 500);
    const D = Math.max(1, parseInt(c.drawPerRound) || 2);
    const L = Math.max(5, parseInt(c.maxHand) || 15);
    const C = Math.max(1, parseInt(c.maxCardsPerTurn) || 2);
    const M = Math.pow(HP / 500, 0.35) * Math.pow(D / 2, 0.25)
            * Math.pow(L / 15, 0.1) * Math.pow(C / 2, 0.5);
    const mult = DIFF_MULT[bossDiff] || 1.0;
    const maxHp = Math.max(200, Math.round(800 * P * M * mult));
    const dmgScale = Math.pow(HP / 500, 0.8) * (DIFF_DMG[bossDiff] || 1.0);
    return {
      maxHp,
      hitCap: Math.max(1, Math.floor(maxHp * 0.08)),
      turnCap: Math.max(1, Math.floor(maxHp * 0.18)),
      dmgScale
    };
  }

  window.BossRaid = {
    diff: bossDiff,
    init(eng) {
      document.body.classList.add('boss-mode');
      const s = computeBossStats(eng);
      eng.boss = {
        id: 'BOSS', isBoss: true, name: 'CHÚA TỂ HƯ KHÔNG',
        alive: true, x: 2, y: 2, hp: s.maxHp, maxHp: s.maxHp,
        hitCap: s.hitCap, turnCap: s.turnCap, turnDmgTaken: 0,
        dmgScale: s.dmgScale, phase: 1, intent: null
      };
      eng.bossCores = [];
      eng.players.forEach((p, idx) => {
        if (p.x === 2 && p.y === 2) { p.x = idx % 5; p.y = 4; }
      });
      this.rollIntent(eng);
      this.renderHud(eng);
    },
    resetTurnCap(eng) {
      if (eng?.boss) {
        eng.boss.turnDmgTaken = 0;
        this.renderHud(eng);
      }
    },
    activeCores(eng) {
      return (eng.bossCores || []).filter(c => c.alive && c.hp > 0);
    },
    damageCore(eng, core, rawDmg) {
      if (!core.alive || rawDmg <= 0) return false;
      const dmg = Math.max(1, Math.round(rawDmg));
      core.hp = Math.max(0, core.hp - dmg);
      eng.ui?.showFloatFx?.(core.x, core.y, `-${dmg} 💠`, '#e879f9');
      if (core.hp === 0) {
        core.alive = false;
        eng.ui?.onActionLog?.(`💥 Lõi Hộ Vệ (${core.x + 1},${core.y + 1}) đã vỡ!`);
      }
      this.renderHud(eng);
      return true;
    },
    damageBoss(eng, rawDmg) {
      const b = eng.boss;
      if (!b || !b.alive || rawDmg <= 0) return false;
      const remTurn = Math.max(0, b.turnCap - b.turnDmgTaken);
      if (remTurn <= 0) {
        eng.ui?.showFloatFx?.(b.x, b.y, '🛡️ Trần 18% lượt!', '#38bdf8');
        return false;
      }
      let eff = Math.max(1, Math.round(rawDmg));
      if (this.activeCores(eng).length > 0) eff = Math.max(1, Math.ceil(eff * 0.3));
      const actual = Math.min(eff, b.hitCap, remTurn);
      b.hp = Math.max(0, b.hp - actual);
      b.turnDmgTaken += actual;
      eng.ui?.showFloatFx?.(b.x, b.y, `-${actual}${actual < eff ? ' (Cap)' : ''} 👹`, '#fb7185');
      if (b.phase === 1 && b.hp > 0 && b.hp <= b.maxHp * 0.5) this.enterPhase2(eng);
      if (b.hp === 0) {
        b.alive = false;
        eng.gameOver = true;
        eng.ui?.onGameOver?.({
          winner: { name: 'Đội Chiến Thắng', color: '#10b981', symbol: '🏆' },
          reason: `Đã hạ gục ${b.name} (${bossDiff})!`
        });
      }
      this.renderHud(eng);
      return true;
    },
    enterPhase2(eng) {
      const b = eng.boss;
      b.phase = 2;
      const coreHp = Math.max(400, Math.round(b.maxHp * 0.35));
      const corners = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 4 }, { x: 4, y: 4 }];
      eng.bossCores = corners.map((pt, i) => ({
        id: 'CORE_' + i, isBossCore: true, name: 'Lõi Hộ Vệ',
        alive: true, x: pt.x, y: pt.y, hp: coreHp, maxHp: coreHp
      }));
      eng.ui?.onActionLog?.(`👿 PHA 2! Triệu hồi 4 Lõi Hộ Vệ (${coreHp} HP) — giảm 70% sát thương!`);
      eng.ui?.showFloatFx?.(b.x, b.y, '👿 PHASE 2!', '#e879f9');
    },
    rollIntent(eng) {
      const b = eng.boss;
      if (!b || !b.alive) return;
      const allies = eng.players.filter(p => p.alive);
      const target = allies[Math.floor(Math.random() * allies.length)] || { x: 2, y: 2 };
      const sc = b.dmgScale || 1;
      const p2 = b.phase === 2 ? 1.2 : 1.0;
      const patterns = [
        () => {
          const cells = [];
          for (let i = 0; i < 5; i++) {
            cells.push({ x: target.x, y: i });
            if (i !== target.x) cells.push({ x: i, y: target.y });
          }
          return { name: 'Chữ Thập Hủy Diệt', dmg: Math.round(95 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = target.x + dx, ny = target.y + dy;
            if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) cells.push({ x: nx, y: ny });
          }
          return { name: 'Vụ Nổ Trọng Lực 3×3', dmg: Math.round(135 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            if ((x + y) % 2 === (eng.round % 2)) cells.push({ x, y });
          }
          return { name: 'Bão Bàn Cờ', dmg: Math.round(115 * sc * p2), cells };
        }
      ];
      b.intent = patterns[Math.floor(Math.random() * patterns.length)]();
      eng.ui?.onActionLog?.(`⚠️ Sắp tung: [${b.intent.name}] (${b.intent.dmg} ST) — Né ô đỏ!`);
    },
    damageAlly(eng, p, rawDmg) {
      if (!p.alive || rawDmg <= 0) return;
      if (p.aegis > 0) {
        p.aegis--;
        eng.ui?.showFloatFx?.(p.x, p.y, '💎 Chặn 100%!', '#7dd3fc');
        return;
      }
      let dmg = rawDmg;
      const abs = Math.min(p.shield || 0, dmg);
      p.shield = (p.shield || 0) - abs;
      dmg -= abs;
      eng.ui?.showFloatFx?.(p.x, p.y, `-${rawDmg} 💥`, '#f87171');
      if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
      if (p.hp === 0) {
        p.alive = false;
        p.downed = true;
        p.downedTimer = 3;
        eng.ui?.onActionLog?.(`🚑 ${p.name} Gục Ngã! Đứng cạnh hoặc hồi máu để cứu (3 vòng)!`);
      }
    },
    checkRevives(eng) {
      const downedList = eng.players.filter(p => p.downed && !p.alive);
      if (!downedList.length) return;
      const living = eng.players.filter(p => p.alive);
      downedList.forEach(d => {
        const rescuer = living.find(a => Math.abs(a.x - d.x) + Math.abs(a.y - d.y) <= 1);
        if (rescuer) {
          d.downed = false; d.downedTimer = 0; d.alive = true;
          d.hp = Math.max(1, Math.round(d.maxHp * 0.3));
          eng.ui?.showFloatFx?.(d.x, d.y, `💖 Hồi sinh +${d.hp}!`, '#34d399');
          eng.ui?.onActionLog?.(`💖 ${rescuer.name} đã cứu sống ${d.name}!`);
        }
      });
    },
    async executeBossTurn(eng) {
      const b = eng.boss;
      if (!b || !b.alive || eng.gameOver) return;
      if (b.intent) {
        for (const c of b.intent.cells) {
          const ally = eng.players.find(p => p.alive && p.x === c.x && p.y === c.y);
          if (ally) this.damageAlly(eng, ally, b.intent.dmg);
          if (eng.board[c.y]?.[c.x]?.card) eng.board[c.y][c.x].card = null;
        }
      }
      eng.players.forEach(p => {
        if (p.downed && !p.alive) {
          p.downedTimer = (p.downedTimer || 1) - 1;
          if (p.downedTimer <= 0) {
            p.downed = false;
            eng.ui?.onActionLog?.(`💀 ${p.name} đã kiệt sức hoàn toàn!`);
          }
        }
      });
      if (eng.players.every(p => !p.alive)) {
        eng.gameOver = true;
        eng.ui?.onGameOver?.({
          winner: { name: b.name, color: '#e11d48', symbol: '👹' },
          reason: 'Toàn đội đã gục ngã trước Chúa Tể Hư Không!'
        });
        return;
      }
      const free = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        if (!eng.players.some(p => (p.alive || p.downed) && p.x === x && p.y === y)) free.push({ x, y });
      }
      if (free.length) {
        const pick = free[Math.floor(Math.random() * free.length)];
        b.x = pick.x; b.y = pick.y;
      }
      this.rollIntent(eng);
      this.renderHud(eng);
    },
    renderHud(eng) {
      const b = eng?.boss;
      if (!b) return;
      let hud = document.getElementById('vxBossHud');
      const board = document.getElementById('board');
      if (!hud && board?.parentElement) {
        hud = document.createElement('div');
        hud.id = 'vxBossHud';
        board.parentElement.insertBefore(hud, board);
      }
      if (!hud) return;
      const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      const capPct = Math.max(0, Math.min(100, (b.turnDmgTaken / b.turnCap) * 100));
      const cores = this.activeCores(eng).length;
      const badge = cores > 0
        ? `<span class="bh-tag p2">💠 ${cores} Lõi (-70% ST)</span>`
        : `<span class="bh-tag">🛡️ ${b.turnDmgTaken}/${b.turnCap} • Max ${b.hitCap}</span>`;
      hud.innerHTML = `
        <div class="bh-row">
          <span>👹 P${b.phase} (${bossDiff}) • <b style="color:#fda4af">${b.hp}/${b.maxHp}</b></span>
          ${badge}
        </div>
        <div class="bh-tracks">
          <div class="bh-hp" style="width:${pct}%"></div>
          <div class="bh-cap" style="width:${capPct}%"></div>
        </div>`;
    },
    renderCellOverlay(x, y, cd, eng, hitSet) {
      let out = '';
      const b = eng.boss;
      if (b?.alive && b.intent?.cells?.some(c => c.x === x && c.y === y)) {
        out += '<span class="boss-bang">!</span>';
      }
      if (b?.alive && b.x === x && b.y === y) {
        const deg = Math.round(Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100)) * 3.6);
        const svg = '<svg class="boss-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><polygon points="4,15 6,7 10,11 12,5 14,11 18,7 20,15"/><line x1="5" y1="18" x2="19" y2="18"/></svg>';
        out += `<div class="boss-hex ${b.phase === 2 ? 'p2' : ''}" style="--hp-deg:${deg}deg"><div class="boss-hex-in">${svg}<b>${b.hp}</b></div></div>`;
      }
      const core = (eng.bossCores || []).find(c => c.alive && c.x === x && c.y === y);
      if (core) {
        out += `<div class="boss-core"><div class="boss-core-in"><b>${core.hp}</b></div></div>`;
      }
      const dwn = eng.players.find(p => p.downed && !p.alive && p.x === x && p.y === y);
      if (dwn) {
        out += window.renderHexPawn(dwn, cd, eng, hitSet) + `<span class="revive-tag">🚑${dwn.downedTimer}</span>`;
      }
      return out;
    },
    inspectCell(eng, x, y) {
      const b = eng?.boss;
      if (!b?.alive) return false;
      if (b.x === x && b.y === y) {
        const rem = Math.max(0, b.turnCap - b.turnDmgTaken);
        eng.ui?.onActionLog?.(`👹 ${b.name}: ${b.hp}/${b.maxHp} HP • Còn nhận ${rem} ST lượt này (Max ${b.hitCap}/hit)`);
        return true;
      }
      const core = (eng.bossCores || []).find(c => c.alive && c.x === x && c.y === y);
      if (core) {
        eng.ui?.onActionLog?.(`💠 Lõi Hộ Vệ (${core.hp}/${core.maxHp} HP): Giúp Boss giảm 70% sát thương!`);
        return true;
      }
      if (b.intent?.cells?.some(c => c.x === x && c.y === y)) {
        eng.ui?.onActionLog?.(`⚠️ Vùng nguy hiểm [${b.intent.name}]: Gây ${b.intent.dmg} ST & phá thẻ cuối vòng!`);
        return true;
      }
      return false;
    }
  };
  const _place = VexgridEngine.prototype.placeCard;
  VexgridEngine.prototype.placeCard = async function(idx, x, y) {
    BossRaid.resetTurnCap(this);
    const ok = await _place.apply(this, arguments);
    if (ok) {
      this.players.forEach(p => {
        if (p.downed && !p.alive && p.hp > 0) { p.downed = false; p.alive = true; }
      });
      BossRaid.checkRevives(this);
    }
    return ok;
  };

  const _move = VexgridEngine.prototype.movePlayer;
  VexgridEngine.prototype.movePlayer = function(x, y) {
    const ok = _move.apply(this, arguments);
    if (ok) BossRaid.checkRevives(this);
    return ok;
  };

  const _end = VexgridEngine.prototype.endTurn;
  VexgridEngine.prototype.endTurn = async function() {
    if (this.isResolving || this.gameOver) return;
    let nextIdx = this.turnIndex + 1;
    while (nextIdx < this.playerCount && !this.players[nextIdx].alive) nextIdx++;
    const isRoundEnd = nextIdx >= this.playerCount;
    const res = await _end.apply(this, arguments);
    if (isRoundEnd && !this.gameOver) {
      await BossRaid.executeBossTurn(this);
      this.ui?.render?.();
    }
    BossRaid.resetTurnCap(this);
    return res;
  };

  const _hit = VexgridEngine.prototype.applyDamageHit;
  VexgridEngine.prototype.applyDamageHit = function(p, rawDmg, mode = 'STANDARD') {
    if (!window.__vxBossActive) return _hit.apply(this, arguments);
    if (p?.isBoss) return BossRaid.damageBoss(this, rawDmg);
    if (p?.isBossCore) return BossRaid.damageCore(this, p, rawDmg);
    return false;
  };

  const _rb = VexgridEngine.prototype.resolveBatch;
  VexgridEngine.prototype.resolveBatch = async function(cards, depth, opts, visited) {
    if (!window.__vxBossActive || !this.boss) return _rb.apply(this, arguments);
    const orig = this.players;
    this.players = [...orig, this.boss, ...BossRaid.activeCores(this)];
    try { return await _rb.apply(this, arguments); }
    finally { this.players = orig; }
  };

  VexgridEngine.prototype.checkEnd = function() {
    if (this.boss && this.boss.hp <= 0) {
      this.gameOver = true;
      this.ui?.onGameOver?.({ winner: { name: 'Đội Chiến Thắng', color: '#10b981', symbol: '🏆' }, reason: 'Boss đã bị tiêu diệt!' });
    } else if (this.players.every(p => !p.alive && !p.downed)) {
      this.gameOver = true;
      this.ui?.onGameOver?.({ winner: { name: 'Chúa Tể Hư Không', color: '#e11d48', symbol: '👹' }, reason: 'Toàn đội đã gục ngã!' });
    }
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (typeof eng !== 'undefined' && !eng.boss) {
        const _gp = window.getPreviewInfo;
        if (typeof _gp === 'function') {
          window.getPreviewInfo = function(card, ax, ay, board, players, ownerId) {
            if (!window.__vxBossActive || !eng?.boss) return _gp.apply(this, arguments);
            return _gp.call(this, card, ax, ay, board, [eng.boss, ...BossRaid.activeCores(eng)], ownerId);
          };
        }
        const _tap = window.tapCell;
        if (typeof _tap === 'function') {
          window.tapCell = function(x, y) {
            if (window.__vxBossActive && typeof selIdx !== 'undefined' && selIdx === null) {
              const isMove = !eng.isBusy && eng.getValidMoves().some(m => m.x === x && m.y === y);
              if (!isMove && BossRaid.inspectCell(eng, x, y)) return;
            }
            return _tap.apply(this, arguments);
          };
        }
        BossRaid.init(eng);
        if (typeof drawAll === 'function') drawAll();
      }
    }, 60);
  });
})();
