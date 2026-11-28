(() => {
  const isDex = location.pathname.includes('dex.html');
  const ready = fn => (document.body ? fn() : document.addEventListener('DOMContentLoaded', fn));
  const st = document.createElement('style');
  st.textContent = `
    body{background:radial-gradient(circle at 50% 12%,#19243b 0%,#0b0e17 55%,#07090f 100%)!important;color:#f1f5f9;min-height:100vh}
    .vx-tabs{display:flex;gap:6px;margin:8px 0 6px}
    .vx-tab{flex:1;padding:8px 6px;border-radius:10px;background:#0f172a;color:#94a3b8;border:1px solid #334155;font:800 12px sans-serif;text-align:center;cursor:pointer}
    .vx-tab.on{background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;border-color:#7dd3fc}
    .vx-dex-packs{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}
    .vx-dchip{background:#0f172a;color:#94a3b8;border:1px solid #334155;border-radius:999px;padding:5px 10px;font:800 11px sans-serif;white-space:nowrap;cursor:pointer}
    .vx-dchip.on{background:rgba(56,189,248,.22);color:#f8fafc;border-color:#38bdf8}
    .vx-info-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin-top:8px}
    .vx-icard{background:rgba(15,23,42,.92);border:1.5px solid #334155;border-radius:12px;padding:11px 13px}
    .vx-el-pill{display:inline-block;margin-top:4px;padding:1px 6px;border-radius:999px;background:rgba(15,23,42,.9);border:1px solid rgba(148,163,184,.35);font-size:10px;font-weight:800;color:#e2e8f0}
  `;
  document.head.appendChild(st);

  const PACKS = [
    { key: 'CORE', label: '⚔️ Cơ bản', test: id => !/^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(id) },
    { key: 'ASSAULT', label: '⚡ Xung Kích', test: id => /^(ag|mh|ec|dr)_/.test(id) },
    { key: 'CHAOS', label: '🌀 Hỗn Loạn', test: id => /^(ds|sw)_/.test(id) },
    { key: 'TERRAIN', label: '🌋 Địa Hình', test: id => /^ter_/.test(id) },
    { key: 'ALCHEMY', label: '🧪 Độc Dược', test: id => /^alc_/.test(id) },
    { key: 'TRICKSTER', label: '🎭 Ảo Thuật', test: id => /^trk_/.test(id) },
    { key: 'OMEGA', label: '🌌 Omega', test: id => /^omg_/.test(id) }
  ];

  const SYNERGY_BOOK = [
    { title: '🔥 Hỏa + 🌪️ Phong — Hỏa Phong Bão', clr: '#fb923c', desc: 'Dùng thẻ Gió lên hoặc cạnh ô Dung Nham (còn >1 vòng) sẽ thổi lửa lan sang ô kề cạnh (-1 vòng tồn tại).' },
    { title: '🌪️ Phong + 🔮 Ám / 🧪 Độc — Lốc Xoáy Ám Khí', clr: '#c084fc', desc: 'Thẻ Gió thổi vùng Nguyền Rủa hoặc Độc sẽ nhân bản vùng đó sang ô trống kế bên (-1 vòng tồn tại).' },
    { title: '⚡ Lôi + 🧪 Độc — Siêu Dẫn Điện Độc', clr: '#38bdf8', desc: 'Đánh đòn hệ Lôi vào mục tiêu đang dính Độc hoặc đứng trên ô Độc: +30 sát thương xuyên giáp & +10 Độc.' },
    { title: '🪨 Địa + 🔥 Hỏa — Địa Chấn Dung Nham', clr: '#f59e0b', desc: 'Dùng thẻ hệ Địa tác động vào ô Dung Nham sẽ gây nổ nham thạch 35 sát thương cho địch đứng kề.' },
    { title: '✨ Thánh + 🔮 Ám / 🧪 Độc — Thánh Hỏa Thanh Tẩy', clr: '#34d399', desc: 'Dùng thẻ hệ Thánh lên ô Nguyền Rủa hoặc Độc sẽ thanh tẩy thành Thánh Địa (2 vòng) & +25 Giáp.' },
    { title: '⚡ Lôi + 🌀 Trọng Trường / Siêu Dẫn — Đoản Mạch', clr: '#38bdf8', desc: 'Đánh thẻ hệ Lôi trúng vùng Trọng Trường hoặc Siêu Dẫn: giật 30 sát thương chuẩn cho địch trong hoặc kề vùng.' },
    { title: '💧 Thủy + 🔥 Dung Nham — Dập Nham Hóa Độc', clr: '#38bdf8', desc: 'Đánh thẻ hệ Thủy trúng ô Dung Nham: gây 25 sát thương phép & dồn +10 Độc cho địch đứng trên ô đó.' },
    { title: '✨ Thánh + 🔮 Vùng Nguyền — Thánh Trận Phá Nguyền', clr: '#34d399', desc: 'Đánh thẻ hệ Thánh trúng Vùng Nguyền: nhận ngay +20 Giáp bảo hộ cho bản thân.' },
    { title: '🔥 Hỏa + 🧪 Đầm Độc — Bùng Nổ Khí Độc', clr: '#fb923c', desc: 'Đánh thẻ hệ Hỏa trúng vùng Đầm Độc: kích nổ khí độc gây 28 sát thương phép cho địch đứng trong hoặc kề ô Độc.' },
    { title: '🪨 Địa + 🌀 Trọng Trường — Địa Chấn Hấp Dẫn', clr: '#f59e0b', desc: 'Đánh thẻ hệ Địa trúng vùng Trọng Trường: gây 25 sát thương vật lý cho địch lân cận & nhận +15 Giáp.' },
    { title: '🌑 Ám + 🔮 Vùng Nguyền — Hắc Ám Nuốt Chửng', clr: '#c084fc', desc: 'Đánh thẻ hệ Ám trúng Vùng Nguyền: gây 20 sát thương chuẩn cho địch lân cận & hồi +15 HP cho bản thân.' },
    { title: '💧 Thủy + ✨ Thánh Địa — Thánh Thủy Tuôn Trào', clr: '#34d399', desc: 'Đánh thẻ hệ Thủy trúng Thánh Địa: lan tỏa suối nguồn, hồi +20 HP & +10 Giáp cho bản thân.' },
    { title: '🔥 Hỏa + ⚡ Siêu Dẫn — Hồ Quang Nhiệt Điện', clr: '#fb923c', desc: 'Đánh thẻ hệ Hỏa trúng ô Siêu Dẫn: phóng hồ quang nhiệt gây 32 sát thương phép cho địch trong hoặc kề ô đó.' },
    { title: '🌪️ Phong + 🧪 Đầm Độc — Bão Bào Tử Độc', clr: '#4ade80', desc: 'Đánh thẻ hệ Phong trúng Đầm Độc: phát tán bào tử dồn +12 Độc cho toàn bộ địch đứng trong hoặc kề ô Độc.' },
    { title: '🌑 Ám + ✨ Thánh Địa — Nhật Thực Phản Chấn', clr: '#c084fc', desc: 'Đánh thẻ hệ Ám trúng Thánh Địa: phản chấn bóng tối gây 35 sát thương chuẩn cho địch trong hoặc kề Thánh Địa.' }
  ];

  ready(() => {
    if (!isDex || typeof CARD_REGISTRY === 'undefined') return;
    const grid = document.getElementById('dexGrid') || document.querySelector('.dex-grid,.grid');
    if (!grid) return;

    const cardMap = new Map(CARD_REGISTRY.map(c => [c.name.trim(), c]));
    let curPack = 'ALL';

    const tabs = document.createElement('div');
    tabs.className = 'vx-tabs';
    tabs.innerHTML = `
      <div class="vx-tab on" data-t="cards">🃏 Thẻ Bài (${CARD_REGISTRY.length})</div>
      <div class="vx-tab" data-t="syn">⚗️ Synergy (${SYNERGY_BOOK.length})</div>
      <div class="vx-tab" data-t="cores">💠 Lõi (${(window.CORE_POOL || []).length})</div>
    `;

    const packBar = document.createElement('div');
    packBar.className = 'vx-dex-packs';
    packBar.innerHTML = [`<span class="vx-dchip on" data-k="ALL">🌐 Tất cả</span>`, ...PACKS.map(p => `<span class="vx-dchip" data-k="${p.key}">${p.label}</span>`)].join('');

    const extraBox = document.createElement('div');
    extraBox.className = 'vx-info-grid';
    extraBox.style.display = 'none';

    grid.parentNode.insertBefore(tabs, grid);
    grid.parentNode.insertBefore(packBar, grid);
    grid.parentNode.insertBefore(extraBox, grid);

    const decorateAndFilter = () => {
      let n = 0;
      [...grid.children].forEach(el => {
        const nm = (el.querySelector('.hc-name,b,strong,.name')?.textContent || el.textContent.split('\n')[0] || '').trim();
        const cObj = cardMap.get(nm);
        if (cObj && window.VexSynergyRules && !el.querySelector('.vx-el-pill')) {
          const els = window.VexSynergyRules.getElements(cObj);
          if (els.length) {
            const badge = document.createElement('div');
            badge.className = 'vx-el-pill';
            badge.textContent = els.map(k => `${window.VexSynergyRules.META[k]?.icon || ''}${window.VexSynergyRules.META[k]?.label || k}`).join(' • ');
            el.appendChild(badge);
          }
        }
        const pk = cObj ? (PACKS.find(p => p.test(cObj.id)) || PACKS[0]).key : 'CORE';
        const show = curPack === 'ALL' || pk === curPack;
        el.style.display = show ? '' : 'none';
        if (show) n++;
      });
      const cnt = [...document.querySelectorAll('div,span')].find(e => !e.children.length && /Hiển thị:\s*\d+\s*\//.test(e.textContent));
      if (cnt) cnt.textContent = `Hiển thị: ${n} / ${CARD_REGISTRY.length} thẻ`;
    };

    packBar.querySelectorAll('.vx-dchip').forEach(c => c.onclick = () => {
      curPack = c.dataset.k;
      packBar.querySelectorAll('.vx-dchip').forEach(x => x.classList.toggle('on', x === c));
      decorateAndFilter();
    });

    const R_CLR = { common: '#94a3b8', rare: '#38bdf8', epic: '#c084fc', legendary: '#fbbf24' };
    tabs.querySelectorAll('.vx-tab').forEach(tb => tb.onclick = () => {
      tabs.querySelectorAll('.vx-tab').forEach(x => x.classList.toggle('on', x === tb));
      const mode = tb.dataset.t;
      if (mode === 'cards') {
        packBar.style.display = 'flex';
        grid.style.display = '';
        extraBox.style.display = 'none';
      } else if (mode === 'syn') {
        packBar.style.display = 'none';
        grid.style.display = 'none';
        extraBox.style.display = 'grid';
        extraBox.innerHTML = SYNERGY_BOOK.map(s => `<div class="vx-icard" style="border-color:${s.clr}"><div style="font:900 13px sans-serif;color:${s.clr}">${s.title}</div><div style="font:500 12px/1.45 sans-serif;color:#cbd5e1;margin-top:5px">${s.desc}</div></div>`).join('');
      } else {
        packBar.style.display = 'none';
        grid.style.display = 'none';
        extraBox.style.display = 'grid';
        extraBox.innerHTML = (window.CORE_POOL || []).map(c => `<div class="vx-icard" style="border-color:${R_CLR[c.rarity] || '#38bdf8'}"><div style="font:900 13px sans-serif;color:${R_CLR[c.rarity] || '#38bdf8'}">${c.icon} ${c.name}</div><div style="font:500 12px/1.45 sans-serif;color:#cbd5e1;margin-top:5px">${c.desc}</div></div>`).join('');
      }
    });

    new MutationObserver(decorateAndFilter).observe(grid, { childList: true });
    decorateAndFilter();
  });
})();
