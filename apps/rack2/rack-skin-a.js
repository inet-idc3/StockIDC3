/* rack-skin-a.js — สกินแบบ A: ธีมสว่าง · มือถือเมนูล่าง · คอมเมนูซ้าย · วงกลม Row
 * ปิดชั่วคราว: เติม ?skin=old ต่อท้าย URL · ปิดถาวร: ลบ <script> ของไฟล์นี้ใน index.html */
(() => {
'use strict';
if (new URLSearchParams(location.search).get('skin') === 'old') return;
const root = document.documentElement;
root.classList.add('skin-a');
/* สีแบบ A (ขาวอมฟ้า) · เติม ?color=cream เพื่อใช้สีครีมทองเดิมของแอป */
if (new URLSearchParams(location.search).get('color') !== 'cream') {
  const blue = () => { if (root.dataset.skin === 'soft') delete root.dataset.skin; };
  blue();
  new MutationObserver(blue).observe(root, { attributes: true, attributeFilter: ['data-skin'] });
}

/* สลับโหมดสว่าง/มืด (บันทึกไว้ใน localStorage) — ค่าเริ่มต้นคือ light */
const THEME_KEY = 'skaTheme_v1';
const getTheme = () => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (_) { return 'light'; } };
const applyMediaTheme = mode => {
  const isDark = mode === 'dark';
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  [...document.styleSheets].forEach(sh => {
    let rules; try { rules = sh.cssRules; } catch (e) { return; }
    [...rules].forEach(r => {
      if (!r.media) return;
      const t = r.media.mediaText;
      if (r.media.__orig == null && /prefers-color-scheme/.test(t)) r.media.__orig = t;
      const orig = r.media.__orig || t;
      if (/prefers-color-scheme:\s*light/.test(orig)) r.media.mediaText = isDark ? 'not all' : 'all';
      else if (/prefers-color-scheme:\s*dark/.test(orig)) r.media.mediaText = isDark ? 'all' : 'not all';
    });
  });
};
const light = () => applyMediaTheme(getTheme());
window.SkaTheme = {
  get: getTheme,
  set(mode) { try { localStorage.setItem(THEME_KEY, mode); } catch (_) { } applyMediaTheme(mode); window.dispatchEvent(new CustomEvent('ska-theme', { detail: mode })); },
  toggle() { this.set(getTheme() === 'dark' ? 'light' : 'dark'); }
};

const st = document.createElement('style');
st.textContent = `
.skin-a{color-scheme:light}
.ska-rows{display:flex;gap:12px;overflow-x:auto;padding:10px 12px 2px;max-width:1240px;margin:0 auto}
.ska-rows:empty{display:none}
.ska-rows button{flex:none;width:58px;height:58px;border-radius:50%;border:3px solid var(--dual);background:var(--cardsolid);color:var(--ink);font:600 13px inherit;cursor:pointer}
.ska-rows button.yl{border-color:var(--yl)}.ska-rows button.rd{border-color:var(--rd);box-shadow:0 0 12px var(--rdf)}
@media(max-width:1099px){
 html.skin-a header{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--cardsolid)}
 html.skin-a header nav{position:fixed!important;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:auto!important;max-width:560px!important;margin:0 auto!important;background:var(--cardsolid);z-index:20}
 html.skin-a body{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}
}
@media(min-width:1100px){
 html.skin-a body{padding-left:232px}
 html.skin-a body header{position:fixed!important;top:0;bottom:0;left:0;right:auto;width:232px;display:flex!important;flex-direction:column;align-items:stretch;gap:12px;padding:16px 12px!important;overflow-y:auto;border-right:1px solid var(--line);border-bottom:0}
 html.skin-a header h1{margin:0;font-size:15px}
 html.skin-a header nav{display:flex!important;flex:none;flex-direction:column;gap:4px;width:100%!important;max-width:none!important;margin:0!important}
 html.skin-a header nav .ind{display:none}
 html.skin-a header nav a{flex:none;flex-direction:row!important;justify-content:flex-start!important;gap:10px;min-height:46px;padding:0 14px!important;font-size:14px!important;border-radius:16px}
 html.skin-a header nav a.on{background:linear-gradient(160deg,#6c9fff,#2f5fdc)}
 html.skin-a header .utility{flex:none}
}`;
document.head.appendChild(st);
light();
new MutationObserver(light).observe(document.head, { childList: true });
addEventListener('load', light);

/* วงกลม Row: สร้างจากแถวจริงที่แสดงอยู่ แตะเพื่อเลื่อนไปที่แถวนั้น */
const main = document.querySelector('main');
if (!main) return;
const bar = document.createElement('div');
bar.className = 'ska-rows';
main.before(bar);
let sig = '';
const draw = () => {
  const rows = [...main.querySelectorAll('.rowh')].map(h => {
    const b = h.querySelector('b'), box = h.parentElement.classList.contains('pwr-col') ? h.parentElement : null;
    const name = ((b && b.firstChild && b.firstChild.textContent) || h.textContent).trim();
    const lv = box && box.querySelector('.pwr-s.rd,.pwr-s.bl') ? 'rd' : box && box.querySelector('.pwr-s.yl') ? 'yl' : '';
    return { h, name, lv };
  });
  const next = JSON.stringify(rows.map(r => [r.name, r.lv]));
  const same = next === sig; sig = next;
  if (!same) bar.replaceChildren(...rows.map(r => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = r.name.replace(/^Row\s*/i, ''); btn.className = r.lv;
    btn.setAttribute('aria-label', 'ไปที่ ' + r.name + (r.lv === 'rd' ? ' (โหลดเกิน)' : r.lv === 'yl' ? ' (ใกล้เต็ม)' : ''));
    return btn;
  }));
  [...bar.children].forEach((btn, i) => btn.onclick = () => {
    const top = rows[i].h.getBoundingClientRect().top + scrollY;
    const hd = innerWidth < 1100 ? document.querySelector('header').offsetHeight : 0;
    scrollTo({ top: top - hd - 8, behavior: 'smooth' });
  });
};
new MutationObserver(draw).observe(main, { childList: true, subtree: true });
draw();
})();

