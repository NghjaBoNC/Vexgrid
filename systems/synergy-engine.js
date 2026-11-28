(() => {
  if (typeof VexgridEngine === 'undefined' || !window.VexSynergyRules) return;
  const st = document.createElement('style');
  st.textContent = `
    #vxSynBanner{position:fixed;top:54px;left:50%;transform:translateX(-50%) translateY(-14px);z-index:960;max-width:92vw;padding:8px 14px;border-radius:12px;background:linear-gradient(135deg,rgba(15,23,42,.96),rgba(30,27,75,.96));border:1.5px solid #fb923c;box-shadow:0 8px 28px rgba(251,146,60,.45);color:#fff;font:800 12px/1.35 sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .22s,transform .22s}
    #vxSynBanner.show{opacity:1;transform:translateX(-50%) translateY(0)}
    .vx-hand-el{position:absolute;top:2px;right:3px;font-size:10px;background:rgba(9,13,24,.82);padding:0 4px;border-radius:6px;pointer-events:none;z-index:4}
  `;
  document.head.appendChild(st);

  let bannerTimer = null;
  function showSynergyBanner(lines) {
    let el = document.getElementById('vxSynBanner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vxSynBanner';
      document.body.appendChild(el);
    }
    el.innerHTML = `<div style="font-size:10px;letter-spacing:.6px;color:#fdba74;margin-bottom:2px">⚗️ CỘNG HƯỞNG NGUYÊN TỐ</div>` + lines.join('<br>');
    el.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function tagHandElements() {
    if (typeof eng === 'undefined' || !eng.currentPlayer?.hand) return;
    const handBox = document.getElementById('hand');
    if (!handBox) return;
    [...handBox.children].forEach((el, i) => {
      const card = eng.currentPlayer.hand[i];
      if (!card || el.querySelector('.vx-hand-el')) return;
      const els = window.VexSynergyRules.getElements(card);
      if (!els.length) return;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const tag = document.createElement('span');
      tag.className = 'vx-hand-el';
      tag.textContent = els.map(k => window.VexSynergyRules.META[k]?.icon || '').join('');
      el.appendChild(tag);
    });
  }

  const hEl = document.getElementById('hand');
  if (hEl) new MutationObserver(tagHandElements).observe(hEl, { childList: true });
  setTimeout(tagHandElements, 200);

  const _place = VexgridEngine.prototype.placeCard;
  VexgridEngine.prototype.placeCard = async function(idx, x, y) {
    const owner = this.currentPlayer;
    const card = owner?.hand?.[idx] ? { ...owner.hand[idx] } : null;
    const pv = (card && typeof getPreviewInfo === 'function')
      ? getPreviewInfo(card, x, y, this.board, this.players, owner.id)
      : { zones: [{ x, y }] };
    const targets = card?.pattern === 'FULL_5x5'
      ? Array.from({ length: 25 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5) }))
      : (pv.zones?.length ? pv.zones : [{ x, y }]);

    const ok = await _place.apply(this, arguments);
    if (!ok || !card) return ok;

    if (owner && (window.hasVexCore?.(owner, 'core_01') || window.hasVexCore?.(owner, 'core_15'))) {
      targets.forEach(t => {
        const ter = this.board?.[t.y]?.[t.x]?.terrain;
        if (!ter || ter._coreBoosted) return;
        ter._coreBoosted = true;
        if (ter.type === 'LAVA' && window.hasVexCore(owner, 'core_01')) ter.value = (ter.value || 25) + 15;
        if (window.hasVexCore(owner, 'core_15')) ter.turns = (ter.turns || 3) + 1;
      });
    }

    const synLogs = window.VexSynergyRules.evaluate(this, card, x, y, targets, owner);
    if (synLogs.length > 0 && owner?.alive) {
      if (window.hasVexCore?.(owner, 'core_02')) owner.shield += 15;
      if (window.hasVexCore?.(owner, 'core_19')) { owner.hp = Math.min(owner.maxHp, owner.hp + 25); owner.shield += 15; }
      if (window.hasVexCore?.(owner, 'core_06')) {
        const foe = this.players.filter(p => p.alive && p.id !== owner.id)
          .sort((a, b) => (Math.abs(a.x - x) + Math.abs(a.y - y)) - (Math.abs(b.x - x) + Math.abs(b.y - y)))[0];
        if (foe) this.applyDamageHit(foe, 25, 'TRUE', owner);
      }
      showSynergyBanner(synLogs);
      synLogs.forEach(msg => this.ui?.onActionLog?.(msg));
      this.ui?.render?.();
    }
    tagHandElements();
    return ok;
  };
})();

