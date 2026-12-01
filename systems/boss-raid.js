(() => {
  const qs = new URLSearchParams(location.search);
  window.isVexEnemy = (e, src, tgt) => {
    if (!tgt || !tgt.alive) return false;
    if (!window.__vxBossActive) return !src || tgt.id !== src.id;
    return !!(src && (src.isBoss || src.isBossCore)) !== !!(tgt.isBoss || tgt.isBossCore);
  };
  const isBossMode = qs.get('boss') === '1';
  window.__vxBossActive = isBossMode;
  if (!isBossMode) return;

  const DIFF_MULT = { EASY: 0.9, NORMAL: 1.4, HARD: 2.5, NIGHTMARE: 4.2 };
  const DIFF_DMG  = { EASY: 0.7, NORMAL: 0.9, HARD: 1.05, NIGHTMARE: 1.25 };
  const bossDiff = (qs.get('bdiff') || localStorage.getItem('vx_boss_diff') || 'NORMAL').toUpperCase();
  const getChargeTurns = () => (bossDiff === 'HARD' || bossDiff === 'NIGHTMARE') ? 1 : 2;
  const getComboCycle = () => bossDiff === 'NORMAL' ? 3 : (bossDiff === 'HARD' ? 6 : (bossDiff === 'NIGHTMARE' ? 5 : 0));

  const st = document.createElement('style');
  st.textContent = `
body.boss-mode .main{height:100dvh;max-height:100dvh;justify-content:space-between}
body.boss-mode .hand{position:relative;padding-top:10px!important;padding-bottom:6px!important;align-items:center}
body.boss-mode #pBar,body.boss-mode .p-list,body.boss-mode .players{display:flex!important;flex-direction:row!important;gap:5px!important}
body.boss-mode #pBar>*,body.boss-mode .p-list>*,body.boss-mode .players>*{flex:1;min-width:0;margin:0!important}
.cell.boss-warn{background:rgba(239,68,68,.24)!important;border:2px solid #ef4444!important;box-shadow:inset 0 0 12px rgba(239,68,68,.8)!important}
.boss-bang{position:absolute;top:2px;left:2px;z-index:28;background:#dc2626;color:#fff;font:900 9px/1 sans-serif;padding:2px 4px;border-radius:4px;border:1px solid #fecaca;pointer-events:none}
.boss-wrap{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:34;width:54px;height:58px;pointer-events:none;display:flex;align-items:center;justify-content:center}
.boss-ring2{position:absolute;inset:0;padding:2.5px;clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:#fb7185;filter:drop-shadow(0 0 8px rgba(244,63,94,.9))}
.boss-ring2-in,.boss-ring1-in{width:100%;height:100%;background:#070a12;clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)}
.boss-ring1{position:absolute;inset:4.5px;padding:2.5px;clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:#f43f5e}
.boss-wrap.p2 .boss-ring1{background:#e879f9;filter:drop-shadow(0 0 10px rgba(232,121,249,.95))}
.boss-hex{position:absolute;inset:9px;padding:2.5px;clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:conic-gradient(#f43f5e var(--hp-deg,360deg),#334155 0)}
.boss-wrap.p2 .boss-hex{background:conic-gradient(#e879f9 var(--hp-deg,360deg),#334155 0)}
.boss-hex-in{width:100%;height:100%;clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:radial-gradient(circle at 35% 25%,#3b0a18,#070a12 86%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fda4af}
.boss-wrap.p2 .boss-hex-in{background:radial-gradient(circle at 35% 25%,#2e1065,#070a12 86%);color:#f5d0fe}
.boss-svg{width:15px;height:15px;margin-bottom:1px}
.boss-hex b{font:900 8px/1 monospace;color:#fff;text-shadow:0 1px 3px #000}
.boss-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:32;width:34px;height:34px;padding:2px;pointer-events:none;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);background:#c084fc}
.boss-core-in{width:100%;height:100%;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);background:#140926;display:flex;align-items:center;justify-content:center}
.boss-core b{font:900 7.5px/1 monospace;color:#f5d0fe}
.revive-beacon{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:37;width:34px;height:34px;border-radius:50%;background:rgba(6,78,59,.92);border:2px solid #34d399;display:flex;align-items:center;justify-content:center;pointer-events:none}
.revive-cnt{position:absolute;bottom:-3px;right:-3px;background:#059669;color:#fff;font:900 8.5px/1 monospace;padding:1.5px 4px;border-radius:999px;border:1px solid #a7f3d0}
.hand.vx-wait .h-card{filter:brightness(.42) saturate(.75);pointer-events:none}
.hand.vx-downed{overflow:hidden!important;touch-action:none!important}
.hand.vx-downed .h-card{filter:brightness(.2) grayscale(.9);pointer-events:none}
#vxDownedMask{position:absolute;inset:4px 8px;z-index:50;border-radius:12px;background:rgba(7,10,18,.84);border:1.5px solid #10b981;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px;color:#ecfdf5}
.death-boom{position:absolute;top:50%;left:50%;width:24px;height:24px;border-radius:50%;border:3px solid #f43f5e;transform:translate(-50%,-50%) scale(.4);z-index:99;pointer-events:none;animation:boomExpand .65s ease-out forwards}
@keyframes boomExpand{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(3.2)}}
#vxKillToast{position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:1100;background:#450a0a;border:1.5px solid #f43f5e;color:#fecdd3;padding:8px 16px;border-radius:999px;font:900 13px sans-serif;pointer-events:none;white-space:nowrap}
#vxBossHud{position:relative;overflow:hidden;background:linear-gradient(90deg,#2a0a14,#111827 55%,#0c192c);border:1px solid #f43f5e;border-radius:8px;padding:4px 8px 6px;margin-bottom:4px;color:#f8fafc;font-family:system-ui,sans-serif}
.bh-row{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:10px;font-weight:900;white-space:nowrap}
.bh-tag{font-size:9px;font-weight:800;color:#7dd3fc;background:rgba(14,165,233,.14);border:1px solid rgba(56,189,248,.35);padding:1px 5px;border-radius:999px;flex-shrink:0}
.bh-tag.p2{color:#f5d0fe;background:rgba(192,132,252,.18);border-color:#c084fc}
.bh-tracks{position:absolute;left:0;right:0;bottom:0;height:3.5px;background:#090d16;display:flex;flex-direction:column}
.bh-hp{height:2px;background:linear-gradient(90deg,#f43f5e,#fb923c);transition:width .25s}
.bh-cap{height:1.5px;background:#38bdf8;transition:width .2s}`;
  document.head.appendChild(st);

  function getCleanPlayers(eng) {
    const src = Array.isArray(eng?._origPlayers) ? eng._origPlayers : (eng?.players || []);
    return src.filter(p => p && !p.isBoss && !p.isBossCore);
  }
  function repaint() {
    if (typeof eng !== 'undefined' && eng?.players) { eng.players = getCleanPlayers(eng); eng._origPlayers = null; }
    if (typeof drawAll === 'function') drawAll();
  }
  function syncEntityProps(ent, idx) {
    if (!ent) return ent;
    Object.assign(ent, { id: idx, hand: [], shield: 0, aegis: 0, cores: [], isBot: true });
    return ent;
  }
  function buildTargetList(eng, baseList) {
    const list = (Array.isArray(baseList) ? baseList : getCleanPlayers(eng)).filter(p => p && !p.isBoss && !p.isBossCore);
    if (eng?.boss?.alive) list.push(syncEntityProps(eng.boss, list.length));
    for (const c of BossRaid.activeCores(eng)) list.push(syncEntityProps(c, list.length));
    return list;
  }
  function computeBossStats(eng) {
    const c = (typeof loadVexConfig === 'function') ? loadVexConfig() : {};
    const P = Math.max(1, eng.playerCount || getCleanPlayers(eng).length);
    const HP = Math.max(50, parseInt(c.maxHp) || 500);
    const D = Math.max(1, parseInt(c.drawPerRound) || 2);
    const L = Math.max(5, parseInt(c.maxHand) || 15);
    const C = Math.max(1, parseInt(c.maxCardsPerTurn) || 2);
    const M = Math.pow(HP / 500, 0.35) * Math.pow(D / 2, 0.25) * Math.pow(L / 15, 0.1) * Math.pow(C / 2, 0.5);
    const maxHp = Math.max(300, Math.round(800 * P * M * (DIFF_MULT[bossDiff] || 2.0)));
    return {
      maxHp,
      hitCap: Math.max(1, Math.floor(maxHp * 0.12)),
      turnCap: Math.max(1, Math.floor(maxHp * 0.25)),
      dmgScale: Math.pow(HP / 500, 0.8) * (DIFF_DMG[bossDiff] || 1.15)
    };
  }

  window.BossRaid = {
    diff: bossDiff,
    getLocalPlayer(eng) {
      const real = getCleanPlayers(eng);
      if (!real.length) return null;
      if (eng.isOnline) return real[eng.myPlayerIdx] || real[0];
      const humans = real.filter(p => !p.isBot);
      if (humans.length === 1) return humans[0];
      if (eng.currentPlayer && !eng.currentPlayer.isBot && !eng.currentPlayer.isBoss && !eng.currentPlayer.isBossCore) return eng.currentPlayer;
      return humans.find(p => p.alive) || humans[0] || real[0];
    },
    init(eng) {
      if (!eng || eng.boss) return;
      document.body.classList.add('boss-mode');
      const real = getCleanPlayers(eng);
      eng.players = real; eng.playerCount = real.length;
      const s = computeBossStats(eng);
      eng.boss = syncEntityProps({
        isBoss: true, name: 'CHÚA TỂ HƯ KHÔNG', color: '#f43f5e', symbol: '👹',
        alive: true, x: 2, y: 2, hp: s.maxHp, maxHp: s.maxHp,
        hitCap: s.hitCap, turnCap: s.turnCap, turnDmgTaken: 0,
        dmgScale: s.dmgScale, phase: 1, charge: getChargeTurns(), atkCount: 0, intent: null
      }, real.length);
      eng.bossCores = [];
      real.forEach((p, idx) => { if (p.x === 2 && p.y === 2) { p.x = idx % 5; p.y = 4; } });
      this.rollIntent(eng);
      this.renderHud(eng);
    },
    finishMatch(eng, isWin, title, sub) {
      if (eng.gameOver) return;
      eng.gameOver = true; eng.isResolving = false; eng.isBotActing = false;
      repaint();
      const wObj = isWin ? { name: 'Đội Chiến Thắng', color: '#10b981', symbol: '🏆' } : { name: eng.boss?.name || 'Chúa Tể Hư Không', color: '#e11d48', symbol: '👹' };
      eng.ui?.onGameOver?.({ type: 'WIN', winners: [wObj] });
      const mt = document.getElementById('mTitle'), ms = document.getElementById('mSub');
      if (mt) mt.textContent = title;
      if (ms) ms.textContent = sub;
    },
    resetTurnCap(eng) { if (eng?.boss) { eng.boss.turnDmgTaken = 0; this.renderHud(eng); } },
    activeCores(eng) { return (eng?.bossCores || []).filter(c => c.alive && c.hp > 0); },
    damageCore(eng, core, rawDmg) {
      if (!core.alive || rawDmg <= 0) return false;
      const dmg = Math.max(1, Math.round(rawDmg));
      core.hp = Math.max(0, core.hp - dmg);
      eng.ui?.showFloatFx?.(core.x, core.y, `-${dmg} 💠`, '#e879f9');
      if (core.hp === 0) { core.alive = false; eng.ui?.onActionLog?.(`💥 Lõi Hộ Vệ (${core.x + 1},${core.y + 1}) đã vỡ!`); }
      this.renderHud(eng);
      return true;
    },
    damageBoss(eng, rawDmg) {
      const b = eng.boss;
      if (!b || !b.alive || rawDmg <= 0) return false;
      const remTurn = Math.max(0, b.turnCap - b.turnDmgTaken);
      if (remTurn <= 0) { eng.ui?.showFloatFx?.(b.x, b.y, '🛡️ Trần 25% lượt!', '#38bdf8'); return false; }
      let eff = Math.max(1, Math.round(rawDmg));
      b.vuln = Math.min(20, (b.vuln || 0) + 1);
      eff = Math.round(eff * (1 + b.vuln * 0.05));
      if (this.activeCores(eng).length > 0) eff = Math.max(1, Math.ceil(eff * 0.5));
      const actual = Math.min(eff, b.hitCap, remTurn);
      b.hp = Math.max(0, b.hp - actual);
      b.turnDmgTaken += actual;
      eng.ui?.showFloatFx?.(b.x, b.y, `-${actual}${actual < eff ? ' (Cap)' : ''} 👹`, '#fb7185');
      if (b.phase === 1 && b.hp > 0 && b.hp <= b.maxHp * 0.5) this.enterPhase2(eng);
      this.renderHud(eng);
      if (b.hp === 0) {
        b.alive = false;
        this.finishMatch(eng, true, '🏆 CHIẾN THẮNG BOSS!', `Đã hạ gục ${b.name} (${bossDiff})!`);
      }
      return true;
    },
    enterPhase2(eng) {
      const b = eng.boss;
      b.phase = 2;
      const real = getCleanPlayers(eng);
      const coreHp = Math.max(250, Math.round(b.maxHp * 0.12));
      const corners = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 4 }, { x: 4, y: 4 }];
      eng.bossCores = corners.map((pt, i) => syncEntityProps({
        isBossCore: true, name: 'Lõi Hộ Vệ', color: '#c084fc', symbol: '💠',
        alive: true, x: pt.x, y: pt.y, hp: coreHp, maxHp: coreHp
      }, real.length + 1 + i));
      eng.ui?.onActionLog?.(`💥 PHA 2 CUỒNG NỘ! Triệu hồi 4 Lõi (${coreHp} HP) giảm 70% ST!`);
      eng.ui?.showFloatFx?.(b.x, b.y, '💥 VỠ GIÁP NGOÀI!', '#e879f9');
    },
    rollIntent(eng) {
      const b = eng.boss;
      if (!b || !b.alive) return;
      b.charge = getChargeTurns();
      const allies = getCleanPlayers(eng).filter(p => p.alive);
      const target = allies[Math.floor(Math.random() * allies.length)] || { x: 2, y: 2 };
      const sc = b.dmgScale || 1, p2 = b.phase === 2 ? 1.2 : 1.0;
      const patterns = [
        () => {
          const cells = [];
          for (let i = 0; i < 5; i++) { cells.push({ x: target.x, y: i }); if (i !== target.x) cells.push({ x: i, y: target.y }); }
          return { name: 'Chữ Thập Mục Tiêu', dmg: Math.round(95 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = target.x + dx, ny = target.y + dy;
            if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) cells.push({ x: nx, y: ny });
          }
          return { name: 'Trọng Lực 3×3', dmg: Math.round(130 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2 === (eng.round % 2)) cells.push({ x, y });
          return { name: 'Bão Bàn Cờ', dmg: Math.round(110 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let i = 0; i < 5; i++) { cells.push({ x: b.x, y: i }); if (i !== b.x) cells.push({ x: i, y: b.y }); }
          return { name: 'Trục Hủy Diệt (Hàng/Cột)', dmg: Math.round(115 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (x === y || x + y === 4) cells.push({ x, y });
          return { name: 'Chữ X Tận Thế (2 Chéo)', dmg: Math.round(120 * sc * p2), cells };
        },
        () => {
          const cells = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (x === 0 || x === 4 || y === 0 || y === 4) cells.push({ x, y });
          return { name: 'Vòng Vây Viền Ngoài', dmg: Math.round(105 * sc * p2), cells };
        },
        () => {
          const all = [];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) all.push({ x, y });
          all.sort(() => Math.random() - 0.5);
          return { name: 'Mưa Thiên Thạch (12 Ô)', dmg: Math.round(95 * sc * p2), cells: all.slice(0, 12) };
        }
      ];
      b.intent = patterns[Math.floor(Math.random() * patterns.length)]();
      eng.ui?.onActionLog?.(`⚠️ Boss khóa [${b.intent.name}] (${b.intent.dmg} ST) — Nổ sau ${b.charge} vòng!`);
    },
    triggerDeathFx(eng, p) {
      const board = document.getElementById('board');
      const cell = board?.children?.[p.y * 5 + p.x];
      if (cell) { const boom = document.createElement('div'); boom.className = 'death-boom'; cell.appendChild(boom); setTimeout(() => boom.remove(), 700); }
      eng.ui?.showFloatFx?.(p.x, p.y, '💀 TỬ TRẬN!', '#f43f5e');
      eng.ui?.onActionLog?.(`💀 ${p.name} đã tử trận hoàn toàn!`);
      let toast = document.getElementById('vxKillToast');
      if (toast) toast.remove();
      toast = document.createElement('div'); toast.id = 'vxKillToast'; toast.textContent = `💥 ${p.name} ĐÃ TỬ TRẬN!`;
      document.body.appendChild(toast); setTimeout(() => toast.remove(), 2400);
    },
    damageAlly(eng, p, rawDmg, mode = 'STANDARD') {
      if (!p?.alive || rawDmg <= 0) return false;
      const real = getCleanPlayers(eng);
      const ok = eng.applyDamageHit(p, rawDmg, mode, eng.boss, false);
      if (ok && p.hp === 0) {
        p.alive = false;
        if (real.some(a => a.id !== p.id && (a.alive || a.downed))) {
          p.downed = true; p.downedTimer = 3;
          eng.ui?.onActionLog?.(`🚑 ${p.name} Gục Ngã! Đứng cạnh hoặc hồi máu để cứu (3 vòng)!`);
        } else { p.downed = false; this.triggerDeathFx(eng, p); }
      }
      return ok;
    },
    checkRevives(eng) {
      const real = getCleanPlayers(eng);
      const downedList = real.filter(p => p.downed && !p.alive);
      if (!downedList.length) return;
      const living = real.filter(p => p.alive);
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
    knockbackAll(eng) {
      const b = eng.boss, real = getCleanPlayers(eng);
      real.forEach(p => {
        if (!p.alive) return;
        let dx = Math.sign(p.x - b.x), dy = Math.sign(p.y - b.y);
        if (dx === 0 && dy === 0) dx = 1;
        const nx = Math.max(0, Math.min(4, p.x + dx)), ny = Math.max(0, Math.min(4, p.y + dy));
        const blocked = (nx === b.x && ny === b.y) || this.activeCores(eng).some(c => c.x === nx && c.y === ny) || real.some(o => o.id !== p.id && (o.alive || o.downed) && o.x === nx && o.y === ny);
        if (!blocked && (nx !== p.x || ny !== p.y)) {
          p.x = nx; p.y = ny;
          eng.ui?.showFloatFx?.(nx, ny, '💨 Bị đẩy lùi!', '#38bdf8');
        }
      });
    },
    async executePercentVolley(eng, hits, pct, label) {
      eng.ui?.onActionLog?.(label);
      for (let h = 0; h < hits; h++) {
        getCleanPlayers(eng).forEach(p => {
          if (p.alive) this.damageAlly(eng, p, Math.max(1, Math.round(p.maxHp * pct)), 'TRUE');
        });
        repaint();
        if (h < hits - 1) await new Promise(r => setTimeout(r, 150));
      }
    },
    async executeBossTurn(eng) {
      const b = eng.boss;
      if (!b || !b.alive || eng.gameOver) return;
      const real = getCleanPlayers(eng);
      b.charge = (b.charge ?? getChargeTurns()) - 1;
      if (b.charge > 0) {
        eng.ui?.onActionLog?.(`⏳ Boss tụ lực [${b.intent?.name}] — Nổ sau ${b.charge} vòng!`);
      } else {
        b.atkCount = (b.atkCount || 0) + 1;
        if (b.intent) {
          eng.ui?.onActionLog?.(`💥 Đòn #${b.atkCount}: Boss kích nổ [${b.intent.name}] (${b.intent.dmg} ST)!`);
          for (const c of b.intent.cells) {
            const ally = real.find(p => p.alive && p.x === c.x && p.y === c.y);
            if (ally) this.damageAlly(eng, ally, b.intent.dmg, 'STANDARD');
            const bc = eng.board[c.y]?.[c.x]?.card; if (bc) { bc.durability = (bc.durability || 1) - 1; if (bc.durability <= 0) eng.board[c.y][c.x].card = null; }
          }
        }
        if (bossDiff === 'NORMAL' && b.atkCount >= 3) {
          await this.executePercentVolley(eng, 1, 0.03, '⚡ [Đòn Thứ 3] Gây thêm 3% máu tối đa toàn đội!');
          b.atkCount = 0;
        } else if (bossDiff === 'HARD') {
          if (b.atkCount === 3) await this.executePercentVolley(eng, 2, 0.05, '🔥 [Đòn Thứ 3] Liên kích 2×5% máu tối đa!');
          else if (b.atkCount >= 6) {
            await this.executePercentVolley(eng, 1, 0.08, '💀 [Đòn Thứ 6] Quét 8% máu tối đa toàn sân!');
            b.atkCount = 0;
          }
        } else if (bossDiff === 'NIGHTMARE') {
          if (b.atkCount === 2 || b.atkCount === 4) {
            await this.executePercentVolley(eng, 3, 0.04, `🩸 [Đòn Thứ ${b.atkCount}] Liên kích 3×4% máu tối đa!`);
          } else if (b.atkCount >= 5) {
            await this.executePercentVolley(eng, 1, 0.12, '🌌 [ĐẠI DIỆT VONG #5] 12% máu tối đa toàn sân + Đẩy lùi!');
            this.knockbackAll(eng);
            b.atkCount = 0;
          }
        }
        const free = [];
        for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
          if (!real.some(p => (p.alive || p.downed) && p.x === x && p.y === y)) free.push({ x, y });
        }
        if (free.length) { const pick = free[Math.floor(Math.random() * free.length)]; b.x = pick.x; b.y = pick.y; }
        const ter = eng.board[b.y]?.[b.x]?.terrain;
        if (ter && ['LAVA', 'CURSED'].includes(ter.type)) eng.board[b.y][b.x].terrain = null;
        this.rollIntent(eng);
      }
      real.forEach(p => {
        if (p.downed && !p.alive) {
          p.downedTimer = (p.downedTimer || 1) - 1;
          if (p.downedTimer <= 0) { p.downed = false; this.triggerDeathFx(eng, p); }
        }
      });
      this.renderHud(eng);
      repaint();
      if (real.every(p => !p.alive && !p.downed)) {
        this.finishMatch(eng, false, '💀 THẤT BẠI!', 'Toàn đội đã gục ngã trước Chúa Tể Hư Không!');
      }
    },
    syncDownedHand(eng) {
      const handEl = document.getElementById('hand');
      if (!handEl || !eng?.players) return;
      const me = this.getLocalPlayer(eng);
      if (!me) return;
      let mask = document.getElementById('vxDownedMask');
      if (me.downed && !me.alive) {
        handEl.classList.remove('vx-wait'); handEl.classList.add('vx-downed'); handEl.scrollLeft = 0;
        if (!mask) { mask = document.createElement('div'); mask.id = 'vxDownedMask'; handEl.appendChild(mask); }
        mask.innerHTML = `<div style="font:900 13px sans-serif;color:#34d399">🚑 BẠN ĐÃ GỤC NGÃ (Còn ${me.downedTimer} vòng)</div><div style="font-size:11px;color:#cbd5e1;margin-top:3px">Chờ đồng đội đứng cạnh hoặc dùng thẻ hồi máu để cứu!</div>`;
      } else {
        handEl.classList.remove('vx-downed');
        if (mask) mask.remove();
        handEl.classList.toggle('vx-wait', !!(me.alive && eng.currentPlayer && eng.currentPlayer.id !== me.id));
      }
    },
    renderHud(eng) {
      const b = eng?.boss;
      if (!b) return;
      this.syncDownedHand(eng);
      let hud = document.getElementById('vxBossHud');
      const board = document.getElementById('board');
      if (!hud && board?.parentElement) { hud = document.createElement('div'); hud.id = 'vxBossHud'; board.parentElement.insertBefore(hud, board); }
      if (!hud) return;
      const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      const capPct = Math.max(0, Math.min(100, (b.turnDmgTaken / b.turnCap) * 100));
      const cores = this.activeCores(eng).length;
      const cyc = getComboCycle();
      const atkTxt = cyc > 0 ? ` • ⚔️${b.atkCount || 0}/${cyc}` : '';
      const badge = cores > 0
        ? `<span class="bh-tag p2">💠${cores} Lõi (-50%)${atkTxt}</span>`
        : `<span class="bh-tag">⏳${b.charge}v${atkTxt} • Trần ${b.turnDmgTaken}/${b.turnCap}</span>`;
      hud.innerHTML = `<div class="bh-row"><span>👹 P${b.phase} (${bossDiff}) • <b style="color:#fda4af">${b.hp}/${b.maxHp}</b></span>${badge}</div><div class="bh-tracks"><div class="bh-hp" style="width:${pct}%"></div><div class="bh-cap" style="width:${capPct}%"></div></div>`;
    },
    renderCellOverlay(x, y, cd, eng, hitSet) {
      let out = '';
      const b = eng.boss;
      if (b?.alive && b.intent?.cells?.some(c => c.x === x && c.y === y)) out += `<span class="boss-bang">!${b.charge}</span>`;
      if (b?.alive && b.x === x && b.y === y) {
        const deg = Math.round(Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100)) * 3.6);
        const svg = '<svg class="boss-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polygon points="4,15 6,7 10,11 12,5 14,11 18,7 20,15"/><line x1="5" y1="18" x2="19" y2="18"/></svg>';
        const outer = b.phase === 1 ? '<div class="boss-ring2"><div class="boss-ring2-in"></div></div>' : '';
        out += `<div class="boss-wrap ${b.phase === 2 ? 'p2' : ''}">${outer}<div class="boss-ring1"><div class="boss-ring1-in"></div></div><div class="boss-hex" style="--hp-deg:${deg}deg"><div class="boss-hex-in">${svg}<b>${b.hp}</b></div></div></div>`;
      }
      const core = (eng.bossCores || []).find(c => c.alive && c.x === x && c.y === y);
      if (core) out += `<div class="boss-core"><div class="boss-core-in"><b>${core.hp}</b></div></div>`;
      const dwn = getCleanPlayers(eng).find(p => p.downed && !p.alive && p.x === x && p.y === y);
      if (dwn) {
        const revSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#10b981" stroke="#ecfdf5" stroke-width="1.6"><path d="M12 21s-7-4.6-9.2-9C1.1 8.5 3.4 5 6.8 5c2 0 3.7 1.1 5.2 2.8C13.5 6.1 15.2 5 17.2 5c3.4 0 5.7 3.5 4 7-2.2 4.4-9.2 9-9.2 9z"/><path d="M12 9.5v5M9.5 12h5" stroke="#064e3b" stroke-width="2.2" stroke-linecap="round"/></svg>';
        out += `<div style="opacity:.45">${window.renderHexPawn(dwn, cd, eng, hitSet)}</div><div class="revive-beacon">${revSvg}<span class="revive-cnt">${dwn.downedTimer}</span></div>`;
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
      if (core) { eng.ui?.onActionLog?.(`💠 Lõi Hộ Vệ (${core.hp}/${core.maxHp} HP): Giúp Boss giảm 70% sát thương!`); return true; }
      if (b.intent?.cells?.some(c => c.x === x && c.y === y)) {
        eng.ui?.onActionLog?.(`⚠️ [${b.intent.name}] (${b.intent.dmg} ST): Kích nổ sau ${b.charge} vòng!`);
        return true;
      }
      return false;
    }
  };

  const _place = VexgridEngine.prototype.placeCard;
  VexgridEngine.prototype.placeCard = async function(idx, x, y) {
    this.players = getCleanPlayers(this); BossRaid.resetTurnCap(this);
    try {
      const ok = await _place.apply(this, arguments);
      if (ok) {
        getCleanPlayers(this).forEach(p => { if (p.downed && !p.alive && p.hp > 0) { p.downed = false; p.alive = true; } });
        BossRaid.checkRevives(this); BossRaid.syncDownedHand(this); repaint();
      }
      return ok;
    } finally { this.players = getCleanPlayers(this); this.isResolving = false; }
  };
  const _move = VexgridEngine.prototype.movePlayer;
  VexgridEngine.prototype.movePlayer = function(x, y) {
    this.players = getCleanPlayers(this);
    const ok = _move.apply(this, arguments);
    if (ok) { BossRaid.checkRevives(this); repaint(); }
    return ok;
  };
  const _end = VexgridEngine.prototype.endTurn;
  VexgridEngine.prototype.endTurn = async function() {
    this.players = getCleanPlayers(this); this._origPlayers = null; this.playerCount = this.players.length;
    if (this.isResolving || this.gameOver) return;
    if (this.players.every(p => !p.alive && !p.downed)) { BossRaid.finishMatch(this, false, '💀 THẤT BẠI!', 'Toàn đội đã gục ngã!'); return; }
    let nextIdx = this.turnIndex + 1;
    while (nextIdx < this.playerCount && !this.players[nextIdx]?.alive) nextIdx++;
    const isRoundEnd = nextIdx >= this.playerCount;
    try {
      const res = await _end.apply(this, arguments);
      this.players = getCleanPlayers(this);
      if (isRoundEnd && !this.gameOver) await BossRaid.executeBossTurn(this);
      BossRaid.resetTurnCap(this); BossRaid.syncDownedHand(this); repaint();
      if (!this.gameOver && this.currentPlayer && !this.currentPlayer.alive && this.players.some(p => p.alive)) {
        if (!this.isOnline || this.myPlayerIdx === this.turnIndex) {
          const skipDead = () => {
            if (this.gameOver || !this.currentPlayer || this.currentPlayer.alive) return;
            if (window.isVexCoreDraftPending?.(this)) { setTimeout(skipDead, 250); return; }
            this.endTurn();
          };
          setTimeout(skipDead, 320);
        }
      }
      return res;
    } finally { this.players = getCleanPlayers(this); this.isResolving = false; repaint(); }
  };
  const _hit = VexgridEngine.prototype.applyDamageHit;
  VexgridEngine.prototype.applyDamageHit = function(p, rawDmg, mode = 'STANDARD', attacker, isThorns) {
    if (!window.__vxBossActive) return _hit.apply(this, arguments);
    if (p && !p.isBoss && !p.isBossCore) {
      const caster = attacker || this.currentPlayer;
      if (caster && !caster.isBoss && !caster.isBossCore && caster.id !== p.id) return false;
    }
    if (p?.isBoss) {
      const dmg = (!isThorns && window.applyVexOffensiveCores) ? window.applyVexOffensiveCores(this, p, rawDmg, attacker) : rawDmg;
      return BossRaid.damageBoss(this, dmg);
    }
    if (p?.isBossCore) {
      const dmg = (!isThorns && window.applyVexOffensiveCores) ? window.applyVexOffensiveCores(this, p, rawDmg, attacker) : rawDmg;
      return BossRaid.damageCore(this, p, dmg);
    }
    return _hit.apply(this, arguments);
  };
  const _rb = VexgridEngine.prototype.resolveBatch;
  VexgridEngine.prototype.resolveBatch = async function(cards, depth, opts, visited) {
    if (!window.__vxBossActive || !this.boss) return _rb.apply(this, arguments);
    const cleanOrig = getCleanPlayers(this);
    this.players = buildTargetList(this, cleanOrig);
    try { return await _rb.apply(this, arguments); }
    finally {
      this.players = cleanOrig; syncEntityProps(this.boss, cleanOrig.length);
      if ((depth || 1) <= 1) this.isResolving = false;
    }
  };
  VexgridEngine.prototype.checkEnd = function() {
    const real = getCleanPlayers(this);
    if (this.boss && this.boss.hp <= 0) BossRaid.finishMatch(this, true, '🏆 CHIẾN THẮNG BOSS!', 'Boss đã bị tiêu diệt!');
    else if (real.every(p => !p.alive && !p.downed)) BossRaid.finishMatch(this, false, '💀 THẤT BẠI!', 'Toàn đội đã gục ngã!');
  };

  function bootBossRaid() {
    if (typeof VexgridBot !== 'undefined' && !VexgridBot.__bossPatched) {
      VexgridBot.__bossPatched = true;
      const _score = VexgridBot.scoreCardAt.bind(VexgridBot);
      VexgridBot.scoreCardAt = function(e, bot, card, x, y, diff) {
        if (!window.__vxBossActive || !e?.boss) return _score(e, bot, card, x, y, diff);
        const cleanOrig = getCleanPlayers(e); e.players = buildTargetList(e, cleanOrig);
        try { return _score(e, bot, card, x, y, diff); } finally { e.players = cleanOrig; }
      };
    }
    if (typeof eng !== 'undefined' && !eng.boss) {
      if (eng.ui?.render && !eng.ui.__bossRenderPatched) {
        eng.ui.__bossRenderPatched = true;
        const _uiRender = eng.ui.render.bind(eng.ui);
        eng.ui.render = function() {
          if (!window.__vxBossActive) return _uiRender();
          const saved = eng.players; eng.players = getCleanPlayers(eng);
          try { return _uiRender(); } finally { eng.players = saved; }
        };
      }
      const _gp = window.getPreviewInfo;
      if (typeof _gp === 'function') {
        window.getPreviewInfo = function(card, ax, ay, board, players, ownerId) {
          if (!window.__vxBossActive || !eng?.boss) return _gp.apply(this, arguments);
          return _gp.call(this, card, ax, ay, board, buildTargetList(eng, players), ownerId);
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
      BossRaid.init(eng); repaint();
    }
  }
  window.addEventListener('DOMContentLoaded', bootBossRaid);
  setTimeout(bootBossRaid, 0);
})();
