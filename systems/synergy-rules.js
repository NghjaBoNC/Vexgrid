window.VexSynergyRules = (() => {
  const META = {
    FIRE: { icon: '🔥', label: 'Hỏa', color: '#fb923c' },
    WIND: { icon: '🌪️', label: 'Phong', color: '#5eead4' },
    LIGHTNING: { icon: '⚡', label: 'Lôi', color: '#38bdf8' },
    WATER: { icon: '🧪', label: 'Độc/Thủy', color: '#4ade80' },
    EARTH: { icon: '🪨', label: 'Địa', color: '#a78bfa' },
    HOLY: { icon: '✨', label: 'Thánh', color: '#34d399' },
    SHADOW: { icon: '🔮', label: 'Ám', color: '#c084fc' }
  };

  function getElements(c) {
    if (!c) return [];
    const tags = new Set(Array.isArray(c.elements) ? c.elements : []);
    const tp = c.effect?.type || '', ter = c.effect?.terrain || '';
    const txt = `${c.name || ''} ${c.desc || ''}`;
    if (ter === 'LAVA' || ['BURN', 'URANIUM_BLAST', 'GENESIS_FIELD'].includes(tp) || /lửa|hỏa|dung nham|nham thạch|thiêu|cháy|bỏng|rèn|fire|lava|flame|burn|magma/i.test(txt)) tags.add('FIRE');
    if (['KNOCKBACK', 'PULL', 'PULL_TERRAIN', 'DASH', 'TELEPORT_STEP', 'SCATTER', 'SWAP_POS'].includes(tp) || /gió|phong|bão|lốc|thổi|đẩy|kéo|lướt|xoáy|wind|gust|gale|cyclone|tornado/i.test(txt)) tags.add('WIND');
    if (ter === 'OVERCHARGE' || ['EMP_STORM', 'CORE_REACTOR'].includes(tp) || /sét|lôi|điện|siêu dẫn|xung|sấm|lightning|thunder|shock|emp|volt/i.test(txt)) tags.add('LIGHTNING');
    if (['POISON', 'VENOM_SNARE', 'PLAGUE_SPREAD', 'LEECH_POISON', 'BLACK_PLAGUE', 'DETONATE_DOT'].includes(tp) || /độc|nước|thủy|băng|sương|mưa|axit|dịch|poison|venom|toxic|water|frost|plague/i.test(txt)) tags.add('WATER');
    if (ter === 'GRAVITY' || ['CRUSH_COL', 'DETONATE_TERRAIN', 'HARVEST_TERRAIN', 'TERRAIN_NUKE'].includes(tp) || /đất|địa|đá|trọng trường|núi|chấn|earth|gravity|stone|quake|geo/i.test(txt)) tags.add('EARTH');
    if (ter === 'SANCTUARY' || ['SANCTUARY_AEGIS', 'CONVERT_SANCTUARY', 'CLEAR_TERRAIN', 'REGEN'].includes(tp) || /thánh|quang|hồi|thanh tẩy|ánh sáng|thiên|holy|sanctuary|light|heal|purify/i.test(txt)) tags.add('HOLY');
    if (ter === 'CURSED' || ['CURSED_STATUE', 'VOID_LIBRARY', 'BLOOD_PACT', 'NIGHTMARE_HAND'].includes(tp) || /nguyền|hư vô|bóng tối|ám|hắc|tử|ma|cursed|void|shadow|dark|hex|curse/i.test(txt)) tags.add('SHADOW');
    return [...tags];
  }

  function neighbors(x, y) {
    return [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([nx,ny]) => nx >= 0 && nx < 5 && ny >= 0 && ny < 5);
  }

  function evaluate(eng, card, cx, cy, targets, owner) {
    const els = getElements(card);
    if (!els.length || !eng?.board) return [];
    const logs = [];
    const scope = new Set(targets.map(t => `${t.x},${t.y}`));
    targets.forEach(t => neighbors(t.x, t.y).forEach(([nx, ny]) => scope.add(`${nx},${ny}`)));

    // 1. WIND + LAVA -> Spreads LAVA to adjacent cells with (turns - 1)
    if (els.includes('WIND')) {
      const lavaSources = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const t = eng.board[y][x]?.terrain;
        if (t?.type === 'LAVA' && (t.turns || 0) > 1 && (card.pattern === 'FULL_5x5' || scope.has(`${x},${y}`))) {
          lavaSources.push({ x, y, turns: t.turns, value: t.value || 25 });
        }
      }
      const spreadLimit = window.hasVexCore?.(owner, 'core_02') ? 2 : 1;
      let spreadCount = 0;
      lavaSources.forEach(src => {
        const nextTurns = src.turns - 1;
        if (nextTurns <= 0) return;
        const cands = neighbors(src.x, src.y)
          .filter(([nx, ny]) => {
            const curT = eng.board[ny][nx]?.terrain;
            return !curT || (curT.type === 'LAVA' && (curT.turns || 0) < nextTurns);
          })
          .sort((a, b) => (Math.abs(b[0] - cx) + Math.abs(b[1] - cy)) - (Math.abs(a[0] - cx) + Math.abs(a[1] - cy)));
        cands.slice(0, spreadLimit).forEach(([nx, ny]) => {
          const bonusVal = window.hasVexCore?.(owner, 'core_01') ? 15 : 0;
          eng.board[ny][nx].terrain = { type: 'LAVA', turns: nextTurns, value: src.value + bonusVal, ownerId: owner?.id ?? 0 };
          spreadCount++;
          eng.ui?.showFloatFx?.(nx, ny, `🔥🌪️ Lan (${nextTurns}v)`, '#fb923c');
        });
      });
      if (spreadCount > 0) logs.push(`🔥🌪️ Hỏa Phong Bão: Gió thổi lửa lan sang ${spreadCount} ô kề (giảm 1 vòng tồn tại)!`);

      // Wind + Cursed/Poison swirl spread
      let swirlCount = 0;
      [...scope].forEach(k => {
        const [x, y] = k.split(',').map(Number);
        const t = eng.board[y]?.[x]?.terrain;
        if (t && ['CURSED', 'POISON'].includes(t.type) && (t.turns || 0) > 1) {
          const adj = neighbors(x, y).find(([nx, ny]) => !eng.board[ny][nx]?.terrain);
          if (adj) {
            eng.board[adj[1]][adj[0]].terrain = { type: t.type, turns: t.turns - 1, value: t.value, ownerId: owner?.id ?? 0 };
            swirlCount++;
          }
        }
      });
      if (swirlCount > 0) logs.push(`🌪️🔮 Lốc Xoáy Ám Khí: Thổi lan ${swirlCount} vùng nguyền/độc!`);
    }

    // 2. LIGHTNING + POISON -> Electro-Toxic Chain
    if (els.includes('LIGHTNING')) {
      let shocked = 0;
      targets.forEach(t => {
        const hasPoisonTer = eng.board[t.y][t.x]?.terrain?.type === 'POISON';
        const victim = eng.players.find(p => p.alive && p.id !== owner?.id && p.x === t.x && p.y === t.y && (p.poison > 0 || hasPoisonTer));
        if (victim) {
          eng.applyDamageHit(victim, 30, 'PIERCE', owner);
          victim.poison = (victim.poison || 0) + 10;
          shocked++;
          eng.ui?.showFloatFx?.(victim.x, victim.y, '⚡🧪 Điện Độc -30', '#38bdf8');
        }
      });
      if (shocked > 0) logs.push(`⚡🧪 Siêu Dẫn Điện Độc: Kích nổ độc tố gây 30 sát thương xuyên giáp!`);
    }

    // 3. EARTH + LAVA -> Magma Eruption
    if (els.includes('EARTH')) {
      let erupted = 0;
      targets.forEach(t => {
        if (eng.board[t.y][t.x]?.terrain?.type === 'LAVA') {
          eng.players.forEach(p => {
            if (p.alive && p.id !== owner?.id && Math.abs(p.x - t.x) + Math.abs(p.y - t.y) <= 1) {
              eng.applyDamageHit(p, 35, 'STANDARD', owner);
              erupted++;
            }
          });
        }
      });
      if (erupted > 0) logs.push(`🪨🔥 Địa Chấn Dung Nham: Kích nổ nham thạch gây 35 sát thương!`);
    }

    // 4. HOLY + CURSED/POISON -> Purify into Sanctuary
    if (els.includes('HOLY')) {
      let purified = 0;
      targets.forEach(t => {
        const cur = eng.board[t.y][t.x]?.terrain;
        if (cur && ['CURSED', 'POISON'].includes(cur.type)) {
          eng.board[t.y][t.x].terrain = { type: 'SANCTUARY', turns: 2, value: 30, ownerId: owner?.id ?? 0 };
          purified++;
        }
      });
      if (purified > 0 && owner?.alive) {
        owner.shield += 25;
        logs.push(`✨🔮 Thánh Hỏa Thanh Tẩy: Chuyển hóa ${purified} ô xấu thành Thánh Địa (+25 Giáp)!`);
      }
    }

    if (els.includes("LIGHTNING")) {
      const gravCells = targets.filter(t => {
        const ter = eng.board?.[t.y]?.[t.x]?.terrain;
        const tp = String(ter?.type || ter || "").toUpperCase();
        return tp.includes("GRAV") || tp.includes("OVER");
      });
      if (gravCells.length) {
        eng.players.forEach(pl => {
          if (!pl.alive || pl.id === owner.id) return;
          if (gravCells.some(c => Math.abs(c.x - pl.x) + Math.abs(c.y - pl.y) <= 1)) {
            eng.applyDamageHit(pl, 30, "TRUE", owner);
          }
        });
        logs.push("⚡+🌀 Đoản Mạch Trọng Trường: +30 sát thương chuẩn vùng từ trường!");
      }
    }
    if (els.includes("WATER") || els.includes("POISON")) {
      const lavaCells = targets.filter(t => {
        const ter = eng.board?.[t.y]?.[t.x]?.terrain;
        return String(ter?.type || ter || "").toUpperCase().includes("LAVA");
      });
      if (lavaCells.length) {
        eng.players.forEach(pl => {
          if (!pl.alive || pl.id === owner.id) return;
          if (lavaCells.some(c => c.x === pl.x && c.y === pl.y)) {
            eng.applyDamageHit(pl, 25, "MAGIC", owner);
            pl.poison = (pl.poison || 0) + 10;
          }
        });
        logs.push("💧+🔥 Dập Nham Hóa Độc: -25 máu & +10 Độc mục tiêu trên Dung Nham!");
      }
    }
    if (els.includes("HOLY")) {
      const curseCells = targets.filter(t => {
        const ter = eng.board?.[t.y]?.[t.x]?.terrain;
        return String(ter?.type || ter || "").toUpperCase().includes("CURS");
      });
      if (curseCells.length && owner?.alive) {
        owner.shield = (owner.shield || 0) + 20;
        logs.push("✨+🔮 Thánh Trận Phá Nguyền: +20 Giáp khi đánh vào Vùng Nguyền!");
      }
    }
    return logs;
  }

  return { META, getElements, evaluate };
})();

