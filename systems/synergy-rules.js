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

  const getTp = t => String(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id || '')).toUpperCase();

  function getElements(c) {
    if (!c) return [];
    const tags = new Set(Array.isArray(c.elements) ? c.elements : []);
    const tp = String(c.effect?.type || '').toUpperCase();
    const ter = String(c.effect?.terrain || '').toUpperCase();
    const txt = `${c.name || ''} ${c.desc || ''}`;

    if (ter === 'LAVA' || ['BURN', 'URANIUM_BLAST', 'GENESIS_FIELD', 'SHIELD_BURN', 'DETONATE_TERRAIN', 'DMG', 'AOE_DMG', 'SNIPE', 'BOMB'].includes(tp) || /lửa|hỏa|dung nham|nham thạch|thiêu|cháy|bỏng|rèn|pháo|nổ|đạn|nhiệt|fire|lava|flame|burn|magma|blast/i.test(txt)) tags.add('FIRE');
    if (['KNOCKBACK', 'PULL', 'PULL_TERRAIN', 'DASH', 'TELEPORT_STEP', 'SCATTER', 'SWAP_POS', 'SWAP_MIRROR', 'SWAP_RANDOM_BOARD', 'ROTATE_3X3', 'TIME_REWIND', 'DRAW', 'HASTE'].includes(tp) || /gió|phong|bão|lốc|thổi|đẩy|kéo|lướt|xoáy|thời gian|dịch chuyển|đảo|tua|wind|gust|gale|cyclone|tornado|time|warp|swap/i.test(txt)) tags.add('WIND');
    if (ter === 'OVERCHARGE' || ['EMP_STORM', 'CORE_REACTOR', 'TRIGGER_CELLS', 'ECHO_CAST', 'DOUBLE_ECHO', 'MULTI_HIT', 'HIT_DRAW', 'RECHARGE', 'ENERGY', 'STUN'].includes(tp) || /sét|lôi|điện|siêu dẫn|xung|sấm|kích nổ|vành đai|tín hiệu|lượng tử|năng lượng|lightning|thunder|shock|emp|volt|pulse|quantum/i.test(txt)) tags.add('LIGHTNING');
    if (['POISON', 'VENOM_SNARE', 'PLAGUE_SPREAD', 'LEECH_POISON', 'BLACK_PLAGUE', 'DETONATE_DOT', 'SLOW', 'FREEZE'].includes(tp) || /độc|nước|thủy|băng|sương|mưa|axit|dịch|nhiễm|poison|venom|toxic|water|frost|plague|acid/i.test(txt)) tags.add('WATER');
    if (ter === 'GRAVITY' || ['CRUSH_COL', 'HARVEST_TERRAIN', 'TERRAIN_NUKE', 'SHIELD', 'AEGIS', 'AEGIS_SHIELD', 'SHIELD_BASH', 'FORTIFY', 'SINGULARITY', 'SET_TERRAIN'].includes(tp) || /đất|địa|đá|trọng trường|núi|chấn|hố sụt|lỗ đen|khiên|giáp|màng|tường|earth|gravity|stone|quake|geo|shield|aegis|void/i.test(txt)) tags.add('EARTH');
    if (ter === 'SANCTUARY' || ['SANCTUARY_AEGIS', 'CONVERT_SANCTUARY', 'CLEAR_TERRAIN', 'REGEN', 'HEAL', 'SHIELD_HEAL', 'CLEANSE', 'CLEANSE_SHIELD', 'BUFF_ATK'].includes(tp) || /thánh|quang|hồi|thanh tẩy|ánh sáng|thiên|ban phước|sinh mệnh|holy|sanctuary|light|heal|purify|bless/i.test(txt)) tags.add('HOLY');
    if (ter === 'CURSED' || ['CURSED_STATUE', 'VOID_LIBRARY', 'BLOOD_PACT', 'NIGHTMARE_HAND', 'PIERCE', 'EXECUTION', 'LIFESTEAL', 'DRAIN', 'DEBUFF', 'WEAKEN', 'VEX_APOCALYPSE'].includes(tp) || /nguyền|hư vô|bóng tối|ám|hắc|tử|ma|xuyên|hút|kết liễu|cursed|void|shadow|dark|hex|curse|pierce|execute/i.test(txt)) tags.add('SHADOW');

    if (!tags.size) tags.add('LIGHTNING');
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

    const nearCell = (cells, pl, r = 1) => cells.some(c => Math.abs(c.x - pl.x) + Math.abs(c.y - pl.y) <= r);
    const getTerCells = keys => targets.filter(t => {
      const tp = getTp(eng.board?.[t.y]?.[t.x]?.terrain);
      return tp && keys.some(k => tp.includes(k));
    });

    if (els.includes('WIND')) {
      const lavaSources = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const t = eng.board[y][x]?.terrain;
        const turns = typeof t === 'object' ? (t.turns || 2) : 2;
        if (getTp(t).includes('LAVA') && turns > 1 && (card.pattern === 'FULL_5x5' || scope.has(`${x},${y}`))) {
          lavaSources.push({ x, y, turns, value: t?.value || 25 });
        }
      }
      const spreadLimit = window.hasVexCore?.(owner, 'core_02') ? 2 : 1;
      let spreadCount = 0;
      lavaSources.forEach(src => {
        const nextTurns = src.turns - 1;
        if (nextTurns <= 0) return;
        const cands = neighbors(src.x, src.y).filter(([nx, ny]) => !eng.board[ny][nx]?.terrain);
        cands.slice(0, spreadLimit).forEach(([nx, ny]) => {
          eng.board[ny][nx].terrain = { type: 'LAVA', turns: nextTurns, value: src.value, ownerId: owner?.id ?? 0 };
          spreadCount++;
        });
      });
      if (spreadCount > 0) logs.push(`🔥🌪️ Hỏa Phong Bão: Gió thổi lửa lan sang ${spreadCount} ô kề!`);

      const p = getTerCells(['POIS']);
      if (p.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(p, pl, 1)) pl.poison = (pl.poison || 0) + 12; });
        logs.push('🌪️+🧪 Bão Độc: +12 Độc lan tỏa toàn vùng!');
      }
    }

    if (els.includes('LIGHTNING')) {
      const g = getTerCells(['GRAV', 'OVER']);
      if (g.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(g, pl, 1)) eng.applyDamageHit(pl, 30, 'TRUE', owner); });
        logs.push('⚡+🌀 Đoản Mạch: +30 sát thương chuẩn vùng từ trường!');
      }
      const lv = getTerCells(['LAVA']);
      if (lv.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(lv, pl, 1)) eng.applyDamageHit(pl, 30, 'TRUE', owner); });
        logs.push('⚡+🔥 Quá Tải Nhiệt: +30 sát thương chuẩn kích nổ Dung Nham!');
      }
      const po = getTerCells(['POIS']);
      if (po.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(po, pl, 1)) { eng.applyDamageHit(pl, 25, 'TRUE', owner); pl.poison = (pl.poison || 0) + 10; } });
        logs.push('⚡+🧪 Điện Độc: +25 sát thương chuẩn & +10 Độc!');
      }
    }

    if (els.includes('WATER')) {
      const lv = getTerCells(['LAVA']);
      if (lv.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(lv, pl, 0)) { eng.applyDamageHit(pl, 25, 'MAGIC', owner); pl.poison = (pl.poison || 0) + 10; } });
        logs.push('💧+🔥 Dập Nham: -25 máu & +10 Độc trên Dung Nham!');
      }
      const s = getTerCells(['SANC']);
      if (s.length && owner?.alive) {
        owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + 20);
        owner.shield = (owner.shield || 0) + 10;
        logs.push('💧+✨ Thánh Thủy: +20 HP & +10 Giáp!');
      }
    }

    if (els.includes('HOLY')) {
      const c = getTerCells(['CURS', 'POIS']);
      if (c.length && owner?.alive) {
        owner.shield = (owner.shield || 0) + 25;
        logs.push('✨+🔮 Thanh Tẩy: +25 Giáp bảo hộ!');
      }
      const lv = getTerCells(['LAVA']);
      if (lv.length && owner?.alive) {
        owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + 20);
        owner.shield = (owner.shield || 0) + 15;
        logs.push('✨+🔥 Thánh Quang Dập Lửa: +20 HP & +15 Giáp!');
      }
    }

    if (els.includes('FIRE')) {
      const p = getTerCells(['POIS']);
      if (p.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(p, pl, 1)) eng.applyDamageHit(pl, 28, 'MAGIC', owner); });
        logs.push('🔥+🧪 Bùng Nổ Độc: +28 sát thương phép nổ khí độc!');
      }
      const o = getTerCells(['OVER']);
      if (o.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(o, pl, 1)) eng.applyDamageHit(pl, 32, 'MAGIC', owner); });
        logs.push('🔥+⚡ Nhiệt Điện: +32 sát thương hồ quang!');
      }
      const lv = getTerCells(['LAVA']);
      if (lv.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(lv, pl, 1)) eng.applyDamageHit(pl, 28, 'MAGIC', owner); });
        logs.push('🔥+🔥 Cộng Hưởng Nham: +28 sát thương phép bùng lửa!');
      }
    }

    if (els.includes('EARTH')) {
      const lv = getTerCells(['LAVA']);
      if (lv.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(lv, pl, 1)) eng.applyDamageHit(pl, 35, 'PHYS', owner); });
        logs.push('🪨+🔥 Nổ Nham: +35 sát thương địa chấn dung nham!');
      }
      const g = getTerCells(['GRAV']);
      if (g.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(g, pl, 1)) eng.applyDamageHit(pl, 25, 'PHYS', owner); });
        if (owner?.alive) owner.shield = (owner.shield || 0) + 15;
        logs.push('🪨+🌀 Địa Chấn: +25 sát thương & +15 Giáp!');
      }
    }

    if (els.includes('SHADOW')) {
      const c = getTerCells(['CURS']);
      if (c.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(c, pl, 1)) eng.applyDamageHit(pl, 20, 'TRUE', owner); });
        if (owner?.alive) owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + 15);
        logs.push('🌑+🔮 Nuốt Chửng: +20 sát thương chuẩn & hút 15 HP!');
      }
      const s = getTerCells(['SANC']);
      if (s.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(s, pl, 1)) eng.applyDamageHit(pl, 35, 'TRUE', owner); });
        logs.push('🌑+✨ Nhật Thực: +35 sát thương chuẩn phản chấn!');
      }
      const lv = getTerCells(['LAVA']);
      if (lv.length) {
        eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id && nearCell(lv, pl, 1)) eng.applyDamageHit(pl, 22, 'TRUE', owner); });
        if (owner?.alive) owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + 12);
        logs.push('🌑+🔥 Hắc Hỏa Thiêu: +22 sát thương chuẩn & hút 12 HP!');
      }
    }

    return logs;
  }

  function getReadyCombos(eng, card) {
    if (!eng?.board || !card) return [];
    const els = getElements(card);
    if (!els.length) return [];
    const combos = [];

    const findTiles = keys => {
      const out = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const t = eng.board[y][x]?.terrain;
        const tp = getTp(t);
        if (tp && keys.some(k => tp.includes(k))) out.push({ x, y, turns: (typeof t === 'object' ? t.turns : 2) || 2 });
      }
      return out;
    };

    const lv = findTiles(['LAVA']);
    const po = findTiles(['POIS']);
    const cu = findTiles(['CURS']);
    const sa = findTiles(['SANC']);
    const ov = findTiles(['OVER']);
    const gr = findTiles(['GRAV']);

    if (els.includes('WIND')) {
      if (lv.length) combos.push({ badge: '🌪️+🔥 Lan Lửa', title: 'Hỏa Phong Bão (🌪️ Phong + 🔥 Dung Nham)', effect: 'Thổi lửa lan sang ô trống bên cạnh.', cells: lv });
      if (po.length) combos.push({ badge: '🌪️+🧪 Bão Độc', title: 'Bão Độc (🌪️ Phong + 🧪 Đầm Độc)', effect: 'Dồn +12 Độc cho địch trong/cạnh ô Độc.', cells: po });
    }
    if (els.includes('LIGHTNING')) {
      if (gr.length || ov.length) combos.push({ badge: '⚡+🌀 Đoản Mạch', title: 'Đoản Mạch (⚡ Lôi + 🌀 Trọng Trường/Siêu Dẫn)', effect: 'Giật 30 sát thương chuẩn địch trong/cạnh vùng.', cells: [...gr, ...ov] });
      if (lv.length) combos.push({ badge: '⚡+🔥 Quá Tải Nhiệt', title: 'Quá Tải Nhiệt (⚡ Lôi + 🔥 Dung Nham)', effect: 'Kích nổ 30 sát thương chuẩn địch lân cận ô lửa.', cells: lv });
      if (po.length) combos.push({ badge: '⚡+🧪 Điện Độc', title: 'Điện Độc (⚡ Lôi + 🧪 Đầm Độc)', effect: 'Gây 25 sát thương chuẩn & +10 Độc.', cells: po });
    }
    if (els.includes('WATER')) {
      if (lv.length) combos.push({ badge: '💧+🔥 Dập Nham', title: 'Dập Nham (💧 Thủy + 🔥 Dung Nham)', effect: 'Gây 25 sát thương phép & +10 Độc trên ô lửa.', cells: lv });
      if (sa.length) combos.push({ badge: '💧+✨ Thánh Thủy', title: 'Thánh Thủy (💧 Thủy + ✨ Thánh Địa)', effect: 'Hồi +20 HP & +10 Giáp bản thân.', cells: sa });
    }
    if (els.includes('HOLY')) {
      if (cu.length || po.length) combos.push({ badge: '✨+🔮 Thanh Tẩy', title: 'Thanh Tẩy (✨ Thánh + 🔮 Nguyền/Độc)', effect: 'Nhận ngay +25 Giáp bảo hộ.', cells: [...cu, ...po] });
      if (lv.length) combos.push({ badge: '✨+🔥 Dập Lửa', title: 'Thánh Quang Dập Lửa (✨ Thánh + 🔥 Dung Nham)', effect: 'Hồi +20 HP & +15 Giáp bản thân.', cells: lv });
    }
    if (els.includes('FIRE')) {
      if (po.length) combos.push({ badge: '🔥+🧪 Bùng Nổ Độc', title: 'Bùng Nổ Độc (🔥 Hỏa + 🧪 Đầm Độc)', effect: 'Nổ khí độc 28 sát thương phép địch lân cận.', cells: po });
      if (ov.length) combos.push({ badge: '🔥+⚡ Nhiệt Điện', title: 'Nhiệt Điện (🔥 Hỏa + ⚡ Siêu Dẫn)', effect: 'Phóng hồ quang 32 sát thương phép địch lân cận.', cells: ov });
      if (lv.length) combos.push({ badge: '🔥+🔥 Cộng Hưởng', title: 'Cộng Hưởng Nham (🔥 Hỏa + 🔥 Dung Nham)', effect: 'Bùng lửa 28 sát thương phép địch lân cận.', cells: lv });
    }
    if (els.includes('EARTH')) {
      if (lv.length) combos.push({ badge: '🪨+🔥 Nổ Nham', title: 'Nổ Nham (🪨 Địa + 🔥 Dung Nham)', effect: 'Kích nổ 35 sát thương vật lý địch lân cận.', cells: lv });
      if (gr.length) combos.push({ badge: '🪨+🌀 Địa Chấn', title: 'Địa Chấn (🪨 Địa + 🌀 Trọng Trường)', effect: 'Gây 25 sát thương vật lý & +15 Giáp.', cells: gr });
    }
    if (els.includes('SHADOW')) {
      if (cu.length) combos.push({ badge: '🌑+🔮 Nuốt Chửng', title: 'Nuốt Chửng (🌑 Ám + 🔮 Vùng Nguyền)', effect: 'Gây 20 sát thương chuẩn & hút 15 HP.', cells: cu });
      if (sa.length) combos.push({ badge: '🌑+✨ Nhật Thực', title: 'Nhật Thực (🌑 Ám + ✨ Thánh Địa)', effect: 'Phản chấn 35 sát thương chuẩn địch lân cận.', cells: sa });
      if (lv.length) combos.push({ badge: '🌑+🔥 Hắc Hỏa', title: 'Hắc Hỏa Thiêu (🌑 Ám + 🔥 Dung Nham)', effect: 'Gây 22 sát thương chuẩn & hút 12 HP.', cells: lv });
    }

    return combos;
  }

  return { META, getElements, evaluate, getReadyCombos };
})();
