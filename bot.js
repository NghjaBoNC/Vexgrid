const VexgridBot = {
  getDiff() {
    return localStorage.getItem('vx_bot_diff') || 'NORMAL';
  },
  sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  },
  evalCellSafety(eng, bot, x, y) {
    let score = 0;
    const ter = eng.board[y][x]?.terrain;
    if (ter?.type === 'LAVA') score -= 65;
    else if (ter?.type === 'CURSED') score -= 45;
    else if (ter?.type === 'GRAVITY') score -= 35;
    else if (ter?.type === 'SANCTUARY') score += 60;
    else if (ter?.type === 'OVERCHARGE') score += 25;

    for (let by = 0; by < 5; by++) for (let bx = 0; bx < 5; bx++) {
      const bc = eng.board[by][bx]?.card;
      if (!bc || bc.durability <= 0) continue;
      const zones = getTargetCells(bx, by, bc.pattern, eng.board);
      if (!zones.some(z => z.x === x && z.y === y)) continue;
      if (bc.ownerId !== bot.id && bc.category === 'attack') score -= 50;
      if (bc.ownerId === bot.id && ['HEAL','SHIELD','SHIELD_HEAL','AEGIS','AEGIS_SHIELD'].includes(bc.effect?.type)) score += 40;
    }
    return score;
  },
  tryBestMove(eng, bot, diff) {
    if (!bot.alive || bot.movesLeft <= 0) return false;
    const moves = eng.getValidMoves(bot);
    if (!moves.length) return false;

    const curScore = this.evalCellSafety(eng, bot, bot.x, bot.y);
      const enemy = eng.players.filter(p => window.isVexEnemy ? window.isVexEnemy(eng, bot, p) : (p.alive && p.id !== bot.id)).sort((a,b) => (Math.abs(a.x-bot.x)+Math.abs(a.y-bot.y)) - (Math.abs(b.x-bot.x)+Math.abs(b.y-bot.y)))[0];
    const hasShortAtk = bot.hand.some(c => c.category === 'attack' && ['CROSS_1','BOX_3x3','RING_1'].includes(c.pattern));

    let bestMove = null, bestScore = curScore + (diff === 'NIGHTMARE' ? 5 : 12);
    for (const m of moves) {
      let s = this.evalCellSafety(eng, bot, m.x, m.y);
      if (enemy && hasShortAtk) {
        const dNow = Math.abs(bot.x - enemy.x) + Math.abs(bot.y - enemy.y);
        const dNext = Math.abs(m.x - enemy.x) + Math.abs(m.y - enemy.y);
        if (dNext < dNow) s += 16;
      }
      if (diff === 'EASY') s += (Math.random() - 0.5) * 60;
      if (s > bestScore) { bestScore = s; bestMove = m; }
    }
    if (bestMove) return eng.movePlayer(bestMove.x, bestMove.y);
    return false;
  },
  scoreCardAt(eng, bot, card, ox, oy, diff) {
    const info = getPreviewInfo(card, ox, oy, eng.board, eng.players, bot.id);
    if (info.warning) return -999;

    const zones = info.zones;
    const tp = card.effect?.type;
    const val = card.effect?.value || 0;
    const terUnder = eng.board[oy][ox]?.terrain;
    let score = card.priority === 1 ? 18 : (card.priority === 2 ? 22 : 20);
    if (terUnder?.type === 'OVERCHARGE') score += 28;
    if (terUnder?.type === 'CURSED') score -= 22;

      const enemiesInZone = eng.players.filter(p => (window.isVexEnemy ? window.isVexEnemy(eng, bot, p) : (p.alive && p.id !== bot.id)) && zones.some(z => z.x === p.x && z.y === p.y));
    const selfInZone = zones.some(z => z.x === bot.x && z.y === bot.y);
    const friendlyCards = zones.filter(z => !(z.x === ox && z.y === oy) && eng.board[z.y][z.x]?.card?.ownerId === bot.id);
    const enemyCards = zones.filter(z => !(z.x === ox && z.y === oy) && eng.board[z.y][z.x]?.card && eng.board[z.y][z.x].card.ownerId !== bot.id);

    // 1. Nhóm gây sát thương & kết liễu
    if (card.category === 'attack' || ['EXECUTE','EXECUTE_ALL','VIPER_FANG','DETONATE_DOT','INFINITY_BLADE','ORBITAL_HIGH_HP','VEX_APOCALYPSE','NEEDLE_STORM'].includes(tp)) {
      const targetList = ['ORBITAL_HIGH_HP','VEX_APOCALYPSE'].includes(tp)
          ? eng.players.filter(p => window.isVexEnemy ? window.isVexEnemy(eng, bot, p) : (p.alive && p.id !== bot.id))
        : enemiesInZone;

      if (!targetList.length && !['INFINITY_BLADE','APOCALYPSE'].includes(tp)) return -120;

      for (const e of targetList) {
        const curMult = eng.board[e.y][e.x]?.terrain?.type === 'CURSED' ? 1.4 : 1;
        const estDmg = Math.round((val || 50) * curMult);
        if (['EXECUTE','EXECUTE_ALL'].includes(tp) && e.hp <= (card.effect.thresh || 120)) score += 600;
        else if (e.aegis === 0 && e.hp + e.shield <= estDmg) score += 450;
        else score += estDmg * 1.35 + (e.aegis > 0 ? -35 : 0);

        if (tp === 'DETONATE_DOT') score += ((e.poison || 0) + (e.burn || 0)) * 2.2;
        if (tp === 'SHATTER' && e.shield > 0) score += Math.min(e.shield, val) * 1.1;
      }
      if (!window.__vxBossActive if (selfInZoneif (selfInZone selfInZone && !['DRAIN','SHIELD_BURN','VOID_LIBRARY','POISON','BURN','DETONATE_DOT','PLAGUE_SPREAD','VENOM_SNARE','LEECH_POISON','BLACK_PLAGUE','EXECUTE','EXECUTE_ALL','VIPER_FANG','NEEDLE_STORM','CURSED_STATUE','EMP_STORM','TERRAIN_NUKE'].includes(tp)) {
        score -= 140;
      }
    }

    // 2. Nhóm Địa hình
    if (['SET_TERRAIN','SANCTUARY_AEGIS','CORE_REACTOR','GENESIS_FIELD'].includes(tp)) {
      const tType = card.effect?.terrain;
      if (tType === 'SANCTUARY' || tp === 'SANCTUARY_AEGIS' || tp === 'GENESIS_FIELD') {
        score += selfInZone ? 85 : 20;
      } else if (tType === 'OVERCHARGE' || tp === 'CORE_REACTOR') {
        score += (friendlyCards.length * 45) + (selfInZone ? 35 : 0);
      } else {
        score += enemiesInZone.length * 80 - (selfInZone ? 90 : 0);
      }
    }
    if (['DETONATE_TERRAIN','HARVEST_TERRAIN','CONVERT_SANCTUARY'].includes(tp)) {
      score += info.targetCards.length * 55;
    }

    // 3. Nhóm Độc / Lửa / Hồi phục / Gai / Khiên
    if (['POISON','BURN','PLAGUE_SPREAD','BLACK_PLAGUE','VENOM_SNARE','LEECH_POISON'].includes(tp)) {
      score += enemiesInZone.length * (val * 1.5 + 25);
    }
    if (['SHIELD','HEAL','SHIELD_HEAL','AEGIS','AEGIS_SHIELD','REGEN','THORNS','PHOENIX_BREW','IMMORTAL_RELIC','PHANTOM_CLOAK','TIME_REWIND'].includes(tp)) {
      const lowHpBonus = bot.hp < bot.maxHp * 0.55 ? 55 : 15;
      if (card.pattern === 'SELF' || selfInZone) score += lowHpBonus + (val || 40) * 0.8;
      else score -= 80;
    }
    if (tp === 'CLEANSE_STATUS') score += ((bot.poison || 0) + (bot.burn || 0)) * 2.5 - 20;
    if (tp === 'BLOOD_PACT') score += bot.hp > 140 ? 110 : -500;

    // 4. Nhóm Ảo thuật, Cường hóa & Kích nổ
    if (['STEAL_CARD','DISCARD_ENEMY','NIGHTMARE_HAND','GRAND_TRICK'].includes(tp)) score += 75;
    if (['CLONE_HAND','DRAW','DRAW_PLAY','TRICK_DRAW','FILL_HAND'].includes(tp)) score += (eng.maxHand - bot.hand.length) * 14;
    if (['MORPH_WEAK','STEAL_OWNER','DESTROY_ONE','DESTROY_ALL','STEAL_DUR','EMP_STORM'].includes(tp)) {
      score += enemyCards.length * 65 - friendlyCards.length * 75;
    }
    if (['UPGRADE_CARD','GOLDEN_MORPH','BUFF_DMG','RECHARGE','PRESERVE_ZONE','ETERNAL_CORE'].includes(tp)) {
      score += friendlyCards.length * 55;
    }
    if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MIMIC_ADJ'].includes(tp)) {
      score += friendlyCards.length * 70 - enemyCards.length * 45;
    }

    // 5. Bẫy kề cạnh (ON_ADJACENT)
    if (card.trigger === 'ON_ADJACENT') {
        const nearE = eng.players.filter(p => window.isVexEnemy ? window.isVexEnemy(eng, bot, p) : (p.alive && p.id !== bot.id)).sort((a,b) => (Math.abs(a.x-ox)+Math.abs(a.y-oy)) - (Math.abs(b.x-ox)+Math.abs(b.y-oy)))[0];
      const dist = nearE ? Math.abs(nearE.x - ox) + Math.abs(nearE.y - oy) : 4;
      score += (5 - dist) * 18 + friendlyCards.length * 20;
    }

    const noise = diff === 'EASY' ? 55 : (diff === 'NIGHTMARE' ? 2 : 14);
    return score + (Math.random() - 0.5) * noise;
  },
  async runTurn(eng) {
    if (!eng || eng.gameOver || !eng.currentPlayer?.isBot) return;
    eng.isBotActing = true;
    eng.ui.render?.();
    const diff = this.getDiff();

    try {
      await this.sleep(diff === 'NIGHTMARE' ? 320 : 450);
      const bot = eng.currentPlayer;
      if (!bot || !bot.alive) return;

      while (this.tryBestMove(eng, bot, diff)) {
        await this.sleep(240);
      }

      const maxPlays = diff === 'EASY' && Math.random() < 0.35 ? 1 : eng.maxCardsPerTurn;
      while (!eng.gameOver && eng.cardsPlayedThisTurn < maxPlays && bot.hand.length > 0) {
        let best = null;
        for (let i = 0; i < bot.hand.length; i++) {
          const card = bot.hand[i];
          const scope = getCardScope(card);
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            if (!eng.canPlaceCard(x, y)) continue;
            const sc = this.scoreCardAt(eng, bot, card, x, y, diff);
            if (!best || sc > best.sc) best = { idx: i, x, y, sc };
            if (scope.type !== 'POSITIONAL' && sc > 0) break;
          }
        }
        if (!best || best.sc < -50) break;
        await eng.placeCard(best.idx, best.x, best.y);
        await this.sleep(320);

        while (this.tryBestMove(eng, bot, diff)) {
          await this.sleep(220);
        }
      }
    } finally {
      eng.isBotActing = false;
      eng.ui.render?.();
      if (!eng.gameOver && eng.currentPlayer?.isBot) {
        await this.sleep(260);
        await eng.endTurn();
      }
    }
  }
};
