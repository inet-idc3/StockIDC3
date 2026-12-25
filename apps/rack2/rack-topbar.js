/* rack-topbar.js — ปุ่มกลับ (พร้อมป้าย Phase) + AI ในแถวแท็บ ตอนฝังใน Portal
 * ใช้คู่กับ FaceRack.jsx ที่ซ่อนแถบบนของ Portal และรับข้อความ rack-back / rack-ai */
(() => {
'use strict';
if (window.self === window.top) {
  const link = document.createElement('a');
  link.className = 'portal-home';
  link.href = window.RACK_CONFIG?.PORTAL_URL || '../../';
  link.textContent = '‹ กลับ Portal';
  document.querySelector('header').prepend(link);
  return;
}
const hd = document.querySelector('header');
const ph = /\/rack2\//.test(location.pathname) ? 'P2' : 'P1';
const send = type => window.parent.postMessage({ type }, location.origin);
function add(tag, id, html, label, type) {
  const e = document.createElement(tag); e.id = id; e.innerHTML = html;
  if (type) { e.type = 'button'; e.setAttribute('aria-label', label); e.onclick = () => send(type); }
  hd.appendChild(e);
}
add('button', 'pt-back',  '<span aria-hidden="true">‹</span><span class="portal-caption">กลับ Portal</span>', 'กลับ Portal', 'rack-back' );
add('span', 'pt-ph', ph);
add('button', 'pt-ai', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8zM18 14l.9 2.6 2.6.9-2.6.9L18 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg><span>AI ช่วย</span>', 'AI ผู้ช่วย Rack', 'rack-ai');
const css = document.createElement('style');
css.textContent = `
#pt-ai,#pt-back{font:inherit;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}
#pt-ai{grid-area:1/3;flex-direction:column;gap:1px;min-width:52px;height:46px;padding:0 6px;border-radius:16px;color:#fff;font-size:10.5px;font-weight:700;white-space:nowrap;background:linear-gradient(135deg,#0fc4c4,#2563eb);box-shadow:0 6px 14px -6px #2563eb}
#pt-ai svg{width:19px;height:19px;fill:currentColor}
#pt-back{grid-area:1/1;width:36px;height:36px;border-radius:99px;background:var(--cardsolid);color:var(--ink);font-size:22px}
#pt-ph{grid-area:2/1;justify-self:center;font-size:11.5px;font-weight:700;line-height:1;padding:5px 8px;border-radius:99px;color:#fff;background:#103949}
header.has-back #pt-back{display:none}
html.pt-merged header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:none;align-items:center;gap:4px 6px}
html.pt-merged header #hd-back{grid-area:1/1}
html.pt-merged header nav{grid-area:1/2;margin:0;max-width:none}
html.pt-merged header .utility{grid-area:2/2}
html.pt-merged header h1{grid-area:2/3;justify-self:end;margin:0}`;
document.head.appendChild(css);
document.documentElement.classList.add('pt-merged');
})();
