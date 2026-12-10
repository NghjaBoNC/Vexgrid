function isSpecialCard(c) {
  return /^(ag|mh|ec|dr|ds|sw|ter|alc|trk|omg)_/.test(c?.id || '');
}

(() => {
  const st = document.createElement('style');
  st.textContent = `
    .h-card{--c-tint:#38bdf8;flex:0 0 110px!important;height:146px!important;padding:5px!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:2px!important;overflow:hidden!important;background:linear-gradient(170deg,color-mix(in srgb,var(--c-tint) 28%,#16213e) 0%,#090d18 72%)!important;border:1.5px solid color-mix(in srgb,var(--c-tint) 65%,rgba(255,255,255,.22))!important;box-shadow:0 6px 14px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.18)!important}
    @media(min-width:768px){.h-card{flex:0 0 122px!important;height:158px!important;padding:6px!important}}
    .h-card::before{content:"";position:absolute;top:26%;left:32%;width:62px;height:62px;transform:translateX(-50%);background:radial-gradient(circle,color-mix(in srgb,var(--c-tint) 42%,transparent),transparent 70%);pointer-events:none}
    .h-card.is-sp{background:linear-gradient(170deg,color-mix(in srgb,var(--c-tint) 34%,#2a1442) 0%,#0d091a 74%)!important}
    .h-card.vx-syn-ready{box-shadow:0 0 14px rgba(251,146,60,.75),0 0 0 1.5px #fb923c!important}
    .hc-head{display:flex;align-items:center;justify-content:space-between;gap:2px;width:100%;z-index:2;flex-shrink:0}
    .hc-el{display:inline-flex;align-items:center;gap:2px;padding:1px 4px;border-radius:4px;font-size:8px;font-weight:900;line-height:1.1;background:rgba(6,10,20,.82);border:1px solid currentColor;white-space:nowrap;max-width:56px;overflow:hidden;text-overflow:ellipsis}
    .hc-trig{padding:1px 4px;border-radius:4px;font-size:8px;font-weight:900;line-height:1.1;background:rgba(15,23,42,.9);color:#e2e8f0;border:1px solid rgba(148,163,184,.38);white-space:nowrap}
    .hc-trig.t-place{color:#fde047;border-color:rgba(250,204,21,.45)}
    .hc-trig.t-adj{color:#38bdf8;border-color:rgba(56,189,248,.45)}
    .hc-trig.t-end{color:#c084fc;border-color:rgba(192,132,252,.45)}
    .vx-syn-bar{width:100%;text-align:center;font-size:8px;font-weight:900;line-height:1.25;background:linear-gradient(90deg,#ea580c,#db2777);color:#fff;padding:1px 4px;border-radius:4px;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}
    .hc-mid{position:relative;flex:1;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 2px;z-index:2;min-height:0}
    .hc-ico-box{flex:1;display:flex;align-items:center;justify-content:center;min-width:0}
    .hc-ico-box .vx-svg-ico{width:35px;height:35px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.65))}
    .hc-side{display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0}
    .mini-radar{display:grid;grid-template-columns:repeat(5,4.4px);grid-template-rows:repeat(5,4.4px);gap:1.1px;padding:2.5px;background:rgba(4,7,15,.88);border-radius:5px;border:1px solid rgba(255,255,255,.18)}
    .mini-radar span{width:4.4px;height:4.4px;border-radius:.9px;display:block}
    .scope-tag{padding:3px 4px;border-radius:5px;font-size:8px;font-weight:900;line-height:1.15;border:1px solid;white-space:nowrap}
    .scope-tag.norm{background:rgba(56,189,248,.18);color:#bae6fd;border-color:rgba(56,189,248,.5)}
    .scope-tag.sp{background:rgba(232,121,249,.22);color:#fae8ff;border-color:rgba(232,121,249,.6)}
    .hc-name{font-size:10px!important;font-weight:800!important;line-height:1.12!important;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;z-index:2;flex-shrink:0;min-height:22px}
    .hc-bot{display:flex;align-items:center;justify-content:space-between;gap:2px;padding-top:2px;border-top:1px solid rgba(255,255,255,.1);z-index:2;flex-shrink:0}
    .hc-stat{font-size:8.8px;font-weight:900;padding:1px 4px;border-radius:4px;background:rgba(6,10,20,.85);border:1px solid rgba(255,255,255,.14);white-space:nowrap}
    .hc-meta{display:inline-flex;align-items:center;gap:2px;font-size:8.2px;font-weight:900;color:#94a3b8;white-space:nowrap}
    .hc-dur{color:#fde047}
    .bc-icon{display:flex!important;align-items:center;justify-content:center;margin:1px auto}
    .bc-icon .vx-svg-ico{width:19px;height:19px}
    .b-card{--c-tint:#38bdf8;background:linear-gradient(165deg,color-mix(in srgb,var(--c-tint) 28%,#182442),#0a0f1d 76%)!important;box-shadow:0 4px 10px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.18)!important}
    .vx-tpip{top:2px!important;right:2px!important;bottom:auto!important;left:auto!important}
  `;
  document.head.appendChild(st);
})();

