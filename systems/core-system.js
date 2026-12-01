(() => {
  const DRAFT_ROUNDS = [1, 6, 11];
  const RARITY_CLR = { common: '#94a3b8', rare: '#38bdf8', epic: '#c084fc', legendary: '#fbbf24' };
  const st = document.createElement('style');
  st.textContent = `
    .vx-core-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%;max-width:520px;margin:4px auto;padding:0 4px;box-sizing:border-box}
    .vx-cslot{background:rgba(15,23,42,.88);border:1px dashed rgba(148,163,184,.35);border-radius:9px;padding:4px 7px;font-size:10.5px;color:#64748b;display:flex;align-items:center;gap:5px;min-height:28px;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .vx-cslot.on{border-style:solid;background:linear-gradient(135deg,rgba(30,41,59,.95),rgba(15,23,42,.98));color:#f8fafc;box-shadow:0 2px 8px rgba(0,0,0,.45)}
    .vx-cmodal{position:fixed;inset:0;background:rgba(4,7,14,.9);backdrop-filter:blur(8px);z-index:999;display:none;align-items:center;justify-content:center;padding:12px}
    .vx-cmodal.open{display:flex}
    .vx-cbox{width:100%;max-width:440px;background:#111827;border:1.5px solid #38bdf8;border-radius:18px;padding:14px;box-shadow:0 20px 50px rgba(0,0,0,.9)}
    .vx-copt{background:rgba(15,23,42,.92);border:1.5px solid #334155;border-radius:12px;padding:10px 12px;margin-top:8px;cursor:pointer;transition:transform .12s,border-color .15s}
    .vx-copt:active{transform:scale(.97)}
  `;
  document.head.appendChild(st);

  window.hasVexCore = (p, id) => Array.isArray(p?.cores) && p.cores.some(c => c.id === id);

  function getRealPlayers(eng) {
    const src = Array.isArray(eng?._origPlayers) ? eng._origPlayers : (eng?.players || []);
    return src.filter(p => p && !p.isBoss && !p.isBossCore);
  }

  function ensurePlayerCores(eng) {
    getRealPlayers(eng).forEach(p => {
      if (!Array.isArray(p.cores)) p.cores = [];
      if (!p.draftedMarks) p.draftedMarks = {};
    });
  }

  function getPendingMilestone(eng) {
    if (!eng || eng.gameOver || !window.CORE_POOL) return null;
    ensurePlayerCores(eng);
    const real = getRealPlayers(eng);
    if (!real.length || real.every(p => !p.alive && !p.downed)) return null;
    return DRAFT_ROUNDS.find(r => {
      const slotIdx = DRAFT_ROUNDS.indexOf(r);
      return eng.round >= r && real.some(p => p.alive && !p.draftedMarks[r] && p.cores.length <= slotIdx);
    }) || null;
  }

  window.isVexCoreDraftPending = (eng) => {
    if (!eng || eng.gameOver) return false;
    if (eng._coreDraftLocked) return true;
    if (document.querySelector('.vx-cmodal.open')) return true;
    const real = getRealPlayers(eng);
    if (real.some(p => p.alive && p.coreOfferPending)) return true;
    return getPendingMilestone(eng) !== null;
  };

  function applyOnEquip(eng, p, core) {
    if (core.id === 'core_11') eng.maxHand = (eng.maxHand || 15) + 3;
    if (core.id === 'core_20') { p.maxHp += 100; p.hp += 100; p.shield += 30; }
  }
  window.applyVexCoreEquip = applyOnEquip;

  window.applyVexOffensiveCores = (eng, p, rawDmg, attacker) => {
    const caster = attacker || eng?.currentPlayer;
    if (!caster || !p || caster.id === p.id || rawDmg <= 0) return rawDmg;
    if (hasVexCore(caster, 'core_04')) rawDmg += 12;
    if (hasVexCore(caster, 'core_07') && (Math.abs(caster.x - p.x) + Math.abs(caster.y - p.y)) >= 3) rawDmg = Math.round(rawDmg * 1.25);
    if (hasVexCore(caster, 'core_12') && (eng?._resolveDepth || 1) > 1) rawDmg = Math.round(rawDmg * 1.2);
    if (hasVexCore(caster, 'core_14') && caster.hp / caster.maxHp < 0.4) rawDmg = Math.round(rawDmg * 1.35);
    if (hasVexCore(caster, 'core_17') && eng?.cardsPlayedThisTurn === 1) rawDmg += 20;
    if (hasVexCore(caster, 'core_18') && eng?.board?.[p.y]?.[p.x]?.terrain?.type === 'CURSED') rawDmg = Math.round(rawDmg * 1.2);
    return rawDmg;
  };

  window.applyVexSynergyCores = (eng, owner, targets = []) => {
    if (!owner?.alive || !eng) return;
    if (hasVexCore(owner, 'core_02')) owner.shield = (owner.shield || 0) + 15;
    if (hasVexCore(owner, 'core_19')) {
      owner.hp = Math.min(owner.maxHp || 100, (owner.hp || 0) + 25);
      owner.shield = (owner.shield || 0) + 15;
    }
    if (hasVexCore(owner, 'core_06')) {
      const pool = [...getRealPlayers(eng)];
      if (window.__vxBossActive) {
        if (eng.boss?.alive) pool.push(eng.boss);
        (eng.bossCores || []).forEach(c => { if (c.alive) pool.push(c); });
      }
      const enemies = pool.filter(e => e.alive && e.id !== owner.id && (!window.__vxBossActive || e.isBoss || e.isBossCore));
      if (enemies.length) {
        const hitInZone = enemies.filter(e => targets.some(t => Math.abs(t.x - e.x) + Math.abs(t.y - e.y) <= 1));
        const victs = hitInZone.length ? hitInZone : [enemies.sort((a, b) => (Math.abs(a.x - owner.x) + Math.abs(a.y - owner.y)) - (Math.abs(b.x - owner.x) + Math.abs(b.y - owner.y)))[0]];
        victs.forEach(v => eng.applyDamageHit?.(v, 25, 'TRUE', owner, false));
      }
    }
  };

  function renderCoreBar(eng) {
    ensurePlayerCores(eng);
    const me = window.getLocalVexPlayer?.(eng) || eng?.players?.[eng?.myPlayerIdx ?? 0] || getRealPlayers(eng).find(p => !p.isBot) || getRealPlayers(eng)[0];
    if (!me) return;
    let bar = document.getElementById('vxCoreBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'vxCoreBar';
      bar.className = 'vx-core-bar';
      const target = document.getElementById('board') || document.body.firstElementChild;
      if (target && target.parentNode) target.parentNode.insertBefore(bar, target);
    }
    bar.innerHTML = [0, 1, 2].map(i => {
      const c = me.cores[i];
      if (!c) return `<div class="vx-cslot"><span>🔒</span><span>Ô ${i + 1} (V${DRAFT_ROUNDS[i]})</span></div>`;
      const clr = RARITY_CLR[c.rarity] || '#38bdf8';
      return `<div class="vx-cslot on" style="border-color:${clr}" onclick="window.showEquippedCores()"><span>${c.icon}</span><b style="overflow:hidden;text-overflow:ellipsis">${c.name}</b></div>`;
    }).join('');
  }
  window.renderVexCoreBar = renderCoreBar;

  let modalEl = null;
  function getModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'vx-cmodal';
    modalEl.innerHTML = `<div class="vx-cbox"><div id="vxCHead" style="font:900 15px sans-serif;color:#f8fafc;text-align:center"></div><div id="vxCSub" style="font:600 11.5px sans-serif;color:#94a3b8;text-align:center;margin-top:3px"></div><div id="vxCList"></div></div>`;
    document.body.appendChild(modalEl);
    return modalEl;
  }

  window.showEquippedCores = () => {
    if (typeof eng === 'undefined') return;
    const me = window.getLocalVexPlayer?.(eng) || eng.players?.[eng.myPlayerIdx ?? 0] || getRealPlayers(eng).find(p => !p.isBot) || getRealPlayers(eng)[0];
    if (!me?.cores?.length) return;
    const m = getModal();
    document.getElementById('vxCHead').textContent = '💠 LÕI KỸ NĂNG ĐANG TRANG BỊ';
    document.getElementById('vxCSub').textContent = 'Chạm vào khung để đóng';
    document.getElementById('vxCList').innerHTML = me.cores.map(c => `
      <div class="vx-copt" style="border-color:${RARITY_CLR[c.rarity]}">
        <div style="font:900 13px sans-serif;color:${RARITY_CLR[c.rarity]}">${c.icon} ${c.name}</div>
        <div style="font:500 11.5px sans-serif;color:#cbd5e1;margin-top:3px">${c.desc}</div>
      </div>`).join('');
    m.classList.add('open');
    m.onclick = () => m.classList.remove('open');
  };

  function pickThree(owned) {
    const ownedIds = new Set(owned.map(c => c.id));
    const avail = (window.CORE_POOL || []).filter(c => !ownedIds.has(c.id));
    for (let i = avail.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [avail[i], avail[j]] = [avail[j], avail[i]];
    }
    return avail.slice(0, 3);
  }

  function showChoiceModal(round, slotNum, choices, onPick, playerLabel) {
    const m = getModal();
    m.onclick = null;
    document.getElementById('vxCHead').textContent = `💠 CHỌN LÕI BỊ ĐỘNG (VÒNG ${round})`;
    document.getElementById('vxCSub').textContent = `${playerLabel ? playerLabel + ' • ' : ''}Ô lõi ${slotNum}/3 • Chọn 1 trong 3 kỹ năng`;
    const list = document.getElementById('vxCList');
    list.innerHTML = choices.map((c, idx) => `
      <div class="vx-copt" data-idx="${idx}" style="border-color:${RARITY_CLR[c.rarity]}">
        <div style="font:900 13.5px sans-serif;color:${RARITY_CLR[c.rarity]}">${c.icon} ${c.name}</div>
        <div style="font:500 12px sans-serif;color:#e2e8f0;margin-top:4px">${c.desc}</div>
      </div>`).join('');
    list.querySelectorAll('.vx-copt').forEach(el => {
      el.onclick = () => {
        const picked = choices[Number(el.dataset.idx)];
        m.classList.remove('open');
        onPick(picked);
      };
    });
    m.classList.add('open');
  }
  window.openRemoteCoreChoice = (round, slot, choices, cb) => {
    if (typeof eng !== 'undefined') eng._coreDraftLocked = true;
    showChoiceModal(round, slot, choices, picked => {
      if (typeof eng !== 'undefined') eng._coreDraftLocked = false;
      cb(picked);
    });
  };

  async function releaseAfterDrafts(eng) {
    if (!eng || eng.gameOver) return;
    const real = getRealPlayers(eng);
    if (real.some(p => p.alive && p.coreOfferPending)) return;
    if (getPendingMilestone(eng) !== null) return;
    if (document.querySelector('.vx-cmodal.open')) return;

    eng._coreDraftLocked = false;
    renderCoreBar(eng);
    eng.ui?.render?.();
    if (typeof drawAll === 'function') drawAll();

    if (eng._deferredRoundStart && typeof VexgridEvents !== 'undefined') {
      eng._deferredRoundStart = false;
      await VexgridEvents.triggerRoundStart(eng);
      eng.checkEnd?.(getRealPlayers(eng).filter(p => p.alive).map(p => p.id));
      eng.ui?.render?.();
      if (typeof drawAll === 'function') drawAll();
    }

    if (eng.isOnline && eng.isHostNode) {
      window.onVexNetCoresReady?.();
    }

    if (!eng.gameOver && (!eng.isOnline || eng.isHostNode)) {
      const cur = eng.currentPlayer;
      if (cur && !cur.alive && getRealPlayers(eng).some(p => p.alive)) {
        setTimeout(() => { if (!eng.gameOver && !eng._coreDraftLocked && eng.currentPlayer && !eng.currentPlayer.alive) eng.endTurn(); }, 200);
        return;
      }
      if (cur?.alive && cur.isBot && !eng.isBotActing && !eng.isResolving && typeof VexgridBot !== 'undefined') {
        setTimeout(() => {
          if (!eng.gameOver && !eng._coreDraftLocked && eng.currentPlayer?.id === cur.id && !eng.isBotActing && !eng.isResolving) {
            VexgridBot.runTurn(eng);
          }
        }, 160);
      }
    }
  }
  window.checkVexCoreDraftCompletion = releaseAfterDrafts;

  function promptNextLocalHuman(eng, milestone, localHumans) {
    const slotNum = DRAFT_ROUNDS.indexOf(milestone) + 1;
    const nextHuman = localHumans.find(p => p.alive && !p.draftedMarks[milestone] && p.cores.length < slotNum);
    if (!nextHuman) {
      releaseAfterDrafts(eng);
      return;
    }
    const choices = pickThree(nextHuman.cores);
    const label = localHumans.length > 1 ? nextHuman.name : '';
    showChoiceModal(eng.round, nextHuman.cores.length + 1, choices, picked => {
      nextHuman.draftedMarks[milestone] = true;
      nextHuman.cores.push(picked);
      applyOnEquip(eng, nextHuman, picked);
      renderCoreBar(eng);
      eng.ui?.showFloatFx?.(nextHuman.x, nextHuman.y, `${picked.icon} ${picked.name}`, '#38bdf8');
      eng.ui?.onActionLog?.(`💠 ${nextHuman.name} kích hoạt lõi [${picked.icon} ${picked.name}]`);
      eng.ui?.render?.();
      promptNextLocalHuman(eng, milestone, localHumans);
    }, label);
  }

  function triggerCoreDrafts(eng) {
    if (!eng || eng.gameOver || !window.CORE_POOL) return;
    if (eng.isOnline && !eng.isHostNode) { renderCoreBar(eng); return; }
    if (document.querySelector('.vx-cmodal.open')) return;

    const milestone = getPendingMilestone(eng);
    if (!milestone) {
      releaseAfterDrafts(eng);
      return;
    }

    eng._coreDraftLocked = true;
    const slotNum = DRAFT_ROUNDS.indexOf(milestone) + 1;
    const real = getRealPlayers(eng);
    const localIdx = eng.myPlayerIdx ?? 0;

    real.forEach(p => {
      if (!p.alive || p.draftedMarks[milestone] || p.cores.length >= slotNum) return;
      if (p.isBot) {
        p.draftedMarks[milestone] = true;
        const choices = pickThree(p.cores);
        if (choices.length) {
          const picked = choices[0];
          p.cores.push(picked);
          applyOnEquip(eng, p, picked);
          eng.ui?.onActionLog?.(`🤖 ${p.name} chọn lõi [${picked.icon} ${picked.name}]`);
        }
      } else if (eng.isOnline && p.id !== localIdx && !p.coreOfferPending) {
        p.coreOfferPending = milestone;
        const choices = pickThree(p.cores);
        window.sendNetCoreOffer?.(p.id, eng.round, p.cores.length + 1, choices);
      }
    });

    renderCoreBar(eng);
    const localHumans = eng.isOnline
      ? real.filter(p => p.id === localIdx && p.alive && !p.isBot)
      : real.filter(p => p.alive && !p.isBot);

    promptNextLocalHuman(eng, milestone, localHumans);
  }
  window.triggerVexCoreDrafts = triggerCoreDrafts;

  function hookGuards() {
    if (typeof VexgridBot !== 'undefined' && !VexgridBot.__coreLockPatched) {
      VexgridBot.__coreLockPatched = true;
      const _botRun = VexgridBot.runTurn.bind(VexgridBot);
      VexgridBot.runTurn = async function(e) {
        if (window.isVexCoreDraftPending?.(e)) return;
        return _botRun(e);
      };
    }
    if (typeof VexgridEvents !== 'undefined' && !VexgridEvents.__coreLockPatched) {
      VexgridEvents.__coreLockPatched = true;
      const _evStart = VexgridEvents.triggerRoundStart.bind(VexgridEvents);
      VexgridEvents.triggerRoundStart = async function(e) {
        if (window.isVexCoreDraftPending?.(e)) {
          if (e) e._deferredRoundStart = true;
          return;
        }
        return _evStart(e);
      };
    }
  }
  hookGuards();
  window.addEventListener('DOMContentLoaded', hookGuards);

  if (typeof VexgridEngine !== 'undefined') {
    const busyDesc = Object.getOwnPropertyDescriptor(VexgridEngine.prototype, 'isBusy');
    if (busyDesc?.get) {
      Object.defineProperty(VexgridEngine.prototype, 'isBusy', {
        get() {
          return busyDesc.get.call(this) || !!window.isVexCoreDraftPending?.(this);
        },
        configurable: true
      });
    }

    const _placeCore = VexgridEngine.prototype.placeCard;
    if (_placeCore) {
      VexgridEngine.prototype.placeCard = async function(idx, x, y) {
        if (window.isVexCoreDraftPending?.(this)) return false;
        return _placeCore.apply(this, arguments);
      };
    }

    const _moveCore = VexgridEngine.prototype.movePlayer;
    if (_moveCore) {
      VexgridEngine.prototype.movePlayer = function(x, y) {
        if (window.isVexCoreDraftPending?.(this)) return false;
        return _moveCore.apply(this, arguments);
      };
    }

    const _rbCore = VexgridEngine.prototype.resolveBatch;
    if (_rbCore) {
      VexgridEngine.prototype.resolveBatch = async function(cards, depth, opts, visited) {
        const prevDepth = this._resolveDepth || 1;
        this._resolveDepth = depth || 1;
        try { return await _rbCore.apply(this, arguments); }
        finally { this._resolveDepth = prevDepth; }
      };
    }

    const _hit = VexgridEngine.prototype.applyDamageHit;
    if (_hit) {
      VexgridEngine.prototype.applyDamageHit = function(p, rawDmg, mode, attacker, isThorns) {
        const caster = attacker || this.currentPlayer;
        if (p && p.alive && rawDmg > 0) {
          if (hasVexCore(p, 'core_01') && mode === 'STANDARD' && this.board?.[p.y]?.[p.x]?.terrain?.type === 'LAVA' && !attacker) return false;
          if (!isThorns) rawDmg = window.applyVexOffensiveCores(this, p, rawDmg, caster);
          if (hasVexCore(p, 'core_16')) rawDmg = Math.max(1, rawDmg - Math.max(5, Math.round(rawDmg * 0.15)));
        }
        const ok = _hit.call(this, p, rawDmg, mode, attacker, isThorns);
        if (ok && p?.alive && !isThorns && caster && caster.id !== p.id && hasVexCore(p, 'core_13')) {
          this.applyDamageHit(caster, 15, 'STANDARD', p, true);
        }
        return ok;
      };
    }

    const _end = VexgridEngine.prototype.endTurn;
    VexgridEngine.prototype.endTurn = async function() {
      if (window.isVexCoreDraftPending?.(this)) return;
      const prevRound = this.round;
      const real = getRealPlayers(this);
      let nextIdx = this.turnIndex + 1;
      while (nextIdx < real.length && !real[nextIdx]?.alive) nextIdx++;
      const willAdvanceDraftRound = nextIdx >= real.length && DRAFT_ROUNDS.includes(prevRound + 1);
      if (willAdvanceDraftRound) this._coreDraftLocked = true;

      const res = await _end.apply(this, arguments);
      if (this.round > prevRound && !this.gameOver) {
        getRealPlayers(this).forEach(p => {
          if (!p.alive) return;
          if (hasVexCore(p, 'core_03')) p.shield += 20;
          if (hasVexCore(p, 'core_05')) p.hp = Math.min(p.maxHp, p.hp + 18);
          if (hasVexCore(p, 'core_09') && this.round % 3 === 0) p.aegis += 1;
          if (hasVexCore(p, 'core_11')) this.drawCards(p, 1);
        });
        triggerCoreDrafts(this);
      }
      const cur = this.currentPlayer;
      if (cur?.alive && hasVexCore(cur, 'core_10') && cur._c10TurnMark !== `${this.round}.${this.turnIndex}`) {
        cur._c10TurnMark = `${this.round}.${this.turnIndex}`;
        cur.movesLeft = (cur.movesLeft || 0) + 1;
      }
      renderCoreBar(this);
      return res;
    };
  }

  if (typeof eng !== 'undefined' && !new URLSearchParams(location.search).get('online')) {
    eng._coreDraftLocked = true;
    triggerCoreDrafts(eng);
  }
})();
