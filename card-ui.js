function isSpecialCard(c) {
  return /^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(c?.id || '');
}

(() => {
  const st = document.createElement('style');
  st.textContent = `
    .h-card{--c-tint:#38bdf8;background:linear-gradient(165deg,color-mix(in srgb,var(--c-tint) 26%,#1a2744) 0%,#0b101e 72%)!important;border:1.5px solid color-mix(in srgb,var(--c-tint) 75%,#fff)!important;box-shadow:0 6px 18px rgba(0,0,0,.65),0 0 12px color-mix(in srgb,var(--c-tint) 22%,transparent),inset 0 1px 0 rgba(255,255,255,.28)!important;border-radius:15px!important;position:relative;overflow:hidden}
    .h-card::before{content:"";position:absolute;top:-18px;left:50%;width:95px;height:95px;transform:translateX(-50%);background:radial-gradient(circle,color-mix(in srgb,var(--c-tint) 38%,transparent),transparent 70%);pointer-events:none}
    .h-card::after{content:"";position:absolute;bottom:0;left:14%;right:14%;height:2px;background:var(--c-tint);box-shadow:0 0 8px var(--c-tint);border-radius:99px;opacity:.85}
    .h-card.is-sp{background:linear-gradient(165deg,color-mix(in srgb,var(--c-tint) 32%,#2d1647) 0%,#100c20 74%)!important}
    .h-card.vx-syn-ready{box-shadow:0 0 18px rgba(251,146,60,.75),0 0 0 1.5px #fb923c!important}
    .hc-mid{position:relative;height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 2px;margin:1px 0;z-index:2}
    .hc-orb{position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c-tint) 34%,rgba(255,255,255,.12)),rgba(10,15,28,.55));border:1px solid color-mix(in srgb,var(--c-tint) 55%,rgba(255,255,255,.2));box-shadow:0 4px 12px rgba(0,0,0,.45),0 0 14px color-mix(in srgb,var(--c-tint) 32%,transparent),inset 0 1px 0 rgba(255,255,255,.25)}
    .vx-svg-ico{width:24px;height:24px;filter:drop-shadow(0 0 7px currentColor)}
    .mini-radar{display:grid;grid-template-columns:repeat(5,4px);grid-template-rows:repeat(5,4px);gap:1.5px;padding:3px;background:rgba(6,10,20,.65);backdrop-filter:blur(4px);border-radius:7px;border:1px solid rgba(255,255,255,.14)}
    .mini-radar span{width:4px;height:4px;border-radius:1px;display:block}
    .scope-tag{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:3px 5px;border-radius:8px;font-size:10px;font-weight:800;line-height:1.1;border:1px solid;backdrop-filter:blur(4px)}
    .scope-tag small{font-size:6.8px;letter-spacing:.2px;margin-top:1px}
    .scope-tag.norm{background:rgba(56,189,248,.18);color:#bae6fd;border-color:rgba(56,189,248,.55)}
    .scope-tag.sp{background:rgba(232,121,249,.22);color:#fae8ff;border-color:rgba(232,121,249,.6)}
    .bc-icon{display:flex!important;align-items:center;justify-content:center;margin:1px auto}
    .bc-icon .vx-svg-ico{width:17px;height:17px}
    .b-card{--c-tint:#38bdf8;background:linear-gradient(160deg,color-mix(in srgb,var(--c-tint) 24%,#1d2b4a),#0c1222 78%)!important;border-radius:10px!important;box-shadow:0 4px 12px rgba(0,0,0,.65),0 0 10px color-mix(in srgb,var(--c-tint) 22%,transparent),inset 0 1px 0 rgba(255,255,255,.22)!important}
    .vx-syn-tag{position:absolute;top:2px;left:50%;transform:translateX(-50%);font-size:8.5px;font-weight:900;background:linear-gradient(90deg,#ea580c,#db2777);color:#fff;padding:0 5px;border-radius:999px;z-index:5;box-shadow:0 2px 6px rgba(0,0,0,.65);pointer-events:none;white-space:nowrap}
  `;
  document.head.appendChild(st);
})();

