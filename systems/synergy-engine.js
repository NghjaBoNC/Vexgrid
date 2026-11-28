(() => {
  if (typeof VexgridEngine === 'undefined' || !window.VexSynergyRules) return;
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

    // Core 01 & Core 15 terrain enhancements on newly created tiles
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
      synLogs.forEach(msg => this.ui?.onActionLog?.(msg));
      this.ui?.render?.();
    }
    return ok;
  };
})();
