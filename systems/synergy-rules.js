window.VexSynergyRules = (() => {
  const META = { FIRE:{icon:'🔥',label:'Hỏa',color:'#fb923c'}, WIND:{icon:'🌪️',label:'Phong',color:'#5eead4'}, LIGHTNING:{icon:'⚡',label:'Lôi',color:'#38bdf8'}, WATER:{icon:'🧪',label:'Độc/Thủy',color:'#4ade80'}, EARTH:{icon:'🪨',label:'Địa',color:'#a78bfa'}, HOLY:{icon:'✨',label:'Thánh',color:'#34d399'}, SHADOW:{icon:'🔮',label:'Ám',color:'#c084fc'} };
  const getTp = t => String(typeof t === 'string' ? t : (t?.type || t?.terrain || t?.id || '')).toUpperCase();
  function getElements(c) {
    if (!c) return [];
    const tags = new Set(Array.isArray(c.elements) ? c.elements : []);
    const tp = String(c.effect?.type || '').toUpperCase(), ter = String(c.effect?.terrain || '').toUpperCase(), txt = `${c.name || ''} ${c.desc || ''}`;
    if (ter === 'LAVA' || ['BURN','URANIUM_BLAST','GENESIS_FIELD','SHIELD_BURN','DETONATE_TERRAIN','DMG','AOE_DMG','SNIPE','BOMB'].includes(tp) || /lửa|hỏa|dung nham|nham thạch|thiêu|cháy|bỏng|rèn|pháo|nổ|đạn|nhiệt|fire|lava|flame|burn|magma|blast/i.test(txt)) tags.add('FIRE');
    if (['KNOCKBACK','PULL','PULL_TERRAIN','DASH','TELEPORT_STEP','SCATTER','SWAP_POS','SWAP_MIRROR','SWAP_RANDOM_BOARD','ROTATE_3X3','TIME_REWIND','DRAW','HASTE'].includes(tp) || /gió|phong|bão|lốc|thổi|đẩy|kéo|lướt|xoáy|thời gian|dịch chuyển|đảo|tua|wind|gust|gale|cyclone|tornado|time|warp|swap/i.test(txt)) tags.add('WIND');
    if (ter === 'OVERCHARGE' || ['EMP_STORM','CORE_REACTOR','TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MULTI_HIT','HIT_DRAW','RECHARGE','ENERGY','STUN'].includes(tp) || /sét|lôi|điện|siêu dẫn|xung|sấm|kích nổ|vành đai|tín hiệu|lượng tử|năng lượng|lightning|thunder|shock|emp|volt|pulse|quantum/i.test(txt)) tags.add('LIGHTNING');
    if (['POISON','VENOM_SNARE','PLAGUE_SPREAD','LEECH_POISON','BLACK_PLAGUE','DETONATE_DOT','SLOW','FREEZE'].includes(tp) || /độc|nước|thủy|băng|sương|mưa|axit|dịch|nhiễm|poison|venom|toxic|water|frost|plague|acid/i.test(txt)) tags.add('WATER');
    if (ter === 'GRAVITY' || ['CRUSH_COL','HARVEST_TERRAIN','TERRAIN_NUKE','SHIELD','AEGIS','AEGIS_SHIELD','SHIELD_BASH','FORTIFY','SINGULARITY','SET_TERRAIN'].includes(tp) || /đất|địa|đá|trọng trường|núi|chấn|hố sụt|lỗ đen|khiên|giáp|màng|tường|earth|gravity|stone|quake|geo|shield|aegis|void/i.test(txt)) tags.add('EARTH');
    if (ter === 'SANCTUARY' || ['SANCTUARY_AEGIS','CONVERT_SANCTUARY','CLEAR_TERRAIN','REGEN','HEAL','SHIELD_HEAL','CLEANSE','CLEANSE_SHIELD','BUFF_ATK'].includes(tp) || /thánh|quang|hồi|thanh tẩy|ánh sáng|thiên|ban phước|sinh mệnh|holy|sanctuary|light|heal|purify|bless/i.test(txt)) tags.add('HOLY');
    if (ter === 'CURSED' || ['CURSED_STATUE','VOID_LIBRARY','BLOOD_PACT','NIGHTMARE_HAND','PIERCE','EXECUTION','LIFESTEAL','DRAIN','DEBUFF','WEAKEN','VEX_APOCALYPSE'].includes(tp) || /nguyền|hư vô|bóng tối|ám|hắc|tử|ma|xuyên|hút|kết liễu|cursed|void|shadow|dark|hex|curse|pierce|execute/i.test(txt)) tags.add('SHADOW');
    return [...tags];
  }
  const neighbors = (x, y) => [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([nx,ny]) => nx >= 0 && nx < 5 && ny >= 0 && ny < 5);
  function evaluate(eng, card, cx, cy, targets, owner) {
    const els = getElements(card); if (!els.length || !eng?.board) return [];
    const logs = [], scope = new Set(targets.map(t => `${t.x},${t.y}`));
    const dotBonus = window.hasVexCore?.(owner, 'core_08') ? 8 : 0;
    targets.forEach(t => neighbors(t.x, t.y).forEach(([nx, ny]) => scope.add(`${nx},${ny}`)));
    const near = (cells, pl, r = 1) => cells.some(c => Math.abs(c.x - pl.x) + Math.abs(c.y - pl.y) <= r);
    const terCells = keys => targets.filter(t => { const tp = getTp(eng.board?.[t.y]?.[t.x]?.terrain); return tp && keys.some(k => tp.includes(k)); });
    const targetsPool = [...eng.players];
    if (window.__vxBossActive) {
      if (eng.boss?.alive) targetsPool.push(eng.boss);
      (eng.bossCores || []).forEach(c => { if (c.alive) targetsPool.push(c); });
    }
    const hitArea = (cells, dmg, type, r = 1, poison = 0) => targetsPool.forEach(pl => { if (pl.alive && pl.id !== owner.id pl.id !== owner.idpl.id !== owner.id (!window.__vxBossActive || pl.isBoss || pl.isBossCore) && near(cells, pl, r)) { eng.applyDamageHit(pl, dmg, type, owner); if (poison && !pl.isBoss && !pl.isBossCore) pl.poison = (pl.poison || 0) + poison + dotBonus; } });
    const buffSelf = (hp, sh) => { if (!owner?.alive) return; if (hp) owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + hp); if (sh) owner.shield = (owner.shield || 0) + sh; };
    if (els.includes('WIND')) {
      let sp = 0; const lim = window.hasVexCore?.(owner, 'core_02') ? 2 : 1;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const t = eng.board[y][x]?.terrain, tn = typeof t === 'object' ? (t.turns || 2) : 2; if (getTp(t).includes('LAVA') && tn > 1 && (card.pattern === 'FULL_5x5' || scope.has(`${x},${y}`))) neighbors(x, y).filter(([nx, ny]) => !eng.board[ny][nx]?.terrain).slice(0, lim).forEach(([nx, ny]) => { eng.board[ny][nx].terrain = { type: 'LAVA', turns: tn - 1, value: t?.value || 25, ownerId: owner?.id ?? 0 }; sp++; }); }
      if (sp) logs.push(`🔥🌪️ Hỏa Phong Bão: Gió thổi lửa lan sang ${sp} ô kề!`);
      const p = terCells(['POIS']); if (p.length) { const pAmt = 12 + dotBonus; eng.players.forEach(pl => { if (pl.alive && pl.id !== owner.id pl.id !== owner.idpl.id !== owner.id (!window.__vxBossActive || pl.isBoss || pl.isBossCore) && near(p, pl, 1)) pl.poison = (pl.poison || 0) + pAmt; }); logs.push(`🌪️+🧪 Bão Độc: +${pAmt} Độc lan tỏa!`); }
    }
    if (els.includes('LIGHTNING')) {
      const g = terCells(['GRAV','OVER']); if (g.length) { hitArea(g, 30, 'TRUE'); logs.push('⚡+🌀 Đoản Mạch: +30 sát thương chuẩn!'); }
      const lv = terCells(['LAVA']); if (lv.length) { hitArea(lv, 30, 'TRUE'); logs.push('⚡+🔥 Quá Tải Nhiệt: +30 sát thương chuẩn!'); }
      const po = terCells(['POIS']); if (po.length) { hitArea(po, 25, 'TRUE', 1, 10); logs.push(`⚡+🧪 Điện Độc: +25 sát thương chuẩn & +${10 + dotBonus} Độc!`); }
    }
    if (els.includes('WATER')) {
      const lv = terCells(['LAVA']); if (lv.length) { hitArea(lv, 25, 'MAGIC', 0, 10); logs.push(`💧+🔥 Dập Nham: -25 máu & +${10 + dotBonus} Độc!`); }
      const s = terCells(['SANC']); if (s.length) { buffSelf(20, 10); logs.push('💧+✨ Thánh Thủy: +20 HP & +10 Giáp!'); }
    }
    if (els.includes('HOLY')) {
      const c = terCells(['CURS','POIS']); if (c.length) { buffSelf(0, 25); logs.push('✨+🔮 Thanh Tẩy: +25 Giáp!'); }
      const lv = terCells(['LAVA']); if (lv.length) { buffSelf(20, 15); logs.push('✨+🔥 Thánh Quang Dập Lửa: +20 HP & +15 Giáp!'); }
    }
    if (els.includes('FIRE')) {
      const p = terCells(['POIS']); if (p.length) { hitArea(p, 28, 'MAGIC'); logs.push('🔥+🧪 Bùng Nổ Độc: +28 sát thương phép!'); }
      const o = terCells(['OVER']); if (o.length) { hitArea(o, 32, 'MAGIC'); logs.push('🔥+⚡ Nhiệt Điện: +32 sát thương hồ quang!'); }
      const lv = terCells(['LAVA']); if (lv.length) { hitArea(lv, 28, 'MAGIC'); logs.push('🔥+🔥 Cộng Hưởng Nham: +28 sát thương phép!'); }
    }
    if (els.includes('EARTH')) {
      const lv = terCells(['LAVA']); if (lv.length) { hitArea(lv, 35, 'PHYS'); logs.push('🪨+🔥 Nổ Nham: +35 sát thương địa chấn!'); }
      const g = terCells(['GRAV']); if (g.length) { hitArea(g, 25, 'PHYS'); buffSelf(0, 15); logs.push('🪨+🌀 Địa Chấn: +25 sát thương & +15 Giáp!'); }
    }
    if (els.includes('SHADOW')) {
      const c = terCells(['CURS']); if (c.length) { hitArea(c, 20, 'TRUE'); buffSelf(15, 0); logs.push('🌑+🔮 Nuốt Chửng: +20 sát thương chuẩn & +15 HP!'); }
      const s = terCells(['SANC']); if (s.length) { hitArea(s, 35, 'TRUE'); logs.push('🌑+✨ Nhật Thực: +35 sát thương chuẩn!'); }
      const lv = terCells(['LAVA']); if (lv.length) { hitArea(lv, 22, 'TRUE'); buffSelf(12, 0); logs.push('🌑+🔥 Hắc Hỏa Thiêu: +22 sát thương chuẩn & +12 HP!'); }
    }
    if (logs.length) window.applyVexSynergyCores?.(eng, owner, targets);
    return logs;
  }
  function getReadyCombos(eng, card) {
    if (!eng?.board || !card) return [];
    const els = getElements(card); if (!els.length) return [];
    const combos = [];
    const findTiles = keys => { const out = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const t = eng.board[y][x]?.terrain, tp = getTp(t); if (tp && keys.some(k => tp.includes(k))) out.push({ x, y, turns: (typeof t === 'object' ? t.turns : 2) || 2 }); } return out; };
    const lv = findTiles(['LAVA']), po = findTiles(['POIS']), cu = findTiles(['CURS']), sa = findTiles(['SANC']), ov = findTiles(['OVER']), gr = findTiles(['GRAV']);
    if (els.includes('WIND')) { if (lv.length) combos.push({ badge:'🌪️+🔥 Lan Lửa', title:'Hỏa Phong Bão', effect:'Thổi lửa lan sang ô trống bên cạnh.', cells:lv }); if (po.length) combos.push({ badge:'🌪️+🧪 Bão Độc', title:'Bão Độc', effect:'Dồn Độc địch quanh ô Độc.', cells:po }); }
    if (els.includes('LIGHTNING')) { if (gr.length || ov.length) combos.push({ badge:'⚡+🌀 Đoản Mạch', title:'Đoản Mạch', effect:'Giật 30 sát thương chuẩn quanh vùng từ trường.', cells:[...gr,...ov] }); if (lv.length) combos.push({ badge:'⚡+🔥 Quá Tải Nhiệt', title:'Quá Tải Nhiệt', effect:'Kích nổ 30 sát thương chuẩn quanh ô lửa.', cells:lv }); if (po.length) combos.push({ badge:'⚡+🧪 Điện Độc', title:'Điện Độc', effect:'Gây 25 sát thương chuẩn & +Độc.', cells:po }); }
    if (els.includes('WATER')) { if (lv.length) combos.push({ badge:'💧+🔥 Dập Nham', title:'Dập Nham', effect:'Gây 25 sát thương phép & +Độc trên ô lửa.', cells:lv }); if (sa.length) combos.push({ badge:'💧+✨ Thánh Thủy', title:'Thánh Thủy', effect:'Hồi +20 HP & +10 Giáp bản thân.', cells:sa }); }
    if (els.includes('HOLY')) { if (cu.length || po.length) combos.push({ badge:'✨+🔮 Thanh Tẩy', title:'Thanh Tẩy', effect:'Nhận ngay +25 Giáp bảo hộ.', cells:[...cu,...po] }); if (lv.length) combos.push({ badge:'✨+🔥 Dập Lửa', title:'Thánh Quang Dập Lửa', effect:'Hồi +20 HP & +15 Giáp bản thân.', cells:lv }); }
    if (els.includes('FIRE')) { if (po.length) combos.push({ badge:'🔥+🧪 Bùng Nổ Độc', title:'Bùng Nổ Độc', effect:'Nổ khí độc 28 sát thương phép.', cells:po }); if (ov.length) combos.push({ badge:'🔥+⚡ Nhiệt Điện', title:'Nhiệt Điện', effect:'Phóng hồ quang 32 sát thương phép.', cells:ov }); if (lv.length) combos.push({ badge:'🔥+🔥 Cộng Hưởng', title:'Cộng Hưởng Nham', effect:'Bùng lửa 28 sát thương phép.', cells:lv }); }
    if (els.includes('EARTH')) { if (lv.length) combos.push({ badge:'🪨+🔥 Nổ Nham', title:'Nổ Nham', effect:'Kích nổ 35 sát thương vật lý quanh ô lửa.', cells:lv }); if (gr.length) combos.push({ badge:'🪨+🌀 Địa Chấn', title:'Địa Chấn', effect:'Gây 25 sát thương vật lý & +15 Giáp.', cells:gr }); }
    if (els.includes('SHADOW')) { if (cu.length) combos.push({ badge:'🌑+🔮 Nuốt Chửng', title:'Nuốt Chửng', effect:'Gây 20 sát thương chuẩn & hút 15 HP.', cells:cu }); if (sa.length) combos.push({ badge:'🌑+✨ Nhật Thực', title:'Nhật Thực', effect:'Phản chấn 35 sát thương chuẩn quanh Thánh Địa.', cells:sa }); if (lv.length) combos.push({ badge:'🌑+🔥 Hắc Hỏa', title:'Hắc Hỏa Thiêu', effect:'Gây 22 sát thương chuẩn & hút 12 HP.', cells:lv }); }
    return combos;
  }
  return { META, getElements, evaluate, getReadyCombos };
})();