/* เครื่องมือในแถบซ้าย (จอคอม): เป็นทางลัดไปกดปุ่มเดิมของแอป จึงทำงานเหมือนของเดิมทุกอย่าง */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const head = document.querySelector('header'), nav = head && head.querySelector('nav');
if (!nav) return;
const st = document.createElement('style');
st.textContent = `.ska-tools{display:none}
@media(min-width:1100px){.skin-a header .ska-tools{display:flex;flex-direction:column;gap:4px;flex:none}
.ska-tools small{color:var(--mut);font-size:12px;margin:8px 6px 2px}
.ska-tools button{min-height:42px;text-align:left;padding:0 14px;border-radius:14px;border:1px solid var(--line);background:var(--cardsolid);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
.ska-tools button:hover{border-color:var(--dual);color:var(--dual)}}`;
document.head.appendChild(st);
const box = document.createElement('div');
box.className = 'ska-tools';
let timer;
/* เปิดหน้าที่มีปุ่มนั้นก่อน (ถ้ายังไม่อยู่) แล้วค่อยกด */
const press = (hash, sel) => {
  clearInterval(timer);
  const hit = () => { const el = document.querySelector('main ' + sel); if (el) { el.click(); el.scrollIntoView({ block: 'nearest' }); } return !!el; };
  if (hit() || !sel) return;
  location.hash = hash;
  let n = 0;
  timer = setInterval(() => { if (hit() || ++n > 30) clearInterval(timer); }, 100);
};
const add = (title, items) => {
  const h = document.createElement('small'); h.textContent = title; box.append(h);
  items.forEach(([label, run]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = run; box.append(b); });
};
add('ผังห้อง', [
  ['Layout ผังห้อง', () => { location.hash = 'hall/plan'; }],
  ['โหมดปกติ', () => press('hall/plan', '[data-pm="n"]')],
  ['โหมดไฟฟ้า', () => press('hall/plan', '[data-pm="p"]')],
  ['ลูกค้า / พื้นที่ว่าง', () => press('hall/plan', '[data-pm="cust"]')]
]);
add('เครื่องมือ', [
  ['เปิด/ปิด Hall 3D', () => {
    if (document.querySelector('main #h3b')) return press('dash', '#h3b');
    location.hash = 'dash';   /* มาจากหน้าอื่น: พาไปดู ถ้าปิดอยู่จึงเปิด (ไม่สลับเป็นปิด) */
    setTimeout(() => { const b = document.querySelector('main #h3b'); if (b && !b.classList.contains('on')) b.click(); }, 150);
  }],
  ['Export หลาย Rack', () => press('dash', '.rx-b')]
]);
nav.after(box);
})();

/* การ์ดผู้ใช้ล่างสุดของแถบซ้าย (จอคอม): ชื่อ สิทธิ์ รูปวงกลม รีเฟรช ออกจากระบบ
 * รูปพนักงานมาจาก public/images/<รหัสพนักงาน>.webp ของ Portal ถ้าไม่มีรูปจะแสดงอักษรย่อ */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const head = document.querySelector('header'), sy = document.querySelector('#sy');
if (!head || !sy) return;
const nav = head.querySelector('#nav') || head.querySelector('nav');
const isP2 = /\/rack2\//.test(location.pathname) || /Phase\s*2/i.test(document.title);
const phaseLbl = isP2 ? 'PHASE 2' : 'PHASE 1';

