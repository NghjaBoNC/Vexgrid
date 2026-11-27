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
    this.board = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => ({ x, y, card: null, dmgBuff: 0 })));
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
        hp: baseHp, maxHp: baseHp, shield: 0, alive: true,
        x: coords[i].x, y: coords[i].y, movesLeft: 0, moveType: 'STEP', hand: []
      };
      this.drawCards(p, startHand);
      this.players.push(p);
    }
  }
  get maxCardsPerTurn() { return this.baseMaxCardsPerTurn + this.bonusPlayThisRound; }
  rollCard() {
    const total = CARD_REGISTRY.reduce((s, c) => s + RARITY_META[c.rarity].weight, 0);
    let r = Math.random() * total;
    for (const c of CARD_REGISTRY) { r -= RARITY_META[c.rarity].weight; if (r <= 0) return { ...c, uid: Math.random().toString(36).slice(2, 9) }; }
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
    return true;
  }
  canPlaceCard(x, y) {
    return !this.isResolving && !this.gameOver && this.cardsPlayedThisTurn < this.maxCardsPerTurn && !this.board[y][x].card;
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
  applyStandardHit(p, rawDmg) {
    let dmg = rawDmg;
    const abs = Math.min(p.shield, dmg);
    p.shield -= abs; dmg -= abs;
    if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
    if (p.hp === 0) p.alive = false;
  }
  async resolveBatch(cards, depth) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
    if (depth === 1) {
      for (let y=0; y<5; y++) for (let x=0; x<5; x++) this.board[y][x].dmgBuff = 0;
    }
    const mult = this.overclockMult || 1;

    for (const tier of [1, 2, 3]) {
      const group = cards.filter(c => c.priority === tier && c.durability > 0);
      for (const c of group) {
        if (this.gameOver || c.durability <= 0) continue;
        const targets = getTargetCells(c.x, c.y, c.pattern, this.board);
        await this.ui.highlightActiveZone?.(targets, [{ x: c.x, y: c.y }]);
        if (c.durability !== Infinity && --c.durability <= 0) this.board[c.y][c.x].card = null;
        const tp = c.effect.type;
        const val = Math.round((c.effect.value || 0) * mult);
        const buff = this.board[c.y][c.x].dmgBuff || 0;
        const owner = this.players.find(pl => pl.id === c.ownerId);

        if (tp === 'SHIELD') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) p.shield += val; });
        } else if (tp === 'HEAL') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) p.hp = Math.min(p.maxHp, p.hp + val); });
        } else if (tp === 'SHIELD_HEAL') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; p.hp = Math.min(p.maxHp, p.hp + val); } });
        } else if (tp === 'BUFF_DMG') {
          targets.forEach(t => { this.board[t.y][t.x].dmgBuff += val; });
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (owner && owner.alive) { owner.movesLeft += (c.effect.value || 1); owner.moveType = tp === 'TELEPORT_STEP' ? 'TELEPORT' : 'STEP'; }
        } else if (tp === 'DURABILITY_DRAIN') {
          targets.forEach(t => {
            if (t.x === c.x && t.y === c.y) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.durability !== Infinity && tc.durability > 0) {
              tc.durability -= (c.effect.value || 1);
              if (tc.durability <= 0) this.board[t.y][t.x].card = null;
            }
          });
        } else if (tp === 'TRIGGER_CELLS') {
          const chainNext = [];
          targets.forEach(t => {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0 && !chainNext.some(x => x.uid === tc.uid)) chainNext.push(tc);
          });
          this.ui.render?.();
          if (chainNext.length) await this.resolveBatch(chainNext, depth + 1);
          continue;
        } else if (tier === 3) {
          const hitIds = [];
          this.players.forEach(p => {
            if (!p.alive || !targets.some(t => t.x === p.x && t.y === p.y)) return;
            if ((tp === 'DRAIN' || tp === 'SHIELD_BURN' || tp === 'SELF_DMG_NUKE') && p.id === c.ownerId) return;
            hitIds.push(p.id);

            if (tp === 'DAMAGE') this.applyStandardHit(p, val + buff);
            else if (tp === 'PIERCE') { p.hp = Math.max(0, p.hp - (val + buff)); if (p.hp === 0) p.alive = false; }
            else if (tp === 'SHATTER') {
              const total = val + buff;
              const sHit = Math.min(p.shield, total * 2);
              p.shield -= sHit;
              const rem = total - Math.floor(sHit / 2);
              if (rem > 0) p.hp = Math.max(0, p.hp - rem);
              if (p.hp === 0) p.alive = false;
            } else if (tp === 'PERCENT_DMG') {
              const dmg = Math.max(1, Math.round(p.maxHp * (val / 100))) + buff;
              p.hp = Math.max(0, p.hp - dmg);
              if (p.hp === 0) p.alive = false;
            } else if (tp === 'DRAIN') {
              const before = p.hp + p.shield;
              this.applyStandardHit(p, val + buff);
              const dealt = Math.max(0, before - (p.hp + p.shield));
              if (owner && owner.alive && dealt > 0) owner.hp = Math.min(owner.maxHp, owner.hp + dealt);
            } else if (tp === 'SHIELD_BURN') {
              const burned = p.shield;
              p.shield = 0;
              const dmg = Math.round(burned * (c.effect.value || 1.5)) + buff;
              if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
              if (p.hp === 0) p.alive = false;
            } else if (tp === 'SELF_DMG_NUKE') {
              this.applyStandardHit(p, val + buff);
            } else if (tp === 'KNOCKBACK' || tp === 'PULL') {
              this.applyStandardHit(p, val + buff);
              if (p.alive) {
                const dx = tp === 'KNOCKBACK' ? Math.sign(p.x - c.x) : Math.sign(c.x - p.x);
                const dy = tp === 'KNOCKBACK' ? Math.sign(p.y - c.y) : Math.sign(c.y - p.y);
                const nx = p.x + dx, ny = p.y + dy;
                if ((dx !== 0 || dy !== 0) && nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !this.players.some(o => o.alive && o.x === nx && o.y === ny)) {
                  p.x = nx; p.y = ny;
                }
              }
            }
          });
          if (tp === 'SELF_DMG_NUKE' && owner && owner.alive) {
            const sDmg = c.effect.selfDmg || 60;
            owner.hp = Math.max(0, owner.hp - sDmg);
            if (owner.hp === 0) owner.alive = false;
            if (!hitIds.includes(owner.id)) hitIds.push(owner.id);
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
