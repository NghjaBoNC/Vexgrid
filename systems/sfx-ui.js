(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx = null, noiseBuf = null, muted = localStorage.getItem('vx_sfx_mute') === '1';
  const lastAt = {};
  const ensureCtx = () => {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  };
  function noiseBurst(dur = 0.14, freq = 1000, type = 'bandpass', vol = 0.16) {
    if (muted) return;
    const c = ensureCtx(), now = c.currentTime, src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf; flt.type = type; flt.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(now, Math.random() * 0.5, dur);
  }
  function tone(f1, f2, dur = 0.16, wave = 'sine', vol = 0.15, delay = 0) {
    if (muted) return;
    const c = ensureCtx(), now = c.currentTime + delay, osc = c.createOscillator(), g = c.createGain();
    osc.type = wave; osc.frequency.setValueAtTime(f1, now);
    if (f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
    g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(vol, now + 0.012); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(c.destination); osc.start(now); osc.stop(now + dur + 0.02);
  }
  const VexSfx = {
    isMuted() { return muted; },
    toggleMute() {
      muted = !muted;
      localStorage.setItem('vx_sfx_mute', muted ? '1' : '0');
      if (!muted) this.play('PICK');
      return muted;
    },
    play(kind) {
      if (muted) return;
      const now = performance.now();
      if (now - (lastAt[kind] || 0) < 120) return;
      lastAt[kind] = now;
      if (kind === 'PICK') tone(520, 780, 0.06, 'triangle', 0.11);
      else if (kind === 'SQUARE_PULSE') { tone(310, 620, 0.18, 'triangle', 0.16); tone(930, 1240, 0.14, 'sine', 0.1, 0.04); }
      else if (kind === 'RIPPLE_WAVE') { tone(420, 840, 0.22, 'sine', 0.14); tone(630, 1180, 0.24, 'sine', 0.1, 0.07); }
      else if (kind === 'CROSS_SLASH') { noiseBurst(0.11, 2400, 'highpass', 0.18); tone(680, 140, 0.13, 'sawtooth', 0.14); }
      else if (kind === 'LIGHTNING_ARC') { noiseBurst(0.12, 3200, 'bandpass', 0.17); tone(1350, 290, 0.12, 'square', 0.1); tone(1680, 420, 0.1, 'sawtooth', 0.09, 0.05); }
      else if (kind === 'VORTEX_SPIRAL') { tone(240, 680, 0.24, 'sine', 0.14); noiseBurst(0.22, 950, 'bandpass', 0.13); }
      else if (kind === 'RUNE_HEX') { tone(220, 165, 0.28, 'triangle', 0.16); tone(440, 660, 0.26, 'sine', 0.11, 0.03); }
      else if (kind === 'FIRE_NOVA') { tone(155, 38, 0.3, 'sawtooth', 0.22); noiseBurst(0.24, 520, 'lowpass', 0.22); }
      else if (kind === 'SYNERGY') { tone(523.25, 523.25, 0.28, 'triangle', 0.15, 0); tone(659.25, 659.25, 0.3, 'triangle', 0.15, 0.06); tone(1046.5, 1318.5, 0.38, 'sine', 0.17, 0.12); }
    }
  };
  window.VexSfx = VexSfx;
  document.addEventListener('pointerdown', () => { ensureCtx(); }, { once: true, passive: true });
  document.addEventListener('click', e => { if (e.target.closest('.h-card, .cell')) VexSfx.play('PICK'); }, { passive: true });
})();