const st = document.createElement('style');
st.textContent = `.ska-user,.ska-brand,.ska-av-pop,.nav-av,.ska-ctrl-row{display:none}
@media(max-width:1099px){
  /* ซ่อนชื่อผู้ดูแลและปุ่มซ้ำบนบาร์ด้านบน */
  .skin-a header .utility .sn,.skin-a header .utility .sync-time,.skin-a header .utility #syb,.skin-a header .utility #syo{display:none!important}
  .skin-a header #pt-ph{display:none!important}
  /* โลโก้ INET IDC-3 (ใช้คลาส ska-* ทั้งหมดเพื่อไม่ให้ชนกับ .bt / .ac ของแอป) */
  html.skin-a header .ska-brand{order:2;display:inline-flex!important;align-items:center;gap:8px;padding:0!important;margin:0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;flex:none;white-space:nowrap;line-height:1}
  html.skin-a header .ska-brand .ska-em{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:#081a38;box-shadow:0 3px 10px -4px rgba(8,26,56,.4);flex:none}
  html.skin-a header .ska-brand .ska-em svg{width:20px;height:20px;display:block}
  html.skin-a header .ska-brand .ska-wm{all:unset;display:inline-flex;align-items:baseline;font:800 14.5px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.3px;color:#081a38;background:none;border:0;padding:0;margin:0;box-shadow:none}
  html.skin-a header .ska-brand .ska-lt{all:unset;font-weight:500;color:#1e355e;margin-left:4.5px;background:none;border:0;padding:0}
  html.skin-a header .ska-brand .ska-num{all:unset;font-weight:800;color:#00a8ba;background:none;border:0;padding:0}
  html.skin-a header .ska-brand .ska-ph{font:700 9.5px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.45px;padding:4px 7px;border-radius:99px;background:#e6f9fb;border:1px solid #00bfd1;color:#081a38;white-space:nowrap}
  /* ปุ่มสลับโหมดมืด/สว่างบนมือถือ */
  html.skin-a header .ska-th-btn{order:3;margin-left:auto;width:34px;height:34px;padding:0;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-size:15px;display:grid;place-items:center;cursor:pointer;flex:none;touch-action:manipulation}
  html.skin-a header:not(:has(#q:not([hidden]))) h1{margin-left:0!important}
  /* Dark mode polish */
  html.skin-a[data-theme=dark] header .ska-brand .ska-em{background:#0f274d;box-shadow:0 0 0 1px rgba(56,189,248,.35),0 4px 12px -4px rgba(0,196,212,.45)}
  html.skin-a[data-theme=dark] header .ska-brand .ska-wm{color:#f1f5f9}
  html.skin-a[data-theme=dark] header .ska-brand .ska-lt{color:#cbd5e1}
  html.skin-a[data-theme=dark] header .ska-brand .ska-num{color:#22d3ee}
  html.skin-a[data-theme=dark] header .ska-brand .ska-ph{background:rgba(34,211,238,.14);border-color:rgba(34,211,238,.5);color:#cffafe}
  /* ซ่อนกล่อง utility บนมือถือเมื่อไม่ได้เปิดช่องค้นหา */
  html.skin-a header:not(:has(#q:not([hidden]))) .utility{display:none!important}
  html.skin-a header:not(:has(#q:not([hidden]))) h1{margin-left:auto}
  /* บาร์แทบล่าง: 4 แทบ + รูปพนักงาน (ไม่มีชื่อ) */
  html.skin-a header nav{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr)) 46px;align-items:center}
  html.skin-a header nav .ind{width:calc((100% - 10px - 46px)/4)}
  html.skin-a header nav .nav-av{grid-column:5;justify-self:center;position:relative;z-index:2;display:grid;place-items:center;width:38px;height:38px;padding:0;margin-left:2px;border-radius:50%;border:2px solid var(--dual);background:var(--dualbg) center 15%/cover no-repeat;color:var(--dual);font:700 12.5px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 10px -4px rgba(0,0,0,.3);touch-action:manipulation;-webkit-appearance:none;appearance:none;transition:transform .15s,box-shadow .2s}
  html.skin-a header nav .nav-av:active{transform:scale(.92)}
  html.skin-a header nav .nav-av.open{box-shadow:0 0 0 3px var(--dualbg)}
  html.skin-a header nav .nav-av[hidden]{display:none!important}
  /* ป๊อปอัปข้อมูลผู้ดูแลเมื่อแตะรูปพนักงาน */
  html.skin-a .ska-av-pop{position:fixed;right:12px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:60;width:min(264px,calc(100vw - 24px));padding:12px;border-radius:18px;background:var(--cardsolid);border:1px solid var(--line);box-shadow:0 18px 40px -12px rgba(0,6,28,.45);display:none;flex-direction:column;gap:10px}
  html.skin-a .ska-av-pop.open{display:flex}
  html.skin-a .ska-av-pop .who{display:flex;align-items:center;gap:10px;min-width:0}
  html.skin-a .ska-av-pop .av{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--dual);background:var(--dualbg) center 15%/cover no-repeat;color:var(--dual);display:grid;place-items:center;font-weight:700;font-size:15px}
  html.skin-a .ska-av-pop .nm{font-weight:600;font-size:14px;color:var(--ink);line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  html.skin-a .ska-av-pop .rl{font-size:12px;color:var(--mut)}
  html.skin-a .ska-av-pop .tm{font-size:11.5px;color:var(--mut);padding:6px 8px;border-radius:10px;background:var(--card2);border:1px solid var(--line)}
  html.skin-a .ska-av-pop .acts{display:flex;gap:6px}
  html.skin-a .ska-av-pop .acts button{flex:1;min-height:36px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:12.5px;font-weight:500;cursor:pointer}
  html.skin-a .ska-av-pop .acts .out{color:var(--rd)}
}
@media(max-width:380px){
  html.skin-a header .ska-brand{gap:6px}
  html.skin-a header .ska-brand .ska-em{width:25px;height:25px;border-radius:7px}
  html.skin-a header .ska-brand .ska-em svg{width:18px;height:18px}
  html.skin-a header .ska-brand .ska-wm{font-size:12.5px}
  html.skin-a header .ska-brand .ska-ph{font-size:8.5px;padding:3px 5.5px}
  html.skin-a header .ska-th-btn{width:32px;height:32px;font-size:14px}
}
@media(min-width:1100px){
  .skin-a header .ska-user{display:flex;flex-direction:column;gap:8px;flex:none;margin-top:auto;position:sticky;bottom:-16px;z-index:5;padding:10px;border:1px solid var(--line);border-radius:18px;background:var(--cardsolid);box-shadow:0 -8px 20px -14px var(--sh)}
  .skin-a header .ska-user[hidden]{display:none}
  .ska-user .who{display:flex;align-items:center;gap:10px;min-width:0}
  .ska-user .av{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid var(--dual);background:var(--dualbg) center/cover;color:var(--dual);display:grid;place-items:center;font-weight:600;font-size:17px;background-position:center 15%}
  .ska-user .nm{min-width:0;font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ska-user .rl{font-size:12px;color:var(--mut)}
  .ska-user .acts{display:flex;gap:6px}
  .ska-user .acts button{flex:1;min-height:36px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:12.5px;cursor:pointer}
  .ska-user .acts .out{color:var(--rd)}
  .skin-a header .utility .sn,.skin-a header .utility #syb,.skin-a header .utility #syo{display:none}
  .skin-a header .ska-tools button{min-height:36px}
}`;
document.head.appendChild(st);

