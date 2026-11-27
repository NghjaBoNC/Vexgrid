function isSpecialCard(c) {
  return /^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(c?.id || '');
}
const CardUI = {
  getIcon(c) {
    const map = {
      DAMAGE:'⚔️', PIERCE:'🗡️', SHATTER:'🔨', PERCENT_DMG:'🩸', DRAIN:'🧛', SHIELD_BURN:'🔥', KNOCKBACK:'💨', PULL:'🧲', MULTI_HIT:'🏹', SELF_DMG_NUKE:'☢️',
      HAND_NUKE:'🃏', VOID_LIBRARY:'🌌', CRUSH_COL:'🏛️', MIRROR_STRIKE:'🎯', APOCALYPSE:'☄️', CONSUME_BLAST:'🌑', HIT_DRAW:'⚡',
      SHIELD:'🛡️', HEAL:'💚', SHIELD_HEAL:'🔰', AEGIS:'💎', AEGIS_SHIELD:'💠', BUFF_DMG:'🔆', PRESERVE_ZONE:'♾️', ETERNAL_CORE:'⚛️', RECHARGE:'🔋', SIPHON_DUR:'🧪',
      DURABILITY_DRAIN:'🪫', DASH:'🏃', TELEPORT_STEP:'🌀', DRAW:'📥', DRAW_PLAY:'🎴', FILL_HAND:'📚', MILL_DRAW:'🗑️', SALVAGE_DRAW:'♻️',
      DESTROY_ONE:'💥', DESTROY_ALL:'💣', EAT_CARDS_HEAL:'🍽️', CLEANSE_SHIELD:'✨', DUEL_DESTROY:'⚖️', SWAP_MIRROR:'🔁', SHUFFLE_ZONE:'🔀',
      DROP_ON_ENEMY:'🦅', SWAP_RANDOM_BOARD:'🎲', ROTATE_3x3:'🔄', MIRROR_BOARD:'🪞', WARP_TO_BUFF:'🧭', TRIGGER_CELLS:'⛓️', ECHO_CAST:'📡', DOUBLE_ECHO:'♾️',
      SET_TERRAIN:'🗺️', DETONATE_TERRAIN:'🌋', HARVEST_TERRAIN:'⛩️', CONVERT_SANCTUARY:'✨', CLEAR_TERRAIN:'🧹', PULL_TERRAIN:'🌀', SANCTUARY_AEGIS:'🏛️', TERRAIN_NUKE:'💥', GENESIS_FIELD:'🌍',
      POISON:'☠️', BURN:'🔥', REGEN:'🌿', THORNS:'🌵', CLEANSE_STATUS:'🧪', DETONATE_DOT:'💥', MUTAGEN:'🧬', PHOENIX_BREW:'🔥', VENOM_SNARE:'🕸️', THORNS_SHIELD:'🛡️', RANDOM_BREW:'⚗️', LEECH_POISON:'🧛', TRANSMUTE_HP:'💊', BLACK_PLAGUE:'☣️', PLAGUE_SPREAD:'🦠',
      STEAL_CARD:'🤏', CLONE_HAND:'🪞', MORPH_WEAK:'🐑', UPGRADE_CARD:'⬆️', MIMIC_ADJ:'🎭', ENEMY_HAND_NUKE:'📜', GAMBLE_BOX:'🎁', STEAL_DUR:'🔋', REDRAW_HAND:'🔄', DISCARD_ENEMY:'🗑️', DECOY_BLAST:'💣', TELEPORT_ALL:'🌀', SPAWN_COPY:'📋', STEAL_OWNER:'🏴', TRICK_DRAW:'🃏', GOLDEN_MORPH:'👑', NIGHTMARE_HAND:'👻', GRAND_TRICK:'🎩',
      EXECUTE:'💀', SWAP_SHIELD:'🔄', CONVERT_SHIELD_AEGIS:'💎', NEEDLE_STORM:'📍', VIPER_FANG:'🐍', PHANTOM_CLOAK:'🧣', ORBITAL_HIGH_HP:'🛰️', TIME_REWIND:'⏳', EQUALIZE_HP:'⚖️', URANIUM_BLAST:'☢️', CURSED_STATUE:'🗿', CORE_REACTOR:'⚛️', EXECUTE_ALL:'⚰️', ANTIMATTER_SHIELD:'💠', SINGULARITY:'🕳️', BLOOD_PACT:'🩸', IMMORTAL_RELIC:'🏆', EMP_STORM:'⚡', INFINITY_BLADE:'🗡️', VEX_APOCALYPSE:'🌌'
    };
    return map[c.effect?.type] || '❖';
  },
  getStatText(c) {
    const e = c.effect || {}, tp = e.type;
    if (tp === 'MULTI_HIT') return `${e.value}×${e.hits || 3}`;
    if (['DAMAGE','PIERCE','SHATTER','DRAIN','KNOCKBACK','PULL','PULL_TERRAIN','CRUSH_COL','MIRROR_STRIKE','CONSUME_BLAST','SELF_DMG_NUKE','HIT_DRAW','ORBITAL_HIGH_HP','URANIUM_BLAST','CURSED_STATUE','SINGULARITY','EMP_STORM','INFINITY_BLADE','VEX_APOCALYPSE','DECOY_BLAST','DETONATE_TERRAIN','GAMBLE_BOX'].includes(tp)) return `${e.value} DMG`;
    if (['EXECUTE','EXECUTE_ALL'].includes(tp)) return `Kết<${e.thresh||120}`;
    if (tp === 'VIPER_FANG') return `${e.value}+${e.pct||12}%`;
    if (tp === 'PERCENT_DMG') return `${e.value}% HP`;
    if (['HAND_NUKE','VOID_LIBRARY','ENEMY_HAND_NUKE','NIGHTMARE_HAND'].includes(tp)) return `${e.value}×Bài`;
    if (['APOCALYPSE','NEEDLE_STORM'].includes(tp)) return `${e.value}×Thẻ`;
    if (tp === 'TERRAIN_NUKE') return `${e.value}×Đất`;
    if (tp === 'SHIELD_BURN') return `×${e.value} Giáp`;
    if (['SHIELD','SHIELD_HEAL','CLEANSE_SHIELD','SWAP_SHIELD','TRANSMUTE_HP','BLOOD_PACT'].includes(tp)) return `+${e.value}🛡`;
    if (['HEAL','EAT_CARDS_HEAL','HARVEST_TERRAIN','TIME_REWIND'].includes(tp)) return `+${e.value}💚`;
    if (['AEGIS','AEGIS_SHIELD','CONVERT_SHIELD_AEGIS','PHANTOM_CLOAK','IMMORTAL_RELIC','ANTIMATTER_SHIELD'].includes(tp)) return `+${e.value || 1}💎`;
    if (['BUFF_DMG','ETERNAL_CORE','UPGRADE_CARD','GOLDEN_MORPH','CORE_REACTOR'].includes(tp)) return `+${e.value}🔥`;
    if (tp === 'POISON' || tp === 'VENOM_SNARE' || tp === 'PLAGUE_SPREAD' || tp === 'LEECH_POISON' || tp === 'BLACK_PLAGUE') return `+${e.value}☠️`;
    if (tp === 'BURN') return `+${e.value}🔥`;
    if (tp === 'REGEN' || tp === 'PHOENIX_BREW' || tp === 'MUTAGEN' || tp === 'RANDOM_BREW') return `+${e.value}🌿`;
    if (tp === 'THORNS' || tp === 'THORNS_SHIELD') return `+${e.value}🌵`;
    if (tp === 'DETONATE_DOT') return 'Nổ Độc×2';
    if (tp === 'SET_TERRAIN' || tp === 'SANCTUARY_AEGIS' || tp === 'GENESIS_FIELD' || tp === 'CONVERT_SANCTUARY') return 'Địa hình';
    if (tp === 'PRESERVE_ZONE') return 'BấtTửBền';
    if (tp === 'RECHARGE') return `+${e.value || 1}⚡`;
    if (tp === 'DASH' || tp === 'TELEPORT_STEP') return `+${e.value || 1}🏃`;
    if (['DRAW','DRAW_PLAY','TRICK_DRAW','CLEAR_TERRAIN'].includes(tp)) return `+${e.value || 1}🃏`;
    if (tp === 'FILL_HAND') return 'Đầy🃏';
    if (['STEAL_CARD','CLONE_HAND','GRAND_TRICK'].includes(tp)) return 'Trộm/Sao';
    if (['MORPH_WEAK','STEAL_OWNER','SPAWN_COPY'].includes(tp)) return 'Biến đổi';
    if (['DESTROY_ONE','DESTROY_ALL','DUEL_DESTROY'].includes(tp)) return 'Phá thẻ';
    if (['SWAP_MIRROR','SHUFFLE_ZONE','DROP_ON_ENEMY','SWAP_RANDOM_BOARD','ROTATE_3x3','MIRROR_BOARD','WARP_TO_BUFF','TELEPORT_ALL','EQUALIZE_HP'].includes(tp)) return 'Đảo chỗ';
    if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MIMIC_ADJ'].includes(tp)) return 'Kích nổ';
    return e.value ? `${e.value}` : 'Hiệu ứng';
  },
  getRadarHtml(c) {
    const sp = isSpecialCard(c), zoneColor = sp ? '#e879f9' : '#38bdf8';
    const scope = typeof getCardScope === 'function' ? getCardScope(c) : { type: 'POSITIONAL' };
    if (scope.type === 'RANDOM') return `<div class="scope-tag ${sp ? 'sp' : 'norm'}">❓<small>RANDOM</small></div>`;
    if (scope.type === 'SELF_BUFF') return `<div class="scope-tag ${sp ? 'sp' : 'norm'}">👤<small>TỰ BUFF</small></div>`;
    if (scope.type === 'GLOBAL') return `<div class="scope-tag ${sp ? 'sp' : 'norm'}">🌐<small>TOÀN SÂN</small></div>`;
    const cells = typeof getTargetCells === 'function' ? getTargetCells(2, 2, c.pattern) : [{ x: 2, y: 2 }];
    const hitSet = new Set(cells.map(p => `${p.x},${p.y}`)), tp = c.effect?.type;
    let html = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      let bg = '#1e2233';
      if (tp === 'MIRROR_STRIKE') bg = (x===2&&y===2) ? '#94a3b8' : ((x===4&&y===4) ? zoneColor : '#1e2233');
      else if (tp === 'SWAP_MIRROR') bg = (x===2&&y===2) ? '#94a3b8' : (((x===2&&y===1)||(x===2&&y===3)) ? zoneColor : '#1e2233');
      else if (hitSet.has(`${x},${y}`)) bg = zoneColor;
      else if (x === 2 && y === 2) bg = '#64748b';
      html += `<span style="background:${bg}"></span>`;
    }
    return `<div class="mini-radar">${html}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#94a3b8';
    const trigMap = { ON_PLACE: '⚡Đặt', ON_ADJACENT: '🧲Cạnh', ON_TURN_END: '⏳Vòng' };
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="h-card ${isSel ? 'sel' : ''} ${sp ? 'is-sp' : ''}" style="border-color:${rColor}" onclick="pick(${idx})">
      <div class="hc-top"><span class="hc-trig">${trigMap[c.trigger] || ''}</span><span class="hc-dur">⚡${dur}</span></div>
      <div class="hc-art ${sp ? 'sp-art' : 'norm-art'}"><span class="hc-emblem ${sp ? 'sp-ico' : 'norm-ico'}">${this.getIcon(c)}</span>${this.getRadarHtml(c)}</div>
      <div class="hc-name" style="color:${rColor}">${c.name}</div>
      <div class="hc-bot"><span class="hc-stat" style="color:${rColor};border-color:${rColor}">${this.getStatText(c)}</span><span class="hc-tier">T${c.priority}</span></div>
    </div>`;
  },
  renderBoardCard(c, isActivating) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#fff';
    const trigMap = { ON_PLACE: '⚡', ON_ADJACENT: '🧲', ON_TURN_END: '⏳' };
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="b-card ${isActivating ? 'activating' : ''} ${sp ? 'sp-board' : ''}" style="border-color:${rColor}">
      <span class="bc-trig">${trigMap[c.trigger] || ''}</span>
      <div class="bc-icon ${sp ? 'sp-ico' : 'norm-ico'}">${this.getIcon(c)}</div>
      <b style="color:${rColor}">${c.name}</b>
      <div class="bc-foot"><span>${this.getStatText(c)}</span><span>⚡${dur}</span></div>
    </div>`;
  }
};
