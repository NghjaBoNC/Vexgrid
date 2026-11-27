const CardUI = {
  getTheme(c) {
    const t = c.effect?.type, v = c.effect?.value || 0;
    if (t === 'AEGIS' || t === 'AEGIS_SHIELD') return { icon: '💎', stat: `+${v} TuyệtĐối`, bg: 'rgba(14,165,233,.25)', accent: '#7dd3fc' };
    if (t === 'MULTI_HIT') return { icon: '🔱', stat: `${c.effect.hits}×${v}`, bg: 'rgba(244,63,94,.22)', accent: '#fda4af' };
    if (['ECHO_CAST','PRESERVE_ZONE','ETERNAL_CORE','DOUBLE_ECHO'].includes(t)) return { icon: '♾️', stat: 'BấtTửBền', bg: 'rgba(168,85,247,.24)', accent: '#d8b4fe' };
    if (t === 'RECHARGE' || t === 'SIPHON_DUR') return { icon: '🔋', stat: `+${v} Bền`, bg: 'rgba(34,197,94,.2)', accent: '#86efac' };
    if (['DRAW','DRAW_PLAY','FILL_HAND','MILL_DRAW','SALVAGE_DRAW'].includes(t)) return { icon: '🃏', stat: t==='FILL_HAND'?'ĐầyTay':`Rút ${v}`, bg: 'rgba(234,179,8,.22)', accent: '#fde047' };
    if (['DESTROY_ONE','DESTROY_ALL','EAT_CARDS_HEAL','CLEANSE_SHIELD','DUEL_DESTROY'].includes(t)) return { icon: '💣', stat: 'PháThẻ', bg: 'rgba(239,68,68,.22)', accent: '#fca5a5' };
    if (['SWAP_MIRROR','SHUFFLE_ZONE','DROP_ON_ENEMY','SWAP_RANDOM_BOARD','ROTATE_3x3','MIRROR_BOARD','WARP_TO_BUFF'].includes(t)) return { icon: '🌀', stat: 'ĐổiVịTrí', bg: 'rgba(99,102,241,.24)', accent: '#a5b4fc' };
    if (t === 'PIERCE') return { icon: '🗡️', stat: `Xuyên ${v}`, bg: 'rgba(244,63,94,.2)', accent: '#fb7185' };
    if (t === 'SHATTER') return { icon: '🔨', stat: `Phá ${v}`, bg: 'rgba(251,146,60,.2)', accent: '#fdba74' };
    if (['PERCENT_DMG','APOCALYPSE','VOID_LIBRARY'].includes(t)) return { icon: '☣️', stat: t==='PERCENT_DMG'?`${v}%HP`:`${v} Chuẩn`, bg: 'rgba(220,38,38,.25)', accent: '#f87171' };
    if (t === 'DRAIN') return { icon: '🧛', stat: `Hút ${v}`, bg: 'rgba(190,18,60,.22)', accent: '#fda4af' };
    if (t === 'SHIELD_BURN') return { icon: '💢', stat: 'ĐốtGiáp', bg: 'rgba(234,88,12,.24)', accent: '#fb923c' };
    if (t === 'KNOCKBACK') return { icon: '💨', stat: `Đẩy ${v}`, bg: 'rgba(239,68,68,.18)', accent: '#f87171' };
    if (t === 'PULL') return { icon: '🧲', stat: `Kéo ${v}`, bg: 'rgba(139,92,246,.2)', accent: '#a78bfa' };
    if (t === 'SELF_DMG_NUKE') return { icon: '☢️', stat: `${v} Nổ`, bg: 'rgba(239,68,68,.28)', accent: '#fca5a5' };
    if (t === 'DAMAGE' || t === 'HIT_DRAW' || t === 'CRUSH_COL' || t === 'MIRROR_STRIKE' || t === 'CONSUME_BLAST') return { icon: '⚔️', stat: `${v}`, bg: 'rgba(239,68,68,.16)', accent: '#f87171' };
    if (t === 'HAND_NUKE') return { icon: '🔮', stat: `${v}×Tay`, bg: 'rgba(168,85,247,.22)', accent: '#e879f9' };
    if (t === 'SHIELD') return { icon: '🛡️', stat: `+${v}`, bg: 'rgba(56,189,248,.16)', accent: '#38bdf8' };
    if (t === 'HEAL') return { icon: '💚', stat: `+${v}`, bg: 'rgba(16,185,129,.16)', accent: '#34d399' };
    if (t === 'SHIELD_HEAL') return { icon: '🔰', stat: `+${v}`, bg: 'rgba(45,212,191,.2)', accent: '#2dd4bf' };
    if (t === 'BUFF_DMG') return { icon: '🔥', stat: `+${v}`, bg: 'rgba(249,115,22,.16)', accent: '#fb923c' };
    if (t === 'DASH' || t === 'TELEPORT_STEP') return { icon: '🏃', stat: `+${v} Đi`, bg: 'rgba(16,185,129,.2)', accent: '#6ee7b7' };
    if (t === 'DURABILITY_DRAIN') return { icon: '⏳', stat: `-${v} Bền`, bg: 'rgba(148,163,184,.2)', accent: '#cbd5e1' };
    return { icon: '💠', stat: 'Kích', bg: 'rgba(168,85,247,.18)', accent: '#c084fc' };
  },
  getTriggerBadge(trig) {
    if (trig === 'ON_PLACE') return { icon: '⚡', label: 'Đặt' };
    if (trig === 'ON_ADJACENT') return { icon: '🧲', label: 'Bẫy' };
    return { icon: '⏳', label: 'Lượt' };
  },
  renderMiniRadar(pattern, accent) {
    const cells = typeof getTargetCells === 'function' ? getTargetCells(2, 2, pattern) : [];
    const set = new Set(cells.map(p => `${p.x},${p.y}`));
    let dots = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const hit = set.has(`${x},${y}`);
      const style = hit ? `background:${accent};box-shadow:0 0 3px ${accent}` : (x === 2 && y === 2 ? 'background:#64748b' : 'background:#262a3b');
      dots += `<span style="${style}"></span>`;
    }
    return `<div class="mini-radar">${dots}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const rMeta = RARITY_META[c.rarity] || { color: '#94a3b8' };
    const th = this.getTheme(c), tr = this.getTriggerBadge(c.trigger);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const glow = ['epic', 'legendary', 'special'].includes(c.rarity) ? `box-shadow:0 0 12px ${rMeta.color}44, inset 0 0 14px ${rMeta.color}22;` : '';
    return `<div class="h-card ${isSel ? 'sel' : ''}" style="border-color:${rMeta.color};${glow}" onclick="pick(${idx})">
      <div class="hc-top"><span class="hc-trig">${tr.icon} ${tr.label}</span><span class="hc-dur">⚡${dur}</span></div>
      <div class="hc-art" style="background:radial-gradient(circle at 35% 50%, ${th.bg}, #13151f 75%)">
        <span class="hc-emblem">${th.icon}</span>${this.renderMiniRadar(c.pattern, th.accent)}
      </div>
      <div class="hc-name" style="color:${rMeta.color}">${c.name}</div>
      <div class="hc-bot"><span class="hc-stat" style="color:${th.accent};border-color:${th.accent}55">${th.stat}</span><span class="hc-tier">T${c.priority}</span></div>
    </div>`;
  },
  renderBoardCard(c, isActivating) {
    const rMeta = RARITY_META[c.rarity] || { color: '#94a3b8' };
    const th = this.getTheme(c), tr = this.getTriggerBadge(c.trigger);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="b-card ${c.trigger !== 'ON_TURN_END' ? 'dim' : ''} ${isActivating ? 'activating' : ''}" style="border-color:${rMeta.color};background:linear-gradient(160deg,#1e2233 35%,${th.bg})">
      <span class="bc-trig">${tr.icon}</span><span class="bc-icon">${th.icon}</span>
      <b>${c.name}</b>
      <div class="bc-foot"><span style="color:${th.accent}">${th.stat}</span><span style="color:#94a3b8">⚡${dur}</span></div>
    </div>`;
  }
};