/* ตราสัญลักษณ์บริษัทบนบาร์ด้านบน (มือถือ) */
const brand = document.createElement('div');
brand.className = 'ska-brand';
brand.setAttribute('aria-label', 'INET IDC-3 ' + phaseLbl);
brand.innerHTML = `<span class="ska-em" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3.5" width="18" height="4.8" rx="1.6" fill="#eef6ff"/><rect x="3" y="9.6" width="18" height="4.8" rx="1.6" fill="#eef6ff"/><rect x="3" y="15.7" width="18" height="4.8" rx="1.6" fill="#eef6ff"/><circle cx="6.2" cy="5.9" r="1.25" fill="#00c4d4"/><circle cx="6.2" cy="12" r="1.25" fill="#00c4d4"/><circle cx="6.2" cy="18.1" r="1.25" fill="#00c4d4"/><rect x="12.2" y="5.2" width="6.2" height="1.4" rx=".7" fill="#00b6c7"/><rect x="12.2" y="11.3" width="6.2" height="1.4" rx=".7" fill="#00b6c7"/><rect x="12.2" y="17.4" width="6.2" height="1.4" rx=".7" fill="#00b6c7"/></svg></span><span class="ska-wm">INET<span class="ska-lt">IDC-</span><span class="ska-num">3</span></span><span class="ska-ph">${phaseLbl}</span>`;
head.append(brand);

/* ปุ่มสลับโหมดสว่าง / มืด */
const thBtn = document.createElement('button');
thBtn.type = 'button';
thBtn.className = 'ska-th-btn';
const syncThBtn = () => {
  const dark = window.SkaTheme && window.SkaTheme.get() === 'dark';
  const desk = innerWidth >= 1100;
  thBtn.textContent = desk ? (dark ? '☀ โหมดสว่าง' : '☾ โหมดมืด') : (dark ? '☀' : '☾');
  thBtn.title = dark ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด';
  thBtn.setAttribute('aria-label', thBtn.title);
};
thBtn.onclick = () => { window.SkaTheme && window.SkaTheme.toggle(); syncThBtn(); };
addEventListener('ska-theme', syncThBtn);
addEventListener('resize', syncThBtn);
const ctrlRow = document.createElement('div');
ctrlRow.className = 'ska-ctrl-row';
const h1El = head.querySelector('h1');
const placeCtrl = () => {
  if (innerWidth >= 1100) {
    if (!ctrlRow.isConnected) head.append(ctrlRow);
    if (thBtn.parentNode !== ctrlRow) ctrlRow.append(thBtn);
    if (h1El && h1El.parentNode !== ctrlRow) ctrlRow.append(h1El);
  } else {
    if (thBtn.parentNode !== head) head.append(thBtn);
    if (h1El && h1El.parentNode !== head) head.append(h1El);
    if (ctrlRow.isConnected) ctrlRow.remove();
  }
  syncThBtn();
};
addEventListener('resize', placeCtrl);
placeCtrl();

