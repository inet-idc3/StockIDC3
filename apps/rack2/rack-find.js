// ── ไฮไลต์เครื่อง/Slot ที่เลือกจากผลค้นหา · กดย้อนกลับแล้วได้ผลค้นหาเดิม ──
(() => {
  const input = document.getElementById('q');
  const st = () => history.state || {};
  const setQ = q => { input.value = q; input.hidden = !q && input.hidden; if (q) input.hidden = false;
    document.getElementById('search-toggle')?.setAttribute('aria-expanded', String(!input.hidden)); };
  const css = document.createElement('style');
  css.textContent = `.hl-mark{outline:3px solid #f59e0b!important;outline-offset:1px;box-shadow:0 0 0 5px rgba(245,158,11,.35)!important;z-index:5}
.r3-dv.hl-mark{outline:0!important;box-shadow:none!important}.r3-dv.hl-mark .r3-fr{box-shadow:inset 0 0 0 3px #f59e0b,inset 0 0 14px rgba(245,158,11,.8)!important}
.bay-cell.hl-slot,.bay-marker.hl-slot{background:#fbbf24!important;color:#111827!important;opacity:1!important}
.bay-cell.hl-slot b{color:#111827!important}
.hl-note{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:8px 0;padding:10px 12px;border:2px solid #f59e0b;border-radius:12px;background:var(--cardsolid,#fff);color:var(--ink,#111)}
.hl-note button{border:0;background:none;color:var(--dual,#0052cc);font:inherit;cursor:pointer;white-space:nowrap}`;
  document.head.appendChild(css);

  let scrolled = '';
  const clear = () => { document.querySelectorAll('.hl-mark,.hl-slot').forEach(e => e.classList.remove('hl-mark', 'hl-slot')); document.querySelector('.hl-note')?.remove(); };
  function paint() {
    const h = st().hl;
    if (!h || input.value.trim() || location.hash !== h.hash) return;
    const r = byId[h.id];
    if (!r) return;
    const i = r.dv.findIndex(v => h.dev ? v[7] === h.dev : v[2] === h.name && snTxt(v) === h.sn);
    const main = document.getElementById('m');
    if (i < 0) return;
    const devs = main.querySelectorAll('.ub .dv[data-i="' + i + '"], .r3-dv[data-i="' + i + '"]');
    devs.forEach(d => {
      d.classList.add('hl-mark');
      if (h.slot >= 0) d.querySelectorAll('.bay-cell, .bay-marker')[h.slot]?.classList.add('hl-slot');
    });
    const row = main.querySelectorAll('#dl .dr');
    row.forEach(el => { const m = el.querySelector('[data-m]'); if (m ? m.dataset.m === h.dev : el.querySelector('b')?.textContent === h.name && (!h.sn || el.textContent.includes(h.sn))) el.classList.add('hl-mark'); });
    if (!main.querySelector('.hl-note') && main.querySelector('.ub, #dl')) {
      const n = document.createElement('div');
      n.className = 'hl-note';
      n.innerHTML = '<span></span><button type="button">ล้างไฮไลต์</button>';
      n.firstChild.textContent = 'ผลค้นหา: ' + h.name + (h.slot >= 0 ? ' · Slot ' + (h.slot + 1) + ' · ' + h.label : h.sn ? ' · S/N: ' + h.sn : '');
      n.lastChild.onclick = () => { history.replaceState({ ...st(), hl: null }, ''); clear(); };
      main.prepend(n);
    }
    const key = h.stamp + '';
    if (scrolled !== key && (devs.length || row.length)) {
      scrolled = key;
      setTimeout(() => main.querySelector('.hl-mark')?.scrollIntoView({ block: 'center' }), 450);
    }
  }
  new MutationObserver(paint).observe(document.getElementById('m'), { childList: true, subtree: true });

  // เลือกผลค้นหา
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[data-di]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const hash = a.getAttribute('href'), id = decodeURIComponent(hash.slice(6)), v = byId[id]?.dv[a.dataset.di];
    if (!v) return;
    e.preventDefault(); e.stopPropagation();
    const q = input.value.trim().toLowerCase();
    const direct = v[2].toLowerCase().includes(q) || snTxt(v).toLowerCase().includes(q);
    const slot = direct ? -1 : (v.bays?.slots.findIndex(s => s && s[1].toLowerCase().includes(q)) ?? -1);
    const hl = { id, hash, dev: v[7] || '', name: v[2], sn: snTxt(v), slot, label: slot >= 0 ? v.bays.slots[slot][1] : '', stamp: Date.now() };
    history.replaceState({ ...st(), q: input.value }, '');   // หน้าปัจจุบัน = ผลค้นหา
    clr(); fwd = 1;
    if (location.hash === hash) { history.pushState({ hl, fromSearch: true }, '', hash); render(); }
    else {
      addEventListener('hashchange', () => { history.replaceState({ hl, fromSearch: true }, ''); clear(); paint(); }, { once: true });
      location.hash = hash;
    }
  }, true);

  // ปุ่มกลับในแอป: ถ้ามาจากผลค้นหา ให้กลับไปผลค้นหา
  document.addEventListener('click', e => {
    if (!st().fromSearch || !e.target.closest?.('#hd-back, #m > a.back')) return;
    e.preventDefault(); e.stopImmediatePropagation(); history.back();
  }, true);

  addEventListener('popstate', () => {
    setQ(st().q || '');
    // ถ้า hash เปลี่ยน ตัว hashchange จะ render เอง
    if ((location.hash.slice(1) || 'dash') === lastH) render();
  });
  const dropQ = () => { if (st().q) history.replaceState({ ...st(), q: '' }, ''); };
  input.addEventListener('input', dropQ);
  input.addEventListener('keydown', e => { if (e.key === 'Escape') dropQ(); });
  document.addEventListener('click', e => { if (e.target.closest?.('#search-toggle') && input.hidden) dropQ(); });
})();
