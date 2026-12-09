function isSpecialCard(c) {
  return /^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(c?.id || '');
}

(() => {
  const st = document.createElement('style');
  st.textContent = `
    .h-card{--c-tint:#38bdf8;flex:0 0 108px!important;height:144px!important;padding:5px!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:2px!important;overflow:hidden!important;background:linear-gradient(170deg,color-mix(in srgb,var(--c-tint) 28%,#16213e) 0%,#090d18 72%)!important;border:1.5px solid color-mix(in srgb,var(--c-tint) 65%,rgba(255,255,255,.22))!important;box-shadow:0 6px 14px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.18)!important}
    @media(min-width:768px){.h-card{flex:0 0 120px!important;height:156px!important;padding:6px!important}}
    .h-card::before{content:"";position:absolute;top:24%;left:36%;width:64px;height:64px;transform:translateX(-50%);background:radial-gradient(circle,color-mix(in srgb,var(--c-tint) 42%,transparent),transparent 70%);pointer-events:none}
    .h-card.is-sp{background:linear-gradient(170deg,color-mix(in srgb,var(--c-tint) 34%,#2a1442) 0%,#0d091a 74%)!important}
    .h-card.vx-syn-ready{box-shadow:0 0 14px rgba(251,146,60,.75),0 0 0 1.5px #fb923c!important}
    .hc-head{display:flex;align-items:center;justify-content:space-between;gap:2px;width:100%;z-index:2;flex-shrink:0}
    .hc-el{display:inline-flex;align-items:center;gap:2px;padding:1px 4px;border-radius:4px;font-size:8px;font-weight:900;line-height:1.1;background:rgba(6,10,20,.78);border:1px solid currentColor;white-space:nowrap;max-width:54px;overflow:hidden;text-overflow:ellipsis}
    .hc-trig{padding:1px 4px;border-radius:4px;font-size:8px;font-weight:900;line-height:1.1;background:rgba(15,23,42,.88);color:#e2e8f0;border:1px solid rgba(148,163,184,.38);white-space:nowrap}
    .hc-trig.t-place{color:#fde047;border-color:rgba(250,204,21,.45)}
    .hc-trig.t-adj{color:#38bdf8;border-color:rgba(56,189,248,.45)}
    .hc-trig.t-end{color:#c084fc;border-color:rgba(192,132,252,.45)}
    .vx-syn-bar{width:100%;text-align:center;font-size:8px;font-weight:900;line-height:1.25;background:linear-gradient(90deg,#ea580c,#db2777);color:#fff;padding:1px 4px;border-radius:4px;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}
    .hc-mid{position:relative;flex:1;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 2px;z-index:2;min-height:0}
    .hc-ico-box{flex:1;display:flex;align-items:center;justify-content:center;min-width:0}
    .hc-ico-box .vx-svg-ico{width:34px;height:34px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.65))}
    .hc-side{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:3px;flex-shrink:0}
    .hc-dur-pip{font-size:8.5px;font-weight:900;line-height:1.1;color:#fde047;background:rgba(6,10,20,.85);border:1px solid rgba(250,204,21,.4);padding:1px 4px;border-radius:4px;white-space:nowrap}
    .mini-radar{display:grid;grid-template-columns:repeat(5,3.8px);grid-template-rows:repeat(5,3.8px);gap:1px;padding:2px;background:rgba(4,7,15,.85);border-radius:4px;border:1px solid rgba(255,255,255,.16)}
    .mini-radar span{width:3.8px;height:3.8px;border-radius:.8px;display:block}
    .scope-tag{padding:2px 4px;border-radius:4px;font-size:7.5px;font-weight:900;line-height:1.1;border:1px solid;white-space:nowrap}
    .scope-tag.norm{background:rgba(56,189,248,.18);color:#bae6fd;border-color:rgba(56,189,248,.5)}
    .scope-tag.sp{background:rgba(232,121,249,.22);color:#fae8ff;border-color:rgba(232,121,249,.6)}
    .hc-name{font-size:10px!important;font-weight:800!important;line-height:1.12!important;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;z-index:2;flex-shrink:0;min-height:22px}
    .hc-bot{display:flex;align-items:center;justify-content:space-between;gap:2px;padding-top:2px;border-top:1px solid rgba(255,255,255,.1);z-index:2;flex-shrink:0}
    .hc-stat{font-size:9px;font-weight:900;padding:1px 4px;border-radius:4px;background:rgba(6,10,20,.82);border:1px solid rgba(255,255,255,.14);white-space:nowrap}
    .hc-tier{font-size:8.5px;font-weight:900;color:#94a3b8;white-space:nowrap}
    .bc-icon{display:flex!important;align-items:center;justify-content:center;margin:1px auto}
    .bc-icon .vx-svg-ico{width:19px;height:19px}
    .b-card{--c-tint:#38bdf8;background:linear-gradient(165deg,color-mix(in srgb,var(--c-tint) 28%,#182442),#0a0f1d 76%)!important;box-shadow:0 4px 10px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.18)!important}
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
  _EL_FALLBACK: {
    FIRE: { icon: '🔥', name: 'Hỏa', color: '#fb923c' },
    WATER: { icon: '💧', name: 'Thủy', color: '#38bdf8' },
    LIGHTNING: { icon: '⚡', name: 'Lôi', color: '#facc15' },
    WIND: { icon: '🌪️', name: 'Phong', color: '#5eead4' },
    EARTH: { icon: '🪨', name: 'Thổ', color: '#d97706' },
    ICE: { icon: '❄️', name: 'Băng', color: '#7dd3fc' },
    HOLY: { icon: '✨', name: 'Thánh', color: '#34d399' },
    SHADOW: { icon: '🌑', name: 'Ám', color: '#c084fc' },
    VOID: { icon: '🌀', name: 'Hư Vô', color: '#a855f7' },
    POISON: { icon: '☠️', name: 'Độc', color: '#4ade80' },
    TECH: { icon: '⚙️', name: 'Cơ', color: '#94a3b8' },
    ARCANE: { icon: '🔮', name: 'Bí', color: '#e879f9' }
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
  _getElementInfo(c) {
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (!els.length) {
      const catMap = {
        attack: { icon: '⚔️', name: 'Công', color: '#f87171' },
        defense: { icon: '🛡️', name: 'Thủ', color: '#38bdf8' },
        utility: { icon: '🔧', name: 'Hỗ trợ', color: '#a78bfa' },
        trap: { icon: '🪤', name: 'Bẫy', color: '#fbbf24' }
      };
      return catMap[c?.category] || { icon: '❖', name: 'Thẻ', color: '#94a3b8' };
    }
    const meta = window.VexSynergyRules?.META || {};
    const fbFirst = this._EL_FALLBACK[els[0]] || { icon: '❖', name: els[0], color: '#38bdf8' };
    const first = meta[els[0]] || fbFirst;
    const icon = els.map(k => (meta[k]?.icon || this._EL_FALLBACK[k]?.icon || '')).join('');
    const name = els.length > 1
      ? els.map(k => (this._EL_FALLBACK[k]?.name || meta[k]?.name || k)).join('+')
      : (this._EL_FALLBACK[els[0]]?.name || meta[els[0]]?.name || els[0]);
    return { icon: icon || fbFirst.icon, name, color: first.color || fbFirst.color };
  },
  _getTint(c) {
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (els.length && window.VexSynergyRules?.META?.[els[0]]?.color) return window.VexSynergyRules.META[els[0]].color;
    return (typeof RARITY_META !== 'undefined' && RARITY_META[c?.rarity]?.color) || '#38bdf8';
  },
  getIcon(c) {
    const [d, isFill] = this._PATHS[this._pickKey(c)] || this._PATHS.bolt;
    return `<svg class="vx-svg-ico" style="color:${this._getTint(c)}" viewBox="0 0 24 24" ${isFill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`;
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
    if (['POISON','VENOM_SNARE','PLAGUE_SPREAD','LEECH_POISON','BLACK_PLAGUE'].includes(tp)) return `+${e.value}☠️`;
    if (tp === 'BURN') return `+${e.value}🔥`;
    if (['REGEN','PHOENIX_BREW','MUTAGEN','RANDOM_BREW'].includes(tp)) return `+${e.value}🌿`;
    if (['THORNS','THORNS_SHIELD'].includes(tp)) return `+${e.value}🌵`;
    if (tp === 'DETONATE_DOT') return 'Nổ Độc×2';
    if (['SET_TERRAIN','SANCTUARY_AEGIS','GENESIS_FIELD','CONVERT_SANCTUARY'].includes(tp)) return 'Địa hình';
    if (tp === 'PRESERVE_ZONE') return 'BấtTửBền';
    if (tp === 'RECHARGE') return `+${e.value || 1}⚡`;
    if (['DASH','TELEPORT_STEP'].includes(tp)) return `+${e.value || 1}🏃`;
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
    if (scope.type === 'RANDOM') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🎲Ngẫu</span>`;
    if (scope.type === 'SELF_BUFF') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🧘Thân</span>`;
    if (scope.type === 'GLOBAL') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🌐Toàn</span>`;
    const cells = typeof getTargetCells === 'function' ? getTargetCells(2, 2, c.pattern) : [{ x: 2, y: 2 }];
    const hitSet = new Set(cells.map(p => `${p.x},${p.y}`)), tp = c.effect?.type;
    let html = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      let bg = 'rgba(255,255,255,.1)';
      if (tp === 'MIRROR_STRIKE') bg = (x===2&&y===2) ? '#fde047' : ((x===4&&y===4) ? zoneColor : bg);
      else if (tp === 'SWAP_MIRROR') bg = (x===2&&y===2) ? '#fde047' : (((x===2&&y===1)||(x===2&&y===3)) ? zoneColor : bg);
      else if (hitSet.has(`${x},${y}`)) bg = (x===2&&y===2) ? '#ffffff' : zoneColor;
      else if (x === 2 && y === 2) bg = '#fde047';
      html += `<span style="background:${bg}"></span>`;
    }
    return `<div class="mini-radar">${html}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#94a3b8';
    const tint = this._getTint(c);
    const elInfo = this._getElementInfo(c);
    const trigMap = {
      ON_PLACE: ['⚡Đặt', 't-place'],
      ON_ADJACENT: ['🧲Cạnh', 't-adj'],
      ON_TURN_END: ['⏳Vòng', 't-end']
    };
    const [tLabel, tCls] = trigMap[c.trigger] || ['', ''];
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const badge = this.getSynBadge(c);
    return `<div class="h-card ${isSel ? 'sel' : ''} ${sp ? 'is-sp' : ''} ${badge ? 'vx-syn-ready' : ''}" style="--c-tint:${tint};border-color:${rColor}" onclick="pick(${idx})">
      <div class="hc-head">
        <span class="hc-el" style="color:${elInfo.color}">${elInfo.icon}${elInfo.name}</span>
        ${tLabel ? `<span class="hc-trig ${tCls}">${tLabel}</span>` : ''}
      </div>
      ${badge ? `<div class="vx-syn-bar">${badge}</div>` : ''}
      <div class="hc-mid">
        <div class="hc-ico-box">${this.getIcon(c)}</div>
        <div class="hc-side">
          ${this.getRadarHtml(c)}
          <span class="hc-dur-pip">⚡${dur}</span>
        </div>
      </div>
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