const card = document.createElement('div');
card.className = 'ska-user';
card.innerHTML = '<div class="who"><div class="av" aria-hidden="true"></div><div style="min-width:0"><div class="nm"></div><div class="rl"></div></div></div><div class="acts"><button type="button" class="ref">รีเฟรช</button><button type="button" class="out">ออกจากระบบ</button></div>';
head.append(card);
const $c = s => card.querySelector(s), av = $c('.av');

/* ปุ่มรูปพนักงานในบาร์แทบล่าง (มือถือ) + ป๊อปอัป */
const navAv = document.createElement('button');
navAv.type = 'button';
navAv.className = 'nav-av';
navAv.setAttribute('aria-label', 'ผู้ดูแลระบบ');
navAv.setAttribute('aria-expanded', 'false');
if (nav) nav.append(navAv);

const pop = document.createElement('div');
pop.className = 'ska-av-pop';
pop.innerHTML = '<div class="who"><div class="av" aria-hidden="true"></div><div style="min-width:0"><div class="nm"></div><div class="rl"></div></div></div><div class="tm" hidden></div><div class="acts"><button type="button" class="ref">รีเฟรช</button><button type="button" class="out">ออกจากระบบ</button></div>';
document.body.append(pop);
const $p = s => pop.querySelector(s), pav = $p('.av');
const closePop = () => { pop.classList.remove('open'); navAv.classList.remove('open'); navAv.setAttribute('aria-expanded', 'false'); };
navAv.onclick = e => {
  e.stopPropagation();
  const open = !pop.classList.contains('open');
  pop.classList.toggle('open', open);
  navAv.classList.toggle('open', open);
  navAv.setAttribute('aria-expanded', String(open));
};
document.addEventListener('click', e => { if (!pop.contains(e.target) && e.target !== navAv) closePop(); });
addEventListener('hashchange', closePop);

/* รหัสพนักงานอยู่ใน token ของ session (ช่อง e) */
const empId = () => {
  for (const k of ['idc3_session_v4', 'idc3_rack_session_v1', 'idc3_rack2_session_v1']) {
    try {
      const t = JSON.parse(sessionStorage.getItem(k)).token.split('.')[1];
      const e = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))).e;
      if (e) return String(e).toUpperCase();
    } catch (err) { /* ไม่มี session นี้ */ }
  }
  return '';
};
const found = {};
const loadPhoto = id => {
  if (!id || id in found) return;
  found[id] = '';
  const img = new Image();
  img.onload = () => { found[id] = img.src; draw(); };
  img.src = '../../images/' + encodeURIComponent(id) + '.webp';
};
const draw = () => {
  const sn = sy.querySelector('.sn');
  card.hidden = !sn;
  navAv.hidden = !sn;
  if (!sn) { closePop(); return; }
  const [name, role] = sn.textContent.split(' · ');
  const id = empId(); loadPhoto(id);
  const p = found[id];
  const ini = name.trim().split(/\s+/).slice(0, 2).map(w => w.replace(/^[เแโใไ]/, '').charAt(0)).join('').toUpperCase();
  const bg = p ? 'url("' + p + '")' : '';
  const txt = p ? '' : ini;
  $c('.nm').textContent = name; $c('.nm').title = name; $c('.rl').textContent = role || '';
  av.style.backgroundImage = bg; av.textContent = txt;
  $p('.nm').textContent = name; $p('.rl').textContent = role || '';
  pav.style.backgroundImage = bg; pav.textContent = txt;
  navAv.style.backgroundImage = bg; navAv.textContent = txt; navAv.title = name;
  const stEl = sy.querySelector('.sync-time');
  const tmEl = $p('.tm');
  if (stEl && stEl.textContent.trim()) { tmEl.hidden = false; tmEl.textContent = 'อัปเดตล่าสุด: ' + stEl.textContent.trim(); }
  else { tmEl.hidden = true; }
  /* เข้าผ่าน Portal จะไม่มีปุ่มออกจากระบบในหน้านี้ (ออกที่ Portal) */
  const noOut = !sy.querySelector('#syo');
  $c('.out').hidden = noOut;
  $p('.out').hidden = noOut;
};
$c('.ref').onclick = $p('.ref').onclick = () => { closePop(); sy.querySelector('#syb')?.click(); };
$c('.out').onclick = $p('.out').onclick = () => { closePop(); sy.querySelector('#syo')?.click(); };
new MutationObserver(draw).observe(sy, { childList: true, subtree: true });
draw();
})();

