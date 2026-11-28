(() => {
  const APP_VERSION = 'Beta - 1.27';
  const isDex = location.pathname.includes('dex.html');
  const ready = fn => (document.body ? fn() : document.addEventListener('DOMContentLoaded', fn));

  const style = document.createElement('style');
  style.textContent = `
    body{background:radial-gradient(circle at 50% 12%,#19243b 0%,#0b0e17 55%,#07090f 100%)!important;color:#f1f5f9;min-height:100vh}
    body::before{content:"";position:fixed;inset:0;background-image:linear-gradient(rgba(56,189,248,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.035) 1px,transparent 1px);background-size:28px 28px;pointer-events:none;z-index:0}
    body > *:not(.vx-modal-backdrop):not(.vx-ver-tag){position:relative;z-index:1}

    .vx-ver-tag{position:fixed;bottom:8px;left:10px;z-index:950;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:.5px;color:#7dd3fc;background:rgba(11,15,26,.85);border:1px solid rgba(56,189,248,.35);padding:3px 9px;border-radius:7px;pointer-events:none;backdrop-filter:blur(4px);box-shadow:0 2px 8px rgba(0,0,0,.5)}

    @media (min-width: 768px) {
      .wrap,.container,main{max-width:${isDex ? '980px' : '560px'}!important;margin:24px auto!important;padding:24px!important;background:rgba(13,18,30,.82);border:1px solid rgba(56,189,248,.24);border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.65);backdrop-filter:blur(10px)}
      .grid,.dex-grid,#dexGrid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important}
    }
    @media (min-width: 1024px) {
      .grid,.dex-grid,#dexGrid{grid-template-columns:repeat(5,minmax(0,1fr))!important}
    }

    .card,.box,.panel,.sec{background:linear-gradient(180deg,rgba(22,29,48,.92),rgba(13,18,30,.96))!important;border:1px solid rgba(56,189,248,.22)!important;border-radius:14px!important;box-shadow:0 6px 20px rgba(0,0,0,.4)!important}
    input,select{background:#0f1524!important;color:#f8fafc!important;border:1px solid rgba(56,189,248,.32)!important;border-radius:8px!important}
    button,.btn{transition:transform .12s ease,box-shadow .15s ease,filter .15s ease}
    button:active,.btn:active{transform:scale(.96)}

    /* Dex Pack Filter Strip */
    .vx-dex-packs{display:flex;gap:6px;overflow-x:auto;padding:6px 2px 10px;margin:4px 0 8px;scrollbar-width:none}
    .vx-dex-packs::-webkit-scrollbar{display:none}
    .vx-dchip{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:800;white-space:nowrap;cursor:pointer;user-select:none;transition:all .15s}
    .vx-dchip.on{background:linear-gradient(135deg,rgba(14,165,233,.28),rgba(168,85,247,.28));color:#f8fafc;border-color:#38bdf8;box-shadow:0 0 10px rgba(56,189,248,.25)}

    /* Setup Modal */
    .vx-modal-backdrop{position:fixed;inset:0;background:rgba(5,8,15,.86);backdrop-filter:blur(8px);z-index:999;display:none;align-items:center;justify-content:center;padding:12px}
    .vx-modal-backdrop.open{display:flex;animation:vxFadeIn .18s ease}
    @keyframes vxFadeIn{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
    .vx-modal-box{width:100%;max-width:480px;max-height:88vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#151d30,#0c111e);border:1.5px solid rgba(56,189,248,.38);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.85);overflow:hidden}
    .vx-modal-head{display:flex;justify-content:space-between;align-items:center;padding:13px 16px;background:rgba(15,23,42,.95);border-bottom:1px solid rgba(56,189,248,.22);font-size:14px;font-weight:900;color:#f8fafc}
    .vx-modal-close{background:#1e293b;color:#94a3b8;border:1px solid #334155;border-radius:8px;width:28px;height:28px;font-weight:900;cursor:pointer}
    .vx-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
    .vx-modal-body > *{display:block!important;visibility:visible!important;opacity:1!important;margin:0!important}
    .vx-modal-foot{padding:12px 16px;background:rgba(11,15,26,.95);border-top:1px solid rgba(56,189,248,.2)}
    .vx-launch-btn{width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;font-size:14px;font-weight:900;letter-spacing:.4px;cursor:pointer;box-shadow:0 6px 20px rgba(2,132,199,.45)}

    .vx-sec-card{background:rgba(15,23,42,.78);border:1px solid rgba(56,189,248,.22);border-radius:12px;padding:10px 12px}
    .vx-mod-head{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;color:#e2e8f0;margin-bottom:8px}
    .vx-diff-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
    .vx-diff-btn{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:9px;padding:9px 5px;font-size:11.5px;font-weight:900;text-align:center;cursor:pointer;transition:all .15s}
    .vx-diff-btn.on{background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;border-color:#7dd3fc;box-shadow:0 4px 12px rgba(2,132,199,.35)}
    .vx-chip-grid{display:flex;flex-wrap:wrap;gap:6px}
    .vx-chip{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:800;cursor:pointer;user-select:none;transition:all .15s}
    .vx-chip.on{background:linear-gradient(135deg,rgba(14,165,233,.25),rgba(168,85,247,.25));color:#f8fafc;border-color:#38bdf8;box-shadow:0 0 10px rgba(56,189,248,.22)}
  `;
  document.head.appendChild(style);

  const PACKS = [
    { key: 'CORE', label: '⚔️ Cơ bản', count: 60, test: id => !/^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(id) },
    { key: 'ASSAULT', label: '⚡ Xung Kích', count: 20, test: id => /^(ag|mh|ec|dr)_/.test(id) },
    { key: 'CHAOS', label: '🌀 Hỗn Loạn', count: 20, test: id => /^(ds|sw)_/.test(id) },
    { key: 'TERRAIN', label: '🌋 Địa Hình', count: 25, test: id => /^ter_/.test(id) },
    { key: 'ALCHEMY', label: '🧪 Độc Dược', count: 25, test: id => /^alc_/.test(id) },
    { key: 'TRICKSTER', label: '🎭 Ảo Thuật', count: 25, test: id => /^trk_/.test(id) },
    { key: 'OMEGA', label: '🌌 Omega', count: 25, test: id => /^omg_/.test(id) }
  ];

  function getSavedPacks() {
    try {
      const arr = JSON.parse(localStorage.getItem('vx_enabled_packs') || 'null');
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) {}
    return PACKS.map(p => p.key);
  }

  ready(() => {
    const verBadge = document.createElement('div');
    verBadge.className = 'vx-ver-tag';
    verBadge.textContent = APP_VERSION;
    document.body.appendChild(verBadge);

    if (isDex) {
      const grid = document.getElementById('dexGrid') || document.querySelector('.dex-grid,.grid');
      if (!grid || typeof CARD_REGISTRY === 'undefined') return;
      const nameToPack = new Map();
      CARD_REGISTRY.forEach(c => {
        const pk = PACKS.find(p => p.test(c.id));
        if (pk) nameToPack.set(c.name.trim(), pk.key);
      });

      let activePack = 'ALL';
      const bar = document.createElement('div');
      bar.className = 'vx-dex-packs';
      bar.innerHTML = [
        `<span class="vx-dchip on" data-pk="ALL">🌐 Tất cả gói (${CARD_REGISTRY.length})</span>`,
        ...PACKS.map(p => `<span class="vx-dchip" data-pk="${p.key}">${p.label} (${p.count})</span>`)
      ].join('');
      grid.parentNode.insertBefore(bar, grid);

      const applyPackFilter = () => {
        const cards = [...grid.children];
        let visible = 0;
        cards.forEach(cardEl => {
          if (activePack === 'ALL') { cardEl.style.display = ''; visible++; return; }
          const nm = (cardEl.querySelector('.hc-name,b,strong,.name')?.textContent || cardEl.textContent.split('\n')[0] || '').trim();
          if (nameToPack.get(nm) === activePack) { cardEl.style.display = ''; visible++; }
          else cardEl.style.display = 'none';
        });
        const countEl = [...document.querySelectorAll('div,span')].find(el => el.children.length === 0 && /Hiển thị:\s*\d+\s*\/\s*\d+\s*thẻ/.test(el.textContent));
        if (countEl) countEl.textContent = `Hiển thị: ${visible} / ${CARD_REGISTRY.length} thẻ`;
      };

      bar.querySelectorAll('.vx-dchip').forEach(chip => chip.onclick = () => {
        activePack = chip.dataset.pk;
        bar.querySelectorAll('.vx-dchip').forEach(c => c.classList.toggle('on', c === chip));
        applyPackFilter();
      });
      new MutationObserver(applyPackFilter).observe(grid, { childList: true });
      return;
    }

    const startBtn = [...document.querySelectorAll('button,a')].find(el => /Bắt đầu|Vào trận|Chơi|Start/i.test(el.textContent));
    if (!startBtn) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'vx-modal-backdrop';
    backdrop.id = 'vxSetupModal';
    backdrop.innerHTML = `
      <div class="vx-modal-box">
        <div class="vx-modal-head">
          <span>⚙️ THIẾT LẬP TRẬN ĐẤU</span>
          <button class="vx-modal-close" id="vxCloseModal">✕</button>
        </div>
        <div class="vx-modal-body" id="vxModalBody">
          <div class="vx-sec-card" id="vxAiPackSec"></div>
        </div>
        <div class="vx-modal-foot">
          <button class="vx-launch-btn" id="vxConfirmStart">🚀 VÀO TRẬN NGAY</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const modalBody = document.getElementById('vxModalBody');
    const aiPackSec = document.getElementById('vxAiPackSec');
    const rootContainer = startBtn.closest('.wrap,.container,main') || document.body;

    // 1. Find & remove standalone Setting buttons from the main lobby screen
    const settingBtns = [...document.querySelectorAll('button,a,[role="button"]')].filter(el => {
      if (backdrop.contains(el) || el === startBtn || el.contains(startBtn)) return false;
      const txt = el.textContent.replace(/\s+/g, ' ').trim();
      const idCls = `${el.id} ${el.className}`;
      return /^(⚙️\s*)?(setting|settings|cài đặt|thiết lập|tùy chỉnh)$/i.test(txt) || /setting/i.test(idCls);
    });

    const isProtected = el =>
      el === backdrop || backdrop.contains(el) ||
      el.contains(startBtn) || el.matches('h1,h2,header,a') ||
      !!el.querySelector('h1,a[href*="dex"]');

    // 2. Capture explicit setting panels (even if hidden behind a Setting toggle)
    const explicitPanels = [...document.querySelectorAll('[id*="setting" i],[class*="setting" i],[id*="setup" i],[class*="setup" i],[id*="config" i]')].filter(el =>
      el.tagName !== 'BUTTON' && el.tagName !== 'A' && !isProtected(el) && el.children.length > 0
    );
    explicitPanels.forEach(panel => {
      panel.classList.remove('hidden', 'hide', 'd-none');
      panel.style.display = 'block';
      modalBody.insertBefore(panel, aiPackSec);
    });

    // 3. Also capture any remaining form/option rows on the lobby screen
    [...rootContainer.querySelectorAll('.card,.box,.panel,.sec,.row,.field,.form-group,.grid,div')].forEach(el => {
      if (isProtected(el) || modalBody.contains(el)) return;
      const hasControl = el.querySelector('input,select') || (el.querySelectorAll('button').length >= 2 && /HP|Người|Bot|Chế độ|Lượt/i.test(el.textContent));
      if (!hasControl) return;
      const p = el.parentElement;
      if (p && p !== rootContainer && !isProtected(p) && (p.querySelector('input,select') || p.querySelectorAll('button').length >= 2)) return;
      el.classList.remove('hidden', 'hide', 'd-none');
      el.style.display = 'block';
      modalBody.insertBefore(el, aiPackSec);
    });

    // Remove the standalone Setting buttons from the lobby
    settingBtns.forEach(btn => btn.remove());

    let diff = localStorage.getItem('vx_bot_diff') || 'NORMAL';
    let enabled = getSavedPacks();

    function renderAiAndPacks() {
      const totalCards = PACKS.filter(p => enabled.includes(p.key)).reduce((s, p) => s + p.count, 0);
      aiPackSec.innerHTML = `
        <div class="vx-mod-head"><span>🤖 Độ khó AI Bot</span><span style="color:#38bdf8;font-size:11px">${diff === 'NIGHTMARE' ? 'Tính combo & né địa hình' : diff === 'EASY' ? 'Thư giãn' : 'Cân bằng'}</span></div>
        <div class="vx-diff-row" style="margin-bottom:12px">
          <div class="vx-diff-btn ${diff==='EASY'?'on':''}" data-d="EASY">🌱 Bot Dễ</div>
          <div class="vx-diff-btn ${diff==='NORMAL'?'on':''}" data-d="NORMAL">⚔️ Bot Thường</div>
          <div class="vx-diff-btn ${diff==='NIGHTMARE'?'on':''}" data-d="NIGHTMARE">💀 Ác Mộng</div>
        </div>
        <div class="vx-mod-head"><span>📦 Gói thẻ tham chiến</span><span style="color:#4ade80;font-size:11px">${totalCards}/200 thẻ</span></div>
        <div class="vx-chip-grid">
          ${PACKS.map(p => `<span class="vx-chip ${enabled.includes(p.key)?'on':''}" data-k="${p.key}">${p.label} (${p.count})</span>`).join('')}
        </div>
        <div style="font-size:10.5px;color:#94a3b8;margin-top:8px">🎯 Tích hợp <b>Bảo hiểm Pity</b>: tối đa 3 lượt không ra bài công, lá thứ 4 chắc chắn ra thẻ sát thương.</div>
      `;
      aiPackSec.querySelectorAll('.vx-diff-btn').forEach(b => b.onclick = () => {
        diff = b.dataset.d;
        localStorage.setItem('vx_bot_diff', diff);
        renderAiAndPacks();
      });
      aiPackSec.querySelectorAll('.vx-chip').forEach(ch => ch.onclick = () => {
        const k = ch.dataset.k;
        if (enabled.includes(k)) {
          if (enabled.length <= 1) return;
          enabled = enabled.filter(x => x !== k);
        } else {
          enabled.push(k);
        }
        localStorage.setItem('vx_enabled_packs', JSON.stringify(enabled));
        renderAiAndPacks();
      });
    }
    renderAiAndPacks();

    const origHref = startBtn.tagName === 'A' ? startBtn.getAttribute('href') : null;
    const origOnclick = startBtn.onclick;
    const origAttrOnclick = startBtn.getAttribute('onclick');
    if (origHref) startBtn.removeAttribute('href');
    if (origAttrOnclick) startBtn.removeAttribute('onclick');

    startBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      diff = localStorage.getItem('vx_bot_diff') || 'NORMAL';
      enabled = getSavedPacks();
      renderAiAndPacks();
      backdrop.classList.add('open');
    };

    document.getElementById('vxCloseModal').onclick = () => backdrop.classList.remove('open');
    backdrop.onclick = (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); };

    document.getElementById('vxConfirmStart').onclick = (e) => {
      backdrop.classList.remove('open');
      if (origAttrOnclick) new Function(origAttrOnclick).call(startBtn);
      else if (origOnclick) origOnclick.call(startBtn, e);
      else if (origHref) location.href = origHref;
      else location.href = 'arena.html?v=31';
    };
  });
})();
