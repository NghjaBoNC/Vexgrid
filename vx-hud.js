function classifyLogTone(msg) {
  if (!msg) return 'ev-place';
  if (/sát thương|dmg|mất|trúng|nổ|độc|thiêu|kết liễu|tử trận|💥|🩸|☠️|🔥/i.test(msg)) return 'ev-dmg';
  if (/đặc biệt|combo|cộng hưởng|kích hoạt|lõi|sự kiện|biến đổi|hoán|dịch chuyển|✨|🔮|💠|⚡/i.test(msg)) return 'ev-spec';
  return 'ev-place';
}

window.pushCombatLog = function(msg) {
  if (!msg) return;
  const tag = typeof eng !== 'undefined' ? `[V${eng.round}] ` : '';
  const line = tag + msg;
  const first = combatLogs[0];
  if ((typeof first === 'string' ? first : first?.t) === line) return;
  combatLogs.unshift({ t: line, cls: classifyLogTone(msg) });
  if (combatLogs.length > 40) combatLogs.pop();
  const list = document.getElementById('vxLogList');
  if (list) {
    list.innerHTML = combatLogs.map(l => {
      const txt = typeof l === 'string' ? l : l.t;
      const cls = typeof l === 'string' ? 'ev-place' : l.cls;
      return `<div class="vx-log-item ${cls}">${txt}</div>`;
    }).join('');
  }
};

window.setStatus = function(msg, isWarn = false) {
  desc.textContent = msg;
  const tone = classifyLogTone(msg);
  descBar.classList.remove('warn', 'ev-dmg', 'ev-place', 'ev-spec');
  descBar.classList.add(isWarn ? 'warn' : tone);
  infoBtn.classList.toggle('show', Boolean(inspectedCard));
};

window.drawPlayers = function() {
  const me = window.getLocalVexPlayer ? window.getLocalVexPlayer(eng) : eng.players[0];
  pGrid.innerHTML = eng.players.map(p => {
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    const sideCls = (me && p.id === me.id) ? 'is-me' : 'is-opp';
    const mv = p.movesLeft > 0 ? ` <small style="color:#34D399">🏃${p.movesLeft}</small>` : '';
    const shd = p.shield ? `<span class="stat-badge stat-shd">+${p.shield}🛡</span>` : '';
    const aeg = p.aegis ? `<span class="stat-badge stat-aeg">💎${p.aegis}</span>` : '';
    return `<div class="p-box ${sideCls} ${p.id===eng.currentPlayer.id?'act':''} ${!p.alive?'dead':''}">
      <div class="p-row"><span class="p-name">${p.symbol} ${p.name}${p.isBot?' 🤖':''}${mv}</span><span class="p-stats">${p.hp}HP${shd}${aeg}</span></div>
      <div class="hp-bg"><div class="hp-ghost" style="width:${pct}%"></div><div class="hp-bar" style="width:${pct}%"></div></div></div>`;
  }).join('');
};

if (typeof drawAll === 'function') drawAll();