/* กรอบเดียว (จอคอม) · ปุ่ม AI กลับมา · ซ่อนปุ่มในหน้าที่ซ้ำกับแถบซ้าย */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const main = document.querySelector('main'), tools = document.querySelector('.ska-tools');
if (!main || !tools) return;
const st = document.createElement('style');
const H = 'html.skin-a body header';
st.textContent = `@media(min-width:1100px){
html.skin-a body{padding-left:268px}
${H}{top:10px;bottom:10px;left:10px;width:248px;gap:6px;padding:12px!important;border:1px solid var(--line);border-radius:22px;background:var(--cardsolid);box-shadow:0 14px 34px -18px var(--sh)}
${H}>*{flex:none;order:5}
/* ซ่อนปุ่ม Back ซ้ำบนจอคอมเมื่อฝังอยู่ใน Portal (ใช้ปุ่มกลับของ Portal แทน) */
${H} #pt-back{display:none!important}
${H} #hd-back{order:0;width:100%;height:32px;font-size:13px;border:1px solid var(--line);border-radius:10px;justify-content:center}
${H} #pt-ph{display:none!important}
/* โลโก้บริษัทด้านบนซ้ายสไตล์ KINORA */
${H} .ska-brand{order:0;display:flex!important;align-items:center;gap:9px;padding:6px 4px 10px!important;margin:0 0 2px!important;background:transparent!important;border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;white-space:nowrap;width:100%}
${H} .ska-brand .ska-em{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:#081a38;box-shadow:0 4px 12px -4px rgba(8,26,56,.45);flex:none}
${H} .ska-brand .ska-em svg{width:22px;height:22px;display:block}
${H} .ska-brand .ska-wm{all:unset;display:inline-flex;align-items:baseline;font:800 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.3px;color:var(--ink)}
${H} .ska-brand .ska-lt{all:unset;font-weight:500;color:var(--mut);margin-left:4.5px}
${H} .ska-brand .ska-num{all:unset;font-weight:800;color:#00a8ba}
${H} .ska-brand .ska-ph{margin-left:auto;font:700 9px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.45px;padding:4px 6.5px;border-radius:99px;background:#e6f9fb;border:1px solid #00bfd1;color:#081a38}
/* แถวควบคุมกระชับใต้โลโก้: ปุ่มสลับโหมดมืด/สว่าง + ปุ่มไฟ ในแถวเดียวกัน (ไม่เหลือแถวโล่ง) */
${H} .ska-ctrl-row{order:1;display:flex;align-items:center;gap:6px;width:100%;margin:4px 0 2px}
${H} .ska-ctrl-row .ska-th-btn{flex:1;display:flex!important;align-items:center;justify-content:center;gap:6px;height:36px;margin:0;border-radius:11px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font:600 12.5px/1 "IBM Plex Sans Thai",system-ui,sans-serif;cursor:pointer;transition:background .2s}
${H} .ska-ctrl-row .ska-th-btn:hover{background:var(--dualbg)}
${H} .ska-ctrl-row h1{flex:none;margin:0!important;display:flex!important;align-items:center;min-height:0}
${H} .ska-ctrl-row h1>i,${H} .ska-ctrl-row h1>.identity{display:none!important}
${H} .ska-ctrl-row h1 #rpw-btn{margin:0!important;width:36px!important;height:36px!important;border-radius:11px!important}
${H} .ska-th-btn{order:1;display:flex!important;align-items:center;justify-content:center;gap:6px;width:100%;height:36px;margin:4px 0 2px;border-radius:11px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font:600 12.5px/1 "IBM Plex Sans Thai",system-ui,sans-serif;cursor:pointer;transition:background .2s}
${H} .ska-th-btn:hover{background:var(--dualbg)}
${H} h1{order:1;display:flex!important;align-items:center;justify-content:flex-end;margin:0!important;min-height:0}
${H} h1>i,${H} h1>.identity{display:none!important}
${H} .utility{order:2;margin:0 0 2px}
${H} .utility:not(:has(#q:not([hidden]))) #sy{margin:0;padding:0 4px}
/* Dark mode overrides for KINORA-style sleek obsidian look */
html.skin-a[data-theme=dark]{color-scheme:dark;--bg1:#090d16;--bg2:#0e1525;--ink:#e5ecf7;--mut:#8fa0bd;--line:rgba(255,255,255,.09);--hi:rgba(255,255,255,.06);--card:#121a28;--card2:#0e1420;--cardsolid:#111827;--dual:#38bdf8;--dualbg:rgba(56,189,248,.16);--hdbg:rgba(13,19,31,.88);--navbg:rgba(17,24,39,.92);--sh:rgba(0,0,0,.55);--emp:rgba(255,255,255,.08)}
html.skin-a[data-theme=dark] body{background:#090d16;color:var(--ink)}
html.skin-a[data-theme=dark] body::before{background:radial-gradient(600px 420px at 85% -5%,rgba(14,165,233,.14),transparent 70%),radial-gradient(500px 460px at -10% 45%,rgba(34,211,238,.08),transparent 70%),linear-gradient(180deg,#0b1120,#090d16 70%)}
html.skin-a[data-theme=dark] header{background:#0f1623!important;border-color:rgba(255,255,255,.09)!important}
html.skin-a[data-theme=dark] header .ska-brand .ska-em{background:#0b2347;box-shadow:0 0 0 1px rgba(34,211,238,.4),0 4px 14px -4px rgba(0,196,212,.45)}
html.skin-a[data-theme=dark] header .ska-brand .ska-wm{color:#f1f5f9}
html.skin-a[data-theme=dark] header .ska-brand .ska-lt{color:#94a3b8}
html.skin-a[data-theme=dark] header .ska-brand .ska-num{color:#22d3ee}
html.skin-a[data-theme=dark] header .ska-brand .ska-ph{background:rgba(34,211,238,.14);border-color:rgba(34,211,238,.45);color:#cffafe}
html.skin-a[data-theme=dark] header nav a.on{background:linear-gradient(135deg,#0891b2,#2563eb)!important;color:#fff!important}
html.skin-a[data-theme=dark] header .ska-tools button{color:#cbd5e1}
html.skin-a[data-theme=dark] header .ska-tools button:hover{background:rgba(56,189,248,.12);color:#fff}
html.skin-a[data-theme=dark] .ska-av-pop{background:#111827;border-color:rgba(255,255,255,.12)}
${H} nav{order:3;gap:0;padding:0;border:0;background:none;box-shadow:none}
${H} nav a{min-height:36px;border-radius:12px}
${H} #pt-ai{order:4;flex-direction:row;justify-content:flex-start;gap:10px;width:100%;height:38px;padding:0 14px;border-radius:12px;font-size:14px}
${H} .ska-tools{flex:1 1 0;min-height:90px;overflow-y:auto;gap:0;border-top:1px solid var(--line)}
${H} .ska-tools small{margin:6px 6px 0}
${H} .ska-tools button{flex:none;min-height:34px;border:0;border-radius:12px;background:none}
${H} .ska-tools button:hover{background:var(--dualbg)}
${H} .ska-tools button.on{background:var(--dualbg);color:var(--dual);font-weight:600}
${H} .ska-user{order:6;position:static;margin:0;padding:10px 0 0;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none;background:none}
${H} .ska-user .who{align-items:center}
${H} .ska-user .av{width:48px;height:48px}
${H} .ska-user .who>div:last-child{flex:1}
${H} .ska-user .nm{white-space:normal;overflow-wrap:anywhere;line-height:1.3;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
${H} h1{display:flex!important;align-items:center;gap:8px;justify-content:flex-end}
${H} h1 i,${H} h1 .identity{display:none!important}
main .ska-dup{display:none!important}
}`;
document.head.appendChild(st);
const btns = [...tools.querySelectorAll('button')];
const by = label => btns.find(b => b.textContent === label);
const sync = () => {
  main.querySelectorAll('.layout-entry').forEach(el => el.classList.add('ska-dup'));
  main.querySelectorAll('[data-pm]').forEach(a => a.parentElement.classList.add('ska-dup'));
  main.querySelectorAll('button.rx-b').forEach(b => {
    if (b.textContent.includes('หลาย Rack')) (b.parentElement.children.length === 1 ? b.parentElement : b).classList.add('ska-dup');
  });
  /* แสดงในแถบซ้ายว่าตอนนี้เปิดอะไรอยู่ แทนปุ่มเดิมที่ซ่อนไป */
  const mode = main.querySelector('[data-pm].on')?.dataset.pm;
  by('โหมดปกติ').classList.toggle('on', mode === 'n');
  by('โหมดไฟฟ้า').classList.toggle('on', mode === 'p');
  by('ลูกค้า / พื้นที่ว่าง').classList.toggle('on', mode === 'cust');
  by('Layout ผังห้อง').classList.toggle('on', location.hash === '#hall/plan');
  by('เปิด/ปิด Hall 3D').classList.toggle('on', main.querySelector('#h3b')?.getAttribute('aria-checked') === 'true');
};
new MutationObserver(sync).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked'] });
addEventListener('hashchange', sync);
sync();
})();

