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
.cell.haz{box-shadow:inset 0 0 12px rgba(245,158,11,.75)!important;border-color:#f59e0b!important}
.cell.boss-warn{background:rgba(239,68,68,.26)!important;border:2px solid #ef4444!important;
  box-shadow:inset 0 0 14px rgba(239,68,68,.85),0 0 10px rgba(239,68,68,.55)!important}
.boss-bang{position:absolute;top:2px;left:3px;z-index:28;background:#dc2626;color:#fff;
  font:900 10px/1 sans-serif;padding:2px 4px;border-radius:4px;border:1px solid #fecaca;
  box-shadow:0 0 8px #ef4444;pointer-events:none;animation:bangPulse 1s infinite}
@keyframes bangPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.boss-unit{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:32;
  width:42px;height:42px;border-radius:12px;background:radial-gradient(circle,#450a0a,#090d16);
  border:2px solid #f43f5e;box-shadow:0 0 14px rgba(244,63,94,.85);display:flex;
  flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.boss-unit.p2{border-color:#e879f9;box-shadow:0 0 18px rgba(232,121,249,.95)}
.boss-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:31;
  width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#3b0764,#090d16);
  border:2px solid #c084fc;box-shadow:0 0 12px rgba(192,132,252,.9);display:flex;
  flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.revive-tag{position:absolute;bottom:2px;right:2px;z-index:36;background:#059669;color:#ecfdf5;
  font:900 9px/1 sans-serif;padding:2px 4px;border-radius:5px;border:1px solid #6ee7b7;
  pointer-events:none;animation:bangPulse 1.1s infinite}
#vxBossHud{background:linear-gradient(135deg,#1f1018,#111827);border:1.5px solid #e11d48;
  border-radius:10px;padding:7px 10px;margin-bottom:6px;color:#f8fafc;font-family:system-ui,sans-serif}
.bh-top{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900}
.bh-bar{height:8px;background:#090d16;border-radius:999px;overflow:hidden;margin:4px 0;border:1px solid #334155}
.bh-fill{height:100%;background:linear-gradient(90deg,#e11d48,#f97316);transition:width .25s}
.bh-cap{height:4px;background:#090d16;border-radius:999px;overflow:hidden;margin-bottom:4px}
.bh-cap-fill{height:100%;background:#38bdf8;transition:width .2s}
.bh-sub{display:flex;justify-content:space-between;font-size:10.5px;color:#fda4af;font-weight:700}`;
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
      eng.ui?.showFloatFx?.(core.x, core.y, `-${dmg} 🔮`, '#e879f9');
      if (core.hp === 0) {
        core.alive = false;
        eng.ui?.onActionLog?.(`💥 Lõi Hộ Vệ (${core.x + 1},${core.y + 1}) đã vỡ!`);
      }
      this.renderHud(eng);
      return true;
    },
    damageBoss(eng, rawDmg, mode = 'STANDARD') {
      const b = eng.boss;
      if (!b || !b.alive || rawDmg <= 0) return false;
      const remTurn = Math.max(0, b.turnCap - b.turnDmgTaken);
      if (remTurn <= 0) {
        eng.ui?.showFloatFx?.(b.x, b.y, '🛡️ Trần 18% lượt!', '#38bdf8');
        return false;
      }
      let eff = Math.max(1, Math.round(rawDmg));
      const cores = this.activeCores(eng);
      if (cores.length > 0) eff = Math.max(1, Math.ceil(eff * 0.3));
      const actual = Math.min(eff, b.hitCap, remTurn);
      b.hp = Math.max(0, b.hp - actual);
      b.turnDmgTaken += actual;
      const tag = actual < eff ? ' (Cap)' : '';
      eng.ui?.showFloatFx?.(b.x, b.y, `-${actual}${tag} 👹`, '#fb7185');
      if (b.phase === 1 && b.hp > 0 && b.hp <= b.maxHp * 0.5) {
        this.enterPhase2(eng);
      }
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
      eng.ui?.onActionLog?.(`👿 PHA 2 CUỒNG NỘ! Boss triệu hồi 4 Lõi Hộ Vệ (${coreHp} HP) — giảm 70% sát thương!`);
      eng.ui?.showFloatFx?.(b.x, b.y, '👿 PHASE 2!', '#e879f9');
    },
    rollIntent(eng) {
      const b = eng.boss;
      if (!b || !b.alive) return;
      const allies = eng.players.filter(p => p.alive);
      const target = allies[Math.floor(Math.random() * allies.length)] || { x: 2, y: 2 };
      const sc = b.dmgScale || 1;
      const p2Mult = b.phase === 2 ? 1.2 : 1.0;
      const patterns = [
        () => {
          const cells = [];
          for (let i = 0; i < 5; i++) {
            cells.push({ x: target.x, y: i });
            if (i !== target.x) cells.push({ x: i, y: target.y });
          }
          return { name: 'Chữ Thập Hủy Diệt', dmg: Math.round(95 * sc * p2Mult), cells };
        },
        () => {
          const cells = [];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = target.x + dx, ny = target.y + dy;
            if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) cells.push({ x: nx, y: ny });
          }
          return { name: 'Vụ Nổ Trọng Lực 3×3', dmg: Math.round(135 * sc * p2Mult), cells };
        },
        () => {
          const cells = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            if ((x + y) % 2 === (eng.round % 2)) cells.push({ x, y });
          }
          return { name: 'Bão Bàn Cờ', dmg: Math.round(115 * sc * p2Mult), cells };
        }
      ];
      b.intent = patterns[Math.floor(Math.random() * patterns.length)]();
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
        eng.ui?.onActionLog?.(`🚑 ${p.name} đã Gục Ngã! Đứng cạnh hoặc hồi máu để cứu trong 3 vòng!`);
      }
    },
    checkRevives(eng) {
      const downedList = eng.players.filter(p => p.downed && !p.alive);
      if (!downedList.length) return;
      const living = eng.players.filter(p => p.alive);
      downedList.forEach(d => {
        const rescuer = living.find(a => Math.abs(a.x - d.x) + Math.abs(a.y - d.y) <= 1);
        if (rescuer) {
          d.downed = false;
          d.downedTimer = 0;
          d.alive = true;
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
        eng.ui?.onActionLog?.(`👹 Boss tung chiêu [${b.intent.name}] (${b.intent.dmg} ST)!`);
        for (const c of b.intent.cells) {
          const ally = eng.players.find(p => p.alive && p.x === c.x && p.y === c.y);
          if (ally) this.damageAlly(eng, ally, b.intent.dmg);
          const card = eng.board[c.y]?.[c.x]?.card;
          if (card) eng.board[c.y][c.x].card = null;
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
      const warnTxt = b.intent ? `⚠️ ${b.intent.name} (${b.intent.dmg} ST)` : '';
      hud.innerHTML = `
        <div class="bh-top">
          <span>👹 ${b.name} • Pha ${b.phase} (${bossDiff})</span>
          <span>${b.hp} / ${b.maxHp} HP</span>
        </div>
        <div class="bh-bar"><div class="bh-fill" style="width:${pct}%"></div></div>
        <div class="bh-cap"><div class="bh-cap-fill" style="width:${capPct}%"></div></div>
        <div class="bh-sub">
          <span>${warnTxt}</span>
          <span>${cores > 0 ? `🔮 ${cores} Lõi (-70% ST)` : `🛡️ Trần: ${b.turnDmgTaken}/${b.turnCap} (Max ${b.hitCap}/hit)`}</span>
        </div>`;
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
    if (p?.isBoss) return BossRaid.damageBoss(this, rawDmg, mode);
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
        BossRaid.init(eng);
        if (typeof drawAll === 'function') drawAll();
      }
    }, 60);
  });
})();
