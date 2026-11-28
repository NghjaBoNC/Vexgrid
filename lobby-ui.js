(() => {
  const isDex = location.pathname.includes('dex.html');
  const ready = fn => (document.body ? fn() : document.addEventListener('DOMContentLoaded', fn));
  const st = document.createElement('style');
  st.textContent = `
    body{background:radial-gradient(circle at 50% 12%,#19243b 0%,#0b0e17 55%,#07090f 100%)!important;color:#f1f5f9;min-height:100vh}
    .vx-ver{position:fixed;bottom:8px;left:10px;z-index:950;font:800 11px monospace;color:#7dd3fc;background:rgba(11,15,26,.85);border:1px solid rgba(56,189,248,.35);padding:3px 9px;border-radius:7px;pointer-events:none}
    .vx-dex-packs{display:flex;gap:6px;overflow-x:auto;padding:6px 2px 10px;scrollbar-width:none}
    .vx-dchip,.vx-chip{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:800;white-space:nowrap;cursor:pointer}
    .vx-dchip.on,.vx-chip.on{background:linear-gradient(135deg,rgba(14,165,233,.28),rgba(168,85,247,.28));color:#f8fafc;border-color:#38bdf8}
    .vx-bg{position:fixed;inset:0;background:rgba(5,8,15,.88);backdrop-filter:blur(8px);z-index:999;display:none;align-items:center;justify-content:center;padding:12px}
    .vx-bg.open{display:flex}
    .vx-box{width:100%;max-width:460px;max-height:88vh;display:flex;flex-direction:column;background:#111827;border:1.5px solid rgba(56,189,248,.45);border-radius:18px;overflow:hidden}
    .vx-hd{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#0f172a;border-bottom:1px solid rgba(56,189,248,.22);font:900 14px sans-serif;color:#fff}
    .vx-bd{padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
    .vx-bd > *{display:block!important;position:static!important;width:100%!important;max-width:none!important;margin:0!important}
    .vx-ft{padding:12px 14px;background:#0b0f1a;border-top:1px solid rgba(56,189,248,.2)}
    .vx-go{width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;font:900 14px sans-serif;cursor:pointer}
    .vx-sec{background:rgba(15,23,42,.85);border:1px solid rgba(56,189,248,.25);border-radius:12px;padding:10px 12px}
    .vx-drow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}
    .vx-dbtn{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:9px;padding:8px 4px;font:900 11.5px sans-serif;text-align:center;cursor:pointer}
    .vx-dbtn.on{background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;border-color:#7dd3fc}
  `;
  document.head.appendChild(st);

  const PACKS = [
    { key: 'CORE', label: '⚔️ Cơ bản', count: 60, test: id => !/^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(id) },
    { key: 'ASSAULT', label: '⚡ Xung Kích', count: 20, test: id => /^(ag|mh|ec|dr)_/.test(id) },
    { key: 'CHAOS', label: '🌀 Hỗn Loạn', count: 20, test: id => /^(ds|sw)_/.test(id) },
    { key: 'TERRAIN', label: '🌋 Địa Hình', count: 25, test: id => /^ter_/.test(id) },
    { key: 'ALCHEMY', label: '🧪 Độc Dược', count: 25, test: id => /^alc_/.test(id) },
    { key: 'TRICKSTER', label: '🎭 Ảo Thuật', count: 25, test: id => /^trk_/.test(id) },
    { key: 'OMEGA', label: '🌌 Omega', count: 25, test: id => /^omg_/.test(id) }
  ];

  ready(() => {
    const ver = document.createElement('div');
    ver.className = 'vx-ver';
    ver.textContent = 'Beta - 1.27';
    document.body.appendChild(ver);

    if (isDex) {
      const grid = document.getElementById('dexGrid') || document.querySelector('.dex-grid,.grid');
      if (!grid || typeof CARD_REGISTRY === 'undefined') return;
      const map = new Map(CARD_REGISTRY.map(c => [c.name.trim(), (PACKS.find(p => p.test(c.id)) || PACKS[0]).key]));
      let cur = 'ALL';
      const bar = document.createElement('div');
      bar.className = 'vx-dex-packs';
      bar.innerHTML = [`<span class="vx-dchip on" data-k="ALL">🌐 Tất cả (${CARD_REGISTRY.length})</span>`, ...PACKS.map(p => `<span class="vx-dchip" data-k="${p.key}">${p.label}</span>`)].join('');
      grid.parentNode.insertBefore(bar, grid);
      const filter = () => {
        let n = 0;
        [...grid.children].forEach(el => {
          const nm = (el.querySelector('.hc-name,b,strong,.name')?.textContent || el.textContent.split('\n')[0] || '').trim();
          const show = cur === 'ALL' || map.get(nm) === cur;
          el.style.display = show ? '' : 'none';
          if (show) n++;
        });
        const cnt = [...document.querySelectorAll('div,span')].find(e => !e.children.length && /Hiển thị:\s*\d+\s*\//.test(e.textContent));
        if (cnt) cnt.textContent = `Hiển thị: ${n} / ${CARD_REGISTRY.length} thẻ`;
      };
      bar.querySelectorAll('.vx-dchip').forEach(c => c.onclick = () => {
        cur = c.dataset.k;
        bar.querySelectorAll('.vx-dchip').forEach(x => x.classList.toggle('on', x === c));
        filter();
      });
      new MutationObserver(filter).observe(grid, { childList: true });
      return;
    }

    const clickables = [...document.querySelectorAll('button, a, .btn, [onclick], [role="button"]')];
    const modeBtns = clickables.filter(b => !b.querySelector('button,a') && /Solo|Hỗn chiến|Người/i.test(b.textContent));
    const cfgBtn = clickables.find(b => !b.querySelector('button,a') && /500HP|HP\s*•|Rút\s*\d+/i.test(b.textContent));
    if (!modeBtns.length) return;

    const bg = document.createElement('div');
    bg.className = 'vx-bg';
    bg.innerHTML = `<div class="vx-box"><div class="vx-hd"><span id="vxMTitle">⚙️ THIẾT LẬP TRẬN ĐẤU</span><button id="vxMClose" style="background:#1e293b;color:#94a3b8;border:1px solid #334155;border-radius:8px;width:28px;height:28px">✕</button></div><div class="vx-bd" id="vxMBd"><div class="vx-sec" id="vxAiSec"></div></div><div class="vx-ft"><button class="vx-go" id="vxMGo">🚀 VÀO TRẬN NGAY</button></div></div>`;
    document.body.appendChild(bg);

    const bd = document.getElementById('vxMBd'), aiSec = document.getElementById('vxAiSec');
    const nativeModal = [...document.querySelectorAll('div')].find(d => d !== bg && !bg.contains(d) && d.querySelector('input,select') && /HP|Rút|Event|Bài/i.test(d.textContent));
    let nativeSaveBtn = null;
    if (nativeModal) {
      const box = nativeModal.querySelector('.modal-box,.card,.box,div') || nativeModal;
      [...box.children].forEach(ch => {
        if (/Lưu|Xong|Áp dụng|Save/i.test(ch.textContent)) nativeSaveBtn = ch.querySelector('button,a') || ch;
        else if (!/Đóng|✕|Hủy/i.test(ch.textContent)) bd.insertBefore(ch, aiSec);
      });
    }
    if (cfgBtn) cfgBtn.style.setProperty('display', 'none', 'important');

    let diff = localStorage.getItem('vx_bot_diff') || 'NORMAL';
    let enabled = JSON.parse(localStorage.getItem('vx_enabled_packs') || 'null') || PACKS.map(p => p.key);
    const renderSec = () => {
      const tot = PACKS.filter(p => enabled.includes(p.key)).reduce((s, p) => s + p.count, 0);
      aiSec.innerHTML = `
        <div style="font:900 12px sans-serif;color:#e2e8f0">🤖 Độ khó AI Bot</div>
        <div class="vx-drow">
          <div class="vx-dbtn ${diff==='EASY'?'on':''}" data-d="EASY">🌱 Bot Dễ</div>
          <div class="vx-dbtn ${diff==='NORMAL'?'on':''}" data-d="NORMAL">⚔️ Bot Thường</div>
          <div class="vx-dbtn ${diff==='NIGHTMARE'?'on':''}" data-d="NIGHTMARE">💀 Ác Mộng</div>
        </div>
        <div style="font:900 12px sans-serif;color:#e2e8f0;margin-bottom:6px">📦 Gói thẻ (${tot}/200 thẻ)</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px">${PACKS.map(p => `<span class="vx-chip ${enabled.includes(p.key)?'on':''}" data-k="${p.key}">${p.label}</span>`).join('')}</div>
      `;
      aiSec.querySelectorAll('.vx-dbtn').forEach(b => b.onclick = () => { diff = b.dataset.d; localStorage.setItem('vx_bot_diff', diff); renderSec(); });
      aiSec.querySelectorAll('.vx-chip').forEach(c => c.onclick = () => {
        const k = c.dataset.k;
        enabled = enabled.includes(k) ? (enabled.length > 1 ? enabled.filter(x => x !== k) : enabled) : [...enabled, k];
        localStorage.setItem('vx_enabled_packs', JSON.stringify(enabled));
        renderSec();
      });
    };
    renderSec();

    let pendingBtn = null, allow = false;
    modeBtns.forEach(btn => btn.addEventListener('click', e => {
      if (allow) { allow = false; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      pendingBtn = btn;
      document.getElementById('vxMTitle').textContent = '⚙️ ' + btn.textContent.trim();
      renderSec();
      bg.classList.add('open');
    }, true));

    document.getElementById('vxMClose').onclick = () => bg.classList.remove('open');
    bg.onclick = e => { if (e.target === bg) bg.classList.remove('open'); };
    document.getElementById('vxMGo').onclick = () => {
      bg.classList.remove('open');
      if (nativeSaveBtn) nativeSaveBtn.click();
      if (pendingBtn) { allow = true; pendingBtn.click(); }
    };
  });
})();
