window.vxGetSymbol = function(name, av, isBot, idx = 0) {
  if (isBot) return ['⚙️', '🦾', '👾', '💠'][idx % 4];
  if (av && String(av).trim()) return String(av).trim();
  const clean = String(name || 'P').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  const caps = clean.replace(/[^A-ZÀ-Ỹ]/g, '');
  if (caps.length >= 2) return caps.slice(0, 2);
  return clean.slice(0, 2).toUpperCase() || 'P1';
};
const GRID_SIZE = 5, MAX_CHAIN_DEPTH = 10;
const PLAYER_PRESETS = [
  { id: 0, name: 'P1', color: '#ef4444', symbol: '▲' },
  { id: 1, name: 'P2', color: '#3b82f6', symbol: '◆' },
  { id: 2, name: 'P3', color: '#10b981', symbol: '●' },
  { id: 3, name: 'P4', color: '#f59e0b', symbol: '★' }
];

function getTargetCells(ox, oy, pattern, board = null) {
  const cells = [];
  const p = String(pattern || '').toUpperCase().trim();
  const add = (x, y) => {
    if (x >= 0 && x < 5 && y >= 0 && y < 5 && !cells.some(c => c.x === x && c.y === y)) cells.push({ x, y });
  };
  if (['SELF', 'SINGLE', 'CENTER_SELF', 'TARGET'].includes(p)) add(ox, oy);
  else if (['CROSS_1', 'PLUS_1', 'ADJACENT_4', 'ORTHOGONAL', 'CROSS', 'ADJACENT'].includes(p)) {
    [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
  } else if (['CROSS_2', 'BIG_CROSS', 'PLUS_2', 'PLUS_5'].includes(p)) {
    for (let d = -2; d <= 2; d++) { add(ox+d, oy); add(ox, oy+d); }
  } else if (['RING_1', 'SURROUND', 'AROUND', 'ADJACENT_8', 'RING', 'OUTER_3X3'].includes(p)) {
    for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) if (dx!==0||dy!==0) add(ox+dx, oy+dy);
  } else if (['BOX_3X3', 'SQUARE_3X3', 'AREA_3X3', 'GRID_3X3', '3X3'].includes(p)) {
    for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) add(ox+dx, oy+dy);
  } else if (['KNIGHT', 'KNIGHT_L', 'KNIGHT_JUMP', 'L_JUMP', 'L_SHAPE', 'HORSE'].includes(p)) {
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
  } else if (['LINE_H3', 'H3', 'HORIZ_3', 'LINE_H', 'ARC_3'].includes(p)) {
    [-1,0,1].forEach(dx => add(ox+dx, oy));
  } else if (['LINE_V3', 'V3', 'VERT_3', 'LINE_V'].includes(p)) {
    [-1,0,1].forEach(dy => add(ox, oy+dy));
  } else if (['ROW', 'FULL_ROW', 'HORIZ_5', 'ROW_5', 'LINE_H5', 'HORIZONTAL'].includes(p)) {
    for (let i=0; i<5; i++) add(i, oy);
  } else if (['COL', 'FULL_COL', 'VERT_5', 'COL_5', 'LINE_V5', 'VERTICAL'].includes(p)) {
    for (let i=0; i<5; i++) add(ox, i);
  } else if (['ROW_COL', 'CROSS_FULL', 'PLUS_FULL', 'LASER_CROSS', 'FULL_CROSS'].includes(p)) {
    for (let i=0; i<5; i++) { add(i, oy); add(ox, i); }
  } else if (['DIAGONALS', 'DIAG', 'X_CROSS', 'X_SHAPE', 'CROSS_X', 'DIAGONAL', 'DIAG_5'].includes(p)) {
    for (let i=0; i<5; i++) { add(i, i); add(i, 4-i); }
  } else if (['LOCAL_X', 'DIAG_1', 'X_1', 'CORNERS_3X3'].includes(p)) {
    [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
  } else if (['DIAMOND', 'RHOMBUS', 'MANHATTAN_2'].includes(p)) {
    for (let dy=-2; dy<=2; dy++) for (let dx=-2; dx<=2; dx++) if (Math.abs(dx)+Math.abs(dy)<=2) add(ox+dx, oy+dy);
  } else if (['CORNERS', 'CORNER', '4_CORNERS', 'CORNER_4'].includes(p)) {
    [[0,0],[4,0],[0,4],[4,4]].forEach(([x,y]) => add(x, y));
  } else if (['CENTER', 'MID'].includes(p)) {
    add(2, 2);
  } else if (['EDGES_ALL', 'EDGES', 'BORDER', 'PERIMETER', 'EDGE'].includes(p)) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (x===0||x===4||y===0||y===4) add(x, y);
  } else if (['ODD_CELLS', 'ODD', 'CHECKER_ODD', 'CHECKER_1'].includes(p)) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if ((x+y)%2===1) add(x, y);
  } else if (['EVEN_CELLS', 'EVEN', 'CHECKER_EVEN', 'CHECKERBOARD', 'CHECKER_2'].includes(p)) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if ((x+y)%2===0) add(x, y);
  } else if (p.startsWith('RANDOM')) {
    const cnt = parseInt(p.replace(/\D/g, '')) || 3;
    let guard = 0;
    while (cells.length < Math.min(cnt, 25) && guard++ < 80) add(Math.floor(Math.random()*5), Math.floor(Math.random()*5));
  } else if (['FULL_5X5', 'ALL', 'GLOBAL', 'BOARD'].includes(p)) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) add(x, y);
  } else if ((p === 'OCCUPIED_CELLS' || p === 'EMPTY_CELLS') && board) {
    for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (Boolean(board[y][x].card) === (p==='OCCUPIED_CELLS')) add(x, y);
  } else if (p) {
    if (p.includes('ROW') || p.includes('HORIZ')) for (let i=0; i<5; i++) add(i, oy);
    else if (p.includes('COL') || p.includes('VERT')) for (let i=0; i<5; i++) add(ox, i);
    else if (p.includes('DIAG') || p.includes('X_')) for (let i=0; i<5; i++) { add(i, i); add(i, 4-i); }
    else if (p.includes('3X3') || p.includes('BOX') || p.includes('SQUARE') || p.includes('AREA')) for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) add(ox+dx, oy+dy);
    else if (p.includes('RING') || p.includes('AROUND') || p.includes('SURROUND')) for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) if (dx!==0||dy!==0) add(ox+dx, oy+dy);
    else if (p.includes('KNIGHT') || p.includes('HORSE') || p.includes('L_')) [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dx,dy]) => add(ox+dx, oy+dy));
    else if (p.includes('CORNER')) [[0,0],[4,0],[0,4],[4,4]].forEach(([x,y]) => add(x, y));
    else if (p.includes('EDGE') || p.includes('BORDER')) for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (x===0||x===4||y===0||y===4) add(x, y);
    else if (p.includes('ODD')) for (let y=0; y<5; y++) for (let x=0; x<5; x++) if ((x+y)%2===1) add(x, y);
    else if (p.includes('EVEN') || p.includes('CHECK')) for (let y=0; y<5; y++) for (let x=0; x<5; x++) if ((x+y)%2===0) add(x, y);
    else add(ox, oy);
  }
  return cells;
}
function findMirrorSwapPair(cx, cy, board) {
  for (const [dx, dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
    const ax = cx + dx, ay = cy + dy;
    if (ax < 0 || ax >= 5 || ay < 0 || ay >= 5) continue;
    const mx = 4 - ax, my = 4 - ay;
    if ((ax === cx && ay === cy) || (mx === cx && my === cy) || (ax === mx && ay === my)) continue;
    if (board[ay][ax].card || board[my][mx].card) return { a: { x: ax, y: ay }, b: { x: mx, y: my } };
  }
  return null;
}

function findNearestEnemy(cx, cy, ownerId, players) {
  let best = null, bestD = 99;
  players.forEach(p => {
    if (!p.alive || p.id === ownerId) return;
    const d = Math.abs(p.x - cx) + Math.abs(p.y - cy);
    if (d < bestD) { bestD = d; best = p; }
  });
  return best;
}

function findNearestBuffCell(cx, cy, board, players) {
  const buffTypes = ['SHIELD','HEAL','SHIELD_HEAL','AEGIS','AEGIS_SHIELD','BUFF_DMG','ETERNAL_CORE'];
  let best = null, bestD = 99;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const tc = board[y][x].card;
    if (!tc || !buffTypes.includes(tc.effect?.type)) continue;
    if (players.some(o => o.alive && o.x === x && o.y === y)) continue;
    const d = Math.abs(x - cx) + Math.abs(y - cy);
    if (d < bestD) { bestD = d; best = { x, y }; }
  }
  return best;
}

