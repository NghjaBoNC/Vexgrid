(() => {
  const qs = new URLSearchParams(location.search);
  const mode = qs.get('online');
  if (!mode) return;

  const PEER_PREFIX = 'vxgrid-p2p-';
  const PEER_CDN = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  const AVATARS = ['', '💀', '🐉', '⚡', '👑', '🦊', '🐺', '⚔️', '🔮', '🔥'];
  const st = document.createElement('style');
  st.textContent = `
    #vxNetModal{position:fixed;inset:0;background:rgba(4,7,14,.94);backdrop-filter:blur(10px);z-index:1050;display:flex;align-items:center;justify-content:center;padding:14px}
    #vxNetModal.hide{display:none}
    .vx-nbox{width:100%;max-width:420px;background:#111827;border:1.5px solid #38bdf8;border-radius:18px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.92);color:#f8fafc;font-family:system-ui,sans-serif}
    .vx-ncode{font:900 28px/1.2 monospace;letter-spacing:4px;color:#fde047;background:#090d16;border:1.5px dashed #fbbf24;border-radius:12px;padding:10px;text-align:center;margin:8px 0}
    .vx-nrow{display:flex;gap:6px;margin-top:8px}
    .vx-nbtn{flex:1;padding:10px;border:none;border-radius:10px;font:800 13px sans-serif;cursor:pointer}
    .vx-nbtn.pri{background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff}
    .vx-nbtn.sec{background:#1e293b;color:#e2e8f0;border:1px solid #334155}
    .vx-nbtn.ok{background:#10b981;color:#052e16}
    .vx-nbtn:disabled{opacity:.45;cursor:not-allowed}
    .vx-ninp{width:100%;padding:10px 12px;background:#090d16;border:1.5px solid #38bdf8;border-radius:10px;color:#fff;font:800 15px sans-serif;text-align:center;box-sizing:border-box}
    .vx-avrow{display:flex;gap:4px;overflow-x:auto;padding:6px 2px 2px;justify-content:space-between}
    .vx-avchip{flex:0 0 32px;height:32px;border-radius:8px;background:#0f172a;border:1.5px solid #334155;color:#f8fafc;font:800 13px sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center}
    .vx-avchip.on{border-color:#38bdf8;background:rgba(56,189,248,.24)}
    .vx-plist{display:flex;flex-direction:column;gap:6px;margin:10px 0}
    .vx-pitem{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#0f172a;border:1px solid #1e293b;border-radius:9px;font-size:12.5px;font-weight:700}
    .hand-wait{opacity:.62;filter:grayscale(.2)}
  `;
  document.head.appendChild(st);

  const modal = document.createElement('div');
  modal.id = 'vxNetModal';
  modal.innerHTML = `<div class="vx-nbox" id="vxNetBody"></div>`;
  document.body.appendChild(modal);

  let peer = null, hostConn = null, guestConns = [], lobbySlots = [], roomCode = '', matchStarted = false, syncTimer = null, lobbySyncT = null;
  const getNick = fb => (localStorage.getItem('vx_nick') || '').trim() || fb;
  const getAv = () => (localStorage.getItem('vx_avatar') || '').trim();

  function renderAvStrip(boxId, nameFn, onPick) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const cur = getAv();
    const mono = window.vxGetSymbol ? window.vxGetSymbol(nameFn(), '', false, 0) : 'AA';
    box.innerHTML = AVATARS.map(av => `<button type="button" class="vx-avchip ${cur === av ? 'on' : ''}" data-av="${av}">${av || mono}</button>`).join('');
    box.querySelectorAll('.vx-avchip').forEach(b => b.onclick = () => {
      localStorage.setItem('vx_avatar', b.dataset.av);
      renderAvStrip(boxId, nameFn, onPick);
      onPick(b.dataset.av);
    });
  }

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function loadPeerScript() {
    if (window.Peer) return Promise.resolve();
    return new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = PEER_CDN;
      sc.onload = res;
      sc.onerror = () => rej(new Error('Không tải được thư viện P2P'));
      document.head.appendChild(sc);
    });
  }

  function sendPacket(conn, data) {
    if (conn && conn.open) {
      try { conn.send(data); } catch (_) {}
    }
  }

  function broadcast(data, exceptPeerId = null) {
    guestConns.forEach(g => {
      if (g.conn?.open && g.conn.peer !== exceptPeerId) sendPacket(g.conn, data);
    });
  }

  function buildStateFor(targetIdx) {
    return {
      round: eng.round,
      turnIndex: eng.turnIndex,
      cardsPlayedThisTurn: eng.cardsPlayedThisTurn,
      bonusPlayThisRound: eng.bonusPlayThisRound,
      overclockMult: eng.overclockMult,
      activeEvent: eng.activeEvent ? { ...eng.activeEvent } : null,
      hazardCells: (eng.hazardCells || []).map(c => ({ ...c })),
      riftCells: (eng.riftCells || []).map(c => ({ ...c })),
      gameOver: eng.gameOver,
      lastLog: typeof lastLog !== 'undefined' ? lastLog : '',
      board: eng.board.map(row => row.map(cell => ({
        x: cell.x, y: cell.y,
        dmgBuff: cell.dmgBuff || 0,
        noDurLoss: !!cell.noDurLoss,
        card: cell.card ? { ...cell.card } : null,
        terrain: cell.terrain ? (typeof cell.terrain === 'object' ? { ...cell.terrain } : cell.terrain) : null
      }))),
      players: eng.players.map((p, idx) => ({
        id: p.id, name: p.name, symbol: p.symbol, color: p.color, isBot: !!p.isBot,
        hp: p.hp, maxHp: p.maxHp, shield: p.shield, aegis: p.aegis, alive: p.alive,
        x: p.x, y: p.y, movesLeft: p.movesLeft, moveType: p.moveType,
        poison: p.poison || 0, burn: p.burn || 0, regen: p.regen || 0, thorns: p.thorns || 0,
        cores: Array.isArray(p.cores) ? p.cores.map(c => ({ ...c })) : [],
        hand: idx === targetIdx ? p.hand.map(c => ({ ...c })) : p.hand.map(c => ({ uid: c.uid, hidden: true }))
      }))
    };
  }

  function syncAllGuests(immediate = false) {
    if (mode !== 'host' || !matchStarted) return;
    const run = () => {
      guestConns.forEach(g => {
        if (g.conn?.open && typeof g.playerIdx === 'number') {
          sendPacket(g.conn, { type: 'SYNC', state: buildStateFor(g.playerIdx) });
        }
      });
    };
    if (immediate) { clearTimeout(syncTimer); run(); return; }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(run, 35);
  }

  function applyRemoteState(stData) {
    if (!stData || typeof eng === 'undefined') return;
    eng.playerCount = stData.players.length;
    eng.round = stData.round;
    eng.turnIndex = stData.turnIndex;
    eng.cardsPlayedThisTurn = stData.cardsPlayedThisTurn;
    eng.bonusPlayThisRound = stData.bonusPlayThisRound;
    eng.overclockMult = stData.overclockMult;
    eng.activeEvent = stData.activeEvent;
    eng.hazardCells = stData.hazardCells || [];
    eng.riftCells = stData.riftCells || [];
    eng.gameOver = stData.gameOver;
    eng.isResolving = false;
    eng.isBotActing = false;
    eng.board = stData.board;
    eng.players = stData.players;
    if (eng.turnIndex !== eng.myPlayerIdx && typeof selIdx !== 'undefined') {
      selIdx = null;
      anchor = null;
    }
    if (typeof stData.coreDraftLocked === 'boolean') eng._coreDraftLocked = stData.coreDraftLocked;
    window.renderVexCoreBar?.(eng);
    if (typeof drawAll === 'function') drawAll();
    if (stData.lastLog && stData.lastLog !== window.__vxLastNetLog) {
      window.__vxLastNetLog = stData.lastLog;
      if (typeof setStatus === 'function') setStatus(stData.lastLog, stData.lastLog.startsWith('⚠️'));
      if (typeof pushCombatLog === 'function') pushCombatLog(stData.lastLog);
    } else if (typeof setStatus === 'function' && typeof getIdleDesc === 'function') {
      setStatus(getIdleDesc(), false);
    }
  }

  function hookEngineNetwork() {
    eng.isOnline = true;
    eng.isHostNode = mode === 'host';
    eng.myPlayerIdx = mode === 'host' ? 0 : 1;

    if (typeof window.getIdleDesc === 'function') {
      const _idle = window.getIdleDesc;
      window.getIdleDesc = function() {
        if (eng.isOnline && eng.turnIndex !== eng.myPlayerIdx) {
          return `⏳ Đang chờ lượt của ${eng.currentPlayer?.name || 'đối thủ'}...`;
        }
        return _idle.apply(this, arguments);
      };
    }

    if (typeof window.drawHand === 'function') {
      const _dh = window.drawHand;
      window.drawHand = function() {
        if (!eng.isOnline) return _dh.apply(this, arguments);
        const cur = eng.currentPlayer;
        const me = eng.players[eng.myPlayerIdx];
        if (!me) return;
        tLbl.textContent = `🏁 V${eng.round}.${eng.turnIndex + 1} • ${cur?.name || ''}`;
        qLbl.textContent = `🃏 ${eng.cardsPlayedThisTurn}/${eng.maxCardsPerTurn}` + (cur?.movesLeft > 0 ? ` • 🏃${cur.movesLeft}` : '');
        const myTurn = eng.turnIndex === eng.myPlayerIdx && !eng.isResolving && !eng.isBotActing && !eng.gameOver;
        endBtn.disabled = !myTurn;
        const outOfMoves = myTurn && eng.cardsPlayedThisTurn >= eng.maxCardsPerTurn && (me.movesLeft || 0) <= 0;
        endBtn.classList.toggle('ready-end', outOfMoves);
        if (eng.activeEvent) {
          evBar.classList.add('show');
          evTitle.textContent = `${eng.activeEvent.icon} ${eng.activeEvent.name}:`;
          evDesc.textContent = eng.activeEvent.desc;
        } else evBar.classList.remove('show');
        hand.classList.toggle('hand-wait', !myTurn);
        hand.innerHTML = me.hand.map((c, i) => CardUI.renderHandCard(c, i, myTurn && selIdx === i)).join('');
      };
    }

    if (mode === 'host') {
      const _render = eng.ui.render;
      eng.ui.render = function() {
        _render?.apply(this, arguments);
        syncAllGuests(false);
      };
      const _fx = eng.ui.showFloatFx;
      eng.ui.showFloatFx = function(x, y, text, color) {
        _fx?.apply(this, arguments);
        broadcast({ type: 'FX', kind: 'FLOAT', x, y, text, color });
      };
      const _go = eng.ui.onGameOver;
      eng.ui.onGameOver = function(payload) {
        _go?.apply(this, arguments);
        syncAllGuests(true);
        broadcast({ type: 'FX', kind: 'GAMEOVER', payload });
      };
      if (typeof window.onVexSynergyFx === 'function') {
        const _synFx = window.onVexSynergyFx;
        window.onVexSynergyFx = function() {
          _synFx.apply(this, arguments);
          broadcast({ type: 'FX', kind: 'SYNERGY' });
        };
      }
    } else {
      VexgridEngine.prototype.placeCard = async function(idx, x, y) {
        if (this.turnIndex !== this.myPlayerIdx || !this.canPlaceCard(x, y)) return false;
        sendPacket(hostConn, { type: 'ACT', action: 'PLACE', idx, x, y });
        return true;
      };
      VexgridEngine.prototype.movePlayer = function(x, y) {
        if (this.turnIndex !== this.myPlayerIdx || !this.getValidMoves().some(m => m.x === x && m.y === y)) return false;
        sendPacket(hostConn, { type: 'ACT', action: 'MOVE', x, y });
        return true;
      };
      VexgridEngine.prototype.endTurn = async function() {
        if (this.turnIndex !== this.myPlayerIdx || this.isResolving || this.gameOver) return;
        sendPacket(hostConn, { type: 'ACT', action: 'END_TURN' });
      };
    }
  }

  function renderSlotList(slots, isHostView) {
    return slots.map((s, i) => {
      const sym = window.vxGetSymbol ? window.vxGetSymbol(s.name, s.avatar || '', !!s.isBot, i) : '◆';
      return `
      <div class="vx-pitem">
        <span id="${i === 0 ? 'vxHostSlotLbl' : ''}">[${sym}] ${s.name} ${i === 0 && isHostView ? '(Bạn)' : s.isBot ? '🤖' : '🌐'}</span>
        ${isHostView && i > 0 && s.isBot ? `<button type="button" data-rm="${i}" style="background:#334155;color:#f87171;border:none;border-radius:6px;padding:2px 7px;font-weight:800;cursor:pointer">✕</button>` : `<span style="color:#34d399;font-size:11px">Sẵn sàng</span>`}
      </div>`;
    }).join('');
  }

  function renderHostLobby(statusTxt = 'Đang khởi tạo phòng P2P...') {
    const body = document.getElementById('vxNetBody');
    const canStart = lobbySlots.length >= 2;
    body.innerHTML = `
      <div style="font:900 15px sans-serif;text-align:center;color:#38bdf8">🌐 PHÒNG ĐẤU ONLINE (HOST)</div>
      <div id="vxNetStatus" style="font-size:11.5px;color:#94a3b8;text-align:center;margin-top:3px">${statusTxt}</div>
      <div class="vx-ncode">${roomCode || '....'}</div>
      <div style="font-size:11px;color:#38bdf8;text-align:center">🎲 Thứ tự lượt đi sẽ được bốc thăm ngẫu nhiên khi vào trận</div>
      <div class="vx-nrow">
        <button type="button" class="vx-nbtn sec" id="vxCopyCode">📋 Copy Mã</button>
        <button type="button" class="vx-nbtn sec" id="vxCopyLink">🔗 Copy Link Mời</button>
      </div>
      <div style="margin-top:8px">
        <input class="vx-ninp" id="vxNickInp" maxlength="14" placeholder="Tên nhân vật của bạn..." value="${lobbySlots[0]?.name || getNick('Chủ phòng')}">
        <div class="vx-avrow" id="vxHostAvStrip"></div>
      </div>
      <div class="vx-plist" id="vxSlotBox">${renderSlotList(lobbySlots, true)}</div>
      <div class="vx-nrow">
        <button type="button" class="vx-nbtn sec" id="vxAddBot" ${lobbySlots.length >= 4 ? 'disabled' : ''}>+ Thêm Bot</button>
        <button type="button" class="vx-nbtn sec" onclick="location.href='index.html?v=87'">← Sảnh</button>
      </div>
      <div class="vx-nrow">
        <button type="button" class="vx-nbtn ok" id="vxStartNet" ${canStart ? '' : 'disabled'}>⚔️ BẮT ĐẦU (${lobbySlots.length}/4)</button>
      </div>
    `;
    const updateHostSlot = () => {
      const box = document.getElementById('vxSlotBox');
      if (box) box.innerHTML = renderSlotList(lobbySlots, true);
      clearTimeout(lobbySyncT);
      lobbySyncT = setTimeout(broadcastLobby, 150);
    };
    renderAvStrip('vxHostAvStrip', () => lobbySlots[0]?.name || 'Chủ phòng', av => {
      lobbySlots[0].avatar = av;
      updateHostSlot();
    });
    document.getElementById('vxNickInp').oninput = e => {
      const raw = e.target.value.trim();
      localStorage.setItem('vx_nick', raw);
      lobbySlots[0].name = raw || 'Chủ phòng';
      renderAvStrip('vxHostAvStrip', () => lobbySlots[0].name, av => { lobbySlots[0].avatar = av; updateHostSlot(); });
      updateHostSlot();
    };
    document.getElementById('vxCopyCode').onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText(roomCode).catch(() => prompt('Copy mã phòng:', roomCode));
      else prompt('Copy mã phòng:', roomCode);
      document.getElementById('vxCopyCode').textContent = '✅ Đã copy mã!';
    };
    document.getElementById('vxCopyLink').onclick = () => {
      const url = `${location.origin}${location.pathname}?v=87&online=join&room=${roomCode}`;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => prompt('Copy link mời:', url));
      else prompt('Copy link mời:', url);
      document.getElementById('vxCopyLink').textContent = '✅ Đã copy link!';
    };
    document.getElementById('vxAddBot').onclick = () => {
      if (lobbySlots.length >= 4) return;
      lobbySlots.push({ name: `Bot ${lobbySlots.length + 1}`, isBot: true });
      broadcastLobby();
      renderHostLobby('Đã thêm Bot vào phòng chờ.');
    };
    body.querySelectorAll('[data-rm]').forEach(btn => {
      btn.onclick = () => {
        lobbySlots.splice(Number(btn.dataset.rm), 1);
        broadcastLobby();
        renderHostLobby('Đã xóa Bot.');
      };
    });
    document.getElementById('vxStartNet').onclick = startOnlineMatch;
  }

  function broadcastLobby() {
    broadcast({ type: 'LOBBY', roomCode, slots: lobbySlots.map(s => ({ name: s.name, avatar: s.avatar || '', isBot: !!s.isBot })) });
  }

  function startOnlineMatch() {
    if (lobbySlots.length < 2) return;
    matchStarted = true;
    const baseHp = Math.max(50, parseInt(cfg.maxHp) || 500);
    const startHand = Math.max(1, parseInt(cfg.startHand) || 10);

    const pool = lobbySlots.map((slot, idx) => ({
      name: slot.name,
      avatar: slot.avatar || '',
      isBot: !!slot.isBot,
      isHost: idx === 0,
      peerId: slot.peerId || null
    }));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    eng.playerCount = pool.length;
    eng.round = 1; eng.turnIndex = 0;
    eng.cardsPlayedThisTurn = 0; eng.bonusPlayThisRound = 0;
    eng.overclockMult = 1; eng.activeEvent = null;
    eng.hazardCells = []; eng.riftCells = [];
    eng.isResolving = false; eng.isBotActing = false; eng.gameOver = false;
    eng.board = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => ({ x, y, card: null, dmgBuff: 0, noDurLoss: false })));
    const coords = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) coords.push({ x, y });
    coords.sort(() => Math.random() - 0.5);

    eng.players = pool.map((slot, i) => {
      const preset = PLAYER_PRESETS[i];
      const pName = slot.isBot ? `Bot ${i + 1}` : slot.name;
      const sym = window.vxGetSymbol ? window.vxGetSymbol(pName, slot.avatar, slot.isBot, i) : preset.symbol;
      const p = {
        ...preset, isBot: slot.isBot, name: pName, symbol: sym,
        hp: baseHp, maxHp: baseHp, shield: 0, aegis: 0, alive: true,
        x: coords[i].x, y: coords[i].y, movesLeft: 0, moveType: 'STEP', hand: [],
        cores: [], draftedMarks: {}
      };
      eng.drawCards(p, startHand);
      return p;
    });

    const hostSeat = pool.findIndex(s => s.isHost);
    eng.myPlayerIdx = hostSeat >= 0 ? hostSeat : 0;
    guestConns.forEach(g => {
      const seat = pool.findIndex(s => s.peerId === g.conn.peer);
      if (seat >= 0) g.playerIdx = seat;
    });

    modal.classList.add('hide');
    const orderStr = eng.players.map((p, i) => `${i + 1}.${p.name}`).join(' → ');
    eng.ui?.onActionLog?.(`🎲 Bốc thăm lượt: ${orderStr}`);
    eng._coreDraftLocked = true;
    window.triggerVexCoreDrafts?.(eng);
    drawAll();
    guestConns.forEach(g => {
      sendPacket(g.conn, { type: 'START', myIdx: g.playerIdx, state: buildStateFor(g.playerIdx) });
    });
  }

  async function initHost() {
    roomCode = genCode();
    lobbySlots = [{ name: getNick('Chủ phòng'), avatar: getAv(), isBot: false }];
    renderHostLobby('Đang kết nối máy chủ P2P...');
    await loadPeerScript();
    peer = new Peer(PEER_PREFIX + roomCode);
    peer.on('open', () => renderHostLobby('Gửi mã hoặc link bên dưới cho bạn bè vào phòng!'));
    peer.on('error', err => renderHostLobby(`⚠️ Lỗi kết nối (${err.type}), tải lại trang để tạo mã mới.`));
    peer.on('connection', conn => {
      conn.on('open', () => {
        if (matchStarted || lobbySlots.length >= 4) {
          sendPacket(conn, { type: 'REJECT', reason: 'Phòng đã đầy hoặc trận đã bắt đầu!' });
          setTimeout(() => conn.close(), 200);
          return;
        }
        const gObj = { conn, playerIdx: lobbySlots.length };
        guestConns.push(gObj);
        lobbySlots.push({ name: `Khách ${lobbySlots.length + 1}`, avatar: '', isBot: false, peerId: conn.peer });
        broadcastLobby();
        renderHostLobby(`Đã có ${lobbySlots.length}/4 người trong phòng!`);
      });
      conn.on('data', async msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'HELLO') {
          const slot = lobbySlots.find(s => s.peerId === conn.peer);
          if (slot) {
            if (msg.name) slot.name = String(msg.name).trim().slice(0, 14) || slot.name;
            if (typeof msg.avatar === 'string') slot.avatar = msg.avatar.slice(0, 4);
          }
          broadcastLobby();
          if (!matchStarted) {
            const box = document.getElementById('vxSlotBox');
            if (box && document.activeElement?.id === 'vxNickInp') box.innerHTML = renderSlotList(lobbySlots, true);
            else renderHostLobby(`Đã có ${lobbySlots.length}/4 người trong phòng!`);
          }
        } else if (msg.type === 'ACT' && matchStarted) {
          const gObj = guestConns.find(g => g.conn.peer === conn.peer);
          if (!gObj) return;
          const pIdx = gObj.playerIdx;
          if (msg.action === 'PICK_CORE' && msg.core) {
            const pl = eng.players[pIdx];
            if (pl) {
              const mRound = pl.coreOfferPending || eng.round;
              if (!pl.draftedMarks) pl.draftedMarks = {};
              pl.draftedMarks[mRound] = true;
              pl.coreOfferPending = null;
              if (!pl.cores.some(c => c.id === msg.core.id) && pl.cores.length < 3) {
                pl.cores.push(msg.core);
                window.applyVexCoreEquip?.(eng, pl, msg.core);
                eng.ui?.onActionLog?.(`💠 ${pl.name} kích hoạt lõi [${msg.core.icon} ${msg.core.name}]`);
              }
              window.checkVexCoreDraftCompletion?.(eng);
              syncAllGuests(true);
            }
            return;
          }
          if (eng.turnIndex !== pIdx || eng.isResolving || eng.gameOver) return;
          if (msg.action === 'PLACE') await eng.placeCard(msg.idx, msg.x, msg.y);
          else if (msg.action === 'MOVE') eng.movePlayer(msg.x, msg.y);
          else if (msg.action === 'END_TURN') await eng.endTurn();
          syncAllGuests(true);
        }
      });
      conn.on('close', () => {
        const idx = guestConns.findIndex(g => g.conn.peer === conn.peer);
        if (idx === -1) return;
        const removed = guestConns.splice(idx, 1)[0];
        if (!matchStarted) {
          const sIdx = lobbySlots.findIndex(s => s.peerId === conn.peer);
          if (sIdx > 0) lobbySlots.splice(sIdx, 1);
          broadcastLobby();
          renderHostLobby('Một người chơi vừa rời phòng chờ.');
        } else {
          const pl = eng.players[removed.playerIdx];
          if (pl && pl.alive) {
            pl.alive = false; pl.hp = 0;
            eng.ui?.onActionLog?.(`⚠️ ${pl.name} đã mất kết nối!`);
            eng.checkEnd?.(eng.players.map(p => p.id));
            if (eng.turnIndex === removed.playerIdx && !eng.gameOver) eng.endTurn();
            syncAllGuests(true);
          }
        }
      });
    });
  }

  function renderGuestLobby(statusTxt = 'Nhập mã phòng 4 ký tự từ chủ phòng:', connectedSlots = null) {
    const body = document.getElementById('vxNetBody');
    const preRoom = (qs.get('room') || roomCode || '').toUpperCase().slice(0, 4);
    const curNick = getNick('');
    body.innerHTML = `
      <div style="font:900 15px sans-serif;text-align:center;color:#38bdf8">🔗 VÀO PHÒNG ĐẤU ONLINE</div>
      <div id="vxGuestStatus" style="font-size:11.5px;color:#94a3b8;text-align:center;margin-top:4px">${statusTxt}</div>
      <div style="margin-top:10px">
        <input class="vx-ninp" id="vxGuestNick" maxlength="14" placeholder="Tên nhân vật của bạn..." value="${curNick}">
        <div class="vx-avrow" id="vxGuestAvStrip"></div>
      </div>
      ${connectedSlots ? `
        <div class="vx-ncode">${roomCode}</div>
        <div class="vx-plist" id="vxGuestSlotBox">${renderSlotList(connectedSlots, false)}</div>
        <div class="vx-nrow"><button type="button" class="vx-nbtn sec" onclick="location.href='index.html?v=87'">← Rời phòng</button></div>
      ` : `
        <div style="margin-top:8px">
          <input class="vx-ninp" id="vxRoomInp" maxlength="4" style="font:900 22px monospace;letter-spacing:5px;text-transform:uppercase" placeholder="MÃ PHÒNG" value="${preRoom}">
        </div>
        <div class="vx-nrow">
          <button type="button" class="vx-nbtn sec" onclick="location.href='index.html?v=87'">← Sảnh</button>
          <button type="button" class="vx-nbtn pri" id="vxJoinBtn">🚀 KẾT NỐI</button>
        </div>
      `}
    `;
    const gInp = document.getElementById('vxGuestNick');
    const syncHello = () => {
      if (hostConn?.open) {
        clearTimeout(lobbySyncT);
        lobbySyncT = setTimeout(() => sendPacket(hostConn, { type: 'HELLO', name: gInp.value.trim() || 'Người chơi', avatar: getAv() }), 160);
      }
    };
    renderAvStrip('vxGuestAvStrip', () => gInp.value.trim() || 'Người chơi', () => syncHello());
    gInp.oninput = e => {
      const raw = e.target.value.trim();
      localStorage.setItem('vx_nick', raw);
      renderAvStrip('vxGuestAvStrip', () => raw || 'Người chơi', () => syncHello());
      syncHello();
    };
    if (!connectedSlots) {
      const doJoin = () => {
        const c = document.getElementById('vxRoomInp').value.trim().toUpperCase();
        const raw = gInp.value.trim();
        if (c.length < 4) return;
        localStorage.setItem('vx_nick', raw);
        connectToRoom(c, raw || 'Người chơi');
      };
      document.getElementById('vxJoinBtn').onclick = doJoin;
      if (preRoom.length === 4 && !window.__vxAutoTried) {
        window.__vxAutoTried = true;
        setTimeout(doJoin, 150);
      }
    }
  }

  async function connectToRoom(code, nick) {
    roomCode = code;
    renderGuestLobby(`Đang kết nối tới phòng ${code}...`);
    await loadPeerScript();
    if (peer) try { peer.destroy(); } catch (_) {}
    peer = new Peer();
    peer.on('open', () => {
      hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });
      hostConn.on('open', () => {
        sendPacket(hostConn, { type: 'HELLO', name: nick, avatar: getAv() });
        renderGuestLobby('Đã vào phòng! Đang chờ chủ phòng bấm Bắt đầu...', [{ name: 'Chủ phòng' }, { name: nick, avatar: getAv() }]);
      });
      hostConn.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'REJECT') {
          renderGuestLobby(`⚠️ ${msg.reason || 'Không thể vào phòng.'}`);
        } else if (msg.type === 'LOBBY') {
          const box = document.getElementById('vxGuestSlotBox');
          if (box && document.activeElement?.id === 'vxGuestNick') box.innerHTML = renderSlotList(msg.slots || [], false);
          else renderGuestLobby('Đã kết nối! Chờ chủ phòng bắt đầu trận...', msg.slots || []);
        } else if (msg.type === 'START') {
          matchStarted = true;
          eng.myPlayerIdx = msg.myIdx;
          modal.classList.add('hide');
          applyRemoteState(msg.state);
        } else if (msg.type === 'SYNC') {
          applyRemoteState(msg.state);
        } else if (msg.type === 'CORE_OFFER') {
          window.openRemoteCoreChoice?.(msg.round, msg.slot, msg.choices, picked => {
            sendPacket(hostConn, { type: 'ACT', action: 'PICK_CORE', core: picked });
          });
        } else if (msg.type === 'FX') {
          if (msg.kind === 'FLOAT') eng.ui?.showFloatFx?.(msg.x, msg.y, msg.text, msg.color);
          else if (msg.kind === 'SYNERGY') window.onVexSynergyFx?.();
          else if (msg.kind === 'GAMEOVER') eng.ui?.onGameOver?.(msg.payload);
        }
      });
      hostConn.on('close', () => {
        if (matchStarted) setStatus('⚠️ Mất kết nối với chủ phòng!', true);
        else renderGuestLobby('⚠️ Chủ phòng đã đóng phòng.');
      });
    });
    peer.on('error', () => renderGuestLobby(`⚠️ Không tìm thấy phòng ${code}. Kiểm tra lại mã!`));
  }

  window.onVexNetCoresReady = () => { if (isHost && matchStarted) syncAllGuests(true); };
  window.sendNetCoreOffer = (targetIdx, round, slot, choices) => {
    const gObj = guestConns.find(g => g.playerIdx === targetIdx);
    if (gObj) sendPacket(gObj.conn, { type: 'CORE_OFFER', round, slot, choices });
  };

  if (typeof eng !== 'undefined') {
    hookEngineNetwork();
    if (mode === 'host') initHost();
    else renderGuestLobby();
  }
})();

(() => {
  const qs = new URLSearchParams(location.search);
  const roomParam = (qs.get('room') || '').toUpperCase();
  const box = document.getElementById('vxDrRoomBox');
  const info = document.getElementById('vxDrRoomInfo');
  if (!box || !info || !qs.get('online')) return;
  box.style.display = 'block';
  const syncDrawerNet = () => {
    const code = document.querySelector('.vx-ncode')?.textContent?.trim() || roomParam || 'P2P';
    const plist = (typeof eng !== 'undefined' && eng.players)
      ? eng.players.map((p, i) => `${i + 1}. [${p.symbol}] ${p.name} (${p.alive ? p.hp + 'HP' : 'Bị loại'})`).join('<br>')
      : '';
    info.innerHTML = `<div style="margin-bottom:5px">Mã phòng: <b style="color:#fde047;letter-spacing:2px">${code}</b></div><div>${plist}</div>`;
  };
  setInterval(syncDrawerNet, 1200);
  syncDrawerNet();
})();