window.VexSynergyRules.getReadyCombos = function(eng, card) {
  if (!eng?.board || !card) return [];
  const els = this.getElements(card);
  if (!els.length) return [];
  const ownerId = eng.currentPlayer?.id;
  const combos = [];

  const findTiles = types => {
    const out = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const t = eng.board[y][x]?.terrain;
      if (t && types.includes(t.type)) out.push({ x, y, turns: t.turns || 0 });
    }
    return out;
  };

  if (els.includes('WIND')) {
    const lavas = findTiles(['LAVA']).filter(t => t.turns > 1);
    if (lavas.length) combos.push({
      badge: '🌪️+🔥 Lan Lửa',
      title: 'Hỏa Phong Bão (🌪️ Phong + 🔥 Dung Nham)',
      effect: 'Đặt vào hoặc cạnh ô Dung Nham để thổi lửa lan sang ô kề (-1 vòng tồn tại).',
      cells: lavas
    });
    const darks = findTiles(['CURSED', 'POISON']).filter(t => t.turns > 1);
    if (darks.length) combos.push({
      badge: '🌪️+🔮 Lan Ám',
      title: 'Lốc Xoáy Ám Khí (🌪️ Phong + 🔮 Nguyền/Độc)',
      effect: 'Thổi lan vùng Nguyền Rủa hoặc Độc sang ô trống bên cạnh (-1 vòng).',
      cells: darks
    });
  }

  if (els.includes('LIGHTNING')) {
    const pCells = findTiles(['POISON']);
    (eng.players || []).forEach(p => {
      if (p.alive && p.id !== ownerId && p.poison > 0) pCells.push({ x: p.x, y: p.y });
    });
    if (pCells.length) combos.push({
      badge: '⚡+🧪 Điện Độc',
      title: 'Siêu Dẫn Điện Độc (⚡ Lôi + 🧪 Độc)',
      effect: 'Đánh trúng địch đang dính Độc hoặc đứng trên ô Độc: +30 xuyên giáp & +10 Độc.',
      cells: pCells
    });
  }

  if (els.includes('EARTH')) {
    const lavas = findTiles(['LAVA']);
    if (lavas.length) combos.push({
      badge: '🪨+🔥 Nổ Nham',
      title: 'Địa Chấn Dung Nham (🪨 Địa + 🔥 Dung Nham)',
      effect: 'Đánh trúng ô Dung Nham để kích nổ 35 sát thương cho địch đứng kề.',
      cells: lavas
    });
  }

  if (els.includes('HOLY')) {
    const bads = findTiles(['CURSED', 'POISON']);
    if (bads.length) combos.push({
      badge: '✨+🔮 Thanh Tẩy',
      title: 'Thánh Hỏa Thanh Tẩy (✨ Thánh + 🔮 Nguyền/Độc)',
      effect: 'Chuyển hóa ô Nguyền/Độc trong vùng thành Thánh Địa (2 vòng) & +25 Giáp.',
      cells: bads
    });
  }

  if (els.includes("LIGHTNING")) {
    const gCells = findTiles(["GRAVITY", "OVERCHARGE"]);
    if (gCells.length) combos.push({
      badge: "⚡+🌀 Đoản Mạch",
      title: "Đoản Mạch Trọng Trường (⚡ Lôi + 🌀 Trọng Trường/Siêu Dẫn)",
      effect: "Đánh trúng vùng có Trọng Trường/Siêu Dẫn: gây 30 sát thương chuẩn cho địch lân cận.",
      cells: gCells
    });
  }
  if (els.includes("WATER") || els.includes("POISON")) {
    const lCells = findTiles(["LAVA"]);
    if (lCells.length) combos.push({
      badge: "💧+🔥 Dập Nham",
      title: "Dập Nham Hóa Độc (💧/🧪 Thủy/Độc + 🔥 Dung Nham)",
      effect: "Đánh trúng ô Dung Nham: gây 25 sát thương & +10 Độc cho địch đứng trên đó.",
      cells: lCells
    });
  }
  if (els.includes("HOLY")) {
    const cCells = findTiles(["CURSED"]);
    if (cCells.length) combos.push({
      badge: "✨+🔮 Phá Nguyền",
      title: "Thánh Trận Phá Nguyền (✨ Thánh + 🔮 Vùng Nguyền)",
      effect: "Đánh trúng Vùng Nguyền: nhận +20 Giáp bảo hộ cho bản thân.",
      cells: cCells
    });
  }
  return combos;
};

