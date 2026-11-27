const GRID_SIZE = 5, MAX_CHAIN_DEPTH = 10;
const PLAYER_PRESETS = [
  { id: 0, name: 'P1', color: '#ef4444', symbol: '▲' },
  { id: 1, name: 'P2', color: '#3b82f6', symbol: '◆' },
  { id: 2, name: 'P3', color: '#10b981', symbol: '●' },
  { id: 3, name: 'P4', color: '#f59e0b', symbol: '★' }
];

function getTargetCells(ox, oy, pattern, board = null) {
  const cells = [];
  const add = (x, y) => {
    if (x >= 0 && x < 5 && y >= 0 && y < 5 && !cells.some(c => c.x === x && c.y === y)) cells.push({ x, y });
  };
  if (pattern === 'SELF') add(ox, oy);
  else if (pattern === 'CROSS_1') [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
  else if (pattern === 'RING_1') for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) if (dx!==0||dy!==0) add(ox+dx, oy+dy);
  else if (pattern === 'KNIGHT') [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
  else if (pattern === 'LINE_H3') [-1,0,1].forEach(dx => add(ox+dx, oy));
  else if (pattern === 'LINE_V3') [-1,0,1].forEach(dy => add(ox, oy+dy));
  else if (pattern === 'CORNERS') [[0,0],[4,0],[0,4],[4,4]].forEach(([x,y]) => add(x, y));
  else if (pattern === 'RANDOM_3') {
    let guard = 0;
    while (cells.length < 3 && guard++ < 40) add(Math.floor(Math.random()*5), Math.floor(Math.random()*5));
  }
  else if (pattern === 'ROW_COL') for (let i=0; i<5; i++) { add(i, oy); add(ox, i); }
  else if (pattern === 'BOX_3x3') for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) add(ox+dx, oy+dy);
  else if (pattern === 'FULL_5x5') for (let y=0; y<5; y++) for (let x=0; x<5; x++) add(x, y);
  else if (pattern === 'DIAGONALS') for (let i=0; i<5; i++) { add(i, i); add(i, 4-i); }
  else if (pattern === 'CENTER') add(2, 2);
  else if (pattern === 'EDGES_ALL') for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (x===0||x===4||y===0||y===4) add(x, y);
  else if (pattern === 'ODD_CELLS' || pattern === 'EVEN_CELLS') {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (((x+y)%2===1) === (pattern==='ODD_CELLS')) add(x, y);
  } else if ((pattern === 'OCCUPIED_CELLS' || pattern === 'EMPTY_CELLS') && board) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (Boolean(board[y][x].card) === (pattern==='OCCUPIED_CELLS')) add(x, y);
  }
  return cells;
}

