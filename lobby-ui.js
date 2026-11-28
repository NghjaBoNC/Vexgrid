(() => {
  const isDex = location.pathname.includes('dex.html');
  const style = document.createElement('style');
  style.textContent = `
    body{background:radial-gradient(circle at 50% 12%,#19243b 0%,#0b0e17 55%,#07090f 100%)!important;color:#f1f5f9;min-height:100vh}
    body::before{content:"";position:fixed;inset:0;background-image:linear-gradient(rgba(56,189,248,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.035) 1px,transparent 1px);background-size:28px 28px;pointer-events:none;z-index:0}
    body > *{position:relative;z-index:1}

    /* PC & Tablet Wide-Screen Optimization */
    @media (min-width: 768px) {
      .wrap,.container,main{max-width:${isDex ? '980px' : '720px'}!important;margin:18px auto!important;padding:22px!important;background:rgba(13,18,30,.78);border:1px solid rgba(56,189,248,.22);border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.65);backdrop-filter:blur(10px)}
      .grid,.dex-grid,#dexGrid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important}
    }
    @media (min-width: 1024px) {
      .grid,.dex-grid,#dexGrid{grid-template-columns:repeat(5,minmax(0,1fr))!important}
    }

    .card,.box,.panel,.sec{background:linear-gradient(180deg,rgba(22,29,48,.92),rgba(13,18,30,.96))!important;border:1px solid rgba(56,189,248,.22)!important;border-radius:14px!important;box-shadow:0 6px 20px rgba(0,0,0,.4)!important}
    input,select{background:#0f1524!important;color:#f8fafc!important;border:1px solid rgba(56,189,248,.3)!important;border-radius:8px!important}
    button,.btn{transition:transform .12s ease,box-shadow .15s ease,filter .15s ease}
    button:active,.btn:active{transform:scale(.96)}

    /* Pack Filter & Bot Difficulty Module */
    .vx-lobby-mod{margin:12px 0;padding:12px;background:linear-gradient(180deg,rgba(19,27,45,.95),rgba(12,17,29,.98));border:1px solid rgba(56,189,248,.28);border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.45)}
    .vx-mod-head{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:900;color:#e2e8f0;margin-bottom:8px}
    .vx-chip-grid{display:flex;flex-wrap:wrap;gap:6px}
    .vx-chip{background:#111827;color:#94a3b8;border:1px solid #334155;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:800;cursor:pointer;user-select:none;transition:all .15s}
    .vx-chip.on{background:linear-gradient(135deg,rgba(14,165,233,.25),rgba(168,85,247,.25));color:#f8fafc;border-color:#38bdf8;box-shadow:0 0 12px rgba(56,189,248,.25)}
    .vx-diff-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
    .vx-diff-btn{background:#111827;color:#94a3b8;border:1px solid #334155;border-radius:9px;padding:7px 6px;font-size:11.5px;font-weight:900;text-align:center;cursor:pointer}
    .vx-diff-btn.on{background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;border-color:#7dd3fc;box-shadow:0 4px 12px rgba(2,132,199,.35)}
  `;
  document.head.appendChild(style);

  const PACKS = [
    { key: 'CORE', label: '⚔️ Cơ bản', count: 60 },
    { key: 'ASSAULT', label: '⚡ Xung Kích', count: 20 },
    { key: 'CHAOS', label: '🌀 Hỗn Loạn', count: 20 },
    { key: 'TERRAIN', label: '🌋 Địa Hình', count: 25 },
    { key: 'ALCHEMY', label: '🧪 Độc Dược', count: 25 },
    { key: 'TRICKSTER', label: '🎭 Ảo Thuật', count: 25 },
    { key: 'OMEGA', label: '🌌 Omega', count: 25 }
  ];

  function getSavedPacks() {
    try {
      const arr = JSON.parse(localStorage.getItem('vx_enabled_packs') || 'null');
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) {}
    return PACKS.map(p => p.key);
  }

  if (!isDex) {
    const startBtn = [...document.querySelectorAll('button,a')].find(el => /Bắt đầu|Vào trận|Chơi/i.test(el.textContent));
    const mod = document.createElement('div');
    mod.className = 'vx-lobby-mod';

    let diff = localStorage.getItem('vx_bot_diff') || 'NORMAL';
    let enabled = getSavedPacks();

    function renderMod() {
      const totalCards = PACKS.filter(p => enabled.includes(p.key)).reduce((s, p) => s + p.count, 0);
      mod.innerHTML = `
        <div class="vx-mod-head"><span>🤖 Độ khó AI Bot</span><span style="color:#38bdf8;font-size:11px">${diff === 'NIGHTMARE' ? 'Tính combo & né địa hình' : diff === 'EASY' ? 'Thư giãn' : 'Cân bằng'}</span></div>
        <div class="vx-diff-row">
          <div class="vx-diff-btn ${diff==='EASY'?'on':''}" data-d="EASY">🌱 Bot Dễ</div>
          <div class="vx-diff-btn ${diff==='NORMAL'?'on':''}" data-d="NORMAL">⚔️ Bot Thường</div>
          <div class="vx-diff-btn ${diff==='NIGHTMARE'?'on':''}" data-d="NIGHTMARE">💀 Ác Mộng</div>
        </div>
        <div class="vx-mod-head"><span>📦 Lọc gói thẻ vào trận</span><span style="color:#4ade80;font-size:11px">Đang bật: ${totalCards}/200 thẻ</span></div>
        <div class="vx-chip-grid">
          ${PACKS.map(p => `<span class="vx-chip ${enabled.includes(p.key)?'on':''}" data-k="${p.key}">${p.label} (${p.count})</span>`).join('')}
        </div>
        <div style="font-size:11px;color:#94a3b8;margin-top:8px">🎯 Tích hợp sẵn <b>Bảo hiểm Pity</b>: tối đa 3 lượt không ra bài công, lá thứ 4 chắc chắn ra thẻ sát thương.</div>
      `;
      mod.querySelectorAll('.vx-diff-btn').forEach(b => b.onclick = () => {
        diff = b.dataset.d;
        localStorage.setItem('vx_bot_diff', diff);
        renderMod();
      });
      mod.querySelectorAll('.vx-chip').forEach(ch => ch.onclick = () => {
        const k = ch.dataset.k;
        if (enabled.includes(k)) {
          if (enabled.length <= 1) return;
          enabled = enabled.filter(x => x !== k);
        } else {
          enabled.push(k);
        }
        localStorage.setItem('vx_enabled_packs', JSON.stringify(enabled));
        renderMod();
      });
    }
    renderMod();

    if (startBtn && startBtn.parentNode) startBtn.parentNode.insertBefore(mod, startBtn);
    else document.body.appendChild(mod);
  }
})();
