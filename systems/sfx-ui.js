(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx = null;
  let muted = localStorage.getItem('vx_sfx_mute') === '1';

  function ensureCtx() {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function noiseBurst(dur = 0.14, freq = 1000, type = 'bandpass', vol = 0.16) {
    if (muted) return;
    const c = ensureCtx(), now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(freq, now);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(now); src.stop(now + dur);
  }

  function tone(f1, f2, dur = 0.16, wave = 'sine', vol = 0.15, delay = 0) {
    if (muted) return;
    const c = ensureCtx(), now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(f1, now);
    if (f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  const VexSfx = {
    play(kind) {
      if (muted) return;
      if (kind === 'PICK') {
        tone(520, 780, 0.06, 'triangle', 0.11);
      } else if (kind === 'SQUARE_PULSE') {
        tone(310, 620, 0.18, 'triangle', 0.16);
        tone(930, 1240, 0.14, 'sine', 0.1, 0.04);
      } else if (kind === 'RIPPLE_WAVE') {
        tone(420, 840, 0.22, 'sine', 0.14);
        tone(630, 1180, 0.24, 'sine', 0.1, 0.07);
      } else if (kind === 'CROSS_SLASH') {
        noiseBurst(0.11, 2400, 'highpass', 0.18);
        tone(680, 140, 0.13, 'sawtooth', 0.14);
      } else if (kind === 'LIGHTNING_ARC') {
        noiseBurst(0.12, 3200, 'bandpass', 0.17);
        tone(1350, 290, 0.12, 'square', 0.1);
        tone(1680, 420, 0.1, 'sawtooth', 0.09, 0.05);
      } else if (kind === 'VORTEX_SPIRAL') {
        tone(240, 680, 0.24, 'sine', 0.14);
        noiseBurst(0.22, 950, 'bandpass', 0.13);
      } else if (kind === 'RUNE_HEX') {
        tone(220, 165, 0.28, 'triangle', 0.16);
        tone(440, 660, 0.26, 'sine', 0.11, 0.03);
      } else if (kind === 'FIRE_NOVA') {
        tone(155, 38, 0.3, 'sawtooth', 0.22);
        noiseBurst(0.24, 520, 'lowpass', 0.22);
      } else if (kind === 'SYNERGY') {
        tone(523.25, 523.25, 0.28, 'triangle', 0.15, 0);
        tone(659.25, 659.25, 0.3, 'triangle', 0.15, 0.06);
        tone(1046.5, 1318.5, 0.38, 'sine', 0.17, 0.12);
      }
    }
  };
  window.VexSfx = VexSfx;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'vxSfxBtn';
  btn.style.cssText = 'position:fixed;top:8px;right:8px;z-index:970;width:30px;height:30px;border-radius:999px;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.35);color:#f8fafc;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.5)';
  const syncBtn = () => { btn.textContent = muted ? '🔇' : '🔊'; };
  syncBtn();
  btn.onclick = e => {
    e.stopPropagation();
    muted = !muted;
    localStorage.setItem('vx_sfx_mute', muted ? '1' : '0');
    syncBtn();
    if (!muted) VexSfx.play('PICK');
  };
  document.body.appendChild(btn);

  document.addEventListener('pointerdown', () => { ensureCtx(); }, { once: true, passive: true });
  document.addEventListener('click', e => {
    if (e.target.closest('.h-card, .cell')) VexSfx.play('PICK');
  }, { passive: true });

  new MutationObserver(() => {
    if (document.getElementById('vxSynBanner')?.classList.contains('show')) {
      VexSfx.play('SYNERGY');
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();