class VexgridEngine {
  constructor(pCount = 2, ui = {}, botCount = 0, cfg = {}) {
    this.playerCount = Math.min(Math.max(pCount, 2), 4);
    const bots = Math.min(Math.max(botCount, 0), this.playerCount - 1);
    const baseHp = Math.max(50, parseInt(cfg.maxHp) || 500);
    const startHand = Math.max(1, parseInt(cfg.startHand) || 10);
    this.drawPerRound = Math.max(0, parseInt(cfg.drawPerRound) ?? 2);
    this.maxHand = Math.max(startHand, parseInt(cfg.maxHand) || 15);
    this.baseMaxCardsPerTurn = Math.max(1, parseInt(cfg.maxCardsPerTurn) || 2);
    this.eventInterval = parseInt(cfg.eventInterval) ?? 3;

    this.ui = ui; this.round = 1; this.turnIndex = 0;
    this.cardsPlayedThisTurn = 0; this.bonusPlayThisRound = 0;
    this.overclockMult = 1; this.activeEvent = null;
    this.hazardCells = []; this.riftCells = [];
    this.isResolving = false; this.isBotActing = false; this.gameOver = false;
    this.board = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => ({ x, y, card: null, dmgBuff: 0, noDurLoss: false })));
    this.players = [];
    const coords = [];
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) coords.push({ x, y });
    coords.sort(() => Math.random() - 0.5);
    for (let i=0; i<this.playerCount; i++) {
      const isBot = i >= 1 && i <= bots;
      const preset = PLAYER_PRESETS[i];
      const p = {
        ...preset, isBot,
        name: isBot ? `Bot ${i + 1}` : (bots > 0 ? 'Bạn' : preset.name),
        hp: baseHp, maxHp: baseHp, shield: 0, aegis: 0, alive: true,
        x: coords[i].x, y: coords[i].y, movesLeft: 0, moveType: 'STEP', hand: []
      };
      this.drawCards(p, startHand);
      this.players.push(p);
    }
  }
  get maxCardsPerTurn() { return this.baseMaxCardsPerTurn + this.bonusPlayThisRound; }
  rollCard() {
    const w = c => RARITY_META[c.rarity].weight * (['DASH','TELEPORT_STEP'].includes(c.effect?.type) ? 0.35 : 1);
    const total = CARD_REGISTRY.reduce((s, c) => s + w(c), 0);
    let r = Math.random() * total;
    for (const c of CARD_REGISTRY) { r -= w(c); if (r <= 0) return { ...c, uid: Math.random().toString(36).slice(2, 9) }; }
    return { ...CARD_REGISTRY[0], uid: Math.random().toString(36).slice(2, 9) };
  }
  drawCards(p, n) { for (let i=0; i<n; i++) if (p.hand.length < this.maxHand) p.hand.push(this.rollCard()); }
  get currentPlayer() { return this.players[this.turnIndex]; }
  get isBusy() { return this.isResolving || this.isBotActing || this.currentPlayer?.isBot; }
  getValidMoves(p = this.currentPlayer) {
    if (!p || !p.alive || p.movesLeft <= 0 || this.isResolving || this.gameOver) return [];
    const res = [];
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
      if (this.players.some(o => o.alive && o.x === x && o.y === y)) continue;
      if (p.moveType === 'TELEPORT' || (Math.abs(x - p.x) + Math.abs(y - p.y) === 1)) res.push({ x, y });
    }
    return res;
  }
  movePlayer(x, y) {
    const p = this.currentPlayer;
    if (!this.getValidMoves(p).some(m => m.x === x && m.y === y)) return false;
    p.x = x; p.y = y; p.movesLeft--;
    this.ui.render?.();
    this.checkAutoEndTurn();
    return true;
  }
  canPlaceCard(x, y) {
    return !this.isResolving && !this.gameOver && this.cardsPlayedThisTurn < this.maxCardsPerTurn && !this.board[y][x].card;
  }
  checkAutoEndTurn() {
    const p = this.currentPlayer;
    if (this.gameOver || this.isResolving || this.isBotActing || !p || p.isBot) return;
    const outOfCards = this.cardsPlayedThisTurn >= this.maxCardsPerTurn;
    const outOfMoves = (p.movesLeft || 0) <= 0 || this.getValidMoves(p).length === 0;
    if (outOfCards && outOfMoves) {
      this.ui.onBotStatus?.('⏭ Hết lượt đặt thẻ — Tự động qua lượt...');
      setTimeout(() => {
        if (!this.gameOver && !this.isResolving && !this.isBotActing && this.currentPlayer?.id === p.id) {
          this.endTurn();
        }
      }, 450);
    }
  }
  async placeCard(idx, x, y) {
    const p = this.currentPlayer;
    if (!this.canPlaceCard(x, y) || !p.hand[idx]) return false;
    const card = p.hand.splice(idx, 1)[0];
    Object.assign(card, { ownerId: p.id, x, y });
    this.board[y][x].card = card;
    this.cardsPlayedThisTurn++;
    this.ui.render?.();
    this.isResolving = true;
    const trig = card.trigger === 'ON_PLACE' ? [card] : [];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
      const nx = x+dx, ny = y+dy;
      if (nx>=0 && nx<5 && ny>=0 && ny<5) {
        const adj = this.board[ny][nx].card;
        if (adj && adj.trigger === 'ON_ADJACENT' && adj.durability > 0) trig.push(adj);
      }
    });
    if (trig.length) await this.resolveBatch(trig, 1);
    this.isResolving = false;
    this.ui.render?.();
    this.checkAutoEndTurn();
    return true;
  }
  async endTurn() {
    if (this.isResolving || this.gameOver) return;
    this.isResolving = true;
    this.cardsPlayedThisTurn = 0;

    let nextIdx = this.turnIndex + 1;
    while (nextIdx < this.playerCount && !this.players[nextIdx].alive) nextIdx++;

    if (nextIdx >= this.playerCount) {
      const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
      const list = [];
      for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
        const c = this.board[y][x].card;
        if (c && c.trigger === 'ON_TURN_END' && c.durability > 0) list.push(c);
      }
      if (list.length) {
        this.ui.onBotStatus?.('⚡ Hết vòng — Kích hoạt toàn bộ thẻ trên sân!');
        await this.resolveBatch(list, 1);
      }
      if (!this.gameOver && typeof VexgridEvents !== 'undefined') {
        await VexgridEvents.triggerRoundEnd(this);
        this.checkEnd(aliveBefore);
      }
      // Sự kiện chỉ kéo dài 1 vòng (khi tất cả người chơi đều đã qua lượt thì biến mất)
      this.bonusPlayThisRound = 0;
      this.overclockMult = 1;
      this.activeEvent = null;
      this.hazardCells = [];
      this.riftCells = [];
      if (typeof VexgridEvents !== 'undefined') {
        if ('current' in VexgridEvents) VexgridEvents.current = null;
        if ('roundsLeft' in VexgridEvents) VexgridEvents.roundsLeft = 0;
      }
      if (!this.gameOver) {
        this.round++;
        this.players.forEach(p => { if (p.alive) this.drawCards(p, this.drawPerRound); });
        let firstAlive = 0;
        while (firstAlive < this.playerCount && !this.players[firstAlive].alive) firstAlive++;
        this.turnIndex = firstAlive;
        if (typeof VexgridEvents !== 'undefined') {
          await VexgridEvents.triggerRoundStart(this);
          this.checkEnd(this.players.filter(p => p.alive).map(p => p.id));
        }
      }
    } else {
      this.turnIndex = nextIdx;
    }

    this.isResolving = false;
    this.ui.render?.();
    if (!this.gameOver && this.currentPlayer.isBot && typeof VexgridBot !== 'undefined') {
      VexgridBot.runTurn(this);
    }
  }
  applyDamageHit(p, rawDmg, mode = 'STANDARD') {
    if (!p.alive || rawDmg <= 0) return false;
    if (p.aegis > 0) { p.aegis--; return true; }
    if (mode === 'TRUE') {
      p.hp = Math.max(0, p.hp - rawDmg);
    } else if (mode === 'SHATTER') {
      const sHit = Math.min(p.shield, rawDmg * 2);
      p.shield -= sHit;
      const rem = rawDmg - Math.floor(sHit / 2);
      if (rem > 0) p.hp = Math.max(0, p.hp - rem);
    } else {
      let dmg = rawDmg;
      const abs = Math.min(p.shield, dmg);
      p.shield -= abs; dmg -= abs;
      if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
    }
    if (p.hp === 0) p.alive = false;
    return true;
  }
  async resolveBatch(cards, depth, opts = {}) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
    if (depth === 1) {
      for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
        this.board[y][x].dmgBuff = 0;
        this.board[y][x].noDurLoss = false;
      }
    }
    const mult = (this.overclockMult || 1) * (opts.scale || 1);

    for (const tier of [1, 2, 3]) {
      const group = cards.filter(c => c.priority === tier && c.durability > 0);
      for (const c of group) {
        if (this.gameOver || c.durability <= 0) continue;
        const cx = c.x, cy = c.y;
        if (!this.board[cy][cx].card || this.board[cy][cx].card.uid !== c.uid) continue;

        const targets = getTargetCells(cx, cy, c.pattern, this.board);
        await this.ui.highlightActiveZone?.(targets, [{ x: cx, y: cy }]);

        const keepDur = opts.freeDur || this.board[cy][cx].noDurLoss;
        if (!keepDur && c.durability !== Infinity && --c.durability <= 0) this.board[cy][cx].card = null;

        const tp = c.effect.type;
        const val = Math.round((c.effect.value || 0) * mult);
        const buff = this.board[cy][cx].dmgBuff || 0;
        const owner = this.players.find(pl => pl.id === c.ownerId);

        if (tp === 'SHIELD') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) p.shield += val; });
        } else if (tp === 'HEAL') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) p.hp = Math.min(p.maxHp, p.hp + val); });
        } else if (tp === 'SHIELD_HEAL') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; p.hp = Math.min(p.maxHp, p.hp + val); } });
        } else if (tp === 'AEGIS') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) p.aegis += (c.effect.value || 1); });
        } else if (tp === 'AEGIS_SHIELD') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); p.shield += (c.effect.shield || 50); } });
        } else if (tp === 'BUFF_DMG') {
          targets.forEach(t => { this.board[t.y][t.x].dmgBuff += val; });
        } else if (tp === 'PRESERVE_ZONE') {
          targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; });
        } else if (tp === 'ETERNAL_CORE') {
          targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; this.board[t.y][t.x].dmgBuff += val; });
        } else if (tp === 'RECHARGE') {
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.durability !== Infinity && tc.durability > 0) tc.durability += (c.effect.value || 1);
          });
        } else if (tp === 'SIPHON_DUR') {
          const near = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity);
          if (near.length >= 2) {
            const c1 = this.board[near[0].y][near[0].x].card, c2 = this.board[near[1].y][near[1].x].card;
            c1.durability--; c2.durability += 2;
            if (c1.durability <= 0) this.board[near[0].y][near[0].x].card = null;
          }
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (owner && owner.alive) { owner.movesLeft += (c.effect.value || 1); owner.moveType = tp === 'TELEPORT_STEP' ? 'TELEPORT' : 'STEP'; }
        } else if (tp === 'DURABILITY_DRAIN') {
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.durability !== Infinity && tc.durability > 0) {
              tc.durability -= (c.effect.value || 1);
              if (tc.durability <= 0) this.board[t.y][t.x].card = null;
            }
          });
        } else if (tp === 'DRAW' || tp === 'DRAW_PLAY' || tp === 'FILL_HAND') {
          if (owner && owner.alive) {
            this.drawCards(owner, tp === 'FILL_HAND' ? this.maxHand : (c.effect.value || 1));
            if (c.effect.extraPlay) this.bonusPlayThisRound += c.effect.extraPlay;
          }
        } else if (tp === 'MILL_DRAW') {
          this.players.forEach(p => {
            if (p.alive && p.id !== c.ownerId && targets.some(t => t.x === p.x && t.y === p.y)) {
              for (let k=0; k<(c.effect.value||2); k++) if (p.hand.length) p.hand.splice(Math.floor(Math.random()*p.hand.length), 1);
            }
          });
          if (owner && owner.alive) this.drawCards(owner, c.effect.value || 2);
        } else if (tp === 'DESTROY_ONE' || tp === 'DESTROY_ALL' || tp === 'EAT_CARDS_HEAL' || tp === 'CLEANSE_SHIELD' || tp === 'SALVAGE_DRAW') {
          let pool = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          if (tp === 'DESTROY_ONE' && pool.length) pool = [pool[Math.floor(Math.random()*pool.length)]];
          pool.forEach(t => { this.board[t.y][t.x].card = null; });
          if (owner && owner.alive && pool.length) {
            if (tp === 'EAT_CARDS_HEAL') owner.hp = Math.min(owner.maxHp, owner.hp + pool.length * val);
            else if (tp === 'CLEANSE_SHIELD') owner.shield += pool.length * val;
            else if (tp === 'SALVAGE_DRAW') this.drawCards(owner, pool.length);
          }
        } else if (tp === 'DUEL_DESTROY') {
          const eC = [], mC = [];
          for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
            const tc = this.board[y][x].card;
            if (tc && tc.uid !== c.uid) (tc.ownerId === c.ownerId ? mC : eC).push({x,y});
          }
          if (eC.length) { const p1 = eC[Math.floor(Math.random()*eC.length)]; this.board[p1.y][p1.x].card = null; }
          if (mC.length) { const p2 = mC[Math.floor(Math.random()*mC.length)]; this.board[p2.y][p2.x].card = null; }
        } else if (tp === 'SWAP_MIRROR') {
          const ay = cy > 0 ? cy - 1 : cy + 1;
          const mx = 4 - cx, my = 4 - ay;
          const tmp = this.board[ay][cx].card;
          this.board[ay][cx].card = this.board[my][mx].card;
          this.board[my][mx].card = tmp;
          if (this.board[ay][cx].card) Object.assign(this.board[ay][cx].card, { x: cx, y: ay });
          if (this.board[my][mx].card) Object.assign(this.board[my][mx].card, { x: mx, y: my });
        } else if (tp === 'SHUFFLE_ZONE' || tp === 'SWAP_RANDOM_BOARD') {
          const cells = tp === 'SWAP_RANDOM_BOARD' ? getTargetCells(2, 2, 'FULL_5x5') : targets.filter(t => !(t.x===cx&&t.y===cy));
          const listC = cells.map(t => this.board[t.y][t.x].card);
          listC.sort(() => Math.random() - 0.5);
          cells.forEach((t, i) => {
            this.board[t.y][t.x].card = listC[i];
            if (listC[i]) Object.assign(listC[i], { x: t.x, y: t.y });
          });
        } else if (tp === 'DROP_ON_ENEMY') {
          const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          const enemy = this.players.find(p => p.alive && p.id !== c.ownerId);
          if (cands.length && enemy && !this.board[enemy.y][enemy.x].card) {
            const pick = cands[0];
            const moved = this.board[pick.y][pick.x].card;
            this.board[pick.y][pick.x].card = null;
            this.board[enemy.y][enemy.x].card = moved;
            Object.assign(moved, { x: enemy.x, y: enemy.y });
          }
        } else if (tp === 'ROTATE_3x3') {
          const ring = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
            .map(([dx,dy]) => ({ x: cx+dx, y: cy+dy }))
            .filter(p => p.x>=0 && p.x<5 && p.y>=0 && p.y<5);
          if (ring.length > 1) {
            const cardsRing = ring.map(p => this.board[p.y][p.x].card);
            ring.forEach((p, i) => {
              const prev = cardsRing[(i - 1 + ring.length) % ring.length];
              this.board[p.y][p.x].card = prev;
              if (prev) Object.assign(prev, { x: p.x, y: p.y });
            });
          }
        } else if (tp === 'MIRROR_BOARD') {
          for (let y=0; y<5; y++) {
            for (let x=0; x<2; x++) {
              const tmp = this.board[y][x].card;
              this.board[y][x].card = this.board[y][4-x].card;
              this.board[y][4-x].card = tmp;
              if (this.board[y][x].card) this.board[y][x].card.x = x;
              if (this.board[y][4-x].card) this.board[y][4-x].card.x = 4-x;
            }
          }
          this.players.forEach(p => { if (p.alive) p.x = 4 - p.x; });
        } else if (tp === 'WARP_TO_BUFF' && owner && owner.alive) {
          for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
            const tc = this.board[y][x].card;
            if (tc && ['SHIELD','HEAL','SHIELD_HEAL','AEGIS','AEGIS_SHIELD'].includes(tc.effect.type) && !this.players.some(o=>o.alive&&o.x===x&&o.y===y)) {
              owner.x = x; owner.y = y; break;
            }
          }
        } else if (tp === 'TRIGGER_CELLS' || tp === 'ECHO_CAST' || tp === 'DOUBLE_ECHO') {
          const chainNext = [];
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0 && !chainNext.some(x => x.uid === tc.uid)) chainNext.push(tc);
          });
          this.ui.render?.();
          if (chainNext.length) {
            await this.resolveBatch(chainNext, depth + 1, { freeDur: tp !== 'TRIGGER_CELLS', scale: c.effect.value || 1 });
            if (tp === 'DOUBLE_ECHO') await this.resolveBatch(chainNext, depth + 2, { freeDur: false, scale: 1 });
          }
          continue;
        } else if (tier === 3) {
          const hitIds = [];
          if (tp === 'CRUSH_COL') {
            targets.forEach(t => { if (!(t.x===cx&&t.y===cy)) this.board[t.y][t.x].card = null; });
          } else if (tp === 'MIRROR_STRIKE') {
            const mx = 4 - cx, my = 4 - cy;
            this.board[my][mx].card = null;
            await this.ui.highlightActiveZone?.([{ x: mx, y: my }], [{ x: cx, y: cy }]);
            this.players.forEach(p => {
              if (p.alive && p.x === mx && p.y === my) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD'); }
            });
          } else if (tp === 'APOCALYPSE') {
            const countByOwner = new Map();
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
              const tc = this.board[y][x].card;
              if (tc) {
                countByOwner.set(tc.ownerId, (countByOwner.get(tc.ownerId) || 0) + 1);
                this.board[y][x].card = null;
              }
            }
            this.players.forEach(p => {
              const cnt = countByOwner.get(p.id) || 0;
              if (p.alive && cnt > 0) { hitIds.push(p.id); this.applyDamageHit(p, cnt * val, 'TRUE'); }
            });
          } else if (tp === 'MULTI_HIT') {
            const hits = c.effect.hits || 3;
            const mode = c.effect.pierce ? 'TRUE' : 'STANDARD';
            for (let h = 0; h < hits; h++) {
              let anyHit = false;
              this.players.forEach(p => {
                if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) {
                  anyHit = true;
                  if (!hitIds.includes(p.id)) hitIds.push(p.id);
                  this.applyDamageHit(p, val + (h === 0 ? buff : 0), mode);
                }
              });
              this.ui.render?.();
              if (anyHit) await new Promise(r => setTimeout(r, 140));
            }
          } else if (tp === 'CONSUME_BLAST') {
            const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
            if (cands.length) {
              const pick = cands[Math.floor(Math.random()*cands.length)];
              this.board[pick.y][pick.x].card = null;
              this.players.forEach(p => {
                if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD'); }
              });
            }
          } else {
            if (tp === 'VOID_LIBRARY' && owner && owner.alive) this.drawCards(owner, c.effect.draw || 3);
            this.players.forEach(p => {
              if (!p.alive || !targets.some(t => t.x === p.x && t.y === p.y)) return;
              if (['DRAIN', 'SHIELD_BURN', 'SELF_DMG_NUKE', 'VOID_LIBRARY'].includes(tp) && p.id === c.ownerId) return;
              hitIds.push(p.id);

              if (tp === 'DAMAGE' || tp === 'CRUSH_COL' || tp === 'SELF_DMG_NUKE') this.applyDamageHit(p, val + buff, 'STANDARD');
              else if (tp === 'PIERCE') this.applyDamageHit(p, val + buff, 'TRUE');
              else if (tp === 'SHATTER') this.applyDamageHit(p, val + buff, 'SHATTER');
              else if (tp === 'PERCENT_DMG') this.applyDamageHit(p, Math.max(1, Math.round(p.maxHp * (val / 100))) + buff, 'TRUE');
              else if (tp === 'HAND_NUKE') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'STANDARD');
              else if (tp === 'VOID_LIBRARY') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'TRUE');
              else if (tp === 'HIT_DRAW') {
                this.applyDamageHit(p, val + buff, 'STANDARD');
                if (owner && owner.alive) this.drawCards(owner, c.effect.draw || 2);
              } else if (tp === 'DRAIN') {
                const before = p.hp + p.shield;
                this.applyDamageHit(p, val + buff, 'STANDARD');
                const dealt = Math.max(0, before - (p.hp + p.shield));
                if (owner && owner.alive && dealt > 0) owner.hp = Math.min(owner.maxHp, owner.hp + dealt);
              } else if (tp === 'SHIELD_BURN') {
                const burned = p.shield; p.shield = 0;
                this.applyDamageHit(p, Math.round(burned * (c.effect.value || 1.5)) + buff, 'TRUE');
              } else if (tp === 'KNOCKBACK' || tp === 'PULL') {
                this.applyDamageHit(p, val + buff, 'STANDARD');
                if (p.alive) {
                  const dx = tp === 'KNOCKBACK' ? Math.sign(p.x - cx) : Math.sign(cx - p.x);
                  const dy = tp === 'KNOCKBACK' ? Math.sign(p.y - cy) : Math.sign(cy - p.y);
                  const nx = p.x + dx, ny = p.y + dy;
                  if ((dx !== 0 || dy !== 0) && nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !this.players.some(o => o.alive && o.x === nx && o.y === ny)) {
                    p.x = nx; p.y = ny;
                  }
                }
              }
            });
            if (tp === 'SELF_DMG_NUKE' && owner && owner.alive) {
              this.applyDamageHit(owner, c.effect.selfDmg || 60, 'TRUE');
              if (!hitIds.includes(owner.id)) hitIds.push(owner.id);
            }
          }
          this.ui.render?.();
          if (hitIds.length) await this.ui.shakePlayers?.(hitIds);
          else await new Promise(r => setTimeout(r, 150));
          this.checkEnd(aliveBefore);
          continue;
        }
        this.ui.render?.();
      }
    }
  }
  checkEnd(aliveBefore) {
    if (this.gameOver) return;
    const aliveNow = this.players.filter(p => p.alive);
    if (aliveNow.length === 1) { this.gameOver = true; this.ui.onGameOver?.({ type: 'WIN', winners: [aliveNow[0]] }); }
    else if (aliveNow.length === 0) { this.gameOver = true; this.ui.onGameOver?.({ type: 'DRAW', winners: this.players.filter(p => aliveBefore.includes(p.id)) }); }
  }
}