const CardUI = {
  _PATHS: {
    laser: ['M2 12h13M18 12h4M14 7l5 5-5 5M11 9l3 3-3 3', 0],
    bullet: ['M4 15l6-6 5-1 5-4-4 5-1 5-6 6-2-3-3-2z', 1],
    cannon: ['M3 16l4-6 9-5 3 3-5 9-6 4-5-5zm13-11l4-2 1 1-2 4', 1],
    arrow: ['M4 20L19 5M13 5h6v6M4 16l4 4', 0],
    hammer: ['M14 4l6 6-3 3-2-2-7 7-3-3 7-7-2-2 4-2z', 1],
    blade: ['M19 3L6 16l-3 5 5-3L21 5l-2-2zm-5 11l3 3', 1],
    spear: ['M12 2l3 6-2 1v13h-2V9L9 8l3-6z', 1],
    bomb: ['M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0-4v3m4-2l-2 2', 0],
    bolt: ['M13 2L4 14h6l-1 8 9-12h-6l1-8z', 1],
    flame: ['M12 2c.5 3.2-1.2 5.3-3 7.2-1.6 1.7-3 3.4-3 6.1A6 6 0 0 0 12 21a6 6 0 0 0 6-5.7c0-2.5-1.3-4.6-2.8-6.4-.4 1.5-1.3 2.5-2.3 2.8.4-2.8-.2-6.5-.9-9.7z', 1],
    wind: ['M4 9h11a3 3 0 1 0-3-3M3 13h14a2.5 2.5 0 1 1-2.5 2.5M6 17h6', 0],
    shield: ['M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z', 1],
    heal: ['M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7V3z', 1],
    poison: ['M9 3h6v2l-1 2 4 6v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6l4-6-1-2V3z', 1],
    skull: ['M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3.5 6v3h7v-3c2.1-1.2 3.5-3.4 3.5-6a7 7 0 0 0-7-7zm-2.5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z', 1],
    vortex: ['M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11a1 1 0 1 0 1 1', 0],
    cards: ['M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2 4h6m-6 4h6m-6 4h4', 0],
    crown: ['M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10z', 1],
    terrain: ['M3 19l6-10 4 6 3-4 5 8H3z', 1],
    eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 0]
  },
  _pickKey(c) {
    const nm = (c?.name || '').toLowerCase();
    const tp = c?.effect?.type || '';
    if (/laser|tia\s|quang|beam/.test(nm)) return 'laser';
    if (/đạn|súng|rail|shot/.test(nm)) return 'bullet';
    if (/pháo|đại bác|oanh tạc|nã|cannon/.test(nm)) return 'cannon';
    if (/tên|cung|tiễn|xạ|arrow/.test(nm)) return 'arrow';
    if (/búa|đập|nghiền|trọng|crush/.test(nm)) return 'hammer';
    if (/kiếm|đao|chém|trảm|lưỡi|blade/.test(nm)) return 'blade';
    if (/thương|giáo|xiên|đâm|mũi nhọn|spear/.test(nm)) return 'spear';
    if (/bom|nổ|mìn|hạt nhân|uranium|tận thế/.test(nm)) return 'bomb';
    if (/sét|lôi|điện|sấm|siêu dẫn|emp|xung/.test(nm)) return 'bolt';
    if (/lửa|hỏa|dung nham|nham|thiêu|bỏng|rèn/.test(nm)) return 'flame';
    if (/gió|phong|bão|lốc|xoáy|thổi/.test(nm)) return 'wind';
    if (/khiên|giáp|phòng|thành|bất khả|aegis/.test(nm)) return 'shield';
    if (/hồi|máu|thánh|sinh|suối|thanh tẩy/.test(nm)) return 'heal';
    if (/độc|dịch|xà|rắn|axit|nhện|dược|thuốc/.test(nm)) return 'poison';
    if (/tử|nguyền|ám|ma|hư vô|hắc|kết liễu|đoạt/.test(nm)) return 'skull';
    if (/dịch chuyển|đảo|hoán|không gian|gương|xoay|hố/.test(nm)) return 'vortex';
    if (/rút|bài|sao|trộm|thẻ|sách|ảo thuật/.test(nm)) return 'cards';
    if (/vương miện|hoàng kim|bất tử|omega|thần/.test(nm)) return 'crown';
    if (/địa|đền|trạm|mạch|vùng|lãnh địa/.test(nm)) return 'terrain';

    const fb = {
      DAMAGE:'blade', PIERCE:'spear', SHATTER:'hammer', PERCENT_DMG:'skull', DRAIN:'skull', SHIELD_BURN:'flame',
      KNOCKBACK:'wind', PULL:'vortex', MULTI_HIT:'arrow', SELF_DMG_NUKE:'bomb', HAND_NUKE:'cards', VOID_LIBRARY:'vortex',
      CRUSH_COL:'hammer', MIRROR_STRIKE:'laser', APOCALYPSE:'bomb', CONSUME_BLAST:'bomb', HIT_DRAW:'bolt',
      SHIELD:'shield', HEAL:'heal', SHIELD_HEAL:'shield', AEGIS:'shield', AEGIS_SHIELD:'shield', BUFF_DMG:'flame',
      PRESERVE_ZONE:'crown', ETERNAL_CORE:'bolt', RECHARGE:'bolt', SIPHON_DUR:'poison', DURABILITY_DRAIN:'poison',
      DASH:'wind', TELEPORT_STEP:'vortex', DRAW:'cards', DRAW_PLAY:'cards', FILL_HAND:'cards', MILL_DRAW:'cards', SALVAGE_DRAW:'cards',
      DESTROY_ONE:'bomb', DESTROY_ALL:'bomb', EAT_CARDS_HEAL:'heal', CLEANSE_SHIELD:'shield', DUEL_DESTROY:'blade',
      SWAP_MIRROR:'vortex', SHUFFLE_ZONE:'vortex', DROP_ON_ENEMY:'arrow', SWAP_RANDOM_BOARD:'vortex', ROTATE_3x3:'vortex',
      MIRROR_BOARD:'eye', WARP_TO_BUFF:'vortex', TRIGGER_CELLS:'bolt', ECHO_CAST:'bolt', DOUBLE_ECHO:'bolt',
      SET_TERRAIN:'terrain', DETONATE_TERRAIN:'bomb', HARVEST_TERRAIN:'terrain', CONVERT_SANCTUARY:'heal', CLEAR_TERRAIN:'wind',
      PULL_TERRAIN:'vortex', SANCTUARY_AEGIS:'shield', TERRAIN_NUKE:'bomb', GENESIS_FIELD:'crown',
      POISON:'poison', BURN:'flame', REGEN:'heal', THORNS:'shield', CLEANSE_STATUS:'heal', DETONATE_DOT:'bomb',
      MUTAGEN:'poison', PHOENIX_BREW:'flame', VENOM_SNARE:'poison', THORNS_SHIELD:'shield', RANDOM_BREW:'poison',
      LEECH_POISON:'poison', TRANSMUTE_HP:'heal', BLACK_PLAGUE:'skull', PLAGUE_SPREAD:'poison',
      STEAL_CARD:'cards', CLONE_HAND:'cards', MORPH_WEAK:'eye', UPGRADE_CARD:'crown', MIMIC_ADJ:'eye',
      ENEMY_HAND_NUKE:'bomb', GAMBLE_BOX:'crown', STEAL_DUR:'bolt', REDRAW_HAND:'cards', DISCARD_ENEMY:'skull',
      DECOY_BLAST:'bomb', TELEPORT_ALL:'vortex', SPAWN_COPY:'cards', STEAL_OWNER:'crown', TRICK_DRAW:'cards',
      GOLDEN_MORPH:'crown', NIGHTMARE_HAND:'skull', GRAND_TRICK:'crown',
      EXECUTE:'skull', SWAP_SHIELD:'shield', CONVERT_SHIELD_AEGIS:'shield', NEEDLE_STORM:'arrow', VIPER_FANG:'poison',
      PHANTOM_CLOAK:'eye', ORBITAL_HIGH_HP:'laser', TIME_REWIND:'vortex', EQUALIZE_HP:'shield', URANIUM_BLAST:'bomb',
      CURSED_STATUE:'skull', CORE_REACTOR:'bolt', EXECUTE_ALL:'skull', ANTIMATTER_SHIELD:'shield', SINGULARITY:'vortex',
      BLOOD_PACT:'skull', IMMORTAL_RELIC:'crown', EMP_STORM:'bolt', INFINITY_BLADE:'blade', VEX_APOCALYPSE:'crown'
    };
    return fb[tp] || 'bolt';
  },
  _getTint(c) {
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (els.length && window.VexSynergyRules?.META?.[els[0]]?.color) {
      return window.VexSynergyRules.META[els[0]].color;
    }
    return (typeof RARITY_META !== 'undefined' && RARITY_META[c?.rarity]?.color) || '#38bdf8';
  },
  getIcon(c) {
    const key = this._pickKey(c);
    const [d, isFill] = this._PATHS[key] || this._PATHS.bolt;
    const clr = this._getTint(c);
    return `<svg class="vx-svg-ico" style="color:${clr}" viewBox="0 0 24 24" ${isFill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`;
  },
  getSynBadge(c) {
    if (typeof eng === 'undefined' || !window.VexSynergyRules?.getReadyCombos) return '';
    const list = window.VexSynergyRules.getReadyCombos(eng, c);
    return list.length ? list[0].badge + (list.length > 1 ? ` +${list.length - 1}` : '') : '';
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
      let bg = 'rgba(30,41,59,.75)';
      if (tp === 'MIRROR_STRIKE') bg = (x===2&&y===2) ? '#94a3b8' : ((x===4&&y===4) ? zoneColor : bg);
      else if (tp === 'SWAP_MIRROR') bg = (x===2&&y===2) ? '#94a3b8' : (((x===2&&y===1)||(x===2&&y===3)) ? zoneColor : bg);
      else if (hitSet.has(`${x},${y}`)) bg = zoneColor;
      else if (x === 2 && y === 2) bg = '#64748b';
      html += `<span style="background:${bg}"></span>`;
    }
    return `<div class="mini-radar">${html}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#94a3b8';
    const tint = this._getTint(c);
    const trigMap = { ON_PLACE: '⚡Đặt', ON_ADJACENT: '🧲Cạnh', ON_TURN_END: '⏳Vòng' };
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const badge = this.getSynBadge(c);
    return `<div class="h-card ${isSel ? 'sel' : ''} ${sp ? 'is-sp' : ''} ${badge ? 'vx-syn-ready' : ''}" style="--c-tint:${tint};border-color:${rColor}" onclick="pick(${idx})">
      ${badge ? `<span class="vx-syn-tag">${badge}</span>` : ''}
      <div class="hc-top"><span class="hc-trig">${trigMap[c.trigger] || ''}</span><span class="hc-dur">⚡${dur}</span></div>
      <div class="hc-mid"><span class="hc-orb">${this.getIcon(c)}</span>${this.getRadarHtml(c)}</div>
      <div class="hc-name" style="color:${rColor}">${c.name}</div>
      <div class="hc-bot"><span class="hc-stat" style="color:${rColor}">${this.getStatText(c)}</span><span class="hc-tier">T${c.priority}</span></div>
    </div>`;
  },
  renderBoardCard(c, isActivating) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#fff';
    const tint = this._getTint(c);
    const trigMap = { ON_PLACE: '⚡', ON_ADJACENT: '🧲', ON_TURN_END: '⏳' };
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="b-card ${isActivating ? 'activating' : ''} ${sp ? 'sp-board' : ''}" style="--c-tint:${tint};border-color:${rColor}">
      <span class="bc-trig">${trigMap[c.trigger] || ''}</span>
      <div class="bc-icon">${this.getIcon(c)}</div>
      <b style="color:${rColor}">${c.name}</b>
      <div class="bc-foot"><span>${this.getStatText(c)}</span><span>⚡${dur}</span></div>
    </div>`;
  }
};
