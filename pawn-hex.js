(() => {
  const st = document.createElement('style');
  st.textContent = `
.pawn{position:absolute;z-index:95!important;pointer-events:none;
  clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);
  background:var(--p-clr);padding:2px;display:flex;
  align-items:center;justify-content:center;
  will-change:transform;
  filter:drop-shadow(0 0 2px #03050a)
         drop-shadow(0 0 4px #03050a)
         drop-shadow(0 0 7px var(--p-clr))}
.pawn-in{position:relative;overflow:hidden;width:100%;height:100%;
  clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);
  background:radial-gradient(circle at 30% 25%,#1e293b,#050810 86%);
  display:flex;align-items:center;justify-content:center}
.pawn-in::after{content:"";position:absolute;inset:-40%;
  background:linear-gradient(115deg,transparent 38%,
    rgba(255,255,255,.18) 50%,transparent 62%);
  animation:holoSweep 4.2s ease-in-out infinite}
.pawn-svg{width:64%;height:64%}
.pawn.solo{top:50%;right:50%;
  transform:translate3d(50%,-50%,20px);width:34px;height:38px}
.pawn.corner{top:-2px;right:-2px;
  transform:translate3d(0,0,20px);width:22px;height:24px;padding:1.5px}
@media(min-width:768px){
  .pawn.solo{width:42px;height:46px}
  .pawn.corner{width:27px;height:29px;top:-1px;right:-1px}
}
@keyframes holoSweep{0%,100%{transform:translateX(-65%)}
  50%{transform:translateX(65%)}}
@keyframes hexToCorner{
  0%{top:50%;right:50%;transform:translate3d(50%,-50%,20px) scale(1.5)}
  100%{top:-2px;right:-2px;transform:translate3d(0,0,20px) scale(1)}}
@keyframes hexToSolo{
  0%{top:-2px;right:-2px;transform:translate3d(0,0,20px) scale(.62)}
  100%{top:50%;right:50%;transform:translate3d(50%,-50%,20px) scale(1)}}
.pawn.to-corner{animation:hexToCorner .32s cubic-bezier(.22,1,.36,1)}
.pawn.to-solo{animation:hexToSolo .28s cubic-bezier(.22,1,.36,1)}
@keyframes hexPulse{
  0%,100%{filter:drop-shadow(0 0 2px #03050a) drop-shadow(0 0 5px var(--p-clr))}
  50%{filter:drop-shadow(0 0 2px #03050a) drop-shadow(0 0 11px var(--p-clr)) brightness(1.2)}}
.pawn.turn-now{animation:hexPulse 2s ease-in-out infinite}`;
  document.head.appendChild(st);

  const GLYPHS = [
    '<polygon points="12,4 20,18.5 12,15 4,18.5"/>',
    '<polygon points="12,3.5 20.5,12 12,20.5 3.5,12"/><circle cx="12" cy="12" r="1.8" fill="#f8fafc" stroke="none"/>',
    '<polygon points="12,4.5 19.5,18.5 4.5,18.5"/><circle cx="12" cy="13.5" r="1.5" fill="#f8fafc" stroke="none"/>',
    '<polygon points="12,3 14.5,9.5 21,12 14.5,14.5 12,21 9.5,14.5 3,12 9.5,9.5"/>'
  ];
  const prevCd = {}, animMap = {};

  window.renderHexPawn = function(pw, cd, eng, hitSet) {
    const had = prevCd[pw.id], has = !!cd;
    prevCd[pw.id] = has;
    if (had !== undefined && had !== has) {
      animMap[pw.id] = { cls: has ? 'to-corner' : 'to-solo', until: Date.now() + 340 };
    }
    const a = animMap[pw.id];
    const tr = (a && Date.now() < a.until) ? a.cls : '';
    const turn = pw.id === eng.currentPlayer.id ? 'turn-now' : '';
    const pos = has ? 'corner' : 'solo';
    const hit = hitSet.has(pw.id) ? 'hit' : '';
    const idx = Math.max(0, eng.players.indexOf(pw)) % 4;
    const svg = `<svg class="pawn-svg" viewBox="0 0 24 24" fill="none" stroke="var(--p-clr)" stroke-width="2.3" stroke-linejoin="round">${GLYPHS[idx]}</svg>`;
    return `<div class="pawn ${pos} ${tr} ${turn}" style="--p-clr:${pw.color}"><div class="pawn-in ${hit}">${svg}</div></div>`;
  };
})();
