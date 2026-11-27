const VexgridBot = {
  scoreCellSafety(eng, bot, cx, cy) {
    let score = 0;
    if (eng.hazardCells?.some(h => h.x === cx && h.y === cy)) score -= 180;
    if (eng.riftCells?.some(r => r.x === cx && r.y === cy)) score += 120;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const c = eng.board[y][x].card;
      if (!c || c.trigger !== 'ON_TURN_END' || c.durability <= 0) continue;
      const targets = getTargetCells(c.x, c.y, c.pattern, eng.board);
      if (!targets.some(t => t.x === cx && t.y === cy)) continue;
      if (c.priority === 3) score -= (c.effect.value || 50) * 2.4;
      else if (c.effect.type === 'HEAL' || c.effect.type === 'SHIELD_HEAL') score += (bot.maxHp - bot.hp) * 1.3;
      else if (c.effect.type === 'SHIELD' && bot.shield < bot.maxHp * 0.4) score += c.effect.value * 1.4;
    }
    return score;
  },
  evaluateMove(eng, bot) {
    let best = null;
    for (let idx = 0; idx < bot.hand.length; idx++) {
      const c = bot.hand[idx];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        if (!eng.canPlaceCard(x, y)) continue;
        const targets = getTargetCells(x, y, c.pattern, eng.board);
        let score = 0;
        const enemies = eng.players.filter(p => p.alive && p.id !== bot.id && targets.some(t => t.x === p.x && t.y === p.y));
        const hitSelf = targets.some(t => t.x === bot.x && t.y === bot.y);
        const tp = c.effect.type, val = c.effect.value || 0;

        if (c.priority === 3) {
          enemies.forEach(e => {
            let effVal = val;
            if (tp === 'PERCENT_DMG') effVal = e.maxHp * (val / 100);
            else if (tp === 'SHIELD_BURN') effVal = e.shield * val;
            else if (tp === 'SHATTER' && e.shield > 0) effVal = val * 1.8;
            else if (tp === 'PIERCE' && e.shield > 0) effVal = val * 1.4;
            score += effVal * 2.2;
            if (effVal >= e.hp) score += 55;
          });
          if (hitSelf && !['DRAIN', 'SHIELD_BURN', 'SELF_DMG_NUKE'].includes(tp)) score -= val * 2.8;
          if (tp === 'SELF_DMG_NUKE') score -= (c.effect.selfDmg || 60) * (bot.hp <= 120 ? 5 : 1.5);
          if (c.trigger === 'ON_ADJACENT' && eng.players.some(p => p.alive && p.id !== bot.id && Math.abs(p.x - x) + Math.abs(p.y - y) <= 2)) score += 22;
        } else if (tp === 'HEAL' || tp === 'SHIELD_HEAL') {
          if (hitSelf) score += (bot.maxHp - bot.hp) * 1.6;
          score -= enemies.length * 20;
        } else if (tp === 'SHIELD') {
          if (hitSelf && bot.shield < bot.maxHp * 0.4) score += val * 1.7;
          score -= enemies.length * 18;
        } else if (tp === 'DASH' || tp === 'TELEPORT_STEP') {
          if (x === bot.x && y === bot.y && this.scoreCellSafety(eng, bot, bot.x, bot.y) < -20) score += 45;
        } else if (tp === 'BUFF_DMG') {
          targets.forEach(t => { const tc = eng.board[t.y][t.x].card; if (tc && tc.priority === 3) score += 26; });
        } else if (tp === 'TRIGGER_CELLS') {
          let hits = 0;
          targets.forEach(t => {
            const tc = eng.board[t.y][t.x].card;
            if (tc && tc.category !== 'activator' && tc.durability > 0) { hits++; score += 28; }
          });
          if (hits === 0) score -= 60;
        }
        score += Math.random() * 4;
        if (!best || score > best.score) best = { idx, x, y, score, card: c };
      }
    }
    return best;
  },
  async runTurn(eng) {
    if (eng.gameOver || !eng.currentPlayer.isBot) return;
    eng.isBotActing = true;
    const bot = eng.currentPlayer;
    eng.ui.onBotStatus?.(`🤖 ${bot.name} đang tính nước đi...`);
    eng.ui.render?.();
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (let step = 0; step < eng.maxCardsPerTurn; step++) {
      if (eng.gameOver || !eng.currentPlayer?.isBot) break;
      await wait(450);
      const move = this.evaluateMove(eng, bot);
      if (!move || move.score <= 4) break;
      eng.ui.onBotStatus?.(`🤖 ${bot.name} đặt [${move.card.name}] tại (${move.x + 1}, ${move.y + 1})`);
      await eng.placeCard(move.idx, move.x, move.y);
    }
    while (!eng.gameOver && eng.currentPlayer?.isBot && bot.movesLeft > 0) {
      const valid = eng.getValidMoves(bot);
      if (!valid.length) break;
      const curScore = this.scoreCellSafety(eng, bot, bot.x, bot.y);
      let bestStep = null;
      valid.forEach(m => {
        const s = this.scoreCellSafety(eng, bot, m.x, m.y);
        if (s > curScore + 8 && (!bestStep || s > bestStep.s)) bestStep = { ...m, s };
      });
      if (!bestStep) break;
      await wait(420);
      eng.ui.onBotStatus?.(`🤖 ${bot.name} di chuyển tới (${bestStep.x + 1}, ${bestStep.y + 1})`);
      eng.movePlayer(bestStep.x, bestStep.y);
    }
    if (!eng.gameOver && eng.currentPlayer?.isBot) {
      await wait(400);
      eng.ui.onBotStatus?.(`🤖 ${bot.name} kết thúc lượt...`);
      eng.isBotActing = false;
      await eng.endTurn();
    } else {
      eng.isBotActing = false;
      eng.ui.render?.();
    }
  }
};