function getPreviewInfo(card, ox, oy, board, players = [], ownerId = 0) {
  const tp = card.effect?.type;
  let zones = getTargetCells(ox, oy, card.pattern, board);
  let targetCards = [];
  let warning = null;

  if (tp === 'MIRROR_STRIKE') {
    const mx = 4 - ox, my = 4 - oy;
    zones = [{ x: ox, y: oy }, { x: mx, y: my }];
    if (board[my][mx].card) targetCards.push({ x: mx, y: my });
    else if (!players.some(p => p.alive && p.x === mx && p.y === my)) {
      warning = `⚠️ Ô đối xứng (${mx+1},${my+1}) đang trống thẻ và người!`;
    }
  } else if (tp === 'SWAP_MIRROR') {
    const pair = findMirrorSwapPair(ox, oy, board);
    if (pair) {
      zones = [{ x: ox, y: oy }, pair.a, pair.b];
      if (board[pair.a.y][pair.a.x].card) targetCards.push(pair.a);
      if (board[pair.b.y][pair.b.x].card) targetCards.push(pair.b);
    } else {
      warning = '⚠️ 4 ô kề cạnh và ô đối xứng đều trống thẻ!';
    }
  } else if (tp === 'DROP_ON_ENEMY') {
    const cands = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card)
      .sort((a, b) => (board[b.y][b.x].card.priority - board[a.y][a.x].card.priority));
    const enemy = findNearestEnemy(ox, oy, ownerId, players);
    if (cands.length) targetCards.push(cands[0]);
    if (enemy) {
      zones = [...zones, { x: enemy.x, y: enemy.y }];
      if (board[enemy.y][enemy.x].card) targetCards.push({ x: enemy.x, y: enemy.y });
    }
    if (!cands.length) warning = '⚠️ Vùng 3×3 quanh đây chưa có thẻ để ném!';
    else if (!enemy) warning = '⚠️ Không tìm thấy kẻ địch trên bàn!';
  } else if (tp === 'WARP_TO_BUFF') {
    const dest = findNearestBuffCell(ox, oy, board, players);
    if (dest) {
      zones = [{ x: ox, y: oy }, dest];
      targetCards.push(dest);
    } else {
      warning = '⚠️ Trên sân chưa có ô thẻ hỗ trợ trống để bay tới!';
    }
  } else if (['DESTROY_ONE','DESTROY_ALL','EAT_CARDS_HEAL','CLEANSE_SHIELD','SALVAGE_DRAW','CONSUME_BLAST','RECHARGE','SIPHON_DUR','DURABILITY_DRAIN'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card);
    if (tp === 'SIPHON_DUR' && targetCards.length < 2) warning = '⚠️ Cần ít nhất 2 thẻ kề cạnh để hút độ bền!';
    else if (targetCards.length === 0) warning = '⚠️ Chưa có thẻ nào trong tầm để tác động!';
  } else if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','BUFF_DMG','PRESERVE_ZONE','ETERNAL_CORE'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card && (card.category !== 'activator' || board[t.y][t.x].card.category !== 'activator'));
    if (card.trigger === 'ON_PLACE' && targetCards.length === 0) warning = '⚠️ Chưa có thẻ trong tầm để kích hoạt ngay!';
  } else if (['SHUFFLE_ZONE','ROTATE_3x3'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card);
    if (targetCards.length === 0) warning = '⚠️ Vùng chọn đang trống thẻ!';
  } else if (['SWAP_RANDOM_BOARD','DUEL_DESTROY'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card);
    if (targetCards.length < 2) warning = '⚠️ Cần ít nhất 2 thẻ trên sân để thực hiện!';
  }

  return { zones, targetCards, warning };
}

