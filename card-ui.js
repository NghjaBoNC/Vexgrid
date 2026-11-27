const CardUI = {
  getTheme(c) {
    const t = c.effect?.type;
    if (t === 'DAMAGE') return { icon: '⚔️', stat: `${c.effect.value}`, bg: 'rgba(239,68,68,.16)', accent: '#f87171' };
    if (t === 'SHIELD') return { icon: '🛡️', stat: `+${c.effect.value}`, bg: 'rgba(56,189,248,.16)', accent: '#38bdf8' };
    if (t === 'HEAL') return { icon: '💚', stat: `+${c.effect.value}`, bg: 'rgba(16,185,129,.16)', accent: '#34d399' };
    if (t === 'BUFF_DMG') return { icon: '🔥', stat: `+${c.effect.value}`, bg: 'rgba(249,115,22,.16)', accent: '#fb923c' };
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
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const hit = set.has(`${x},${y}`);
        const isCenter = x === 2 && y === 2;
        const style = hit
          ? `background:${accent};box-shadow:0 0 3px ${accent}`
          : (isCenter ? 'background:#64748b' : 'background:#262a3b');
        dots += `<span style="${style}"></span>`;
      }
    }
    return `<div class="mini-radar" title="Phạm vi">${dots}</div>`;
  },

  renderHandCard(c, idx, isSel) {
    const rMeta = RARITY_META[c.rarity] || { color: '#94a3b8', label: c.rarity };
    const th = this.getTheme(c);
    const tr = this.getTriggerBadge(c.trigger);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const glow = ['epic', 'legendary', 'special'].includes(c.rarity)
      ? `box-shadow:0 0 12px ${rMeta.color}44, inset 0 0 14px ${rMeta.color}22;`
      : '';

    return `<div class="h-card ${isSel ? 'sel' : ''} rar-${c.rarity}" style="border-color:${rMeta.color};${glow}" onclick="pick(${idx})">
      <div class="hc-top">
        <span class="hc-trig">${tr.icon} ${tr.label}</span>
        <span class="hc-dur">⚡${dur}</span>
      </div>
      <div class="hc-art" style="background:radial-gradient(circle at 35% 50%, ${th.bg}, #13151f 75%)">
        <span class="hc-emblem">${th.icon}</span>
        ${this.renderMiniRadar(c.pattern, th.accent)}
      </div>
      <div class="hc-name" style="color:${rMeta.color}">${c.name}</div>
      <div class="hc-bot">
        <span class="hc-stat" style="color:${th.accent};border-color:${th.accent}55">${th.icon} ${th.stat}</span>
        <span class="hc-tier">T${c.priority}</span>
      </div>
    </div>`;
  },

  renderBoardCard(c, isActivating) {
    const rMeta = RARITY_META[c.rarity] || { color: '#94a3b8' };
    const th = this.getTheme(c);
    const tr = this.getTriggerBadge(c.trigger);
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const dimCls = c.trigger !== 'ON_TURN_END' ? 'dim' : '';
    const actCls = isActivating ? 'activating' : '';

    return `<div class="b-card ${dimCls} ${actCls}" style="border-color:${rMeta.color};background:linear-gradient(160deg,#1e2233 35%,${th.bg})">
      <span class="bc-trig">${tr.icon}</span>
      <span class="bc-icon">${th.icon}</span>
      <b>${c.name}</b>
      <div class="bc-foot">
        <span style="color:${th.accent}">${th.stat}</span>
        <span style="color:#94a3b8">⚡${dur}</span>
      </div>
    </div>`;
  }
};