window.VexSynergyRules.getReadyCombos = function(eng, card) {
  if (!eng?.board || !card) return [];
  const els = this.getElements(card);
  if (!els.length) return [];
  const ownerId = eng.currentPlayer?.id;
  const combos = [];

  const findTiles = types => {
    const out = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const t = eng.board[y][x]?.terrain;
      if (t && types.includes(t.type)) out.push({ x, y, turns: t.turns || 0 });
    }
    return out;
  };

  if (els.includes('WIND')) {
    const lavas = findTiles(['LAVA']).filter(t => t.turns > 1);
    if (lavas.length) combos.push({
      badge: '🌪️+🔥 Lan Lửa',
      title: 'Hỏa Phong Bão (🌪️ Phong + 🔥 Dung Nham)',
      effect: 'Đặt vào hoặc cạnh ô Dung Nham để thổi lửa lan sang ô kề (-1 vòng tồn tại).',
      cells: lavas
    });
    const darks = findTiles(['CURSED', 'POISON']).filter(t => t.turns > 1);
    if (darks.length) combos.push({
      badge: '🌪️+🔮 Lan Ám',
      title: 'Lốc Xoáy Ám Khí (🌪️ Phong + 🔮 Nguyền/Độc)',
      effect: 'Thổi lan vùng Nguyền Rủa hoặc Độc sang ô trống bên cạnh (-1 vòng).',
      cells: darks
    });
  }

  if (els.includes('LIGHTNING')) {
    const pCells = findTiles(['POISON']);
    (eng.players || []).forEach(p => {
      if (p.alive && p.id !== ownerId && p.poison > 0) pCells.push({ x: p.x, y: p.y });
    });
    if (pCells.length) combos.push({
      badge: '⚡+🧪 Điện Độc',
      title: 'Siêu Dẫn Điện Độc (⚡ Lôi + 🧪 Độc)',
      effect: 'Đánh trúng địch đang dính Độc hoặc đứng trên ô Độc: +30 xuyên giáp & +10 Độc.',
      cells: pCells
    });
  }

  if (els.includes('EARTH')) {
    const lavas = findTiles(['LAVA']);
    if (lavas.length) combos.push({
      badge: '🪨+🔥 Nổ Nham',
      title: 'Địa Chấn Dung Nham (🪨 Địa + 🔥 Dung Nham)',
      effect: 'Đánh trúng ô Dung Nham để kích nổ 35 sát thương cho địch đứng kề.',
      cells: lavas
    });
  }

  if (els.includes('HOLY')) {
    const bads = findTiles(['CURSED', 'POISON']);
    if (bads.length) combos.push({
      badge: '✨+🔮 Thanh Tẩy',
      title: 'Thánh Hỏa Thanh Tẩy (✨ Thánh + 🔮 Nguyền/Độc)',
      effect: 'Chuyển hóa ô Nguyền/Độc trong vùng thành Thánh Địa (2 vòng) & +25 Giáp.',
      cells: bads
    });
  }

  return combos;
};
