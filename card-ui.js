function isSpecialCard(c) {
  return /^(ag|mh|ec|dr|ds|sw)_/.test(c?.id || '');
}

const CardUI = {
  getIcon(c) {
    const map = {
      DAMAGE: '⚔️', PIERCE: '🗡️', SHATTER: '🔨', PERCENT_DMG: '🩸', DRAIN: '🧛',
      SHIELD_BURN: '🔥', KNOCKBACK: '💨', PULL: '🧲', MULTI_HIT: '🏹', SELF_DMG_NUKE: '☢️',
      HAND_NUKE: '🃏', VOID_LIBRARY: '🌌', CRUSH_COL: '🏛️', MIRROR_STRIKE: '🎯', APOCALYPSE: '☄️',
      CONSUME_BLAST: '🌑', HIT_DRAW: '⚡',
      SHIELD: '🛡️', HEAL: '💚', SHIELD_HEAL: '🔰', AEGIS: '💎', AEGIS_SHIELD: '💠',
      BUFF_DMG: '🔆', PRESERVE_ZONE: '♾️', ETERNAL_CORE: '⚛️', RECHARGE: '🔋', SIPHON_DUR: '🧪',
      DURABILITY_DRAIN: '🪫', DASH: '🏃', TELEPORT_STEP: '🌀',
      DRAW: '📥', DRAW_PLAY: '🎴', FILL_HAND: '📚', MILL_DRAW: '🗑️', SALVAGE_DRAW: '♻️',
      DESTROY_ONE: '💥', DESTROY_ALL: '💣', EAT_CARDS_HEAL: '🍽️', CLEANSE_SHIELD: '✨', DUEL_DESTROY: '⚖️',
      SWAP_MIRROR: '🔁', SHUFFLE_ZONE: '🔀', DROP_ON_ENEMY: '🦅', SWAP_RANDOM_BOARD: '🎲',
      ROTATE_3x3: '🔄', MIRROR_BOARD: '🪞', WARP_TO_BUFF: '🧭',
      TRIGGER_CELLS: '⛓️', ECHO_CAST: '📡', DOUBLE_ECHO: '♾️'
    };
    return map[c.effect?.type] || '❖';
  },
  getStatText(c) {
    const e = c.effect || {};
    const tp = e.type;
    if (tp === 'MULTI_HIT') return `${e.value}×${e.hits || 3}`;
    if (['DAMAGE','PIERCE','SHATTER','DRAIN','KNOCKBACK','PULL','CRUSH_COL','MIRROR_STRIKE','CONSUME_BLAST','SELF_DMG_NUKE','HIT_DRAW'].includes(tp)) return `${e.value} DMG`;
    if (tp === 'PERCENT_DMG') return `${e.value}% HP`;
    if (['HAND_NUKE','VOID_LIBRARY'].includes(tp)) return `${e.value}×Bài`;
    if (tp === 'APOCALYPSE') return `${e.value}×Thẻ`;
    if (tp === 'SHIELD_BURN') return `×${e.value} Giáp`;
    if (['SHIELD','SHIELD_HEAL','CLEANSE_SHIELD'].includes(tp)) return `+${e.value}🛡`;
    if (['HEAL','EAT_CARDS_HEAL'].includes(tp)) return `+${e.value}💚`;
    if (['AEGIS','AEGIS_SHIELD'].includes(tp)) return `+${e.value || 1}💎`;
    if (['BUFF_DMG','ETERNAL_CORE'].includes(tp)) return `+${e.value}🔥`;
    if (tp === 'PRESERVE_ZONE') return 'BấtTửBền';
    if (tp === 'RECHARGE') return `+${e.value || 1}⚡`;
    if (tp === 'SIPHON_DUR') return 'Hút⚡';
    if (tp === 'DURABILITY_DRAIN') return `-${e.value || 1}⚡`;
    if (tp === 'DASH' || tp === 'TELEPORT_STEP') return `+${e.value || 1}🏃`;
    if (tp === 'DRAW') return `+${e.value || 1}🃏`;
    if (tp === 'DRAW_PLAY') return `+${e.value}🃏+1`;
    if (tp === 'FILL_HAND') return 'Đầy🃏';
    if (tp === 'MILL_DRAW' || tp === 'SALVAGE_DRAW') return 'Hủy/Rút';
    if (['DESTROY_ONE','DESTROY_ALL','DUEL_DESTROY'].includes(tp)) return 'Phá thẻ';
    if (['SWAP_MIRROR','SHUFFLE_ZONE','DROP_ON_ENEMY','SWAP_RANDOM_BOARD','ROTATE_3x3','MIRROR_BOARD','WARP_TO_BUFF'].includes(tp)) return 'Đổi chỗ';
    if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO'].includes(tp)) return tp === 'DOUBLE_ECHO' ? 'Kích×2' : 'Kích nổ';
    return e.value ? `${e.value}` : 'Hiệu ứng';
  },
  getRadarHtml(c) {
    const sp = isSpecialCard(c);
    const zoneColor = sp ? '#e879f9' : '#38bdf8';
    const scope = typeof getCardScope === 'function' ? getCardScope(c) : { type: 'POSITIONAL' };
    if (scope.type === 'SELF_BUFF') {
      return `<div class="scope-tag ${sp ? 'sp' : 'norm'}">👤<small>TỰ BUFF</small></div>`;
    }
    if (scope.type === 'GLOBAL') {
      return `<div class="scope-tag ${sp ? 'sp' : 'norm'}">🌐<small>TOÀN SÂN</small></div>`;
    }
    const cells = typeof getTargetCells === 'function' ? getTargetCells(2, 2, c.pattern) : [{ x: 2, y: 2 }];
    const hitSet = new Set(cells.map(p => `${p.x},${p.y}`));
    const tp = c.effect?.type;
    let html = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      let bg = '#1e2233';
      if (tp === 'MIRROR_STRIKE') {
        if (x === 2 && y === 2) bg = '#94a3b8';
        else if (x === 4 && y === 4) bg = zoneColor;
      } else if (tp === 'SWAP_MIRROR') {
        if (x === 2 && y === 2) bg = '#94a3b8';
        else if ((x === 2 && y === 1) || (x === 2 && y === 3)) bg = zoneColor;
      } else if (hitSet.has(`${x},${y}`)) {
        bg = zoneColor;
      } else if (x === 2 && y === 2) {
        bg = '#64748b';
      }
      html += `<span style="background:${bg}"></span>`;
    }
    return `<div class="mini-radar">${html}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const sp = isSpecialCard(c);
    const rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#94a3b8';
    const trigMap = { ON_PLACE: '⚡Đặt', ON_ADJACENT: '🧲Cạnh', ON_TURN_END: '⏳Vòng' };
    const icon = this.getIcon(c);
    const stat = this.getStatText(c);
    const radar = this.getRadarHtml(c);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="h-card ${isSel ? 'sel' : ''} ${sp ? 'is-sp' : ''}" style="border-color:${rColor}" onclick="pick(${idx})">
      <div class="hc-top"><span class="hc-trig">${trigMap[c.trigger] || ''}</span><span class="hc-dur">⚡${dur}</span></div>
      <div class="hc-art ${sp ? 'sp-art' : 'norm-art'}">
        <span class="hc-emblem ${sp ? 'sp-ico' : 'norm-ico'}">${icon}</span>${radar}
      </div>
      <div class="hc-name" style="color:${rColor}">${c.name}</div>
      <div class="hc-bot"><span class="hc-stat" style="color:${rColor};border-color:${rColor}">${stat}</span><span class="hc-tier">T${c.priority}</span></div>
    </div>`;
  },
  renderBoardCard(c, isActivating) {
    const sp = isSpecialCard(c);
    const rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#fff';
    const trigMap = { ON_PLACE: '⚡', ON_ADJACENT: '🧲', ON_TURN_END: '⏳' };
    const icon = this.getIcon(c);
    const stat = this.getStatText(c);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="b-card ${isActivating ? 'activating' : ''} ${sp ? 'sp-board' : ''}" style="border-color:${rColor}">
      <span class="bc-trig">${trigMap[c.trigger] || ''}</span>
      <div class="bc-icon ${sp ? 'sp-ico' : 'norm-ico'}">${icon}</div>
      <b style="color:${rColor}">${c.name}</b>
      <div class="bc-foot"><span>${stat}</span><span>⚡${dur}</span></div>
    </div>`;
  }
};
