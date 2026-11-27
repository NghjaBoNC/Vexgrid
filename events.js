const EVENT_POOL = [
  { id: 'BLINK', name: 'Giao Thức Dịch Chuyển', icon: '🏃', desc: 'Mỗi người nhận 2 điểm đi bộ (ngang/dọc) trong vòng này!' },
  { id: 'QUANTUM', name: 'Bước Nhảy Lượng Tử', icon: '🌀', desc: 'Mỗi người nhận 1 bước dịch chuyển tự do tới bất kỳ ô trống nào!' },
  { id: 'OVERDRIVE', name: 'Tăng Tốc Hệ Thống', icon: '⚡', desc: 'Mỗi người nhận 1 điểm đi bộ và được đặt thêm +1 thẻ bài vòng này!' },
  { id: 'SHOCKWAVE', name: 'Sóng Xung Kích Tâm Điểm', icon: '💥', desc: 'Ô trung tâm (3,3) nổ 35 sát thương và đẩy lùi toàn bộ quân cờ ra rìa!' },
  { id: 'SWAP', name: 'Đảo Lộn Tọa Độ', icon: '🔀', desc: 'Toàn bộ quân cờ đang sống bị hoán đổi vị trí cho nhau!' },
  { id: 'GRID_SHIFT', name: 'Băng Chuyền Dữ Liệu', icon: ' conveyor', desc: 'Một hàng hoặc cột ngẫu nhiên trượt vòng tròn 1 ô!' },
  { id: 'OVERCLOCK', name: 'Quá Tải Mạch', icon: '🔥', desc: 'Toàn bộ chỉ số thẻ bài kích hoạt vòng này tăng +50%!' },
  { id: 'ORBITAL', name: 'Mưa Thiên Thạch', icon: '☄️', desc: '4 ô cảnh báo đỏ sẽ nổ tung gây 80 sát thương vào cuối vòng!' },
  { id: 'ENERGY_RIFT', name: 'Vùng Năng Lượng Rò Rỉ', icon: '💠', desc: '3 ô xanh lá sẽ cấp +60 Giáp và +40 HP cho ai đứng đó cuối vòng!' }
];

