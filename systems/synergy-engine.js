(() => {
  if (typeof VexgridEngine === 'undefined' || !window.VexSynergyRules || window.__vxSynEngineLoaded) return;
  window.__vxSynEngineLoaded = true;
  const st = document.createElement('style');
  st.textContent = `
    #vxSynBanner{position:fixed;top:54px;left:50%;transform:translateX(-50%) translateY(-14px);z-index:960;max-width:92vw;padding:8px 14px;border-radius:12px;background:linear-gradient(135deg,rgba(15,23,42,.96),rgba(30,27,75,.96));border:1.5px solid #fb923c;box-shadow:0 8px 28px rgba(251,146,60,.45);color:#fff;font:800 12px/1.35 sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .22s,transform .22s}
    #vxSynBanner.show{opacity:1;transform:translateX(-50%) translateY(0)}
    .vx-hand-el{position:absolute;top:2px;right:3px;font-size:10px;background:rgba(9,13,24,.88);padding:1px 4px;border-radius:6px;pointer-events:none;z-index:4;border:1px solid rgba(251,146,60,.4)}
    .vx-hand-syn{position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font:900 9px/1.1 sans-serif;background:linear-gradient(90deg,#ea580c,#d97706);color:#fff;padding:2px 6px;border-radius:999px;white-space:nowrap;pointer-events:none;z-index:5;box-shadow:0 2px 6px rgba(0,0,0,.8)}
    #vxSynPreview{display:none;width:100%;max-width:520px;margin:3px auto;padding:6px 10px;border-radius:10px;background:linear-gradient(135deg,rgba(67,20,7,.94),rgba(30,27,75,.94));border:1px solid #fb923c;color:#ffedd5;font:600 11px/1.35 sans-serif;box-sizing:border-box}
    #vxSynPreview.show{display:block}
    .cell.vx-syn-cat{box-shadow:inset 0 0 0 2.5px #fb923c,0 0 12px rgba(251,146,60,.8)!important}
  `;
  document.head.appendChild(st);

  let bannerTimer = null, _syncing = false;
  function showSynergyBanner(lines) {
    let el = document.getElementById('vxSynBanner');
    if (!el) { el = document.createElement('div'); el.id = 'vxSynBanner'; document.body.appendChild(el); }
    el.innerHTML = `<div style="font-size:10px;letter-spacing:.6px;color:#fdba74;margin-bottom:2px">⚗️ CỘNG HƯỞNG NGUYÊN TỐ</div>` + lines.join('<br>');
    el.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function syncSynergyGuide() {
    if (_syncing || typeof eng === 'undefined' || !window.VexSynergyRules) return;
    _syncing = true;
    try {
      const handBox = document.getElementById('hand');
      if (handBox && eng.currentPlayer?.hand) {
        [...handBox.children].forEach((el, i) => {
          const card = eng.currentPlayer.hand[i];
          if (!card) return;
          if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
          const els = window.VexSynergyRules.getElements(card);
          let tag = el.querySelector('.vx-hand-el');
          const iconTxt = els.map(k => window.VexSynergyRules.META[k]?.icon || '').join('');
          if (iconTxt) {
            if (!tag) { tag = document.createElement('span'); tag.className = 'vx-hand-el'; el.appendChild(tag); }
            if (tag.textContent !== iconTxt) tag.textContent = iconTxt;
          }
          const ready = window.VexSynergyRules.getReadyCombos?.(eng, card) || [];
          let pill = el.querySelector('.vx-hand-syn');
          if (ready.length) {
            const bTxt = ready[0].badge;
            if (!pill) { pill = document.createElement('span'); pill.className = 'vx-hand-syn'; el.appendChild(pill); }
            if (pill.textContent !== bTxt) pill.textContent = bTxt;
          } else if (pill) {
            pill.remove();
          }
        });
      }

      const card = (!eng.isBusy && typeof selIdx !== 'undefined' && selIdx !== null) ? eng.currentPlayer?.hand?.[selIdx] : null;
      const combos = card ? (window.VexSynergyRules.getReadyCombos?.(eng, card) || []) : [];
      let box = document.getElementById('vxSynPreview');
      if (!box) {
        box = document.createElement('div');
        box.id = 'vxSynPreview';
        const anchorEl = document.getElementById('descBar') || document.getElementById('hand');
        if (anchorEl?.parentNode) anchorEl.parentNode.insertBefore(box, anchorEl);
      }
      if (combos.length) {
        const html = combos.map(c => `<div><b style="color:#fdba74">⚗️ ${c.title}:</b> ${c.effect}</div>`).join('');
        if (box.innerHTML !== html) box.innerHTML = html;
        box.classList.add('show');
      } else {
        box.classList.remove('show');
      }

      const bEl = document.getElementById('board');
      if (bEl) {
        const targetSet = new Set();
        combos.forEach(c => c.cells.forEach(pt => targetSet.add(pt.y * 5 + pt.x)));
        [...bEl.children].forEach((cellEl, idx) => {
          const has = targetSet.has(idx);
          if (cellEl.classList.contains('vx-syn-cat') !== has) cellEl.classList.toggle('vx-syn-cat', has);
        });
      }
    } finally {
      _syncing = false;
    }
  }

  ['drawBoard', 'drawHand', 'selectCard'].forEach(fn => {
    if (typeof window[fn] === 'function' && !window[fn].__vxWrapped) {
      const orig = window[fn];
      window[fn] = function() { const r = orig.apply(this, arguments); syncSynergyGuide(); return r; };
      window[fn].__vxWrapped = true;
    }
  });
  setTimeout(syncSynergyGuide, 250);

  const _place = VexgridEngine.prototype.placeCard;
  VexgridEngine.prototype.placeCard = async function(idx, x, y) {
    if (this._inSynPlace) return _place.apply(this, arguments);
    this._inSynPlace = true;
    try {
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

      const synLogs = window.VexSynergyRules.evaluate(this, card, x, y, targets, owner);
      if (synLogs.length > 0 && owner?.alive) {
        showSynergyBanner(synLogs);
        synLogs.forEach(msg => this.ui?.onActionLog?.(msg));
        this.ui?.render?.();
      }
      syncSynergyGuide();
      return ok;
    } finally {
      this._inSynPlace = false;
    }
  };
})();