(() => {
  const st = document.createElement('style');
  st.textContent = `
    #vxSynPreview{display:none;width:100%;max-width:520px;margin:3px auto;padding:6px 10px;border-radius:10px;background:linear-gradient(135deg,rgba(67,20,7,.92),rgba(30,27,75,.92));border:1px solid #fb923c;color:#ffedd5;font:600 11px/1.35 sans-serif;box-sizing:border-box}
    #vxSynPreview.show{display:block}
    .cell.vx-syn-cat{box-shadow:inset 0 0 0 2.5px #fb923c,0 0 12px rgba(251,146,60,.75)!important}
  `;
  document.head.appendChild(st);

  function syncSynergyGuide() {
    if (typeof eng === 'undefined' || !window.VexSynergyRules?.getReadyCombos) return;
    const card = (!eng.isBusy && typeof selIdx !== 'undefined' && selIdx !== null) ? eng.currentPlayer?.hand?.[selIdx] : null;
    const combos = card ? window.VexSynergyRules.getReadyCombos(eng, card) : [];

    let box = document.getElementById('vxSynPreview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'vxSynPreview';
      const anchorEl = document.getElementById('descBar') || document.getElementById('hand');
      if (anchorEl?.parentNode) anchorEl.parentNode.insertBefore(box, anchorEl);
    }

    if (combos.length) {
      box.innerHTML = combos.map(c => `<div><b style="color:#fdba74">⚗️ ${c.title}:</b> ${c.effect}</div>`).join('');
      box.classList.add('show');
    } else {
      box.classList.remove('show');
    }

    const bEl = document.getElementById('board');
    if (bEl) {
      [...bEl.children].forEach(el => el.classList.remove('vx-syn-cat'));
      combos.forEach(c => c.cells.forEach(pt => {
        const cellEl = bEl.children[pt.y * 5 + pt.x];
        if (cellEl) cellEl.classList.add('vx-syn-cat');
      }));
    }
  }

  if (typeof window.drawBoard === 'function') {
    const _db = window.drawBoard;
    window.drawBoard = function() {
      const r = _db.apply(this, arguments);
      syncSynergyGuide();
      return r;
    };
  }
})();

(() => {
  const st = document.createElement('style');
  st.textContent = `
    #vxSynPreview{display:none;width:100%;max-width:520px;margin:3px auto;padding:6px 10px;border-radius:10px;background:linear-gradient(135deg,rgba(67,20,7,.92),rgba(30,27,75,.92));border:1px solid #fb923c;color:#ffedd5;font:600 11px/1.35 sans-serif;box-sizing:border-box}
    #vxSynPreview.show{display:block}
    .cell.vx-syn-cat{box-shadow:inset 0 0 0 2.5px #fb923c,0 0 12px rgba(251,146,60,.75)!important}
  `;
  document.head.appendChild(st);

  function syncSynergyGuide() {
    if (typeof eng === 'undefined' || !window.VexSynergyRules?.getReadyCombos) return;
    const card = (!eng.isBusy && typeof selIdx !== 'undefined' && selIdx !== null) ? eng.currentPlayer?.hand?.[selIdx] : null;
    const combos = card ? window.VexSynergyRules.getReadyCombos(eng, card) : [];

    let box = document.getElementById('vxSynPreview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'vxSynPreview';
      const anchorEl = document.getElementById('descBar') || document.getElementById('hand');
      if (anchorEl?.parentNode) anchorEl.parentNode.insertBefore(box, anchorEl);
    }

    if (combos.length) {
      box.innerHTML = combos.map(c => `<div><b style="color:#fdba74">⚗️ ${c.title}:</b> ${c.effect}</div>`).join('');
      box.classList.add('show');
    } else {
      box.classList.remove('show');
    }

    const bEl = document.getElementById('board');
    if (bEl) {
      [...bEl.children].forEach(el => el.classList.remove('vx-syn-cat'));
      combos.forEach(c => c.cells.forEach(pt => {
        const cellEl = bEl.children[pt.y * 5 + pt.x];
        if (cellEl) cellEl.classList.add('vx-syn-cat');
      }));
    }
  }

  if (typeof window.drawBoard === 'function') {
    const _db = window.drawBoard;
    window.drawBoard = function() {
      const r = _db.apply(this, arguments);
      syncSynergyGuide();
      return r;
    };
  }
})();
