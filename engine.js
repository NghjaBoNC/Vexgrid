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
  constructor(pCount = 2, ui = {}, botCount = 0) {
    this.playerCount = Math.min(Math.max(pCount, 2), 4);
    const bots = Math.min(Math.max(botCount, 0), this.playerCount - 1);
    this.ui = ui; this.round = 1; this.turnIndex = 0;
    this.cardsPlayedThisTurn = 0; this.maxCardsPerTurn = 2;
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
        hp: 100, maxHp: 100, shield: 0, alive: true, x: coords[i].x, y: coords[i].y, hand: []
      };
      this.drawCards(p, 6);
      this.players.push(p);
    }
  }
  rollCard() {
    const total = CARD_REGISTRY.reduce((s, c) => s + RARITY_META[c.rarity].weight, 0);
    let r = Math.random() * total;
    for (const c of CARD_REGISTRY) { r -= RARITY_META[c.rarity].weight; if (r <= 0) return { ...c, uid: Math.random().toString(36).slice(2, 9) }; }
    return { ...CARD_REGISTRY[0], uid: Math.random().toString(36).slice(2, 9) };
  }
  drawCards(p, n) { for (let i=0; i<n; i++) if (p.hand.length < 10) p.hand.push(this.rollCard()); }
  get currentPlayer() { return this.players[this.turnIndex]; }
  get isBusy() { return this.isResolving || this.isBotActing || this.currentPlayer?.isBot; }
  canPlaceCard(x, y) {
    return !this.isResolving && !this.gameOver && this.cardsPlayedThisTurn < 2 && !this.board[y][x].card;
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
    const list = [];
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
      const c = this.board[y][x].card;
      if (c && c.trigger === 'ON_TURN_END' && c.durability > 0) list.push(c);
    }
    if (list.length) await this.resolveBatch(list, 1);
    if (!this.gameOver) {
      this.cardsPlayedThisTurn = 0;
      let loop = 0;
      do {
        this.turnIndex++;
        if (this.turnIndex >= this.playerCount) {
          this.turnIndex = 0; this.round++;
          this.players.forEach(p => { if (p.alive) this.drawCards(p, 1); });
        }
        loop++;
      } while (!this.players[this.turnIndex].alive && loop <= this.playerCount);
    }
    this.isResolving = false;
    this.ui.render?.();
    if (!this.gameOver && this.currentPlayer.isBot && typeof VexgridBot !== 'undefined') {
      VexgridBot.runTurn(this);
    }
  }
  async resolveBatch(cards, depth) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) this.board[y][x].dmgBuff = 0;

    for (const tier of [1, 2]) {
      const group = cards.filter(c => c.priority === tier && c.durability > 0);
      if (!group.length) continue;
      const zone = [], chainNext = [], mShield = new Map(), mHeal = new Map(), mBuff = new Map();
      const sources = group.map(c => ({ x: c.x, y: c.y }));
      for (const c of group) {
        getTargetCells(c.x, c.y, c.pattern, this.board).forEach(t => {
          if (!zone.some(z => z.x === t.x && z.y === t.y)) zone.push(t);
          const k = `${t.x},${t.y}`;
          if (c.effect.type === 'SHIELD') mShield.set(k, Math.max(mShield.get(k)||0, c.effect.value));
          else if (c.effect.type === 'HEAL') mHeal.set(k, Math.max(mHeal.get(k)||0, c.effect.value));
          else if (c.effect.type === 'BUFF_DMG') mBuff.set(k, Math.max(mBuff.get(k)||0, c.effect.value));
          else if (c.effect.type === 'TRIGGER_CELLS') {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0 && !chainNext.some(x => x.uid === tc.uid)) chainNext.push(tc);
          }
        });
      }
      await this.ui.highlightActiveZone?.(zone, sources);
      for (const c of group) {
        if (c.durability !== Infinity && --c.durability <= 0) this.board[c.y][c.x].card = null;
      }
      mBuff.forEach((v, k) => { const [x,y] = k.split(',').map(Number); this.board[y][x].dmgBuff = Math.max(this.board[y][x].dmgBuff, v); });
      this.players.forEach(p => {
        if (!p.alive) return;
        const k = `${p.x},${p.y}`;
        if (mShield.has(k)) p.shield = Math.max(p.shield, mShield.get(k));
        if (mHeal.has(k)) p.hp = Math.min(p.maxHp, p.hp + mHeal.get(k));
      });
      this.ui.render?.();
      if (chainNext.length) await this.resolveBatch(chainNext, depth + 1);
    }

    const attacks = cards.filter(c => c.priority === 3 && c.durability > 0);
    for (const c of attacks) {
      if (this.gameOver || c.durability <= 0) continue;
      const targets = getTargetCells(c.x, c.y, c.pattern, this.board);
      const totalDmg = c.effect.value + (this.board[c.y][c.x].dmgBuff || 0);
      await this.ui.highlightActiveZone?.(targets, [{ x: c.x, y: c.y }]);
      if (c.durability !== Infinity && --c.durability <= 0) this.board[c.y][c.x].card = null;

      const hitIds = [];
      this.players.forEach(p => {
        if (!p.alive) return;
        if (targets.some(t => t.x === p.x && t.y === p.y)) {
          let dmg = totalDmg;
          const abs = Math.min(p.shield, dmg);
          p.shield -= abs; dmg -= abs;
          if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
          hitIds.push(p.id);
          if (p.hp === 0) p.alive = false;
        }
      });
      this.ui.render?.();
      if (hitIds.length) await this.ui.shakePlayers?.(hitIds);
      else await new Promise(r => setTimeout(r, 150));
      this.checkEnd(aliveBefore);
    }
  }
  checkEnd(aliveBefore) {
    if (this.gameOver) return;
    const aliveNow = this.players.filter(p => p.alive);
    if (aliveNow.length === 1) { this.gameOver = true; this.ui.onGameOver?.({ type: 'WIN', winners: [aliveNow[0]] }); }
    else if (aliveNow.length === 0) { this.gameOver = true; this.ui.onGameOver?.({ type: 'DRAW', winners: this.players.filter(p => aliveBefore.includes(p.id)) }); }
  }
}