const VexgridEvents = {
  pickRandomCells(count) {
    const all = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) all.push({ x, y });
    all.sort(() => Math.random() - 0.5);
    return all.slice(0, count);
  },

  async triggerRoundStart(eng) {
    eng.activeEvent = null;
    eng.overclockMult = 1;
    eng.bonusPlayThisRound = 0;
    eng.hazardCells = [];
    eng.riftCells = [];
    eng.players.forEach(p => { p.movesLeft = 0; p.moveType = 'STEP'; });

    if (eng.round <= 1 || !eng.eventInterval || (eng.round % eng.eventInterval !== 0)) return;

    const ev = { ...EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)] };
    if (ev.id === 'GRID_SHIFT') ev.icon = '⇄';
    eng.activeEvent = ev;

    if (ev.id === 'BLINK') {
      eng.players.forEach(p => { if (p.alive) { p.movesLeft = 2; p.moveType = 'STEP'; } });
    } else if (ev.id === 'QUANTUM') {
      eng.players.forEach(p => { if (p.alive) { p.movesLeft = 1; p.moveType = 'TELEPORT'; } });
    } else if (ev.id === 'OVERDRIVE') {
      eng.bonusPlayThisRound = 1;
      eng.players.forEach(p => { if (p.alive) { p.movesLeft = 1; p.moveType = 'STEP'; } });
    } else if (ev.id === 'OVERCLOCK') {
      eng.overclockMult = 1.5;
    } else if (ev.id === 'ORBITAL') {
      eng.hazardCells = this.pickRandomCells(4);
    } else if (ev.id === 'ENERGY_RIFT') {
      eng.riftCells = this.pickRandomCells(3);
    } else if (ev.id === 'SWAP') {
      const alive = eng.players.filter(p => p.alive);
      if (alive.length >= 2) {
        const coords = alive.map(p => ({ x: p.x, y: p.y }));
        const shift = 1 + Math.floor(Math.random() * (alive.length - 1));
        alive.forEach((p, idx) => {
          const next = coords[(idx + shift) % alive.length];
          p.x = next.x; p.y = next.y;
        });
      }
    } else if (ev.id === 'SHOCKWAVE') {
      const hitIds = [];
      eng.players.forEach(p => {
        if (p.alive && p.x === 2 && p.y === 2) {
          let dmg = 35;
          const abs = Math.min(p.shield, dmg);
          p.shield -= abs; dmg -= abs;
          if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
          hitIds.push(p.id);
          if (p.hp === 0) p.alive = false;
        }
      });
      const sorted = eng.players.filter(p => p.alive && !(p.x === 2 && p.y === 2))
        .sort((a, b) => (Math.abs(b.x - 2) + Math.abs(b.y - 2)) - (Math.abs(a.x - 2) + Math.abs(a.y - 2)));
      sorted.forEach(p => {
        const nx = p.x + Math.sign(p.x - 2), ny = p.y + Math.sign(p.y - 2);
        if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !eng.players.some(o => o.alive && o.x === nx && o.y === ny)) {
          p.x = nx; p.y = ny;
        }
      });
      await eng.ui.highlightActiveZone?.([{ x: 2, y: 2 }], []);
      if (hitIds.length) await eng.ui.shakePlayers?.(hitIds);
    } else if (ev.id === 'GRID_SHIFT') {
      const isRow = Math.random() < 0.5;
      const idx = Math.floor(Math.random() * 5);
      ev.desc = isRow ? `Hàng ngang số ${idx + 1} bị trượt sang phải 1 ô!` : `Cột dọc số ${idx + 1} bị trượt xuống dưới 1 ô!`;
      if (isRow) {
        const lastCard = eng.board[idx][4].card;
        for (let x = 4; x > 0; x--) {
          eng.board[idx][x].card = eng.board[idx][x - 1].card;
          if (eng.board[idx][x].card) eng.board[idx][x].card.x = x;
        }
        eng.board[idx][0].card = lastCard;
        if (lastCard) lastCard.x = 0;
        eng.players.forEach(p => { if (p.alive && p.y === idx) p.x = (p.x + 1) % 5; });
      } else {
        const lastCard = eng.board[4][idx].card;
        for (let y = 4; y > 0; y--) {
          eng.board[y][idx].card = eng.board[y - 1][idx].card;
          if (eng.board[y][idx].card) eng.board[y][idx].card.y = y;
        }
        eng.board[0][idx].card = lastCard;
        if (lastCard) lastCard.y = 0;
        eng.players.forEach(p => { if (p.alive && p.x === idx) p.y = (p.y + 1) % 5; });
      }
    }

    eng.ui.onEventAnnounce?.(ev);
    eng.ui.render?.();
  },

  async triggerRoundEnd(eng) {
    if (eng.gameOver) return;
    if (eng.riftCells.length) {
      await eng.ui.highlightActiveZone?.(eng.riftCells, []);
      eng.players.forEach(p => {
        if (p.alive && eng.riftCells.some(c => c.x === p.x && c.y === p.y)) {
          p.shield += 60;
          p.hp = Math.min(p.maxHp, p.hp + 40);
        }
      });
      eng.ui.render?.();
    }
    if (eng.hazardCells.length && !eng.gameOver) {
      await eng.ui.highlightActiveZone?.(eng.hazardCells, []);
      const hitIds = [];
      eng.players.forEach(p => {
        if (p.alive && eng.hazardCells.some(c => c.x === p.x && c.y === p.y)) {
          let dmg = 80;
          const abs = Math.min(p.shield, dmg);
          p.shield -= abs; dmg -= abs;
          if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
          hitIds.push(p.id);
          if (p.hp === 0) p.alive = false;
        }
      });
      eng.ui.render?.();
      if (hitIds.length) await eng.ui.shakePlayers?.(hitIds);
    }
  }
};
