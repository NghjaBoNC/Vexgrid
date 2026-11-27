const VexgridBot = {
  evaluateMove(eng, bot) {
    let best = null;
    for (let idx = 0; idx < bot.hand.length; idx++) {
      const c = bot.hand[idx];
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          if (!eng.canPlaceCard(x, y)) continue;
          const targets = getTargetCells(x, y, c.pattern, eng.board);
          let score = 0;
          const enemies = eng.players.filter(p => p.alive && p.id !== bot.id && targets.some(t => t.x === p.x && t.y === p.y));
          const hitSelf = targets.some(t => t.x === bot.x && t.y === bot.y);

          if (c.effect.type === 'DAMAGE') {
            enemies.forEach(e => {
              score += c.effect.value * 2.2;
              if (c.effect.value >= e.hp + e.shield) score += 55;
            });
            if (hitSelf) score -= c.effect.value * 2.8;
            if (c.trigger === 'ON_ADJACENT' && eng.players.some(p => p.alive && p.id !== bot.id && Math.abs(p.x - x) + Math.abs(p.y - y) <= 2)) score += 22;
          } else if (c.effect.type === 'HEAL') {
            if (hitSelf) score += (bot.maxHp - bot.hp) * 1.6;
            score -= enemies.length * 20;
          } else if (c.effect.type === 'SHIELD') {
            if (hitSelf && bot.shield < bot.maxHp * 0.6) score += c.effect.value * 1.7;
            score -= enemies.length * 18;
          } else if (c.effect.type === 'BUFF_DMG') {
            targets.forEach(t => {
              const tc = eng.board[t.y][t.x].card;
              if (tc && tc.effect.type === 'DAMAGE' && tc.trigger === 'ON_TURN_END') score += 26;
            });
          } else if (c.effect.type === 'TRIGGER_CELLS') {
            let hits = 0;
            targets.forEach(t => {
              const tc = eng.board[t.y][t.x].card;
              if (tc && tc.category !== 'activator' && tc.durability > 0) {
                hits++;
                const sub = getTargetCells(tc.x, tc.y, tc.pattern, eng.board);
                if (tc.effect.type === 'DAMAGE') {
                  const hE = eng.players.filter(p => p.alive && p.id !== bot.id && sub.some(s => s.x === p.x && s.y === p.y)).length;
                  const hS = sub.some(s => s.x === bot.x && s.y === bot.y);
                  score += hE * tc.effect.value * 2 - (hS ? tc.effect.value * 2.5 : 0);
                } else score += 20;
              }
            });
            if (hits === 0) score -= 60;
          }
          score += Math.random() * 4;
          if (!best || score > best.score) best = { idx, x, y, score, card: c };
        }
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
      if (eng.gameOver || !eng.currentPlayer.isBot) break;
      await wait(480);
      const move = this.evaluateMove(eng, bot);
      if (!move || move.score <= 4) break;
      eng.ui.onBotStatus?.(`🤖 ${bot.name} đặt [${move.card.name}] tại (${move.x + 1}, ${move.y + 1})`);
      await eng.placeCard(move.idx, move.x, move.y);
    }

    if (!eng.gameOver && eng.currentPlayer.isBot) {
      await wait(420);
      eng.ui.onBotStatus?.(`🤖 ${bot.name} kết thúc lượt...`);
      eng.isBotActing = false;
      await eng.endTurn();
    } else {
      eng.isBotActing = false;
      eng.ui.render?.();
    }
  }
};