const CardUI = {
  _PATHS: {
    pulse: ['M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12h.01', 0],
    laser: ['M2 12h13M18 12h4M14 7l5 5-5 5M11 9l3 3-3 3', 0],
    bullet: ['M4 15l6-6 5-1 5-4-4 5-1 5-6 6-2-3-3-2z', 1],
    cannon: ['M3 16l4-6 9-5 3 3-5 9-6 4-5-5zm13-11l4-2 1 1-2 4', 1],
    orbital: ['M12 2v13M8 11l4 4 4-4M5 19h14M7 5h10', 0],
    shockwave: ['M12 2v4m0 12v4M2 12h4m12 0h4M5.6 5.6l2.8 2.8m7.2 7.2l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8', 0],
    hammer: ['M14 4l6 6-3 3-2-2-7 7-3-3 7-7-2-2 4-2z', 1],
    blade: ['M19 3L6 16l-3 5 5-3L21 5l-2-2zm-5 11l3 3', 1],
    scythe: ['M5 19L17 4c3 2 4 6 2 9-2-3-5-4-8-3l-6 9z', 1],
    spear: ['M12 2l3 6-2 1v13h-2V9L9 8l3-6z', 1],
    drill: ['M12 2l4 5H8l4-5zm-4 7h8l-1 4H9L8 9zm1.5 6h5L12 22l-2.5-7z', 1],
    arrow: ['M4 20L19 5M13 5h6v6M4 16l4 4', 0],
    needles: ['M5 19L19 5M4 14l10-10M10 20l10-10', 0],
    gatling: ['M4 7h10l3 2-3 2H4V7zm0 6h12l3 2-3 2H4v-4z', 1],
    mine: ['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10l2 2M19 5l-2 2M7 17l-2 2', 0],
    beartrap: ['M3 14c0 4 4 6 9 6s9-2 9-6l-3-5-3 4-3-4-3 4-3-4-3 5z', 1],
    radar: ['M5 15a10 10 0 0 1 14 0M8 12a6 6 0 0 1 8 0M12 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 0],
    jammer: ['M13 2L5 13h6l-1 9 9-11h-6l0-9zM4 4l16 16', 0],
    core: ['M12 2l8 5v10l-8 5-8-5V7l8-5zm0 5l-4 5 4 5 4-5-4-5z', 0],
    circuit: ['M5 5h4v4H5V5zm10 10h4v4h-4v-4zM9 7h4v10h2M7 9v6h6', 0],
    trigger: ['M12 3v5M7 8h10l2 6H5l2-6zm-3 8h16v3H4v-3z', 1],
    tower: ['M12 2l-4 18h8L12 2zm-6 6h12M7 13h10', 0],
    boot: ['M7 4h5v7l6 3v4H5v-6l2-3V4z', 1],
    push: ['M4 12h12m-4-4l4 4-4 4M20 6v12', 0],
    anchor: ['M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 4v13m-7-5a7 7 0 0 0 14 0M5 15H3m18 0h-2', 0],
    blackhole: ['M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M12 3a9 9 0 0 1 9 9M12 21a9 9 0 0 1-9-9', 0],
    portal: ['M12 3c4.4 0 8 4 8 9s-3.6 9-8 9-8-4-8-9 3.6-9 8-9zm0 4c-2.2 0-4 2.2-4 5s1.8 5 4 5 4-2.2 4-5-1.8-5-4-5z', 0],
    shield: ['M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z', 1],
    dome: ['M3 16a9 9 0 0 1 18 0H3zm2 3h14', 0],
    fortress: ['M4 20V8h3v3h3V8h4v3h3V8h3v12H4z', 1],
    aegis: ['M12 2l8 6-8 14L4 8l8-6zm0 4l-4 3 4 7 4-7-4-3z', 0],
    antimatter: ['M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M12 3c5 0 9 4 9 9s-4 9-9 9-9-4-9-9M4 8l16 8M20 8L4 16', 0],
    heal: ['M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7V3z', 1],
    meteor: ['M17 3l4 4-9 9a4.5 4.5 0 1 1-6.4-6.4L17 3zM11 4L6 9m14 4l-5 5', 0],
    voidheart: ['M12 21l-7.5-7.8A5 5 0 0 1 12 6.5a5 5 0 0 1 7.5 6.7L12 21z', 1],
    reactor: ['M12 12m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M12 3l3 5H9l3-5zm-7.8 13.5l3-5 3 5H4.2zm15.6 0h-6l3-5 3 5z', 1],
    echo: ['M7 9a4 4 0 1 0 0 6c2.5 0 4.5-6 7-6a4 4 0 1 1 0 6c-2.5 0-4.5-6-7-6z', 0],
    battery: ['M9 3h6v2h2v15H7V5h2V3zm3 5l-2 4h4l-2 4', 0],
    hourglass: ['M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9', 0],
    cards: ['M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2 4h6m-6 4h6m-6 4h4', 0],
    book: ['M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3V5zm18 0h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7V5z', 0],
    recycle: ['M7 7l5-4 5 4M17 17l-5 4-5-4M4 12h16', 0],
    trash: ['M5 7h14M9 7V4h6v3m-8 0l1 13h8l1-13', 0],
    fangs: ['M4 6h16l-2 7-3-4-3 6-3-6-3 4-2-7z', 1],
    mirror: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 6l4-3m-4 7l6-5', 0],
    swap: ['M4 8h13l-3-3m6 11H7l3 3', 0],
    hand: ['M8 12V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v6a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4v-3a1.5 1.5 0 0 1 3 0', 0],
    apocalypse: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-2 5l4 4-4 3 3 4', 0],
    volcano: ['M3 20l5-10h8l5 10H3zm6-13c0-2 2-3 3-4 1 1 3 2 3 4', 1],
    sanctuary: ['M3 10l9-6 9 6M5 10v9m5-9v9m4-9v9m5-9v9M3 19h18', 0],
    curse: ['M12 2l8.5 15H3.5L12 2zm0 20L3.5 7h17L12 22z', 0],
    flask: ['M9 3h6v2l-1 2 4 6v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5l4-6-1-2V3z', 1],
    poison: ['M12 2.5S5.5 9.6 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.5 12 2.5zm-2 11l4 4m0-4l-4 4', 0],
    thorns: ['M4 18L18 4M7 11L4 8m7 7l3 3m1-11l-3-3m7 7l3 3', 0],
    fire: ['M12 2c.5 3.2-1.2 5.3-3 7.2-1.6 1.7-3 3.4-3 6.1A6 6 0 0 0 12 21a6 6 0 0 0 6-5.7c0-2.5-1.3-4.6-2.8-6.4-.4 1.5-1.3 2.5-2.3 2.8.4-2.8-.2-6.5-.9-9.7z', 1],
    mystery: ['M5 10l7-6 7 6v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9zm7-6v17M5 10h14', 0],
    upgrade: ['M12 3l6 6h-4v5h-4V9H6l6-6zM6 18h12v2H6v-2z', 1],
    scale: ['M12 3v17M6 7h12M6 7l-3 6h6L6 7zm12 0l-3 6h6l-3-6zM8 20h8', 0],
    scarf: ['M6 5h12l-2 6 3 9-5-3-4 4-3-9-1-7z', 1],
    relic: ['M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10z', 1]
  },
  _ID_ICON: {
    as_01:'pulse', as_02:'laser', as_03:'laser', as_04:'bullet', as_05:'hammer', as_06:'cannon', as_07:'cannon', as_08:'shockwave', as_09:'arrow', as_10:'cannon', as_11:'scythe', as_12:'gatling',
    tr_01:'mine', tr_02:'trigger', tr_03:'beartrap', tr_04:'bullet', tr_05:'beartrap', tr_06:'radar', tr_07:'jammer', tr_08:'beartrap',
    tac_01:'core', tac_02:'circuit', tac_03:'circuit', tac_04:'trigger', tac_05:'circuit', tac_06:'radar', tac_07:'tower', tac_08:'core', tac_09:'trigger', tac_10:'core',
    mov_01:'boot', mov_02:'push', mov_03:'shockwave', mov_04:'anchor', mov_05:'beartrap', mov_06:'boot', mov_07:'blackhole', mov_08:'push', mov_09:'portal', mov_10:'blackhole',
    def_01:'shield', def_02:'heal', def_03:'shield', def_04:'dome', def_05:'fortress',
    sp_01:'fire', sp_02:'meteor', sp_03:'scythe', sp_04:'voidheart', sp_05:'reactor',
    ag_01:'dome', ag_02:'dome', ag_03:'fortress', ag_04:'aegis',
    mh_01:'gatling', mh_02:'needles', mh_03:'arrow', mh_04:'gatling', mh_05:'pulse', mh_06:'meteor',
    ec_01:'echo', ec_02:'core', ec_03:'circuit', ec_04:'battery', ec_05:'tower', ec_06:'echo', ec_07:'hourglass', ec_08:'battery', ec_09:'echo', ec_10:'echo',
    dr_01:'cards', dr_02:'radar', dr_03:'cards', dr_04:'book', dr_05:'cards', dr_06:'cannon', dr_07:'jammer', dr_08:'recycle', dr_09:'cards', dr_10:'book',
    ds_01:'trash', ds_02:'mine', ds_03:'fangs', ds_04:'hammer', ds_05:'fangs', ds_06:'recycle', ds_07:'blackhole', ds_08:'shockwave', ds_09:'drill', ds_10:'apocalypse',
    sw_01:'mirror', sw_02:'swap', sw_03:'hand', sw_04:'swap', sw_05:'swap', sw_06:'portal', sw_07:'portal', sw_08:'mirror', sw_09:'portal', sw_10:'swap',
    ter_01:'volcano', ter_02:'sanctuary', ter_03:'curse', ter_04:'tower', ter_05:'core', ter_06:'volcano', ter_07:'sanctuary', ter_08:'volcano', ter_09:'curse', ter_10:'circuit', ter_11:'mine', ter_12:'core', ter_13:'sanctuary', ter_14:'volcano', ter_15:'curse', ter_16:'mine', ter_17:'recycle', ter_18:'blackhole', ter_19:'volcano', ter_20:'blackhole', ter_21:'aegis', ter_22:'volcano', ter_23:'core', ter_24:'voidheart', ter_25:'sanctuary',
    alc_01:'arrow', alc_02:'fire', alc_03:'flask', alc_04:'thorns', alc_05:'flask', alc_06:'poison', alc_07:'cannon', alc_08:'heal', alc_09:'thorns', alc_10:'poison', alc_11:'poison', alc_12:'fire', alc_13:'flask', alc_14:'thorns', alc_15:'poison', alc_16:'flask', alc_17:'flask', alc_18:'fire', alc_19:'thorns', alc_20:'flask', alc_21:'poison', alc_22:'fire', alc_23:'poison', alc_24:'heal', alc_25:'apocalypse',
    trk_01:'hand', trk_02:'mirror', trk_03:'trash', trk_04:'upgrade', trk_05:'radar', trk_06:'book', trk_07:'hand', trk_08:'mirror', trk_09:'mystery', trk_10:'battery', trk_11:'swap', trk_12:'trash', trk_13:'upgrade', trk_14:'mystery', trk_15:'fire', trk_16:'mine', trk_17:'swap', trk_18:'cards', trk_19:'book', trk_20:'hand', trk_21:'cards', trk_22:'upgrade', trk_23:'scythe', trk_24:'voidheart', trk_25:'mystery',
    omg_01:'scythe', omg_02:'shield', omg_03:'aegis', omg_04:'needles', omg_05:'fangs', omg_06:'scarf', omg_07:'orbital', omg_08:'hourglass', omg_09:'scale', omg_10:'gatling', omg_11:'reactor', omg_12:'curse', omg_13:'reactor', omg_14:'scale', omg_15:'antimatter', omg_16:'pulse', omg_17:'blackhole', omg_18:'relic', omg_19:'meteor', omg_20:'fortress', omg_21:'laser', omg_22:'relic', omg_23:'jammer', omg_24:'blade', omg_25:'apocalypse'
  },
  _EL_FALLBACK: {
    FIRE: { icon: '🔥', name: 'Hỏa', color: '#fb923c' },
    WATER: { icon: '💧', name: 'Thủy', color: '#38bdf8' },
    LIGHTNING: { icon: '⚡', name: 'Lôi', color: '#facc15' },
    WIND: { icon: '🌪️', name: 'Phong', color: '#5eead4' },
    EARTH: { icon: '🪨', name: 'Thổ', color: '#d97706' },
    ICE: { icon: '❄️', name: 'Băng', color: '#7dd3fc' },
    HOLY: { icon: '✨', name: 'Thánh', color: '#34d399' },
    SHADOW: { icon: '🌑', name: 'Ám', color: '#c084fc' },
    VOID: { icon: '🌀', name: 'Hư Vô', color: '#a855f7' },
    POISON: { icon: '☠️', name: 'Độc', color: '#4ade80' },
    TECH: { icon: '⚙️', name: 'Cơ', color: '#94a3b8' },
    ARCANE: { icon: '🔮', name: 'Bí', color: '#e879f9' }
  },
  _pickKey(c) {
    if (c?.id && this._ID_ICON[c.id]) return this._ID_ICON[c.id];
    const nm = (c?.name || '').toLowerCase();
    if (/laser|tia\s|quang/.test(nm)) return 'laser';
    if (/thiên thạch|sao băng/.test(nm)) return 'meteor';
    if (/hố đen|hố sụt|kỳ dị/.test(nm)) return 'blackhole';
    if (/đồng hồ|thời gian/.test(nm)) return 'hourglass';
    if (/lưỡi hái/.test(nm)) return 'scythe';
    if (/lửa|hỏa|thiêu/.test(nm)) return 'fire';
    if (/độc|axit|dịch/.test(nm)) return 'poison';
    if (/khiên|giáp/.test(nm)) return 'shield';
    if (/hồi|máu|suối/.test(nm)) return 'heal';
    return 'core';
  },
  _getElementInfo(c) {
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (!els.length) {
      const catMap = {
        attack: { icon: '⚔️', name: 'Công', color: '#f87171' },
        defense: { icon: '🛡️', name: 'Thủ', color: '#38bdf8' },
        activator: { icon: '⚡', name: 'Kích', color: '#facc15' },
        support: { icon: '🔧', name: 'Hỗ trợ', color: '#a78bfa' }
      };
      return catMap[c?.category] || { icon: '❖', name: 'Thẻ', color: '#94a3b8' };
    }
    const meta = window.VexSynergyRules?.META || {};
    const fbFirst = this._EL_FALLBACK[els[0]] || { icon: '❖', name: els[0], color: '#38bdf8' };
    const first = meta[els[0]] || fbFirst;
    const icon = els.map(k => (meta[k]?.icon || this._EL_FALLBACK[k]?.icon || '')).join('');
    const name = els.length > 1
      ? els.map(k => (this._EL_FALLBACK[k]?.name || meta[k]?.name || k)).join('+')
      : (this._EL_FALLBACK[els[0]]?.name || meta[els[0]]?.name || els[0]);
    return { icon: icon || fbFirst.icon, name, color: first.color || fbFirst.color };
  },
  _getTint(c) {
    const els = window.VexSynergyRules?.getElements?.(c) || [];
    if (els.length && window.VexSynergyRules?.META?.[els[0]]?.color) return window.VexSynergyRules.META[els[0]].color;
    return (typeof RARITY_META !== 'undefined' && RARITY_META[c?.rarity]?.color) || '#38bdf8';
  },
  getIcon(c) {
    const [d, isFill] = this._PATHS[this._pickKey(c)] || this._PATHS.core;
    return `<svg class="vx-svg-ico" style="color:${this._getTint(c)}" viewBox="0 0 24 24" ${isFill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`;
  },
  getSynBadge(c) {
    if (typeof eng === 'undefined' || !window.VexSynergyRules?.getReadyCombos) return '';
    const list = window.VexSynergyRules.getReadyCombos(eng, c);
    return list.length ? list[0].badge + (list.length > 1 ? ` +${list.length - 1}` : '') : '';
  },
  getStatText(c) {
    const e = c.effect || {}, tp = e.type;
    if (tp === 'MULTI_HIT') return `${e.value}×${e.hits || 3}`;
    if (['DAMAGE','PIERCE','SHATTER','DRAIN','KNOCKBACK','PULL','PULL_TERRAIN','CRUSH_COL','MIRROR_STRIKE','CONSUME_BLAST','SELF_DMG_NUKE','HIT_DRAW','ORBITAL_HIGH_HP','URANIUM_BLAST','CURSED_STATUE','SINGULARITY','EMP_STORM','INFINITY_BLADE','VEX_APOCALYPSE','DECOY_BLAST','DETONATE_TERRAIN','GAMBLE_BOX'].includes(tp)) return `${e.value} DMG`;
    if (['EXECUTE','EXECUTE_ALL'].includes(tp)) return `Kết<${e.thresh||120}`;
    if (tp === 'VIPER_FANG') return `${e.value}+${e.pct||12}%`;
    if (tp === 'PERCENT_DMG') return `${e.value}% HP`;
    if (['HAND_NUKE','VOID_LIBRARY','ENEMY_HAND_NUKE','NIGHTMARE_HAND'].includes(tp)) return `${e.value}×Bài`;
    if (['APOCALYPSE','NEEDLE_STORM'].includes(tp)) return `${e.value}×Thẻ`;
    if (tp === 'TERRAIN_NUKE') return `${e.value}×Đất`;
    if (tp === 'SHIELD_BURN') return `×${e.value} Giáp`;
    if (['SHIELD','SHIELD_HEAL','CLEANSE_SHIELD','SWAP_SHIELD','TRANSMUTE_HP','BLOOD_PACT'].includes(tp)) return `+${e.value}🛡`;
    if (['HEAL','EAT_CARDS_HEAL','HARVEST_TERRAIN','TIME_REWIND'].includes(tp)) return `+${e.value}💚`;
    if (['AEGIS','AEGIS_SHIELD','CONVERT_SHIELD_AEGIS','PHANTOM_CLOAK','IMMORTAL_RELIC','ANTIMATTER_SHIELD'].includes(tp)) return `+${e.value || 1}💎`;
    if (['BUFF_DMG','ETERNAL_CORE','UPGRADE_CARD','GOLDEN_MORPH','CORE_REACTOR'].includes(tp)) return `+${e.value}🔥`;
    if (['POISON','VENOM_SNARE','PLAGUE_SPREAD','LEECH_POISON','BLACK_PLAGUE'].includes(tp)) return `+${e.value}☠️`;
    if (tp === 'BURN') return `+${e.value}🔥`;
    if (['REGEN','PHOENIX_BREW','MUTAGEN','RANDOM_BREW'].includes(tp)) return `+${e.value}🌿`;
    if (['THORNS','THORNS_SHIELD'].includes(tp)) return `+${e.value}🌵`;
    if (tp === 'DETONATE_DOT') return 'Nổ Độc×2';
    if (['SET_TERRAIN','SANCTUARY_AEGIS','GENESIS_FIELD','CONVERT_SANCTUARY'].includes(tp)) return 'Địa hình';
    if (tp === 'PRESERVE_ZONE') return 'BấtTửBền';
    if (tp === 'RECHARGE') return `+${e.value || 1}⚡`;
    if (['DASH','TELEPORT_STEP'].includes(tp)) return `+${e.value || 1}🏃`;
    if (['DRAW','DRAW_PLAY','TRICK_DRAW','CLEAR_TERRAIN'].includes(tp)) return `+${e.value || 1}🃏`;
    if (tp === 'FILL_HAND') return 'Đầy🃏';
    if (['STEAL_CARD','CLONE_HAND','GRAND_TRICK'].includes(tp)) return 'Trộm/Sao';
    if (['MORPH_WEAK','STEAL_OWNER','SPAWN_COPY'].includes(tp)) return 'Biến đổi';
    if (['DESTROY_ONE','DESTROY_ALL','DUEL_DESTROY'].includes(tp)) return 'Phá thẻ';
    if (['SWAP_MIRROR','SHUFFLE_ZONE','DROP_ON_ENEMY','SWAP_RANDOM_BOARD','ROTATE_3x3','MIRROR_BOARD','WARP_TO_BUFF','TELEPORT_ALL','EQUALIZE_HP'].includes(tp)) return 'Đảo chỗ';
    if (['TRIGGER_CELLS','ECHO_CAST','DOUBLE_ECHO','MIMIC_ADJ'].includes(tp)) return 'Kích nổ';
    return e.value ? `${e.value}` : 'Hiệu ứng';
  },
  getRadarHtml(c) {
    const sp = isSpecialCard(c), zoneColor = sp ? '#e879f9' : '#38bdf8';
    const scope = typeof getCardScope === 'function' ? getCardScope(c) : { type: 'POSITIONAL' };
    if (scope.type === 'RANDOM') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🎲Ngẫu</span>`;
    if (scope.type === 'SELF_BUFF') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🧘Thân</span>`;
    if (scope.type === 'GLOBAL') return `<span class="scope-tag ${sp ? 'sp' : 'norm'}">🌐Toàn</span>`;
    const cells = typeof getTargetCells === 'function' ? getTargetCells(2, 2, c.pattern) : [{ x: 2, y: 2 }];
    const hitSet = new Set(cells.map(p => `${p.x},${p.y}`)), tp = c.effect?.type;
    let html = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      let bg = 'rgba(255,255,255,.1)';
      if (tp === 'MIRROR_STRIKE') bg = (x===2&&y===2) ? '#fde047' : ((x===4&&y===4) ? zoneColor : bg);
      else if (tp === 'SWAP_MIRROR') bg = (x===2&&y===2) ? '#fde047' : (((x===2&&y===1)||(x===2&&y===3)) ? zoneColor : bg);
      else if (hitSet.has(`${x},${y}`)) bg = (x===2&&y===2) ? '#ffffff' : zoneColor;
      else if (x === 2 && y === 2) bg = '#fde047';
      html += `<span style="background:${bg}"></span>`;
    }
    return `<div class="mini-radar">${html}</div>`;
  },
  renderHandCard(c, idx, isSel) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#94a3b8';
    const tint = this._getTint(c);
    const elInfo = this._getElementInfo(c);
    const trigMap = {
      ON_PLACE: ['⚡Đặt', 't-place'],
      ON_ADJACENT: ['🧲Cạnh', 't-adj'],
      ON_TURN_END: ['⏳Vòng', 't-end']
    };
    const [tLabel, tCls] = trigMap[c.trigger] || ['', ''];
    const dur = c.durability === Infinity ? '∞' : c.durability;
    const badge = this.getSynBadge(c);
    return `<div class="h-card ${isSel ? 'sel' : ''} ${sp ? 'is-sp' : ''} ${badge ? 'vx-syn-ready' : ''}" style="--c-tint:${tint};border-color:${rColor}" onclick="pick(${idx})">
      <div class="hc-head">
        <span class="hc-el" style="color:${elInfo.color}">${elInfo.icon}${elInfo.name}</span>
        ${tLabel ? `<span class="hc-trig ${tCls}">${tLabel}</span>` : ''}
      </div>
      ${badge ? `<div class="vx-syn-bar">${badge}</div>` : ''}
      <div class="hc-mid">
        <div class="hc-ico-box">${this.getIcon(c)}</div>
        <div class="hc-side">${this.getRadarHtml(c)}</div>
      </div>
      <div class="hc-name" style="color:${rColor}">${c.name}</div>
      <div class="hc-bot"><span class="hc-stat" style="color:${rColor}">${this.getStatText(c)}</span><span class="hc-meta"><b class="hc-dur">⚡${dur}</b>•T${c.priority}</span></div>
    </div>`;
  },
  renderBoardCard(c, isActivating) {
    const sp = isSpecialCard(c), rColor = (typeof RARITY_META !== 'undefined' && RARITY_META[c.rarity]?.color) || '#fff';
    const tint = this._getTint(c);
    const trigMap = { ON_PLACE: '⚡', ON_ADJACENT: '🧲', ON_TURN_END: '⏳' };
    const dur = c.durability === Infinity ? '∞' : c.durability;
    return `<div class="b-card ${isActivating ? 'activating' : ''} ${sp ? 'sp-board' : ''}" style="--c-tint:${tint};border-color:${rColor}">
      <span class="bc-trig">${trigMap[c.trigger] || ''}</span>
      <div class="bc-icon">${this.getIcon(c)}</div>
      <b style="color:${rColor}">${c.name}</b>
      <div class="bc-foot"><span>${this.getStatText(c)}</span><span>⚡${dur}</span></div>
    </div>`;
  }
};