/* สีผังโหมดปกติให้สดใส · ปุ่ม Hall 3D สีเขียวเมื่อเปิด · มือถือ: เลื่อนลงซ่อนเมนู เลื่อนขึ้นเมนูกลับมา */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const root = document.documentElement, head = document.querySelector('header');
const st = document.createElement('style');
st.textContent = `
.skin-a .fc.g,.skin-a .t.g{background:#14d684;color:#03301d}
.skin-a .fc.y,.skin-a .t.y{background:#ffca1a;color:#3d2a00}
.skin-a .fc.r,.skin-a .t.r{background:#ff3d63;color:#fff}
.skin-a .fc.nu,.skin-a .t.nu{background:#3d8bff;color:#fff}
.skin-a .fc.empty{background:#fff;color:#55678f;box-shadow:inset 0 0 0 1px #b9c8ee}
.skin-a .fc.off{background:#dff4ff;border:1.5px dashed #00a3e0;color:#05608a}
.skin-a .fc.cage{background:repeating-linear-gradient(135deg,#d9ccff 0 3px,#fff 3px 6px);border:1px solid #9a7bff;color:#4a2fb0}
.skin-a .leg i[style*="--gr"]{background:#14d684!important}
.skin-a .leg i[style*="--yl"]{background:#ffca1a!important}
.skin-a .leg i[style*="--rd"]{background:#ff3d63!important}
html.skin-a body header .ska-tools button.sk3.on{background:#14d684;color:#03301d}
@media(max-width:1099px){
 html.skin-a body header{position:sticky!important;top:0;transition:top .28s ease}
 html.skin-a body header nav{transition:transform .28s ease}
 html.skin-a.bars-off body header{top:calc(-1 * var(--hdh,80px) - 4px)}
 html.skin-a.bars-off body header nav{transform:translateY(calc(100% + 32px + env(safe-area-inset-bottom,0px)))}
}
@media(prefers-reduced-motion:reduce){html.skin-a body header,html.skin-a body header nav{transition:none}}`;
document.head.appendChild(st);
[...document.querySelectorAll('.ska-tools button')].find(b => b.textContent === 'เปิด/ปิด Hall 3D')?.classList.add('sk3');