class VexgridEngine {
  constructor(pCount = 2, ui = {}, botCount = 0, cfg = {}) {
    this.playerCount = Math.min(Math.max(pCount, location.search.includes("boss=1") ? 1 : 2), 4);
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

    const myNick = (typeof localStorage !== 'undefined' && localStorage.getItem('vx_nick')?.trim()) || 'Bạn';
    const myAv = (typeof localStorage !== 'undefined' && localStorage.getItem('vx_avatar')?.trim()) || '';
    const roster = [];
    for (let i=0; i<this.playerCount; i++) {
      const isBot = i >= 1 && i <= bots;
      roster.push({ isBot, isLocalHuman: !isBot && (bots > 0 || i === 0), baseIdx: i });
    }
    for (let i = roster.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [roster[i], roster[j]] = [roster[j], roster[i]];
    }
    this.myPlayerIdx = 0;
    for (let i=0; i<this.playerCount; i++) {
      const slot = roster[i];
      const preset = PLAYER_PRESETS[i];
      if (slot.isLocalHuman) this.myPlayerIdx = i;
      const pName = slot.isBot ? `Bot ${i + 1}` : (bots > 0 ? myNick : PLAYER_PRESETS[slot.baseIdx].name);
      const p = {
        ...preset, isBot: slot.isBot,
        name: pName, symbol: window.vxGetSymbol(pName, slot.isLocalHuman ? myAv : '', slot.isBot, i),
        hp: baseHp, maxHp: baseHp, shield: 0, aegis: 0, alive: true,
        x: coords[i].x, y: coords[i].y, movesLeft: 0, moveType: 'STEP', hand: []
      };
      this.drawCards(p, startHand);
      this.players.push(p);
    }
    setTimeout(() => {
      if (!this.isOnline) {
        this.ui.onActionLog?.(`🎲 Thứ tự lượt: ${this.players.map((p, idx) => `${idx + 1}.${p.name}`).join(' → ')}`);
      }
    }, 80);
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
  get isBusy() { return this.isResolving || this.isBotActing || this.currentPlayer?.isBot || (this.isOnline && this.turnIndex !== this.myPlayerIdx); }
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
    this.ui.showFloatFx?.(x, y, '🏃 Di chuyển', '#6ee7b7');
    this.ui.render?.();
    this.checkAutoEndTurn();
    return true;
  }
  canPlaceCard(x, y) {
    return !this.isResolving && !this.gameOver && this.cardsPlayedThisTurn < this.maxCardsPerTurn && !this.board[y][x].card;
  }
  checkAutoEndTurn(delay = 500) {
    const p = this.currentPlayer;
    if (this.gameOver || this.isResolving || this.isBotActing || !p || p.isBot) return;
    const outOfCards = this.cardsPlayedThisTurn >= this.maxCardsPerTurn;
    const outOfMoves = (p.movesLeft || 0) <= 0 || this.getValidMoves(p).length === 0;
    if (outOfCards && outOfMoves) {
      setTimeout(() => {
        if (!this.gameOver && !this.isResolving && !this.isBotActing && this.currentPlayer?.id === p.id) {
          this.ui.onActionLog?.('⏭ Hết lượt đặt thẻ — Tự động qua lượt...');
          this.endTurn();
        }
      }, delay);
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
    if (trig.length) {
      await this.resolveBatch(trig, 1);
    } else {
      const when = card.trigger === 'ON_ADJACENT' ? 'chờ thẻ đặt cạnh để bẫy' : 'chờ cuối vòng để kích hoạt';
      this.ui.onActionLog?.(`📌 Đã đặt [${card.name}] (${when}).`);
    }
    this.isResolving = false;
    this.ui.render?.();
    this.checkAutoEndTurn(trig.length ? 900 : 500);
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
        this.ui.onActionLog?.('⚡ Hết vòng — Kích hoạt toàn bộ thẻ trên sân!');
        await this.resolveBatch(list, 1);
      }
      if (!this.gameOver && typeof VexgridEvents !== 'undefined') {
        await VexgridEvents.triggerRoundEnd(this);
        this.checkEnd(aliveBefore);
      }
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
    if (p.aegis > 0) {
      p.aegis--;
      this.ui.showFloatFx?.(p.x, p.y, '💎 Chặn 100%!', '#7dd3fc');
      return true;
    }
    this.ui.showFloatFx?.(p.x, p.y, `-${rawDmg} 💥`, '#f87171');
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
  async resolveBatch(cards, depth, opts = {}, visited = new Set()) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const nextVisited = new Set(visited);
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
        if (this.gameOver || c.durability <= 0 || (c.uid && nextVisited.has(c.uid))) continue;
        if (c.uid) nextVisited.add(c.uid);
        const cx = c.x, cy = c.y;
        if (!this.board[cy][cx].card || this.board[cy][cx].card.uid !== c.uid) continue;

        let targets = getTargetCells(cx, cy, c.pattern, this.board);
        const tp = c.effect.type;
        if (tp === 'MIRROR_STRIKE') targets = [{ x: 4 - cx, y: 4 - cy }];
        await this.ui.highlightActiveZone?.(targets, [{ x: cx, y: cy }]);

        const keepDur = opts.freeDur || this.board[cy][cx].noDurLoss;
        if (!keepDur && c.durability !== Infinity && --c.durability <= 0) this.board[cy][cx].card = null;

        const val = Math.round((c.effect.value || 0) * mult);
        const buff = this.board[cy][cx].dmgBuff || 0;
        const owner = this.players.find(pl => pl.id === c.ownerId);
        if (typeof applyNewCardLogic === 'function' && applyNewCardLogic(this, c, cx, cy, targets, owner, val, buff, mult)) { this.ui.render?.(); this.checkEnd(aliveBefore); continue; }
        let acted = false;

        if (tp === 'SHIELD') {
          this.players.forEach(p => { if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; acted = true; this.ui.showFloatFx?.(p.x, p.y, `+${val} 🛡`, '#38bdf8'); } });
        } else if (tp === 'HEAL') {
          this.players.forEach(p => { if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { p.hp = Math.min(p.maxHp, p.hp + val); acted = true; this.ui.showFloatFx?.(p.x, p.y, `+${val} 💚`, '#34d399'); } });
        } else if (tp === 'SHIELD_HEAL') {
          this.players.forEach(p => { if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; p.hp = Math.min(p.maxHp, p.hp + val); acted = true; this.ui.showFloatFx?.(p.x, p.y, `+${val} 🔰`, '#2dd4bf'); } });
        } else if (tp === 'AEGIS') {
          this.players.forEach(p => { if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); acted = true; this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1} 💎`, '#7dd3fc'); } });
        } else if (tp === 'AEGIS_SHIELD') {
          this.players.forEach(p => { if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); p.shield += (c.effect.shield || 50); acted = true; this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1}💎 +${c.effect.shield||50}🛡`, '#7dd3fc'); } });
        } else if (tp === 'BUFF_DMG') {
          targets.forEach(t => { this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) { acted = true; this.ui.showFloatFx?.(t.x, t.y, `+${val} 🔥`, '#fb923c'); } });
        } else if (tp === 'PRESERVE_ZONE') {
          targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; if (this.board[t.y][t.x].card) { acted = true; this.ui.showFloatFx?.(t.x, t.y, '♾️ Giữ bền', '#d8b4fe'); } });
        } else if (tp === 'ETERNAL_CORE') {
          targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) { acted = true; this.ui.showFloatFx?.(t.x, t.y, `♾️ +${val}🔥`, '#e879f9'); } });
        } else if (tp === 'RECHARGE') {
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.durability !== Infinity && tc.durability > 0) { tc.durability += (c.effect.value || 1); acted = true; this.ui.showFloatFx?.(t.x, t.y, `+${c.effect.value||1}⚡Bền`, '#86efac'); }
          });
        } else if (tp === 'SIPHON_DUR') {
          const near = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity);
          if (near.length >= 2) {
            const c1 = this.board[near[0].y][near[0].x].card, c2 = this.board[near[1].y][near[1].x].card;
            c1.durability--; c2.durability += 2; acted = true;
            this.ui.showFloatFx?.(near[0].x, near[0].y, '-1⚡Bền', '#f87171');
            this.ui.showFloatFx?.(near[1].x, near[1].y, '+2⚡Bền', '#86efac');
            if (c1.durability <= 0) this.board[near[0].y][near[0].x].card = null;
          }
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (owner && owner.alive) {
            owner.movesLeft += (c.effect.value || 1);
            owner.moveType = tp === 'TELEPORT_STEP' ? 'TELEPORT' : 'STEP';
            acted = true;
            this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||1} 🏃Đi`, '#6ee7b7');
          }
        } else if (tp === 'DURABILITY_DRAIN') {
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.durability !== Infinity && tc.durability > 0) {
              tc.durability -= (c.effect.value || 1); acted = true;
              this.ui.showFloatFx?.(t.x, t.y, `-${c.effect.value||1}⚡Bền`, '#cbd5e1');
              if (tc.durability <= 0) this.board[t.y][t.x].card = null;
            }
          });
        } else if (tp === 'DRAW' || tp === 'DRAW_PLAY' || tp === 'FILL_HAND') {
          if (owner && owner.alive) {
            const beforeH = owner.hand.length;
            this.drawCards(owner, tp === 'FILL_HAND' ? this.maxHand : (c.effect.value || 1));
            if (c.effect.extraPlay) this.bonusPlayThisRound += c.effect.extraPlay;
            acted = true;
            this.ui.showFloatFx?.(owner.x, owner.y, `+${owner.hand.length - beforeH} 🃏Bài`, '#fde047');
          }
        } else if (tp === 'MILL_DRAW') {
          this.players.forEach(p => {
              if (window.__vxBossActive && !p.isBoss && !p.isBossCore) return;
            if (p.alive && p.id !== c.ownerId p.id !== c.ownerIdp.id !== c.ownerId (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) {
              for (let k=0; k<(c.effect.value||2); k++) if (p.hand.length) p.hand.splice(Math.floor(Math.random()*p.hand.length), 1);
              this.ui.showFloatFx?.(p.x, p.y, `-${c.effect.value||2} 🃏Hủy bài`, '#f87171');
            }
          });
          if (owner && owner.alive) { this.drawCards(owner, c.effect.value || 2); acted = true; this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||2} 🃏Bài`, '#fde047'); }
        } else if (tp === 'DESTROY_ONE' || tp === 'DESTROY_ALL' || tp === 'EAT_CARDS_HEAL' || tp === 'CLEANSE_SHIELD' || tp === 'SALVAGE_DRAW') {
          let pool = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          if (tp === 'DESTROY_ONE' && pool.length) pool = [pool[Math.floor(Math.random()*pool.length)]];
          pool.forEach(t => { this.board[t.y][t.x].card = null; this.ui.showFloatFx?.(t.x, t.y, '💥 Phá thẻ!', '#f87171'); });
          if (owner && owner.alive && pool.length) {
            acted = true;
            if (tp === 'EAT_CARDS_HEAL') { owner.hp = Math.min(owner.maxHp, owner.hp + pool.length * val); this.ui.showFloatFx?.(owner.x, owner.y, `+${pool.length*val} 💚`, '#34d399'); }
            else if (tp === 'CLEANSE_SHIELD') { owner.shield += pool.length * val; this.ui.showFloatFx?.(owner.x, owner.y, `+${pool.length*val} 🛡`, '#38bdf8'); }
            else if (tp === 'SALVAGE_DRAW') { this.drawCards(owner, pool.length); this.ui.showFloatFx?.(owner.x, owner.y, `+${pool.length} 🃏Bài`, '#fde047'); }
          }
        } else if (tp === 'DUEL_DESTROY') {
          const eC = [], mC = [];
          for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
            const tc = this.board[y][x].card;
            if (tc && tc.uid !== c.uid) (tc.ownerId === c.ownerId ? mC : eC).push({x,y});
          }
          if (eC.length) { const p1 = eC[Math.floor(Math.random()*eC.length)]; this.board[p1.y][p1.x].card = null; acted = true; this.ui.showFloatFx?.(p1.x, p1.y, '💥 Phá thẻ!', '#f87171'); }
          if (mC.length) { const p2 = mC[Math.floor(Math.random()*mC.length)]; this.board[p2.y][p2.x].card = null; acted = true; this.ui.showFloatFx?.(p2.x, p2.y, '💥 Phá thẻ!', '#f87171'); }
        } else if (tp === 'SWAP_MIRROR') {
          const pair = findMirrorSwapPair(cx, cy, this.board);
          if (pair) {
            const { a, b } = pair;
            const tmp = this.board[a.y][a.x].card;
            this.board[a.y][a.x].card = this.board[b.y][b.x].card;
            this.board[b.y][b.x].card = tmp;
            if (this.board[a.y][a.x].card) Object.assign(this.board[a.y][a.x].card, { x: a.x, y: a.y });
            if (this.board[b.y][b.x].card) Object.assign(this.board[b.y][b.x].card, { x: b.x, y: b.y });
            acted = true;
            this.ui.showFloatFx?.(a.x, a.y, '🌀 Tráo đối xứng!', '#a5b4fc');
            this.ui.showFloatFx?.(b.x, b.y, '🌀 Tráo đối xứng!', '#a5b4fc');
            await this.ui.highlightActiveZone?.([a, b], [{ x: cx, y: cy }]);
          }
        } else if (tp === 'SHUFFLE_ZONE' || tp === 'SWAP_RANDOM_BOARD') {
          const cells = tp === 'SWAP_RANDOM_BOARD' ? getTargetCells(2, 2, 'FULL_5x5') : targets.filter(t => !(t.x===cx&&t.y===cy));
          if (cells.some(t => this.board[t.y][t.x].card)) {
            const listC = cells.map(t => this.board[t.y][t.x].card);
            listC.sort(() => Math.random() - 0.5);
            cells.forEach((t, i) => {
              this.board[t.y][t.x].card = listC[i];
              if (listC[i]) { Object.assign(listC[i], { x: t.x, y: t.y }); this.ui.showFloatFx?.(t.x, t.y, '🌀 Xáo chỗ!', '#a5b4fc'); }
            });
            acted = true;
          }
        } else if (tp === 'DROP_ON_ENEMY') {
          const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card)
            .sort((a, b) => (this.board[b.y][b.x].card.priority - this.board[a.y][a.x].card.priority));
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (cands.length && enemy) {
            const pick = cands[0];
            const moved = this.board[pick.y][pick.x].card;
            const underEnemy = this.board[enemy.y][enemy.x].card;
            this.board[pick.y][pick.x].card = underEnemy;
            if (underEnemy) Object.assign(underEnemy, { x: pick.x, y: pick.y });
            this.board[enemy.y][enemy.x].card = moved;
            Object.assign(moved, { x: enemy.x, y: enemy.y });
            acted = true;
            this.ui.showFloatFx?.(pick.x, pick.y, '🌀 Bế thẻ!', '#a5b4fc');
            this.ui.showFloatFx?.(enemy.x, enemy.y, '🎯 Ném trúng địch!', '#f87171');
            await this.ui.highlightActiveZone?.([pick, { x: enemy.x, y: enemy.y }], [{ x: cx, y: cy }]);
          }
        } else if (tp === 'ROTATE_3x3') {
          const ring = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
            .map(([dx,dy]) => ({ x: cx+dx, y: cy+dy }))
            .filter(p => p.x>=0 && p.x<5 && p.y>=0 && p.y<5);
          if (ring.length > 1 && ring.some(p => this.board[p.y][p.x].card)) {
            const cardsRing = ring.map(p => this.board[p.y][p.x].card);
            ring.forEach((p, i) => {
              const prev = cardsRing[(i - 1 + ring.length) % ring.length];
              this.board[p.y][p.x].card = prev;
              if (prev) { Object.assign(prev, { x: p.x, y: p.y }); this.ui.showFloatFx?.(p.x, p.y, '↻ Xoay 90°', '#a5b4fc'); }
            });
            acted = true;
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
          this.players.forEach(p => { if (p.alive) { p.x = 4 - p.x; this.ui.showFloatFx?.(p.x, p.y, '🪞 Lật bàn!', '#a5b4fc'); } });
          acted = true;
        } else if (tp === 'WARP_TO_BUFF' && owner && owner.alive) {
          const dest = findNearestBuffCell(cx, cy, this.board, this.players);
          if (dest) {
            owner.x = dest.x; owner.y = dest.y; acted = true;
            this.ui.showFloatFx?.(dest.x, dest.y, '🌀 Bay tới trạm!', '#6ee7b7');
            await this.ui.highlightActiveZone?.([dest], [{ x: cx, y: cy }]);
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
            acted = true;
            this.ui.onActionLog?.(`⚡ [${c.name}] kích hoạt ${chainNext.length} thẻ trong tầm!`);
            await this.resolveBatch(chainNext, depth + 1, { freeDur: tp !== 'TRIGGER_CELLS', scale: c.effect.value || 1 }, nextVisited);
            if (tp === 'DOUBLE_ECHO') await this.resolveBatch(chainNext, depth + 2, { freeDur: false, scale: 1 }, nextVisited);
          } else {
            this.ui.showFloatFx?.(cx, cy, '⚠️ Trống mục tiêu', '#94a3b8');
            this.ui.onActionLog?.(`⚠️ [${c.name}] không tìm thấy thẻ trong tầm để kích hoạt!`);
          }
          continue;
        } else if (tier === 3) {
          const hitIds = [];
          if (tp === 'CRUSH_COL') {
            targets.forEach(t => { if (!(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card) { this.board[t.y][t.x].card = null; this.ui.showFloatFx?.(t.x, t.y, '💥 Nghiền!', '#f87171'); } });
          } else if (tp === 'MIRROR_STRIKE') {
            const mx = 4 - cx, my = 4 - cy;
            if (this.board[my][mx].card) { this.board[my][mx].card = null; this.ui.showFloatFx?.(mx, my, '💥 Phá lõi!', '#f87171'); }
            this.players.forEach(p => {
              if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && p.x === mx && p.y === my) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD'); }
            });
          } else if (tp === 'APOCALYPSE') {
            const countByOwner = new Map();
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
              const tc = this.board[y][x].card;
              if (tc) {
                countByOwner.set(tc.ownerId, (countByOwner.get(tc.ownerId) || 0) + 1);
                this.board[y][x].card = null;
                this.ui.showFloatFx?.(x, y, '💥 Xóa!', '#f87171');
              }
            }
            this.players.forEach(p => {
              const cnt = countByOwner.get(p.id) || 0;
              if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && cnt > 0) { hitIds.push(p.id); this.applyDamageHit(p, cnt * val, 'TRUE'); }
            });
          } else if (tp === 'MULTI_HIT') {
            const hits = c.effect.hits || 3;
            const mode = c.effect.pierce ? 'TRUE' : 'STANDARD';
            for (let h = 0; h < hits; h++) {
              let anyHit = false;
              this.players.forEach(p => {
                if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) {
                  anyHit = true;
                  if (!hitIds.includes(p.id)) hitIds.push(p.id);
                  this.applyDamageHit(p, val + (h === 0 ? buff : 0), mode);
                }
              });
              this.ui.render?.();
              if (anyHit) await new Promise(r => setTimeout(r, 150));
            }
          } else if (tp === 'CONSUME_BLAST') {
            const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
            if (cands.length) {
              const pick = cands[Math.floor(Math.random()*cands.length)];
              this.board[pick.y][pick.x].card = null;
              this.ui.showFloatFx?.(pick.x, pick.y, '🌑 Nuốt!', '#a855f7');
              this.players.forEach(p => {
                if (p.alive p.alivep.alive (!window.__vxBossActive || p.isBoss || p.isBossCore) && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD'); }
              });
            }
          } else {
            if (tp === 'VOID_LIBRARY' && owner && owner.alive) { this.drawCards(owner, c.effect.draw || 3); this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.draw||3} 🃏Bài`, '#fde047'); }
            this.players.forEach(p => {
              if (!p.alive || !targets.some(t => t.x === p.x && t.y === p.y)) return;
                if (window.__vxBossActive && !p.isBoss && !p.isBossCore) return;
                if (window.__vxBossActive && !p.isBoss && !p.isBossCore) return;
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
                if (owner && owner.alive) { this.drawCards(owner, c.effect.draw || 2); this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.draw||2} 🃏Bài`, '#fde047'); }
              } else if (tp === 'DRAIN') {
                const before = p.hp + p.shield;
                this.applyDamageHit(p, val + buff, 'STANDARD');
                const dealt = Math.max(0, before - (p.hp + p.shield));
                if (owner && owner.alive && dealt > 0) { owner.hp = Math.min(owner.maxHp, owner.hp + dealt); this.ui.showFloatFx?.(owner.x, owner.y, `+${dealt} 💚Hút`, '#34d399'); }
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
                    p.x = nx; p.y = ny; this.ui.showFloatFx?.(nx, ny, tp === 'KNOCKBACK' ? '💨 Bị đẩy!' : '🧲 Bị kéo!', '#fbbf24');
                  }
                }
              }
            });
            if (tp === 'SELF_DMG_NUKE' && owner && owner.alive) {
              this.applyDamageHit(owner, c.effect.selfDmg || 60, 'TRUE');
              if (!hitIds.includes(owner.id)) hitIds.push(owner.id);
            }
          }
          this.ui.onActionLog?.(`⚔️ [${c.name}] đã kích hoạt!`);
          this.ui.render?.();
          if (hitIds.length) await this.ui.shakePlayers?.(hitIds);
          else await new Promise(r => setTimeout(r, 180));
          this.checkEnd(aliveBefore);
          continue;
        }

        if (!acted) {
          this.ui.showFloatFx?.(cx, cy, '⚠️ Trống mục tiêu', '#94a3b8');
          this.ui.onActionLog?.(`⚠️ [${c.name}] kích hoạt nhưng không có mục tiêu hợp lệ!`);
        } else {
          this.ui.onActionLog?.(`✨ [${c.name}] kích hoạt thành công!`);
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

function getCardScope(c) {
  if (!c) return { type: 'POSITIONAL', badge: '', hint: '' };
  const tp = c.effect?.type;
  if (c.trigger !== 'ON_ADJACENT') {
    if (['DRAW', 'DRAW_PLAY', 'FILL_HAND', 'DASH', 'TELEPORT_STEP', 'WARP_TO_BUFF'].includes(tp) && c.pattern === 'SELF') {
      return { type: 'SELF_BUFF', badge: '👤 TỰ BUFF', hint: 'Không phụ thuộc tọa độ — chạm ô trống bất kỳ để dùng ngay!' };
    }
    if (['DUEL_DESTROY', 'APOCALYPSE', 'SWAP_RANDOM_BOARD', 'MIRROR_BOARD'].includes(tp) || c.pattern === 'FULL_5x5') {
      return { type: 'GLOBAL', badge: '🌐 TOÀN SÂN', hint: 'Tác động toàn bàn như nhau — chạm ô trống bất kỳ để dùng ngay!' };
    }
  }
  return { type: 'POSITIONAL', badge: '🎯 CHỌN Ô', hint: 'Chạm 1 ô trên bàn để xem trước vùng tác động.' };
}
function applyNewCardLogic(eng, c, cx, cy, targets, owner, val, buff, mult) {
  const tp = c.effect.type;
  const tBonus = window.hasVexCore?.(owner, 'core_15') ? 1 : 0;
  const lavaBonus = window.hasVexCore?.(owner, 'core_01') ? 15 : 0;
  const dotBonus = window.hasVexCore?.(owner, 'core_08') ? 8 : 0;
  if (['SET_TERRAIN','SANCTUARY_AEGIS','CORE_REACTOR'].includes(tp)) {
    targets.forEach(t => {
      const tType = tp === 'SANCTUARY_AEGIS' ? 'SANCTUARY' : (tp === 'CORE_REACTOR' ? 'OVERCHARGE' : c.effect.terrain);
      const tVal = tType === 'LAVA' ? (val + lavaBonus) : val;
      eng.board[t.y][t.x].terrain = { type: tType, turns: (c.effect.turns || 3) + tBonus, value: tVal, ownerId: c.ownerId };
    });
    if (tp === 'SANCTUARY_AEGIS') eng.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) p.aegis++; });
    if (tp === 'CORE_REACTOR') eng.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) { if (p.id === c.ownerId) p.shield += val; else if (!window.__vxBossActive || p.isBoss || p.isBossCore) p.burn = (p.burn||0) + 25 + dotBonus; } });
    eng.ui.showFloatFx?.(cx, cy, '🗺️ Địa hình!', '#f0abfc');
    return true;
  }
  if (['CLEAR_TERRAIN','HARVEST_TERRAIN','CONVERT_SANCTUARY'].includes(tp)) {
    let cnt = 0;
    targets.forEach(t => {
      if (eng.board[t.y][t.x].terrain) {
        cnt++;
        eng.board[t.y][t.x].terrain = tp === 'CONVERT_SANCTUARY' ? { type: 'SANCTUARY', turns: 3 + tBonus, value: val, ownerId: c.ownerId } : null;
      }
    });
    if (owner?.alive) {
      if (tp === 'CLEAR_TERRAIN') eng.drawCards(owner, c.effect.value || 2);
      else if (tp === 'HARVEST_TERRAIN' && cnt > 0) { owner.hp = Math.min(owner.maxHp, owner.hp + cnt * val); owner.shield += cnt * val; }
    }
    return true;
  }
  if (['REGEN','THORNS','MUTAGEN','PHOENIX_BREW','THORNS_SHIELD','RANDOM_BREW','TRANSMUTE_HP','PHANTOM_CLOAK','TIME_REWIND','BLOOD_PACT','IMMORTAL_RELIC','SWAP_SHIELD','CONVERT_SHIELD_AEGIS','CLONE_HAND','REDRAW_HAND','TRICK_DRAW'].includes(tp) && owner?.alive) {
    if (tp === 'REGEN') owner.regen = (owner.regen||0) + val;
    else if (tp === 'THORNS') owner.thorns = (owner.thorns||0) + val;
    else if (tp === 'MUTAGEN') { owner.regen = (owner.regen||0) + val; owner.thorns = (owner.thorns||0) + val; owner.burn = (owner.burn||0) + 20; }
    else if (tp === 'PHOENIX_BREW') { owner.poison = 0; owner.burn = 0; owner.regen = (owner.regen||0) + val; owner.aegis++; }
    else if (tp === 'THORNS_SHIELD') { owner.thorns = (owner.thorns||0) + val; owner.shield += 45; }
    else if (tp === 'RANDOM_BREW') { const r = Math.random(); if (r < 0.34) owner.regen = (owner.regen||0) + val; else if (r < 0.67) owner.thorns = (owner.thorns||0) + val; else owner.aegis += 2; }
    else if (tp === 'TRANSMUTE_HP') { owner.shield += val; owner.regen = (owner.regen||0) + 40; eng.drawCards(owner, 2); }
    else if (tp === 'PHANTOM_CLOAK') { owner.aegis += 2; owner.movesLeft += 2; owner.moveType = 'TELEPORT'; owner.thorns = (owner.thorns||0) + 30; }
    else if (tp === 'TIME_REWIND') { owner.hp = Math.min(owner.maxHp, owner.hp + val); for (let y=0; y<5; y++) for (let x=0; x<5; x++) { const tc = eng.board[y][x].card; if (tc && tc.ownerId === owner.id && tc.durability !== Infinity) tc.durability += 2; } }
    else if (tp === 'BLOOD_PACT') { eng.applyDamageHit(owner, 60, 'TRUE'); owner.aegis += 3; owner.shield += val; eng.drawCards(owner, 3); }
    else if (tp === 'IMMORTAL_RELIC') { owner.aegis += 3; owner.regen = (owner.regen||0) + 50; }
    else if (tp === 'SWAP_SHIELD') { const e = findNearestEnemy(cx, cy, c.ownerId, eng.players); if (e) { const t = owner.shield; owner.shield = e.shield; e.shield = t; } owner.shield += val; }
    else if (tp === 'CONVERT_SHIELD_AEGIS') { const g = Math.min(4, Math.floor(owner.shield / (c.effect.value || 60))); owner.shield -= g * (c.effect.value || 60); owner.aegis += g; }
    else if (tp === 'CLONE_HAND') { for (let k=0; k<(c.effect.value||1); k++) if (owner.hand.length && owner.hand.length < eng.maxHand) { const pk = owner.hand[Math.floor(Math.random()*owner.hand.length)]; owner.hand.push({ ...pk, uid: Math.random().toString(36).slice(2,9) }); } }
    else if (tp === 'REDRAW_HAND') { const n = owner.hand.length; owner.hand = []; eng.drawCards(owner, n); }
    else if (tp === 'TRICK_DRAW') { eng.drawCards(owner, c.effect.value || 3); eng.bonusPlayThisRound += 1; }
    eng.ui.showFloatFx?.(owner.x, owner.y, '✨ Cường hóa!', '#f0abfc');
    return true;
  }
  if (['POISON','BURN','DETONATE_DOT','PLAGUE_SPREAD','VENOM_SNARE','LEECH_POISON','BLACK_PLAGUE','EXECUTE','EXECUTE_ALL','VIPER_FANG','NEEDLE_STORM','TERRAIN_NUKE','EMP_STORM','INFINITY_BLADE','ORBITAL_HIGH_HP','VEX_APOCALYPSE','ENEMY_HAND_NUKE','NIGHTMARE_HAND','DETONATE_TERRAIN','URANIUM_BLAST','CURSED_STATUE','SINGULARITY','PULL_TERRAIN','DECOY_BLAST','GAMBLE_BOX'].includes(tp)) {
    if (tp === 'URANIUM_BLAST') targets.forEach(t => { eng.board[t.y][t.x].terrain = { type: 'LAVA', turns: 3 + tBonus, value: 35 + lavaBonus, ownerId: c.ownerId }; });
    if (tp === 'CURSED_STATUE') targets.forEach(t => { eng.board[t.y][t.x].terrain = { type: 'CURSED', turns: 3 + tBonus, value: 40, ownerId: c.ownerId }; });
    eng.players.forEach(p => {
      if (!p.alive || p.id === c.ownerId) return;
      if (window.__vxBossActive && !p.isBoss && !p.isBossCore) return;
      if (window.__vxBossActive && !p.isBoss && !p.isBossCore) return;
      if (!['ORBITAL_HIGH_HP','VEX_APOCALYPSE'].includes(tp) && !targets.some(t => t.x===p.x && t.y===p.y)) return;
      if (tp === 'POISON' || tp === 'VENOM_SNARE') { eng.applyDamageHit(p, val + buff, 'STANDARD'); p.poison = (p.poison||0) + val + dotBonus; if (tp === 'VENOM_SNARE') p.movesLeft = 0; }
      else if (tp === 'BURN') { eng.applyDamageHit(p, val + buff, 'STANDARD'); p.burn = (p.burn||0) + val + dotBonus; }
      else if (tp === 'PLAGUE_SPREAD') { eng.applyDamageHit(p, val + buff, 'TRUE'); p.poison = (p.poison||0) + val + dotBonus; }
      else if (tp === 'BLACK_PLAGUE') { const tot = val + dotBonus; p.poison = (p.poison||0) + tot; p.burn = (p.burn||0) + tot; eng.ui.showFloatFx?.(p.x, p.y, `☠️🔥 +${tot}`, '#a3e635'); }
      else if (tp === 'DETONATE_DOT') { const d = ((p.poison||0) + (p.burn||0)) * (c.effect.value || 2); p.poison = 0; p.burn = 0; eng.applyDamageHit(p, Math.max(30, d) + buff, 'TRUE'); }
      else if (tp === 'LEECH_POISON') { p.poison = (p.poison||0) + val + dotBonus; if (owner?.alive) owner.hp = Math.min(owner.maxHp, owner.hp + p.poison); }
      else if (tp === 'EXECUTE' || tp === 'EXECUTE_ALL') eng.applyDamageHit(p, p.hp <= (c.effect.thresh || 120) ? 9999 : (val + buff), 'TRUE');
      else if (tp === 'VIPER_FANG') { eng.applyDamageHit(p, val + Math.round(p.maxHp * 0.12) + buff, 'TRUE'); p.poison = (p.poison||0) + 25 + dotBonus; }
      else if (tp === 'INFINITY_BLADE') { eng.applyDamageHit(p, val + buff, 'STANDARD'); c.effect.value += 15; }
      else eng.applyDamageHit(p, val + buff, 'TRUE');
    });
    return true;
  }
  return false;
}

