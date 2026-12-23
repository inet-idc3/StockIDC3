/* rack-topbar.js — รวมแถบบนของ Portal (กลับ + AI) เข้าแถวเดียวกับแท็บ
 * ทำงานเฉพาะตอนฝังใน Portal (origin เดียวกัน) และหาปุ่ม AI เจอ · ไม่เจอ = หน้าเดิมทุกอย่าง */
(() => {
'use strict';
let P, D, F;
try { P = window.parent; D = P.document; F = window.frameElement; } catch (e) { return; }
if (P === window || !F) return;
const hd = document.querySelector('header'), root = document.documentElement;
let bar, ai, back, old, oldFrame;

function find() {
  const a = [...D.querySelectorAll('button,a,[role=button]')].find(e => /AI\s*ผู้ช่วย/.test(e.textContent));
  for (let n = a && a.parentElement; n && n !== D.body && !n.contains(F); n = n.parentElement)
    if (/Face\s*Rack/.test(n.textContent) && n.offsetHeight < 220)
      return { bar: n, ai: a, back: [...n.querySelectorAll('button,a,[role=button]')].find(e => e !== a) };
}
function inset() {
  const i = D.createElement('i'); i.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
  D.body.appendChild(i); const v = parseFloat(P.getComputedStyle(i).paddingTop) || 0; i.remove(); return v;
}
function restore() {
  if (!bar) return;
  bar.style.display = old; F.style.cssText = oldFrame; bar = null;
  root.classList.remove('pt-merged'); hd.style.paddingTop = '';
  hd.querySelectorAll('.pt').forEach(e => e.remove());
}
function btn(id, label, html, fn) {
  const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'pt';
  b.setAttribute('aria-label', label); b.innerHTML = html; b.onclick = fn; hd.appendChild(b);
}
function merge() {
  if (bar && bar.isConnected) return;
  restore();
  const f = find(); if (!f) return;
  ({ bar, ai, back } = f); old = bar.style.display; oldFrame = F.style.cssText;
  bar.style.display = 'none'; root.classList.add('pt-merged');
  const top = inset(), r = F.getBoundingClientRect();
  if (r.top > 4) Object.assign(F.style, { position: 'fixed', top: '0', left: r.left + 'px', width: r.width + 'px' });
  F.style.height = '100dvh';
  if (top) hd.style.paddingTop = (top + 4) + 'px';
  if (back) btn('pt-back', 'กลับ Portal', '‹', () => { const b = back; restore(); clearInterval(timer); b.click(); });
  btn('pt-ai', 'AI ผู้ช่วย Rack', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8zM18 14l.9 2.6 2.6.9-2.6.9L18 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg><span>AI ช่วย</span>', () => ai.click());
}
const css = document.createElement('style');
css.textContent = `
#pt-ai,#pt-back{font:inherit;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}
#pt-ai{grid-area:1/3;flex-direction:column;gap:1px;min-width:52px;height:46px;padding:0 6px;border-radius:16px;color:#fff;font-size:10.5px;font-weight:700;white-space:nowrap;background:linear-gradient(135deg,#0fc4c4,#2563eb);box-shadow:0 6px 14px -6px #2563eb}
#pt-ai svg{width:19px;height:19px;fill:currentColor}
#pt-back{grid-area:1/1;width:34px;height:36px;border-radius:99px;background:var(--cardsolid);color:var(--ink);font-size:22px}
header.has-back #pt-back{display:none}
html.pt-merged header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:none;align-items:center;gap:4px 6px}
html.pt-merged header #hd-back{grid-area:1/1}
html.pt-merged header nav{grid-area:1/2;margin:0;max-width:none}
html.pt-merged header .utility{grid-area:2/1/3/3}
html.pt-merged header h1{grid-area:2/3;justify-self:end;margin:0}`;
document.head.appendChild(css);
let n = 0;
const timer = setInterval(() => { merge(); if (!bar && ++n > 20) clearInterval(timer); }, 500);
addEventListener('pagehide', () => { clearInterval(timer); restore(); });
})();