let last = scrollY;
const show = () => root.classList.remove('bars-off');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const y = Math.max(0, Math.min(max, scrollY)), d = y - last;   /* กันการเด้งปลายหน้าของ iOS */
  if (Math.abs(d) < 8) return;
  last = y;
  if (d > 0 && y > 60 && !head.contains(document.activeElement)) {
    root.style.setProperty('--hdh', head.offsetHeight + 'px');
    root.classList.add('bars-off');
  } else if (d < 0) show();
}, { passive: true });
addEventListener('hashchange', show);
head.addEventListener('focusin', show);
})();

/* ปุ่ม AI ลอยมุมขวาล่าง แบบปุ่มช่วยเหลือของเว็บทั่วไป */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const ai = document.getElementById('pt-ai');
if (!ai) return;
document.body.append(ai);   /* ย้ายออกจากหัว/แถบซ้าย เพื่อให้ลอยอิสระ */
const st = document.createElement('style');
st.textContent = `
html.skin-a body #pt-ai{position:fixed;right:16px;bottom:20px;z-index:15;width:58px;height:58px;min-width:0;padding:0;border-radius:50%;flex-direction:column;gap:0;font-size:10px;box-shadow:0 10px 24px -8px #2563eb,0 0 0 3px rgba(255,255,255,.85);transition:bottom .28s ease}
html.skin-a body #pt-ai svg{width:22px;height:22px}
@media(max-width:1099px){
 html.skin-a body #pt-ai{right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}
 html.skin-a.bars-off body #pt-ai{bottom:calc(18px + env(safe-area-inset-bottom,0px))}
 html.skin-a.pt-merged body header h1{grid-area:1/3}
}`;
document.head.appendChild(st);
})();

/* มือถือ: แถบบนแถวเดียวระดับเดียวกัน · ขยายขึ้นไปถึง Dynamic Island (--sat ส่งมาจาก Portal) · ลดเอฟเฟกต์เบลอที่ทำให้เลื่อนกระตุก */
(() => {
if (!document.documentElement.classList.contains('skin-a')) return;
const st = document.createElement('style');
const H = 'html.skin-a.pt-merged body header';
st.textContent = `:root{--sat-safe:max(var(--sat,0px),env(safe-area-inset-top,0px))}
@media(max-width:699px){
${H}{display:flex;flex-wrap:nowrap;align-items:center;gap:6px;padding:calc(8px + var(--sat-safe)) 10px 8px}
${H} #pt-back,${H} #hd-back{order:1;flex:none;width:auto;min-width:32px;height:36px;margin:0}
${H}.has-back #pt-back{display:none}
${H} #pt-ph{order:2;flex:none}
${H} .utility{order:3;flex:1 1 0;min-width:0;margin:0}
${H} .utility #sy{margin:0}
${H} h1{order:4;flex:none;margin:0}
${H}:has(#q:not([hidden])){flex-wrap:wrap}
${H}:has(#q:not([hidden])) .utility{order:5;flex-basis:100%}
${H}:has(#q:not([hidden])) h1{margin-left:auto}
}
@media(max-width:479px){${H} .utility #sy .sync-time{display:none}}
@media(min-width:700px) and (max-width:1099px){${H}{padding-top:calc(8px + var(--sat-safe))}}
@media(max-width:1099px){
html.skin-a main,html.skin-a main *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html.skin-a::after{content:'';position:fixed;left:0;right:0;top:0;height:var(--sat-safe);z-index:9;pointer-events:none;background:linear-gradient(180deg,var(--cardsolid),transparent)}
}
html.skin-a body .h3-st.fs{box-sizing:border-box;padding-top:0}
html.skin-a body .pv.map-open{box-sizing:border-box;padding-top:var(--sat-safe)}`;
document.head.appendChild(st);
})();
