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
    const isMe = !!(me && p.id === me.id);
    const sideCls = isMe ? 'is-me' : 'is-opp';
    const isTurn = p.id === eng.currentPlayer.id;
    const roleTxt = !p.alive ? 'Đã hạ gục' : (isTurn ? '● Đang hành động' : (isMe ? 'Bạn' : 'Đối thủ'));
    const mv = p.movesLeft > 0 ? `<span class="stat-badge stat-mov">🏃${p.movesLeft}</span>` : '';
    const shd = p.shield ? `<span class="stat-badge stat-shd">+${p.shield}🛡</span>` : '';
    const aeg = p.aegis ? `<span class="stat-badge stat-aeg">💎${p.aegis}</span>` : '';
    return `<div class="p-box ${sideCls} ${isTurn?'act':''} ${!p.alive?'dead':''}">
      <div class="p-top-line"><span class="p-name">${p.symbol} ${p.name}${p.isBot?' 🤖':''}</span><span class="p-hp-val">${p.hp}<small>HP</small></span></div>
      <div class="hp-bg"><div class="hp-ghost" style="width:${pct}%"></div><div class="hp-bar" style="width:${pct}%"></div></div>
      <div class="p-bot-line"><span class="p-role">${roleTxt}</span><span class="p-badges">${mv}${shd}${aeg}</span></div>
    </div>`;
  }).join('');
};

window.fitBoard = function() {
  const wrap = document.getElementById('boardWrap');
  const box = document.getElementById('boardBox');
  if (!wrap || !box) return;
  const maxW = wrap.clientWidth - 16;
  const maxH = wrap.clientHeight - 8;
  const cap = innerWidth >= 768 ? 500 : 440;
  const sz = Math.max(200, Math.floor(Math.min(maxW, maxH, cap)));
  box.style.width = sz + 'px';
  box.style.height = sz + 'px';
};

if (typeof drawAll === 'function') drawAll();
