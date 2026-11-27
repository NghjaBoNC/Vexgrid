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
    const isSanc = board[y][x].terrain?.type === 'SANCTUARY';
    if ((!tc || !buffTypes.includes(tc.effect?.type)) && !isSanc) continue;
    if (players.some(o => o.alive && o.x === x && o.y === y)) continue;
    const d = Math.abs(x - cx) + Math.abs(y - cy);
    if (d < bestD) { bestD = d; best = { x, y }; }
  }
  return best;
}

function getCardScope(c) {
  if (!c) return { type: 'POSITIONAL', badge: '', hint: '' };
  const tp = c.effect?.type;
  if (String(c.pattern || '').toUpperCase().includes('RANDOM')) {
    return { type: 'RANDOM', badge: '❓ RANDOM', hint: 'Ngẫu nhiên toàn bàn — chạm ô trống bất kỳ để dùng ngay!' };
  }
  if (c.trigger !== 'ON_ADJACENT') {
    const selfTypes = ['DRAW','DRAW_PLAY','FILL_HAND','DASH','TELEPORT_STEP','WARP_TO_BUFF','REGEN','THORNS','CLEANSE_STATUS','MUTAGEN','PHOENIX_BREW','RANDOM_BREW','TRANSMUTE_HP','CLONE_HAND','REDRAW_HAND','TRICK_DRAW','CONVERT_SHIELD_AEGIS','PHANTOM_CLOAK','TIME_REWIND','BLOOD_PACT','IMMORTAL_RELIC'];
    if (selfTypes.includes(tp) && c.pattern === 'SELF') {
      return { type: 'SELF_BUFF', badge: '👤 TỰ BUFF', hint: 'Không phụ thuộc tọa độ — chạm ô trống bất kỳ để dùng ngay!' };
    }
    const globalTypes = ['DUEL_DESTROY','APOCALYPSE','SWAP_RANDOM_BOARD','MIRROR_BOARD','HARVEST_TERRAIN','CLEAR_TERRAIN','TERRAIN_NUKE','GENESIS_FIELD','PLAGUE_SPREAD','BLACK_PLAGUE','DISCARD_ENEMY','TELEPORT_ALL','GOLDEN_MORPH','NIGHTMARE_HAND','GRAND_TRICK','NEEDLE_STORM','ORBITAL_HIGH_HP','EQUALIZE_HP','EXECUTE_ALL','EMP_STORM','VEX_APOCALYPSE'];
    if (globalTypes.includes(tp) || c.pattern === 'FULL_5x5') {
      return { type: 'GLOBAL', badge: '🌐 TOÀN SÂN', hint: 'Tác động toàn bàn như nhau — chạm ô trống bất kỳ để dùng ngay!' };
    }
  }
  return { type: 'POSITIONAL', badge: '🎯 CHỌN Ô', hint: 'Chạm 1 ô trên bàn để xem trước vùng tác động.' };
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
    else if (!players.some(p => p.alive && p.x === mx && p.y === my)) warning = `⚠️ Ô đối xứng (${mx+1},${my+1}) đang trống!`;
  } else if (tp === 'SWAP_MIRROR') {
    const pair = findMirrorSwapPair(ox, oy, board);
    if (pair) {
      zones = [{ x: ox, y: oy }, pair.a, pair.b];
      if (board[pair.a.y][pair.a.x].card) targetCards.push(pair.a);
      if (board[pair.b.y][pair.b.x].card) targetCards.push(pair.b);
    } else warning = '⚠️ 4 ô kề cạnh và ô đối xứng đều trống thẻ!';
  } else if (tp === 'DROP_ON_ENEMY') {
    const cands = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card).sort((a, b) => (board[b.y][b.x].card.priority - board[a.y][a.x].card.priority));
    const enemy = findNearestEnemy(ox, oy, ownerId, players);
    if (cands.length) targetCards.push(cands[0]);
    if (enemy) { zones = [...zones, { x: enemy.x, y: enemy.y }]; if (board[enemy.y][enemy.x].card) targetCards.push({ x: enemy.x, y: enemy.y }); }
    if (!cands.length) warning = '⚠️ Vùng 3×3 quanh đây chưa có thẻ để ném!';
  } else if (tp === 'WARP_TO_BUFF') {
    const dest = findNearestBuffCell(ox, oy, board, players);
    if (dest) { zones = [{ x: ox, y: oy }, dest]; targetCards.push(dest); }
    else warning = '⚠️ Trên sân chưa có ô hỗ trợ/Thánh Địa trống!';
  } else if (['DETONATE_TERRAIN','CONVERT_SANCTUARY'].includes(tp)) {
    targetCards = zones.filter(t => board[t.y][t.x].terrain);
    if (targetCards.length === 0) warning = '⚠️ Vùng này chưa có ô địa hình nào!';
  } else if (['DESTROY_ONE','DESTROY_ALL','EAT_CARDS_HEAL','CLEANSE_SHIELD','SALVAGE_DRAW','CONSUME_BLAST','RECHARGE','SIPHON_DUR','DURABILITY_DRAIN','MORPH_WEAK','UPGRADE_CARD','MIMIC_ADJ','STEAL_DUR','SPAWN_COPY'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card);
    if (targetCards.length === 0) warning = '⚠️ Chưa có thẻ nào trong tầm để tác động!';
  } else if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','BUFF_DMG','PRESERVE_ZONE','ETERNAL_CORE'].includes(tp)) {
    targetCards = zones.filter(t => !(t.x === ox && t.y === oy) && board[t.y][t.x].card && (card.category !== 'activator' || board[t.y][t.x].card.category !== 'activator'));
    if (card.trigger === 'ON_PLACE' && targetCards.length === 0) warning = '⚠️ Chưa có thẻ trong tầm để kích hoạt ngay!';
  }
  return { zones, targetCards, warning };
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
    this.board = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => ({ x, y, card: null, dmgBuff: 0, noDurLoss: false, terrain: null })));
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
        poison: 0, burn: 0, regen: 0, thorns: 0,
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
    if (this.board[p.y][p.x].terrain?.type === 'GRAVITY') return [];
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
    if (this.board[y][x].terrain?.type === 'GRAVITY') { p.movesLeft = 0; this.ui.showFloatFx?.(x, y, '🌀 Bị hút chân!', '#a5b4fc'); }
    else this.ui.showFloatFx?.(x, y, '🏃 Di chuyển', '#6ee7b7');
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
    const ter = this.board[y][x].terrain;
    if (ter?.type === 'CURSED' && card.durability !== Infinity && card.durability > 1) card.durability--;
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
    else this.ui.onActionLog?.(`📌 Đã đặt [${card.name}].`);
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
      if (!this.gameOver) {
        this.players.forEach(p => {
          if (!p.alive) return;
          const ter = this.board[p.y][p.x].terrain;
          if (ter?.type === 'LAVA') { this.applyDamageHit(p, ter.value, 'STANDARD'); this.ui.showFloatFx?.(p.x, p.y, `🌋 -${ter.value}`, '#fb923c'); }
          else if (ter?.type === 'SANCTUARY') { p.hp = Math.min(p.maxHp, p.hp + ter.value); this.ui.showFloatFx?.(p.x, p.y, `⛩️ +${ter.value}HP`, '#34d399'); }
          else if (ter?.type === 'GRAVITY') { p.movesLeft = 0; }
          if (p.regen > 0 && p.alive) { p.hp = Math.min(p.maxHp, p.hp + p.regen); this.ui.showFloatFx?.(p.x, p.y, `🌿 +${p.regen}`, '#4ade80'); p.regen = Math.floor(p.regen * 0.6); }
          if (p.poison > 0 && p.alive) { const d = p.poison; this.applyDamageHit(p, d, 'TRUE'); this.ui.showFloatFx?.(p.x, p.y, `☠️ -${d}`, '#a3e635'); p.poison = Math.floor(p.poison * 0.65); }
          if (p.burn > 0 && p.alive) { const d = p.burn; this.applyDamageHit(p, d, 'SHATTER'); this.ui.showFloatFx?.(p.x, p.y, `🔥 -${d}`, '#fb923c'); p.burn = Math.floor(p.burn * 0.6); }
        });
        for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
          if (this.board[y][x].terrain && --this.board[y][x].terrain.turns <= 0) this.board[y][x].terrain = null;
        }
        this.checkEnd(aliveBefore);
      }
      if (!this.gameOver && typeof VexgridEvents !== 'undefined') {
        await VexgridEvents.triggerRoundEnd(this);
        this.checkEnd(aliveBefore);
      }
      this.bonusPlayThisRound = 0; this.overclockMult = 1; this.activeEvent = null;
      this.hazardCells = []; this.riftCells = [];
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
    if (!this.gameOver && this.currentPlayer.isBot && typeof VexgridBot !== 'undefined') VexgridBot.runTurn(this);
  }
  applyDamageHit(p, rawDmg, mode = 'STANDARD', attacker = null, isThorns = false) {
    if (!p.alive || rawDmg <= 0) return false;
    const ter = this.board[p.y][p.x].terrain;
    let finalDmg = ter?.type === 'CURSED' ? Math.round(rawDmg * 1.4) : rawDmg;
    if (p.aegis > 0) {
      p.aegis--;
      this.ui.showFloatFx?.(p.x, p.y, '💎 Chặn 100%!', '#7dd3fc');
      return true;
    }
    this.ui.showFloatFx?.(p.x, p.y, `-${finalDmg} 💥`, '#f87171');
    if (mode === 'TRUE') p.hp = Math.max(0, p.hp - finalDmg);
    else if (mode === 'SHATTER') {
      const sHit = Math.min(p.shield, finalDmg * 2);
      p.shield -= sHit;
      const rem = finalDmg - Math.floor(sHit / 2);
      if (rem > 0) p.hp = Math.max(0, p.hp - rem);
    } else {
      const abs = Math.min(p.shield, finalDmg);
      p.shield -= abs; finalDmg -= abs;
      if (finalDmg > 0) p.hp = Math.max(0, p.hp - finalDmg);
    }
    if (p.hp === 0) p.alive = false;
    if (!isThorns && p.thorns > 0 && attacker && attacker.alive && attacker.id !== p.id) {
      this.ui.showFloatFx?.(p.x, p.y, `🌵 Phản ${p.thorns}`, '#fde047');
      this.applyDamageHit(attacker, p.thorns, 'STANDARD', null, true);
    }
    return true;
  }
  async resolveBatch(cards, depth, opts = {}) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
    if (depth === 1) {
      for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
        const ter = this.board[y][x].terrain;
        this.board[y][x].dmgBuff = ter?.type === 'OVERCHARGE' ? (ter.value || 40) : 0;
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

        let targets = getTargetCells(cx, cy, c.pattern, this.board);
        const tp = c.effect.type;
        if (tp === 'MIRROR_STRIKE') targets = [{ x: 4 - cx, y: 4 - cy }];
        await this.ui.highlightActiveZone?.(targets, [{ x: cx, y: cy }]);

        const keepDur = opts.freeDur || this.board[cy][cx].noDurLoss;
        if (!keepDur && c.durability !== Infinity && --c.durability <= 0) this.board[cy][cx].card = null;

        const val = Math.round((c.effect.value || 0) * mult);
        const buff = this.board[cy][cx].dmgBuff || 0;
        const owner = this.players.find(pl => pl.id === c.ownerId);

        if (tp === 'SHIELD') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; this.ui.showFloatFx?.(p.x, p.y, `+${val} 🛡`, '#38bdf8'); } });
        else if (tp === 'HEAL') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.hp = Math.min(p.maxHp, p.hp + val); this.ui.showFloatFx?.(p.x, p.y, `+${val} 💚`, '#34d399'); } });
        else if (tp === 'SHIELD_HEAL') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; p.hp = Math.min(p.maxHp, p.hp + val); this.ui.showFloatFx?.(p.x, p.y, `+${val} 🔰`, '#2dd4bf'); } });
        else if (tp === 'AEGIS') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1} 💎`, '#7dd3fc'); } });
        else if (tp === 'AEGIS_SHIELD') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); p.shield += (c.effect.shield || 50); this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1}💎`, '#7dd3fc'); } });
        else if (tp === 'BUFF_DMG') targets.forEach(t => { this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, `+${val} 🔥`, '#fb923c'); });
        else if (tp === 'PRESERVE_ZONE') targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, '♾️ Giữ bền', '#d8b4fe'); });
        else if (tp === 'ETERNAL_CORE') targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, `♾️ +${val}`, '#e879f9'); });
        else if (tp === 'RECHARGE') targets.forEach(t => { if (!(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity) { this.board[t.y][t.x].card.durability += (c.effect.value || 1); this.ui.showFloatFx?.(t.x, t.y, `+${c.effect.value||1}⚡`, '#86efac'); } });
        else if (tp === 'SIPHON_DUR') {
          const near = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity);
          if (near.length >= 2) {
            const c1 = this.board[near[0].y][near[0].x].card, c2 = this.board[near[1].y][near[1].x].card;
            c1.durability--; c2.durability += 2;
            if (c1.durability <= 0) this.board[near[0].y][near[0].x].card = null;
          }
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (owner && owner.alive) { owner.movesLeft += (c.effect.value || 1); owner.moveType = tp === 'TELEPORT_STEP' ? 'TELEPORT' : 'STEP'; this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||1} 🏃`, '#6ee7b7'); }
        } else if (tp === 'DURABILITY_DRAIN') targets.forEach(t => {
          if (!(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity) {
            this.board[t.y][t.x].card.durability -= (c.effect.value || 1);
            if (this.board[t.y][t.x].card.durability <= 0) this.board[t.y][t.x].card = null;
          }
        });
        else if (tp === 'DRAW' || tp === 'DRAW_PLAY' || tp === 'FILL_HAND' || tp === 'TRICK_DRAW') {
          if (owner && owner.alive) {
            this.drawCards(owner, tp === 'FILL_HAND' ? this.maxHand : (c.effect.value || 1));
            if (c.effect.extraPlay || tp === 'TRICK_DRAW') this.bonusPlayThisRound += (c.effect.extraPlay || 1);
            this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||'Đầy'} 🃏`, '#fde047');
          }
        } else if (tp === 'MILL_DRAW' || tp === 'DISCARD_ENEMY') {
          this.players.forEach(p => {
            if (p.alive && p.id !== c.ownerId && (tp === 'DISCARD_ENEMY' || targets.some(t => t.x === p.x && t.y === p.y))) {
              for (let k=0; k<(c.effect.value||2); k++) if (p.hand.length) p.hand.splice(Math.floor(Math.random()*p.hand.length), 1);
              this.ui.showFloatFx?.(p.x, p.y, `-${c.effect.value||2} 🃏`, '#f87171');
            }
          });
          if (tp === 'MILL_DRAW' && owner && owner.alive) this.drawCards(owner, c.effect.value || 2);
        } else if (['DESTROY_ONE','DESTROY_ALL','EAT_CARDS_HEAL','CLEANSE_SHIELD','SALVAGE_DRAW'].includes(tp)) {
          let pool = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          if (tp === 'DESTROY_ONE' && pool.length) pool = [pool[Math.floor(Math.random()*pool.length)]];
          pool.forEach(t => { this.board[t.y][t.x].card = null; this.ui.showFloatFx?.(t.x, t.y, '💥 Phá!', '#f87171'); });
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
          const pair = findMirrorSwapPair(cx, cy, this.board);
          if (pair) {
            const { a, b } = pair;
            const tmp = this.board[a.y][a.x].card;
            this.board[a.y][a.x].card = this.board[b.y][b.x].card;
            this.board[b.y][b.x].card = tmp;
            if (this.board[a.y][a.x].card) Object.assign(this.board[a.y][a.x].card, { x: a.x, y: a.y });
            if (this.board[b.y][b.x].card) Object.assign(this.board[b.y][b.x].card, { x: b.x, y: b.y });
          }
        } else if (tp === 'SHUFFLE_ZONE' || tp === 'SWAP_RANDOM_BOARD') {
          const cells = tp === 'SWAP_RANDOM_BOARD' ? getTargetCells(2, 2, 'FULL_5x5') : targets.filter(t => !(t.x===cx&&t.y===cy));
          const listC = cells.map(t => this.board[t.y][t.x].card).sort(() => Math.random() - 0.5);
          cells.forEach((t, i) => { this.board[t.y][t.x].card = listC[i]; if (listC[i]) Object.assign(listC[i], { x: t.x, y: t.y }); });
        } else if (tp === 'DROP_ON_ENEMY') {
          const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card).sort((a, b) => (this.board[b.y][b.x].card.priority - this.board[a.y][a.x].card.priority));
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (cands.length && enemy) {
            const pick = cands[0], moved = this.board[pick.y][pick.x].card, under = this.board[enemy.y][enemy.x].card;
            this.board[pick.y][pick.x].card = under; if (under) Object.assign(under, { x: pick.x, y: pick.y });
            this.board[enemy.y][enemy.x].card = moved; Object.assign(moved, { x: enemy.x, y: enemy.y });
          }
        } else if (tp === 'ROTATE_3x3') {
          const ring = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([dx,dy]) => ({ x: cx+dx, y: cy+dy })).filter(p => p.x>=0 && p.x<5 && p.y>=0 && p.y<5);
          if (ring.length > 1) {
            const cardsRing = ring.map(p => this.board[p.y][p.x].card);
            ring.forEach((p, i) => { const prev = cardsRing[(i - 1 + ring.length) % ring.length]; this.board[p.y][p.x].card = prev; if (prev) Object.assign(prev, { x: p.x, y: p.y }); });
          }
        } else if (tp === 'MIRROR_BOARD') {
          for (let y=0; y<5; y++) for (let x=0; x<2; x++) {
            const tmp = this.board[y][x].card; this.board[y][x].card = this.board[y][4-x].card; this.board[y][4-x].card = tmp;
            if (this.board[y][x].card) this.board[y][x].card.x = x;
            if (this.board[y][4-x].card) this.board[y][4-x].card.x = 4-x;
          }
          this.players.forEach(p => { if (p.alive) p.x = 4 - p.x; });
        } else if (tp === 'WARP_TO_BUFF' && owner && owner.alive) {
          const dest = findNearestBuffCell(cx, cy, this.board, this.players);
          if (dest) { owner.x = dest.x; owner.y = dest.y; }
        } else if (tp === 'SET_TERRAIN' || tp === 'SANCTUARY_AEGIS' || tp === 'CORE_REACTOR') {
          targets.forEach(t => {
            const tType = tp === 'SANCTUARY_AEGIS' ? 'SANCTUARY' : (tp === 'CORE_REACTOR' ? 'OVERCHARGE' : c.effect.terrain);
            this.board[t.y][t.x].terrain = { type: tType, turns: c.effect.turns || 3, value: val, ownerId: c.ownerId };
          });
          if (tp === 'SANCTUARY_AEGIS') this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) p.aegis++; });
          if (tp === 'CORE_REACTOR') this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) { if (p.id === c.ownerId) p.shield += val; else p.burn += 25; } });
          this.ui.showFloatFx?.(cx, cy, '🗺️ Địa hình!', '#f0abfc');
        } else if (tp === 'CLEAR_TERRAIN' || tp === 'HARVEST_TERRAIN' || tp === 'CONVERT_SANCTUARY') {
          let cnt = 0;
          targets.forEach(t => {
            if (this.board[t.y][t.x].terrain) {
              cnt++;
              if (tp === 'CONVERT_SANCTUARY') this.board[t.y][t.x].terrain = { type: 'SANCTUARY', turns: 3, value: val, ownerId: c.ownerId };
              else this.board[t.y][t.x].terrain = null;
            }
          });
          if (owner && owner.alive) {
            if (tp === 'CLEAR_TERRAIN') this.drawCards(owner, c.effect.value || 2);
            else if (tp === 'HARVEST_TERRAIN' && cnt > 0) { owner.hp = Math.min(owner.maxHp, owner.hp + cnt * val); owner.shield += cnt * val; }
          }
        } else if (tp === 'GENESIS_FIELD' && owner && owner.alive) {
          this.board[owner.y][owner.x].terrain = { type: 'SANCTUARY', turns: 3, value: val, ownerId: owner.id };
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) getTargetCells(enemy.x, enemy.y, 'CROSS_1').forEach(t => { this.board[t.y][t.x].terrain = { type: 'LAVA', turns: 3, value: val, ownerId: owner.id }; });
        } else if (['REGEN','THORNS','MUTAGEN','PHOENIX_BREW','THORNS_SHIELD','RANDOM_BREW','TRANSMUTE_HP','PHANTOM_CLOAK','TIME_REWIND','BLOOD_PACT','IMMORTAL_RELIC','SWAP_SHIELD','CONVERT_SHIELD_AEGIS'].includes(tp)) {
          if (owner && owner.alive) {
            if (tp === 'REGEN') owner.regen += val;
            else if (tp === 'THORNS') owner.thorns += val;
            else if (tp === 'MUTAGEN') { owner.regen += val; owner.thorns += val; owner.burn += 20; }
            else if (tp === 'PHOENIX_BREW') { owner.poison = 0; owner.burn = 0; owner.regen += val; owner.aegis++; }
            else if (tp === 'THORNS_SHIELD') { owner.thorns += val; owner.shield += 45; }
            else if (tp === 'RANDOM_BREW') { const r = Math.random(); if (r < 0.34) owner.regen += val; else if (r < 0.67) owner.thorns += val; else owner.aegis += 2; }
            else if (tp === 'TRANSMUTE_HP') { owner.shield += val; owner.regen += 40; this.drawCards(owner, 2); }
            else if (tp === 'PHANTOM_CLOAK') { owner.aegis += 2; owner.movesLeft += 2; owner.moveType = 'TELEPORT'; owner.thorns += 30; }
            else if (tp === 'TIME_REWIND') {
              owner.hp = Math.min(owner.maxHp, owner.hp + val);
              for (let y=0; y<5; y++) for (let x=0; x<5; x++) { const tc = this.board[y][x].card; if (tc && tc.ownerId === owner.id && tc.durability !== Infinity) tc.durability += 2; }
            } else if (tp === 'BLOOD_PACT') { this.applyDamageHit(owner, 60, 'TRUE'); owner.aegis += 3; owner.shield += val; this.drawCards(owner, 3); }
            else if (tp === 'IMMORTAL_RELIC') { owner.aegis += 3; owner.regen += 50; }
            else if (tp === 'SWAP_SHIELD') {
              const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
              if (enemy) { const tmp = owner.shield; owner.shield = enemy.shield; enemy.shield = tmp; }
              owner.shield += val;
            } else if (tp === 'CONVERT_SHIELD_AEGIS') {
              const gained = Math.min(4, Math.floor(owner.shield / (c.effect.value || 60)));
              owner.shield -= gained * (c.effect.value || 60); owner.aegis += gained;
            }
            this.ui.showFloatFx?.(owner.x, owner.y, '✨ Cường hóa!', '#f0abfc');
          }
        } else if (tp === 'CLEANSE_STATUS') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) { p.poison = 0; p.burn = 0; p.hp = Math.min(p.maxHp, p.hp + val); p.shield += val; } });
        } else if (tp === 'STEAL_CARD' && owner && owner.alive) {
          const enemy = this.players.find(p => p.alive && p.id !== c.ownerId && targets.some(t => t.x===p.x && t.y===p.y) && p.hand.length > 0);
          if (enemy && owner.hand.length < this.maxHand) {
            const stolen = enemy.hand.splice(Math.floor(Math.random() * enemy.hand.length), 1)[0];
            owner.hand.push(stolen);
            this.ui.showFloatFx?.(enemy.x, enemy.y, '🤏 Bị trộm bài!', '#f87171');
          }
        } else if (tp === 'CLONE_HAND' && owner && owner.alive && owner.hand.length > 0) {
          for (let k=0; k<(c.effect.value||1); k++) if (owner.hand.length < this.maxHand) {
            const pick = owner.hand[Math.floor(Math.random() * owner.hand.length)];
            owner.hand.push({ ...pick, uid: Math.random().toString(36).slice(2, 9) });
          }
        } else if (tp === 'REDRAW_HAND' && owner && owner.alive) {
          const cnt = owner.hand.length; owner.hand = []; this.drawCards(owner, cnt);
        } else if (tp === 'MORPH_WEAK') {
          targets.forEach(t => {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.ownerId !== c.ownerId) {
              Object.assign(tc, { name: 'Rác Mạch Điện', rarity: 'common', category: 'attack', priority: 3, trigger: 'ON_TURN_END', pattern: 'SELF', durability: 1, effect: { type: 'DAMAGE', value: 10 }, desc: 'Thẻ bị biến hình — chỉ gây 10 sát thương.' });
              this.ui.showFloatFx?.(t.x, t.y, '🐑 Biến hình!', '#f0abfc');
            }
          });
        } else if (tp === 'UPGRADE_CARD' || tp === 'GOLDEN_MORPH') {
          targets.forEach(t => {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.ownerId === c.ownerId && tc.uid !== c.uid) {
              if (tc.effect.value) tc.effect.value += val;
              if (tc.durability !== Infinity) tc.durability++;
              this.ui.showFloatFx?.(t.x, t.y, `⬆️ +${val}`, '#fde047');
            }
          });
        } else if (tp === 'STEAL_DUR' && owner && owner.alive) {
          const pick = targets.find(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.ownerId !== c.ownerId);
          if (pick) {
            const d = this.board[pick.y][pick.x].card.durability === Infinity ? 3 : this.board[pick.y][pick.x].card.durability;
            this.board[pick.y][pick.x].card = null; owner.shield += d * val;
          }
        } else if (tp === 'STEAL_OWNER') {
          targets.forEach(t => { const tc = this.board[t.y][t.x].card; if (tc && tc.ownerId !== c.ownerId) { tc.ownerId = c.ownerId; this.ui.showFloatFx?.(t.x, t.y, '🏴 Chiếm thẻ!', '#f0abfc'); } });
        } else if (tp === 'SPAWN_COPY') {
          const src = targets.find(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          const empties = getTargetCells(2, 2, 'EMPTY_CELLS', this.board);
          if (src && empties.length) {
            const dst = empties[Math.floor(Math.random() * empties.length)];
            const cp = { ...this.board[src.y][src.x].card, uid: Math.random().toString(36).slice(2, 9), ownerId: c.ownerId, x: dst.x, y: dst.y };
            this.board[dst.y][dst.x].card = cp;
          }
        } else if (tp === 'TELEPORT_ALL') {
          const free = getTargetCells(2, 2, 'FULL_5x5').sort(() => Math.random() - 0.5);
          this.players.forEach((p, idx) => { if (p.alive && free[idx]) { p.x = free[idx].x; p.y = free[idx].y; } });
        } else if (tp === 'EQUALIZE_HP') {
          const alive = this.players.filter(p => p.alive);
          if (alive.length > 1) {
            const avg = Math.max(1, Math.round(alive.reduce((s, p) => s + p.hp, 0) / alive.length));
            alive.forEach(p => { p.hp = Math.min(p.maxHp, avg); this.ui.showFloatFx?.(p.x, p.y, `⚖️ ${p.hp}HP`, '#fde047'); });
          }
        } else if (tp === 'ANTIMATTER_SHIELD' && owner && owner.alive) {
          owner.aegis += 2;
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) this.applyDamageHit(enemy, 80, 'TRUE', owner);
        } else if (tp === 'GRAND_TRICK' && owner && owner.alive) {
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) for (let k=0; k<2; k++) if (enemy.hand.length && owner.hand.length < this.maxHand) owner.hand.push(enemy.hand.splice(Math.floor(Math.random()*enemy.hand.length), 1)[0]);
          if (owner.hand.length && owner.hand.length < this.maxHand) owner.hand.push({ ...owner.hand[0], uid: Math.random().toString(36).slice(2, 9) });
        } else if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MIMIC_ADJ'].includes(tp)) {
          let chainNext = [];
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0 && !chainNext.some(x => x.uid === tc.uid)) chainNext.push(tc);
          });
          if (tp === 'MIMIC_ADJ' && chainNext.length) chainNext = [chainNext[0]];
          this.ui.render?.();
          if (chainNext.length) {
            await this.resolveBatch(chainNext, depth + 1, { freeDur: tp !== 'TRIGGER_CELLS', scale: c.effect.value || 1 });
            if (tp === 'DOUBLE_ECHO') await this.resolveBatch(chainNext, depth + 2, { freeDur: false, scale: 1 });
          }
          continue;
        } else if (tier === 3) {
          const hitIds = [];
          if (tp === 'CRUSH_COL' || tp === 'DECOY_BLAST') {
            targets.forEach(t => { if (!(t.x===cx&&t.y===cy)) this.board[t.y][t.x].card = null; });
          } else if (tp === 'MIRROR_STRIKE') {
            const mx = 4 - cx, my = 4 - cy;
            if (this.board[my][mx].card) this.board[my][mx].card = null;
            this.players.forEach(p => { if (p.alive && p.x === mx && p.y === my) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); } });
          } else if (tp === 'APOCALYPSE') {
            const countByOwner = new Map();
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
              const tc = this.board[y][x].card;
              if (tc) { countByOwner.set(tc.ownerId, (countByOwner.get(tc.ownerId) || 0) + 1); this.board[y][x].card = null; }
            }
            this.players.forEach(p => { const cnt = countByOwner.get(p.id) || 0; if (p.alive && cnt > 0) { hitIds.push(p.id); this.applyDamageHit(p, cnt * val, 'TRUE', owner); } });
          } else if (tp === 'MULTI_HIT') {
            const hits = c.effect.hits || 3, mode = c.effect.pierce ? 'TRUE' : 'STANDARD';
            for (let h = 0; h < hits; h++) {
              let anyHit = false;
              this.players.forEach(p => {
                if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) {
                  anyHit = true; if (!hitIds.includes(p.id)) hitIds.push(p.id);
                  this.applyDamageHit(p, val + (h === 0 ? buff : 0), mode, owner);
                }
              });
              this.ui.render?.();
              if (anyHit) await new Promise(r => setTimeout(r, 110));
            }
          } else if (tp === 'CONSUME_BLAST') {
            const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
            if (cands.length) {
              const pick = cands[Math.floor(Math.random()*cands.length)]; this.board[pick.y][pick.x].card = null;
              this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); } });
            }
          } else if (tp === 'ORBITAL_HIGH_HP') {
            const topE = this.players.filter(p => p.alive && p.id !== c.ownerId).sort((a,b) => b.hp - a.hp)[0];
            if (topE) { hitIds.push(topE.id); this.applyDamageHit(topE, val + buff, 'TRUE', owner); }
          } else if (tp === 'SINGULARITY') {
            const free3 = targets.filter(t => !this.board[t.y][t.x].card);
            this.players.forEach((p, idx) => {
              if (p.alive && p.id !== c.ownerId && free3[idx]) { p.x = free3[idx].x; p.y = free3[idx].y; }
              if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); }
            });
          } else if (tp === 'VEX_APOCALYPSE') {
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) this.board[y][x].terrain = null;
            if (owner && owner.alive) { owner.poison = 0; owner.burn = 0; owner.aegis += 2; }
            this.players.forEach(p => { if (p.alive && p.id !== c.ownerId) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'TRUE', owner); } });
          } else {
            if (tp === 'VOID_LIBRARY' && owner && owner.alive) this.drawCards(owner, c.effect.draw || 3);
            if (tp === 'URANIUM_BLAST') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'LAVA', turns: 3, value: 35, ownerId: c.ownerId }; });
            if (tp === 'CURSED_STATUE') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'CURSED', turns: 3, value: 40, ownerId: c.ownerId }; });
            let totalOnBoard = 0;
            if (tp === 'NEEDLE_STORM') for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (this.board[y][x].card) totalOnBoard++;
            let totalTer = 0;
            if (tp === 'TERRAIN_NUKE') for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (this.board[y][x].terrain) totalTer++;

            this.players.forEach(p => {
              if (!p.alive || !targets.some(t => t.x === p.x && t.y === p.y)) return;
              const skipSelf = ['DRAIN','SHIELD_BURN','SELF_DMG_NUKE','VOID_LIBRARY','POISON','BURN','DETONATE_DOT','PLAGUE_SPREAD','VENOM_SNARE','LEECH_POISON','BLACK_PLAGUE','ENEMY_HAND_NUKE','NIGHTMARE_HAND','EXECUTE','EXECUTE_ALL','NEEDLE_STORM','VIPER_FANG','CURSED_STATUE','EMP_STORM','TERRAIN_NUKE'].includes(tp);
              if (skipSelf && p.id === c.ownerId) return;
              hitIds.push(p.id);

              if (['DAMAGE','CRUSH_COL','DECOY_BLAST','SELF_DMG_NUKE'].includes(tp)) this.applyDamageHit(p, val + buff, 'STANDARD', owner);
              else if (tp === 'INFINITY_BLADE') { this.applyDamageHit(p, val + buff, 'STANDARD', owner); c.effect.value += 15; }
              else if (tp === 'PIERCE' || tp === 'URANIUM_BLAST') this.applyDamageHit(p, val + buff, 'TRUE', owner);
              else if (tp === 'SHATTER') this.applyDamageHit(p, val + buff, 'SHATTER', owner);
              else if (tp === 'PERCENT_DMG') this.applyDamageHit(p, Math.max(1, Math.round(p.maxHp * (val / 100))) + buff, 'TRUE', owner);
              else if (tp === 'HAND_NUKE') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'STANDARD', owner);
              else if (tp === 'VOID_LIBRARY') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'TRUE', owner);
              else if (tp === 'ENEMY_HAND_NUKE') this.applyDamageHit(p, (p.hand.length * val) + buff, 'STANDARD', owner);
              else if (tp === 'NIGHTMARE_HAND') { for (let k=0; k<2; k++) if (p.hand.length) p.hand.pop(); this.applyDamageHit(p, (p.hand.length * val) + buff, 'TRUE', owner); }
              else if (tp === 'NEEDLE_STORM') this.applyDamageHit(p, (totalOnBoard * val) + buff, 'TRUE', owner);
              else if (tp === 'TERRAIN_NUKE') this.applyDamageHit(p, (totalTer * val) + buff, 'STANDARD', owner);
              else if (tp === 'EMP_STORM') {
                for (let y=0; y<5; y++) for (let x=0; x<5; x++) { const tc = this.board[y][x].card; if (tc && tc.ownerId !== c.ownerId && tc.durability !== Infinity && --tc.durability <= 0) this.board[y][x].card = null; }
                this.applyDamageHit(p, val + buff, 'TRUE', owner);
              } else if (tp === 'EXECUTE' || tp === 'EXECUTE_ALL') {
                if (p.hp <= (c.effect.thresh || 120)) this.applyDamageHit(p, 9999, 'TRUE', owner);
                else this.applyDamageHit(p, val + buff, 'STANDARD', owner);
              } else if (tp === 'VIPER_FANG') {
                this.applyDamageHit(p, val + Math.round(p.maxHp * ((c.effect.pct || 12) / 100)) + buff, 'TRUE', owner);
                p.poison += 25;
              } else if (tp === 'POISON' || tp === 'VENOM_SNARE') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner); p.poison += val;
                if (tp === 'VENOM_SNARE') p.movesLeft = 0;
              } else if (tp === 'BURN') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner); p.burn += val;
              } else if (tp === 'PLAGUE_SPREAD') {
                this.applyDamageHit(p, val + buff, 'TRUE', owner); p.poison += val;
              } else if (tp === 'BLACK_PLAGUE') {
                p.poison += val; p.burn += val; this.ui.showFloatFx?.(p.x, p.y, `☠️🔥 +${val}`, '#a3e635');
              } else if (tp === 'DETONATE_DOT') {
                const dotSum = (p.poison + p.burn) * (c.effect.value || 2);
                p.poison = 0; p.burn = 0;
                this.applyDamageHit(p, Math.max(30, dotSum) + buff, 'TRUE', owner);
              } else if (tp === 'LEECH_POISON') {
                p.poison += val;
                if (owner && owner.alive) owner.hp = Math.min(owner.maxHp, owner.hp + p.poison);
              } else if (tp === 'HIT_DRAW') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                if (owner && owner.alive) this.drawCards(owner, c.effect.draw || 2);
              } else if (tp === 'DRAIN' || tp === 'CURSED_STATUE') {
                const before = p.hp + p.shield;
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                const dealt = Math.max(0, before - (p.hp + p.shield));
                if (owner && owner.alive && dealt > 0) owner.hp = Math.min(owner.maxHp, owner.hp + dealt);
              } else if (tp === 'SHIELD_BURN') {
                const burned = p.shield; p.shield = 0;
                this.applyDamageHit(p, Math.round(burned * (c.effect.value || 1.5)) + buff, 'TRUE', owner);
              } else if (tp === 'KNOCKBACK' || tp === 'PULL' || tp === 'PULL_TERRAIN') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                if (tp === 'PULL_TERRAIN') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'GRAVITY', turns: 2, value: 1, ownerId: c.ownerId }; });
                if (p.alive) {
                  const dx = tp === 'KNOCKBACK' ? Math.sign(p.x - cx) : Math.sign(cx - p.x);
                  const dy = tp === 'KNOCKBACK' ? Math.sign(p.y - cy) : Math.sign(cy - p.y);
                  const nx = p.x + dx, ny = p.y + dy;
                  if ((dx !== 0 || dy !== 0) && nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !this.players.some(o => o.alive && o.x === nx && o.y === ny)) { p.x = nx; p.y = ny; }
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
          else await new Promise(r => setTimeout(r, 160));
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
  async resolveBatch(cards, depth, opts = {}) {
    if (depth > MAX_CHAIN_DEPTH || !cards.length) return;
    const aliveBefore = this.players.filter(p => p.alive).map(p => p.id);
    if (depth === 1) {
      for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
        const ter = this.board[y][x].terrain;
        this.board[y][x].dmgBuff = ter?.type === 'OVERCHARGE' ? (ter.value || 40) : 0;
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

        let targets = getTargetCells(cx, cy, c.pattern, this.board);
        const tp = c.effect.type;
        if (tp === 'MIRROR_STRIKE') targets = [{ x: 4 - cx, y: 4 - cy }];
        await this.ui.highlightActiveZone?.(targets, [{ x: cx, y: cy }]);

        const keepDur = opts.freeDur || this.board[cy][cx].noDurLoss;
        if (!keepDur && c.durability !== Infinity && --c.durability <= 0) this.board[cy][cx].card = null;

        const val = Math.round((c.effect.value || 0) * mult);
        const buff = this.board[cy][cx].dmgBuff || 0;
        const owner = this.players.find(pl => pl.id === c.ownerId);

        if (tp === 'SHIELD') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; this.ui.showFloatFx?.(p.x, p.y, `+${val} 🛡`, '#38bdf8'); } });
        else if (tp === 'HEAL') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.hp = Math.min(p.maxHp, p.hp + val); this.ui.showFloatFx?.(p.x, p.y, `+${val} 💚`, '#34d399'); } });
        else if (tp === 'SHIELD_HEAL') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.shield += val; p.hp = Math.min(p.maxHp, p.hp + val); this.ui.showFloatFx?.(p.x, p.y, `+${val} 🔰`, '#2dd4bf'); } });
        else if (tp === 'AEGIS') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1} 💎`, '#7dd3fc'); } });
        else if (tp === 'AEGIS_SHIELD') this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { p.aegis += (c.effect.value || 1); p.shield += (c.effect.shield || 50); this.ui.showFloatFx?.(p.x, p.y, `+${c.effect.value||1}💎`, '#7dd3fc'); } });
        else if (tp === 'BUFF_DMG') targets.forEach(t => { this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, `+${val} 🔥`, '#fb923c'); });
        else if (tp === 'PRESERVE_ZONE') targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, '♾️ Giữ bền', '#d8b4fe'); });
        else if (tp === 'ETERNAL_CORE') targets.forEach(t => { this.board[t.y][t.x].noDurLoss = true; this.board[t.y][t.x].dmgBuff += val; if (this.board[t.y][t.x].card) this.ui.showFloatFx?.(t.x, t.y, `♾️ +${val}`, '#e879f9'); });
        else if (tp === 'RECHARGE') targets.forEach(t => { if (!(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity) { this.board[t.y][t.x].card.durability += (c.effect.value || 1); this.ui.showFloatFx?.(t.x, t.y, `+${c.effect.value||1}⚡`, '#86efac'); } });
        else if (tp === 'SIPHON_DUR') {
          const near = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity);
          if (near.length >= 2) {
            const c1 = this.board[near[0].y][near[0].x].card, c2 = this.board[near[1].y][near[1].x].card;
            c1.durability--; c2.durability += 2;
            if (c1.durability <= 0) this.board[near[0].y][near[0].x].card = null;
          }
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (owner && owner.alive) { owner.movesLeft += (c.effect.value || 1); owner.moveType = tp === 'TELEPORT_STEP' ? 'TELEPORT' : 'STEP'; this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||1} 🏃`, '#6ee7b7'); }
        } else if (tp === 'DURABILITY_DRAIN') targets.forEach(t => {
          if (!(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.durability !== Infinity) {
            this.board[t.y][t.x].card.durability -= (c.effect.value || 1);
            if (this.board[t.y][t.x].card.durability <= 0) this.board[t.y][t.x].card = null;
          }
        });
        else if (tp === 'DRAW' || tp === 'DRAW_PLAY' || tp === 'FILL_HAND' || tp === 'TRICK_DRAW') {
          if (owner && owner.alive) {
            this.drawCards(owner, tp === 'FILL_HAND' ? this.maxHand : (c.effect.value || 1));
            if (c.effect.extraPlay || tp === 'TRICK_DRAW') this.bonusPlayThisRound += (c.effect.extraPlay || 1);
            this.ui.showFloatFx?.(owner.x, owner.y, `+${c.effect.value||'Đầy'} 🃏`, '#fde047');
          }
        } else if (tp === 'MILL_DRAW' || tp === 'DISCARD_ENEMY') {
          this.players.forEach(p => {
            if (p.alive && p.id !== c.ownerId && (tp === 'DISCARD_ENEMY' || targets.some(t => t.x === p.x && t.y === p.y))) {
              for (let k=0; k<(c.effect.value||2); k++) if (p.hand.length) p.hand.splice(Math.floor(Math.random()*p.hand.length), 1);
              this.ui.showFloatFx?.(p.x, p.y, `-${c.effect.value||2} 🃏`, '#f87171');
            }
          });
          if (tp === 'MILL_DRAW' && owner && owner.alive) this.drawCards(owner, c.effect.value || 2);
        } else if (['DESTROY_ONE','DESTROY_ALL','EAT_CARDS_HEAL','CLEANSE_SHIELD','SALVAGE_DRAW'].includes(tp)) {
          let pool = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          if (tp === 'DESTROY_ONE' && pool.length) pool = [pool[Math.floor(Math.random()*pool.length)]];
          pool.forEach(t => { this.board[t.y][t.x].card = null; this.ui.showFloatFx?.(t.x, t.y, '💥 Phá!', '#f87171'); });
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
          const pair = findMirrorSwapPair(cx, cy, this.board);
          if (pair) {
            const { a, b } = pair;
            const tmp = this.board[a.y][a.x].card;
            this.board[a.y][a.x].card = this.board[b.y][b.x].card;
            this.board[b.y][b.x].card = tmp;
            if (this.board[a.y][a.x].card) Object.assign(this.board[a.y][a.x].card, { x: a.x, y: a.y });
            if (this.board[b.y][b.x].card) Object.assign(this.board[b.y][b.x].card, { x: b.x, y: b.y });
          }
        } else if (tp === 'SHUFFLE_ZONE' || tp === 'SWAP_RANDOM_BOARD') {
          const cells = tp === 'SWAP_RANDOM_BOARD' ? getTargetCells(2, 2, 'FULL_5x5') : targets.filter(t => !(t.x===cx&&t.y===cy));
          const listC = cells.map(t => this.board[t.y][t.x].card).sort(() => Math.random() - 0.5);
          cells.forEach((t, i) => { this.board[t.y][t.x].card = listC[i]; if (listC[i]) Object.assign(listC[i], { x: t.x, y: t.y }); });
        } else if (tp === 'DROP_ON_ENEMY') {
          const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card).sort((a, b) => (this.board[b.y][b.x].card.priority - this.board[a.y][a.x].card.priority));
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (cands.length && enemy) {
            const pick = cands[0], moved = this.board[pick.y][pick.x].card, under = this.board[enemy.y][enemy.x].card;
            this.board[pick.y][pick.x].card = under; if (under) Object.assign(under, { x: pick.x, y: pick.y });
            this.board[enemy.y][enemy.x].card = moved; Object.assign(moved, { x: enemy.x, y: enemy.y });
          }
        } else if (tp === 'ROTATE_3x3') {
          const ring = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([dx,dy]) => ({ x: cx+dx, y: cy+dy })).filter(p => p.x>=0 && p.x<5 && p.y>=0 && p.y<5);
          if (ring.length > 1) {
            const cardsRing = ring.map(p => this.board[p.y][p.x].card);
            ring.forEach((p, i) => { const prev = cardsRing[(i - 1 + ring.length) % ring.length]; this.board[p.y][p.x].card = prev; if (prev) Object.assign(prev, { x: p.x, y: p.y }); });
          }
        } else if (tp === 'MIRROR_BOARD') {
          for (let y=0; y<5; y++) for (let x=0; x<2; x++) {
            const tmp = this.board[y][x].card; this.board[y][x].card = this.board[y][4-x].card; this.board[y][4-x].card = tmp;
            if (this.board[y][x].card) this.board[y][x].card.x = x;
            if (this.board[y][4-x].card) this.board[y][4-x].card.x = 4-x;
          }
          this.players.forEach(p => { if (p.alive) p.x = 4 - p.x; });
        } else if (tp === 'WARP_TO_BUFF' && owner && owner.alive) {
          const dest = findNearestBuffCell(cx, cy, this.board, this.players);
          if (dest) { owner.x = dest.x; owner.y = dest.y; }
        } else if (tp === 'SET_TERRAIN' || tp === 'SANCTUARY_AEGIS' || tp === 'CORE_REACTOR') {
          targets.forEach(t => {
            const tType = tp === 'SANCTUARY_AEGIS' ? 'SANCTUARY' : (tp === 'CORE_REACTOR' ? 'OVERCHARGE' : c.effect.terrain);
            this.board[t.y][t.x].terrain = { type: tType, turns: c.effect.turns || 3, value: val, ownerId: c.ownerId };
          });
          if (tp === 'SANCTUARY_AEGIS') this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) p.aegis++; });
          if (tp === 'CORE_REACTOR') this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) { if (p.id === c.ownerId) p.shield += val; else p.burn += 25; } });
          this.ui.showFloatFx?.(cx, cy, '🗺️ Địa hình!', '#f0abfc');
        } else if (tp === 'CLEAR_TERRAIN' || tp === 'HARVEST_TERRAIN' || tp === 'CONVERT_SANCTUARY') {
          let cnt = 0;
          targets.forEach(t => {
            if (this.board[t.y][t.x].terrain) {
              cnt++;
              if (tp === 'CONVERT_SANCTUARY') this.board[t.y][t.x].terrain = { type: 'SANCTUARY', turns: 3, value: val, ownerId: c.ownerId };
              else this.board[t.y][t.x].terrain = null;
            }
          });
          if (owner && owner.alive) {
            if (tp === 'CLEAR_TERRAIN') this.drawCards(owner, c.effect.value || 2);
            else if (tp === 'HARVEST_TERRAIN' && cnt > 0) { owner.hp = Math.min(owner.maxHp, owner.hp + cnt * val); owner.shield += cnt * val; }
          }
        } else if (tp === 'GENESIS_FIELD' && owner && owner.alive) {
          this.board[owner.y][owner.x].terrain = { type: 'SANCTUARY', turns: 3, value: val, ownerId: owner.id };
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) getTargetCells(enemy.x, enemy.y, 'CROSS_1').forEach(t => { this.board[t.y][t.x].terrain = { type: 'LAVA', turns: 3, value: val, ownerId: owner.id }; });
        } else if (['REGEN','THORNS','MUTAGEN','PHOENIX_BREW','THORNS_SHIELD','RANDOM_BREW','TRANSMUTE_HP','PHANTOM_CLOAK','TIME_REWIND','BLOOD_PACT','IMMORTAL_RELIC','SWAP_SHIELD','CONVERT_SHIELD_AEGIS'].includes(tp)) {
          if (owner && owner.alive) {
            if (tp === 'REGEN') owner.regen += val;
            else if (tp === 'THORNS') owner.thorns += val;
            else if (tp === 'MUTAGEN') { owner.regen += val; owner.thorns += val; owner.burn += 20; }
            else if (tp === 'PHOENIX_BREW') { owner.poison = 0; owner.burn = 0; owner.regen += val; owner.aegis++; }
            else if (tp === 'THORNS_SHIELD') { owner.thorns += val; owner.shield += 45; }
            else if (tp === 'RANDOM_BREW') { const r = Math.random(); if (r < 0.34) owner.regen += val; else if (r < 0.67) owner.thorns += val; else owner.aegis += 2; }
            else if (tp === 'TRANSMUTE_HP') { owner.shield += val; owner.regen += 40; this.drawCards(owner, 2); }
            else if (tp === 'PHANTOM_CLOAK') { owner.aegis += 2; owner.movesLeft += 2; owner.moveType = 'TELEPORT'; owner.thorns += 30; }
            else if (tp === 'TIME_REWIND') {
              owner.hp = Math.min(owner.maxHp, owner.hp + val);
              for (let y=0; y<5; y++) for (let x=0; x<5; x++) { const tc = this.board[y][x].card; if (tc && tc.ownerId === owner.id && tc.durability !== Infinity) tc.durability += 2; }
            } else if (tp === 'BLOOD_PACT') { this.applyDamageHit(owner, 60, 'TRUE'); owner.aegis += 3; owner.shield += val; this.drawCards(owner, 3); }
            else if (tp === 'IMMORTAL_RELIC') { owner.aegis += 3; owner.regen += 50; }
            else if (tp === 'SWAP_SHIELD') {
              const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
              if (enemy) { const tmp = owner.shield; owner.shield = enemy.shield; enemy.shield = tmp; }
              owner.shield += val;
            } else if (tp === 'CONVERT_SHIELD_AEGIS') {
              const gained = Math.min(4, Math.floor(owner.shield / (c.effect.value || 60)));
              owner.shield -= gained * (c.effect.value || 60); owner.aegis += gained;
            }
            this.ui.showFloatFx?.(owner.x, owner.y, '✨ Cường hóa!', '#f0abfc');
          }
        } else if (tp === 'CLEANSE_STATUS') {
          this.players.forEach(p => { if (p.alive && targets.some(t => t.x===p.x && t.y===p.y)) { p.poison = 0; p.burn = 0; p.hp = Math.min(p.maxHp, p.hp + val); p.shield += val; } });
        } else if (tp === 'STEAL_CARD' && owner && owner.alive) {
          const enemy = this.players.find(p => p.alive && p.id !== c.ownerId && targets.some(t => t.x===p.x && t.y===p.y) && p.hand.length > 0);
          if (enemy && owner.hand.length < this.maxHand) {
            const stolen = enemy.hand.splice(Math.floor(Math.random() * enemy.hand.length), 1)[0];
            owner.hand.push(stolen);
            this.ui.showFloatFx?.(enemy.x, enemy.y, '🤏 Bị trộm bài!', '#f87171');
          }
        } else if (tp === 'CLONE_HAND' && owner && owner.alive && owner.hand.length > 0) {
          for (let k=0; k<(c.effect.value||1); k++) if (owner.hand.length < this.maxHand) {
            const pick = owner.hand[Math.floor(Math.random() * owner.hand.length)];
            owner.hand.push({ ...pick, uid: Math.random().toString(36).slice(2, 9) });
          }
        } else if (tp === 'REDRAW_HAND' && owner && owner.alive) {
          const cnt = owner.hand.length; owner.hand = []; this.drawCards(owner, cnt);
        } else if (tp === 'MORPH_WEAK') {
          targets.forEach(t => {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.ownerId !== c.ownerId) {
              Object.assign(tc, { name: 'Rác Mạch Điện', rarity: 'common', category: 'attack', priority: 3, trigger: 'ON_TURN_END', pattern: 'SELF', durability: 1, effect: { type: 'DAMAGE', value: 10 }, desc: 'Thẻ bị biến hình — chỉ gây 10 sát thương.' });
              this.ui.showFloatFx?.(t.x, t.y, '🐑 Biến hình!', '#f0abfc');
            }
          });
        } else if (tp === 'UPGRADE_CARD' || tp === 'GOLDEN_MORPH') {
          targets.forEach(t => {
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.ownerId === c.ownerId && tc.uid !== c.uid) {
              if (tc.effect.value) tc.effect.value += val;
              if (tc.durability !== Infinity) tc.durability++;
              this.ui.showFloatFx?.(t.x, t.y, `⬆️ +${val}`, '#fde047');
            }
          });
        } else if (tp === 'STEAL_DUR' && owner && owner.alive) {
          const pick = targets.find(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card && this.board[t.y][t.x].card.ownerId !== c.ownerId);
          if (pick) {
            const d = this.board[pick.y][pick.x].card.durability === Infinity ? 3 : this.board[pick.y][pick.x].card.durability;
            this.board[pick.y][pick.x].card = null; owner.shield += d * val;
          }
        } else if (tp === 'STEAL_OWNER') {
          targets.forEach(t => { const tc = this.board[t.y][t.x].card; if (tc && tc.ownerId !== c.ownerId) { tc.ownerId = c.ownerId; this.ui.showFloatFx?.(t.x, t.y, '🏴 Chiếm thẻ!', '#f0abfc'); } });
        } else if (tp === 'SPAWN_COPY') {
          const src = targets.find(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
          const empties = getTargetCells(2, 2, 'EMPTY_CELLS', this.board);
          if (src && empties.length) {
            const dst = empties[Math.floor(Math.random() * empties.length)];
            const cp = { ...this.board[src.y][src.x].card, uid: Math.random().toString(36).slice(2, 9), ownerId: c.ownerId, x: dst.x, y: dst.y };
            this.board[dst.y][dst.x].card = cp;
          }
        } else if (tp === 'TELEPORT_ALL') {
          const free = getTargetCells(2, 2, 'FULL_5x5').sort(() => Math.random() - 0.5);
          this.players.forEach((p, idx) => { if (p.alive && free[idx]) { p.x = free[idx].x; p.y = free[idx].y; } });
        } else if (tp === 'EQUALIZE_HP') {
          const alive = this.players.filter(p => p.alive);
          if (alive.length > 1) {
            const avg = Math.max(1, Math.round(alive.reduce((s, p) => s + p.hp, 0) / alive.length));
            alive.forEach(p => { p.hp = Math.min(p.maxHp, avg); this.ui.showFloatFx?.(p.x, p.y, `⚖️ ${p.hp}HP`, '#fde047'); });
          }
        } else if (tp === 'ANTIMATTER_SHIELD' && owner && owner.alive) {
          owner.aegis += 2;
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) this.applyDamageHit(enemy, 80, 'TRUE', owner);
        } else if (tp === 'GRAND_TRICK' && owner && owner.alive) {
          const enemy = findNearestEnemy(cx, cy, c.ownerId, this.players);
          if (enemy) for (let k=0; k<2; k++) if (enemy.hand.length && owner.hand.length < this.maxHand) owner.hand.push(enemy.hand.splice(Math.floor(Math.random()*enemy.hand.length), 1)[0]);
          if (owner.hand.length && owner.hand.length < this.maxHand) owner.hand.push({ ...owner.hand[0], uid: Math.random().toString(36).slice(2, 9) });
        } else if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MIMIC_ADJ'].includes(tp)) {
          let chainNext = [];
          targets.forEach(t => {
            if (t.x === cx && t.y === cy) return;
            const tc = this.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0 && !chainNext.some(x => x.uid === tc.uid)) chainNext.push(tc);
          });
          if (tp === 'MIMIC_ADJ' && chainNext.length) chainNext = [chainNext[0]];
          this.ui.render?.();
          if (chainNext.length) {
            await this.resolveBatch(chainNext, depth + 1, { freeDur: tp !== 'TRIGGER_CELLS', scale: c.effect.value || 1 });
            if (tp === 'DOUBLE_ECHO') await this.resolveBatch(chainNext, depth + 2, { freeDur: false, scale: 1 });
          }
          continue;
        } else if (tier === 3) {
          const hitIds = [];
          if (tp === 'CRUSH_COL' || tp === 'DECOY_BLAST') {
            targets.forEach(t => { if (!(t.x===cx&&t.y===cy)) this.board[t.y][t.x].card = null; });
          } else if (tp === 'MIRROR_STRIKE') {
            const mx = 4 - cx, my = 4 - cy;
            if (this.board[my][mx].card) this.board[my][mx].card = null;
            this.players.forEach(p => { if (p.alive && p.x === mx && p.y === my) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); } });
          } else if (tp === 'APOCALYPSE') {
            const countByOwner = new Map();
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) {
              const tc = this.board[y][x].card;
              if (tc) { countByOwner.set(tc.ownerId, (countByOwner.get(tc.ownerId) || 0) + 1); this.board[y][x].card = null; }
            }
            this.players.forEach(p => { const cnt = countByOwner.get(p.id) || 0; if (p.alive && cnt > 0) { hitIds.push(p.id); this.applyDamageHit(p, cnt * val, 'TRUE', owner); } });
          } else if (tp === 'MULTI_HIT') {
            const hits = c.effect.hits || 3, mode = c.effect.pierce ? 'TRUE' : 'STANDARD';
            for (let h = 0; h < hits; h++) {
              let anyHit = false;
              this.players.forEach(p => {
                if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) {
                  anyHit = true; if (!hitIds.includes(p.id)) hitIds.push(p.id);
                  this.applyDamageHit(p, val + (h === 0 ? buff : 0), mode, owner);
                }
              });
              this.ui.render?.();
              if (anyHit) await new Promise(r => setTimeout(r, 110));
            }
          } else if (tp === 'CONSUME_BLAST') {
            const cands = targets.filter(t => !(t.x===cx&&t.y===cy) && this.board[t.y][t.x].card);
            if (cands.length) {
              const pick = cands[Math.floor(Math.random()*cands.length)]; this.board[pick.y][pick.x].card = null;
              this.players.forEach(p => { if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); } });
            }
          } else if (tp === 'ORBITAL_HIGH_HP') {
            const topE = this.players.filter(p => p.alive && p.id !== c.ownerId).sort((a,b) => b.hp - a.hp)[0];
            if (topE) { hitIds.push(topE.id); this.applyDamageHit(topE, val + buff, 'TRUE', owner); }
          } else if (tp === 'SINGULARITY') {
            const free3 = targets.filter(t => !this.board[t.y][t.x].card);
            this.players.forEach((p, idx) => {
              if (p.alive && p.id !== c.ownerId && free3[idx]) { p.x = free3[idx].x; p.y = free3[idx].y; }
              if (p.alive && targets.some(t => t.x === p.x && t.y === p.y)) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'STANDARD', owner); }
            });
          } else if (tp === 'VEX_APOCALYPSE') {
            for (let y=0; y<5; y++) for (let x=0; x<5; x++) this.board[y][x].terrain = null;
            if (owner && owner.alive) { owner.poison = 0; owner.burn = 0; owner.aegis += 2; }
            this.players.forEach(p => { if (p.alive && p.id !== c.ownerId) { hitIds.push(p.id); this.applyDamageHit(p, val + buff, 'TRUE', owner); } });
          } else {
            if (tp === 'VOID_LIBRARY' && owner && owner.alive) this.drawCards(owner, c.effect.draw || 3);
            if (tp === 'URANIUM_BLAST') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'LAVA', turns: 3, value: 35, ownerId: c.ownerId }; });
            if (tp === 'CURSED_STATUE') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'CURSED', turns: 3, value: 40, ownerId: c.ownerId }; });
            let totalOnBoard = 0;
            if (tp === 'NEEDLE_STORM') for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (this.board[y][x].card) totalOnBoard++;
            let totalTer = 0;
            if (tp === 'TERRAIN_NUKE') for (let y=0; y<5; y++) for (let x=0; x<5; x++) if (this.board[y][x].terrain) totalTer++;

            this.players.forEach(p => {
              if (!p.alive || !targets.some(t => t.x === p.x && t.y === p.y)) return;
              const skipSelf = ['DRAIN','SHIELD_BURN','SELF_DMG_NUKE','VOID_LIBRARY','POISON','BURN','DETONATE_DOT','PLAGUE_SPREAD','VENOM_SNARE','LEECH_POISON','BLACK_PLAGUE','ENEMY_HAND_NUKE','NIGHTMARE_HAND','EXECUTE','EXECUTE_ALL','NEEDLE_STORM','VIPER_FANG','CURSED_STATUE','EMP_STORM','TERRAIN_NUKE'].includes(tp);
              if (skipSelf && p.id === c.ownerId) return;
              hitIds.push(p.id);

              if (['DAMAGE','CRUSH_COL','DECOY_BLAST','SELF_DMG_NUKE'].includes(tp)) this.applyDamageHit(p, val + buff, 'STANDARD', owner);
              else if (tp === 'INFINITY_BLADE') { this.applyDamageHit(p, val + buff, 'STANDARD', owner); c.effect.value += 15; }
              else if (tp === 'PIERCE' || tp === 'URANIUM_BLAST') this.applyDamageHit(p, val + buff, 'TRUE', owner);
              else if (tp === 'SHATTER') this.applyDamageHit(p, val + buff, 'SHATTER', owner);
              else if (tp === 'PERCENT_DMG') this.applyDamageHit(p, Math.max(1, Math.round(p.maxHp * (val / 100))) + buff, 'TRUE', owner);
              else if (tp === 'HAND_NUKE') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'STANDARD', owner);
              else if (tp === 'VOID_LIBRARY') this.applyDamageHit(p, ((owner?.hand.length || 0) * val) + buff, 'TRUE', owner);
              else if (tp === 'ENEMY_HAND_NUKE') this.applyDamageHit(p, (p.hand.length * val) + buff, 'STANDARD', owner);
              else if (tp === 'NIGHTMARE_HAND') { for (let k=0; k<2; k++) if (p.hand.length) p.hand.pop(); this.applyDamageHit(p, (p.hand.length * val) + buff, 'TRUE', owner); }
              else if (tp === 'NEEDLE_STORM') this.applyDamageHit(p, (totalOnBoard * val) + buff, 'TRUE', owner);
              else if (tp === 'TERRAIN_NUKE') this.applyDamageHit(p, (totalTer * val) + buff, 'STANDARD', owner);
              else if (tp === 'EMP_STORM') {
                for (let y=0; y<5; y++) for (let x=0; x<5; x++) { const tc = this.board[y][x].card; if (tc && tc.ownerId !== c.ownerId && tc.durability !== Infinity && --tc.durability <= 0) this.board[y][x].card = null; }
                this.applyDamageHit(p, val + buff, 'TRUE', owner);
              } else if (tp === 'EXECUTE' || tp === 'EXECUTE_ALL') {
                if (p.hp <= (c.effect.thresh || 120)) this.applyDamageHit(p, 9999, 'TRUE', owner);
                else this.applyDamageHit(p, val + buff, 'STANDARD', owner);
              } else if (tp === 'VIPER_FANG') {
                this.applyDamageHit(p, val + Math.round(p.maxHp * ((c.effect.pct || 12) / 100)) + buff, 'TRUE', owner);
                p.poison += 25;
              } else if (tp === 'POISON' || tp === 'VENOM_SNARE') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner); p.poison += val;
                if (tp === 'VENOM_SNARE') p.movesLeft = 0;
              } else if (tp === 'BURN') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner); p.burn += val;
              } else if (tp === 'PLAGUE_SPREAD') {
                this.applyDamageHit(p, val + buff, 'TRUE', owner); p.poison += val;
              } else if (tp === 'BLACK_PLAGUE') {
                p.poison += val; p.burn += val; this.ui.showFloatFx?.(p.x, p.y, `☠️🔥 +${val}`, '#a3e635');
              } else if (tp === 'DETONATE_DOT') {
                const dotSum = (p.poison + p.burn) * (c.effect.value || 2);
                p.poison = 0; p.burn = 0;
                this.applyDamageHit(p, Math.max(30, dotSum) + buff, 'TRUE', owner);
              } else if (tp === 'LEECH_POISON') {
                p.poison += val;
                if (owner && owner.alive) owner.hp = Math.min(owner.maxHp, owner.hp + p.poison);
              } else if (tp === 'HIT_DRAW') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                if (owner && owner.alive) this.drawCards(owner, c.effect.draw || 2);
              } else if (tp === 'DRAIN' || tp === 'CURSED_STATUE') {
                const before = p.hp + p.shield;
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                const dealt = Math.max(0, before - (p.hp + p.shield));
                if (owner && owner.alive && dealt > 0) owner.hp = Math.min(owner.maxHp, owner.hp + dealt);
              } else if (tp === 'SHIELD_BURN') {
                const burned = p.shield; p.shield = 0;
                this.applyDamageHit(p, Math.round(burned * (c.effect.value || 1.5)) + buff, 'TRUE', owner);
              } else if (tp === 'KNOCKBACK' || tp === 'PULL' || tp === 'PULL_TERRAIN') {
                this.applyDamageHit(p, val + buff, 'STANDARD', owner);
                if (tp === 'PULL_TERRAIN') targets.forEach(t => { this.board[t.y][t.x].terrain = { type: 'GRAVITY', turns: 2, value: 1, ownerId: c.ownerId }; });
                if (p.alive) {
                  const dx = tp === 'KNOCKBACK' ? Math.sign(p.x - cx) : Math.sign(cx - p.x);
                  const dy = tp === 'KNOCKBACK' ? Math.sign(p.y - cy) : Math.sign(cy - p.y);
                  const nx = p.x + dx, ny = p.y + dy;
                  if ((dx !== 0 || dy !== 0) && nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !this.players.some(o => o.alive && o.x === nx && o.y === ny)) { p.x = nx; p.y = ny; }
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
          else await new Promise(r => setTimeout(r, 160));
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