// === PACK FILTER, ATTACK PITY INSURANCE & ROUND-END SPOTLIGHT ===
const VEX_PACK_DEFS = [
  { key: 'CORE', label: '⚔️ Cơ bản', test: c => !/^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(c.id) },
  { key: 'ASSAULT', label: '⚡ Xung Kích', test: c => /^(ag|mh|ec|dr)_/.test(c.id) },
  { key: 'CHAOS', label: '🌀 Hỗn Loạn', test: c => /^(ds|sw)_/.test(c.id) },
  { key: 'TERRAIN', label: '🌋 Địa Hình', test: c => /^ter_/.test(c.id) },
  { key: 'ALCHEMY', label: '🧪 Độc Dược', test: c => /^alc_/.test(c.id) },
  { key: 'TRICKSTER', label: '🎭 Ảo Thuật', test: c => /^trk_/.test(c.id) },
  { key: 'OMEGA', label: '🌌 Omega', test: c => /^omg_/.test(c.id) }
];

function getEnabledPackKeys() {
  try {
    const raw = JSON.parse(localStorage.getItem('vx_enabled_packs') || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch (e) {}
  return VEX_PACK_DEFS.map(p => p.key);
}

function getActiveCardPool() {
  const keys = new Set(getEnabledPackKeys());
  const activeTests = VEX_PACK_DEFS.filter(p => keys.has(p.key)).map(p => p.test);
  if (!activeTests.length) return CARD_REGISTRY;
  const filtered = CARD_REGISTRY.filter(c => activeTests.some(fn => fn(c)));
  return filtered.length ? filtered : CARD_REGISTRY;
}

function isDirectDamageCard(c) {
  const dmgTypes = new Set([
    'DAMAGE','PIERCE','SHATTER','PERCENT_DMG','DRAIN','SHIELD_BURN','KNOCKBACK','PULL','PULL_TERRAIN',
    'MULTI_HIT','SELF_DMG_NUKE','HAND_NUKE','VOID_LIBRARY','CRUSH_COL','MIRROR_STRIKE','APOCALYPSE',
    'CONSUME_BLAST','HIT_DRAW','EXECUTE','EXECUTE_ALL','VIPER_FANG','NEEDLE_STORM','ORBITAL_HIGH_HP',
    'URANIUM_BLAST','CURSED_STATUE','SINGULARITY','EMP_STORM','INFINITY_BLADE','VEX_APOCALYPSE',
    'ENEMY_HAND_NUKE','NIGHTMARE_HAND','DETONATE_TERRAIN','TERRAIN_NUKE','DECOY_BLAST',
    'POISON','BURN','DETONATE_DOT','PLAGUE_SPREAD','VENOM_SNARE','LEECH_POISON'
  ]);
  return dmgTypes.has(c?.effect?.type);
}

if (typeof VexgridEngine !== 'undefined') {
  VexgridEngine.prototype.rollCard = function(forceDamage = false) {
    let pool = getActiveCardPool();
    if (forceDamage) {
      const dmgPool = pool.filter(isDirectDamageCard);
      if (dmgPool.length > 0) pool = dmgPool;
    }
    const w = c => (RARITY_META[c.rarity]?.weight || 10) * (['DASH','TELEPORT_STEP'].includes(c.effect?.type) ? 0.35 : 1);
    const total = pool.reduce((s, c) => s + w(c), 0);
    let r = Math.random() * total;
    for (const c of pool) {
      r -= w(c);
      if (r <= 0) return { ...c, uid: Math.random().toString(36).slice(2, 9) };
    }
    return { ...pool[0], uid: Math.random().toString(36).slice(2, 9) };
  };

  VexgridEngine.prototype.drawCards = function(p, n) {
    if (!p) return;
    if (typeof p.pityCounter !== 'number') p.pityCounter = 0;
    for (let i = 0; i < n; i++) {
      if (p.hand.length >= this.maxHand) break;
      const forceDmg = p.pityCounter >= 3;
      const card = this.rollCard(forceDmg);
      p.hand.push(card);
      if (isDirectDamageCard(card)) p.pityCounter = 0;
      else p.pityCounter++;
    }
  };

  const _origApplyHit = VexgridEngine.prototype.applyDamageHit;
  if (_origApplyHit) {
    VexgridEngine.prototype.applyDamageHit = function(p, rawDmg, mode, attacker, isThorns) {
      if (p && p.alive && rawDmg > 0 && this.board?.[p.y]?.[p.x]?.terrain?.type === 'CURSED') {
        const bonus = this.board[p.y][p.x].terrain.value || 40;
        rawDmg = Math.round(rawDmg * (1 + bonus / 100));
      }
      return _origApplyHit.call(this, p, rawDmg, mode, attacker, isThorns);
    };
  }

  const _origGetMoves = VexgridEngine.prototype.getValidMoves;
  if (_origGetMoves) {
    VexgridEngine.prototype.getValidMoves = function() {
      const p = this.currentPlayer;
      if (p && this.board?.[p.y]?.[p.x]?.terrain?.type === 'GRAVITY') return [];
      return _origGetMoves.apply(this, arguments);
    };
  }

  const _origPlaceCard = VexgridEngine.prototype.placeCard;
  if (_origPlaceCard) {
    VexgridEngine.prototype.placeCard = async function(idx, x, y) {
      const p = this.currentPlayer;
      const ter = this.board?.[y]?.[x]?.terrain;
      if (p && p.hand?.[idx] && ter?.type === 'OVERCHARGE' && typeof p.hand[idx].effect?.value === 'number') {
        const c = p.hand[idx];
        p.hand[idx] = { ...c, effect: { ...c.effect, value: c.effect.value + (ter.value || 40) } };
      }
      return await _origPlaceCard.apply(this, arguments);
    };
  }

  const _origEndTurn = VexgridEngine.prototype.endTurn;
  VexgridEngine.prototype.endTurn = async function() {
    let nextIdx = this.turnIndex + 1;
    while (nextIdx < this.playerCount && !this.players[nextIdx]?.alive) nextIdx++;
    const willResolveRoundEnd = nextIdx >= this.playerCount;
    if (willResolveRoundEnd) {
      this.isRoundEndResolving = true;
      this.ui.render?.();
    }
    try {
      const res = await _origEndTurn.apply(this, arguments);
      if (willResolveRoundEnd && !this.gameOver && this.board) {
        for (let y = 0; y < 5; y++) {
          for (let x = 0; x < 5; x++) {
            const ter = this.board[y][x]?.terrain;
            if (!ter) continue;
            this.players.forEach(p => {
              if (window.__vxBossActive && !p.isBoss && !p.isBossCore && ['LAVA','CURSED','GRAVITY'].includes(ter.type)) return;
              if (window.__vxBossActive && !p.isBoss && !p.isBossCore && ter.ownerId !== undefined) return;
              if (!p.alive || p.x !== x || p.y !== y || this.gameOver) return;
              if (ter.type === 'LAVA') {
                const dmg = ter.value || 25;
                this.applyDamageHit(p, dmg, 'STANDARD');
                this.ui.showFloatFx?.(x, y, `🔥 -${dmg}`, '#fb923c');
              } else if (ter.type === 'SANCTUARY') {
                const heal = ter.value || 35;
                p.hp = Math.min(p.maxHp, p.hp + heal);
                this.ui.showFloatFx?.(x, y, `✨ +${heal}`, '#34d399');
              }
            });
            ter.turns = (typeof ter.turns === 'number' ? ter.turns : 1) - 1;
            if (ter.turns <= 0) this.board[y][x].terrain = null;
          }
        }
      }
      return res;
    } finally {
      this.isRoundEndResolving = false;
      this.ui.render?.();
    }
  };
}
