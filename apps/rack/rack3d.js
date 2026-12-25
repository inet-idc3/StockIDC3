/* ════════════════════════════════════════════════════════════════
 *  Face Rack — 3D Rack View (Modern NOC Edition)
 *  จำลองตู้ Rack 42U แบบ 3 มิติ จากข้อมูลเครื่องจริงในหน้า #rack/<id>
 *  - CSS 3D ล้วน · รองรับ RackSlots (กล่องตั้ง) · ไม่แก้ข้อมูลเดิม
 *  - แยกหน้ากากอุปกรณ์ (Switch / Firewall / Server / Power / Off) + ราง PDU + ประตูกระจกรังผึ้ง (เปิด-ปิดได้)
 *  - ลากเพื่อหมุน · แตะเครื่องเพื่อดูรายละเอียด · สลับ 2D/3D ได้
 * ════════════════════════════════════════════════════════════════ */
(() => {
'use strict';
if (window.__rack3d) return; window.__rack3d = 1;

const NU = 42, UH = 13, W = 216, D = 236, DD = 188, PAD = 12, H = NU * UH;
const KEY = 'rack3dMode', DKEY = 'rack3dDoor';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { ry: -24, rx: -11, auto: !REDUCE, dir: 1, pause: 0, drag: null, scale: 1 };
let mode = '3d', doorOn = false, raf = 0, last = 0, cur = null;
try { mode = localStorage.getItem(KEY) === '2d' ? '2d' : '3d'; } catch (_) { /* ignore */ }
try { doorOn = localStorage.getItem(DKEY) === '1'; } catch (_) { /* ignore */ }

const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uTxt = (t, b) => t === b ? 'U' + t : 'U' + b + '–' + t;

/* ---------- CSS ---------- */
const css = `
.r3-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 2px}
.r3-bar .sub{font-size:12.5px;line-height:1.35}
.r3-seg{display:inline-flex;padding:3px;border-radius:99px;background:var(--card);border:1px solid var(--line);box-shadow:inset 0 1px 0 var(--hi)}
.r3-seg button{font:600 12.5px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.4px;color:var(--mut);background:none;border:0;border-radius:99px;padding:7px 15px;cursor:pointer;transition:background .25s,color .25s,box-shadow .25s}
.r3-seg button.on{color:#fff;background:linear-gradient(160deg,#3b82f6,#1d4ed8);box-shadow:0 6px 14px -4px rgba(37,99,235,.65),inset 0 1px 0 rgba(255,255,255,.35)}
.rk:not(.r3on)>.r3-stage{display:none}
.rk.r3on>.el{display:none}
.rk>.r3-stage{order:2}
.r3-stage{position:relative;height:720px;margin:10px 0;border-radius:22px;overflow:hidden;perspective:1800px;touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none;outline:0;
 background:
   radial-gradient(560px 420px at 50% 34%,rgba(56,189,248,.14),transparent 72%),
   radial-gradient(420px 260px at 50% 96%,rgba(16,185,129,.11),transparent 72%),
   linear-gradient(180deg,#0b1120 0%,#060a14 65%,#03060c 100%);
 border:1px solid rgba(148,163,184,.2);box-shadow:0 24px 48px -20px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.08)}
.r3-stage:active{cursor:grabbing}.r3-stage:focus-visible{box-shadow:0 0 0 3px var(--dualbg)}
.r3-cam{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform}
.r3-cam>*{position:absolute;left:0;top:0;transform-style:preserve-3d}
.r3f{position:absolute;left:0;top:0;display:block}
.r3-floor{width:960px;height:960px;margin:-480px 0 0 -480px;
 background:
   repeating-linear-gradient(0deg,rgba(148,163,184,.12) 0 1px,transparent 1px 48px),
   repeating-linear-gradient(90deg,rgba(148,163,184,.12) 0 1px,transparent 1px 48px);
 -webkit-mask-image:radial-gradient(closest-side,#000 14%,transparent 96%);mask-image:radial-gradient(closest-side,#000 14%,transparent 96%)}
.r3-ring{background:radial-gradient(closest-side,rgba(56,189,248,.24),rgba(15,23,42,.35) 60%,transparent 100%)}
.r3-side{background:
 repeating-linear-gradient(90deg,rgba(255,255,255,.015) 0 3px,transparent 3px 6px),
 linear-gradient(180deg,#161f30 0%,#0d1320 55%,#090d16 100%);
 border:1px solid rgba(148,163,184,.22);box-shadow:inset 0 0 32px rgba(0,0,0,.65)}
.r3-back{background:
 repeating-linear-gradient(180deg,transparent 0 ${UH - 1}px,rgba(148,163,184,.06) ${UH - 1}px ${UH}px),
 linear-gradient(180deg,#0d1424,#070b14);
 border:1px solid rgba(148,163,184,.22)}
.r3-top{background:
 radial-gradient(circle at 30% 35%,rgba(148,163,184,.18) 1px,transparent 1.5px) 0 0/8px 8px,
 linear-gradient(135deg,#1e293b,#0f172a);
 border:1px solid rgba(148,163,184,.35)}
.r3-rail{background:
 repeating-linear-gradient(180deg,transparent 0 ${UH - 2}px,rgba(226,232,240,.16) ${UH - 2}px ${UH - 1}px,transparent ${UH - 1}px ${UH}px),
 linear-gradient(90deg,#1e293b,#0f172a);
 border:1px solid rgba(148,163,184,.28);border-radius:1px}
.r3-rail i{position:absolute;left:1px;right:1px;text-align:center;font:600 6px/${UH}px ui-monospace,Menlo,monospace;color:#94a3b8;background:#0f172a}
.r3-pdu{background:linear-gradient(180deg,#1e293b,#0f172a);border:1px solid rgba(148,163,184,.22);
 box-shadow:inset 0 0 4px rgba(0,0,0,.8);
 background-image:repeating-linear-gradient(180deg,transparent 0 18px,rgba(52,211,153,.45) 18px 20px,transparent 20px 26px)}
.r3-pdu.b{background-image:repeating-linear-gradient(180deg,transparent 0 18px,rgba(56,189,248,.45) 18px 20px,transparent 20px 26px)}
.r3-cap{background:linear-gradient(180deg,#283548,#111827);border:1px solid rgba(148,163,184,.35);border-radius:3px;box-shadow:0 4px 16px rgba(0,0,0,.6)}
.r3-foot{background:linear-gradient(180deg,#334155,#0f172a);border:1px solid rgba(148,163,184,.35);border-radius:2px}
/* ประตูตู้กระจกนิรภัย + ตะแกรง (สลับเปิด/ปิดได้) */
.r3-door{pointer-events:none;border-radius:3px;border:2px solid rgba(148,163,184,.38);
 background:
  linear-gradient(125deg,rgba(255,255,255,.11) 0%,rgba(255,255,255,.02) 38%,rgba(15,23,42,.18) 60%,rgba(255,255,255,.06) 100%),
  radial-gradient(rgba(15,23,42,.35) 1px,transparent 1.2px) 0 0/4px 4px;
 box-shadow:inset 0 0 24px rgba(0,0,0,.45),0 0 18px rgba(0,0,0,.4);
 transition:opacity .3s ease,transform .45s cubic-bezier(.25,.8,.25,1);opacity:0}
.r3-stage.door .r3-door{opacity:1}
.r3-door::after{content:"";position:absolute;right:8px;top:50%;width:4px;height:44px;margin-top:-22px;border-radius:2px;background:linear-gradient(180deg,#cbd5e1,#475569);box-shadow:0 0 4px rgba(0,0,0,.7)}

.r3-dv{cursor:pointer;--ac:#64748b;transition:transform .32s cubic-bezier(.3,1.3,.5,1)}
.r3-dv.Dual{--ac:#10b981;--gl:rgba(16,185,129,.35);--tn:rgba(16,185,129,.12)}
.r3-dv.Single{--ac:#f43f5e;--gl:rgba(244,63,94,.45);--tn:rgba(244,63,94,.2)}
.r3-dv.off{--ac:#64748b}
.r3-fr{display:flex;align-items:center;overflow:hidden;padding:0 26px 0 9px;border-radius:2px;color:#e2e8f0;font:600 8.5px/1 "Plus Jakarta Sans","IBM Plex Sans Thai",sans-serif;white-space:nowrap;border:1px solid rgba(148,163,184,.24);
 background:
  linear-gradient(90deg,var(--ac) 0 3.5px,transparent 3.5px),
  linear-gradient(90deg,var(--tn,transparent),transparent 72%),
  repeating-linear-gradient(90deg,transparent 0 5px,rgba(255,255,255,.025) 5px 6px),
  linear-gradient(180deg,#283246 0%,#1a2232 55%,#121824 100%);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.5),0 0 10px -4px var(--gl,transparent)}
/* หน้ากากแยกประเภท: Switch / Firewall / Power / Server */
.r3-dv.sw .r3-fr{
 background:
  linear-gradient(90deg,var(--ac) 0 3.5px,transparent 3.5px),
  repeating-linear-gradient(90deg,transparent 0 4px,rgba(15,23,42,.55) 4px 7px) 100% 50%/58px 5px no-repeat,
  linear-gradient(180deg,#2b374d 0%,#1b2436 55%,#131a29 100%)}
.r3-dv.fw .r3-fr{
 background:
  linear-gradient(90deg,var(--ac) 0 3.5px,transparent 3.5px),
  linear-gradient(90deg,rgba(245,158,11,.14),transparent 60%),
  repeating-linear-gradient(90deg,transparent 0 5px,rgba(15,23,42,.6) 5px 8px) calc(100% - 26px) 50%/38px 5px no-repeat,
  linear-gradient(180deg,#2d3648 0%,#1d2534 100%)}
.r3-dv.pwr .r3-fr{
 background:
  linear-gradient(90deg,var(--ac) 0 3.5px,transparent 3.5px),
  linear-gradient(90deg,rgba(251,191,36,.16),transparent 65%),
  linear-gradient(180deg,#262e3d 0%,#171d28 100%)}
.r3-dv.off .r3-fr{background:linear-gradient(90deg,#475569 0 3px,transparent 3px),repeating-linear-gradient(45deg,rgba(255,255,255,.02) 0 4px,transparent 4px 8px),linear-gradient(180deg,#1a2130,#101520);border:1px dashed rgba(148,163,184,.4);color:#94a3b8;box-shadow:none}
.r3-dv.x .r3-fr{color:#94a3b8}
.r3-t{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden;text-shadow:0 1px 2px rgba(0,0,0,.75)}
.r3-t .r3n{flex:1 1 auto;min-width:0;white-space:nowrap}
.r3-t .r3s{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.86em;font-weight:500;color:#7dd3fc}
.r3-dv.off .r3-t .r3s{color:#64748b}
.r3-t.r3stk{flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;line-height:1.05}
.r3-t.r3stk .r3n,.r3-t.r3stk .r3s{flex:0 0 auto;max-width:100%}
.r3-t.r3cnd{flex:none;width:max-content;overflow:visible;transform-origin:left center}.r3-t.r3cnd .r3n{flex:none}
.r3-led{position:absolute;right:8px;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%;background:#34d399;box-shadow:0 0 6px 1px #34d399;animation:r3b 1.8s ease-in-out infinite}
.r3-led.b{right:15px;background:#fbbf24;box-shadow:0 0 6px 1px #fbbf24;animation-duration:.65s}
.r3-dv.off .r3-led,.r3-dv.x .r3-led{animation:none;background:#334155;box-shadow:none}
@keyframes r3b{0%,100%{opacity:1}50%{opacity:.22}}
.r3-sd{background:linear-gradient(180deg,#141b29,#0a0e17);border:1px solid rgba(148,163,184,.12)}
/* กล่องตั้งเรียงเป็น Slot (rack-slots.js) */
.r3-sb{pointer-events:none;border-radius:2px;border:1px dashed rgba(148,163,184,.28);box-sizing:border-box;background:repeating-linear-gradient(90deg,rgba(15,23,42,.92) 0,rgba(15,23,42,.92) calc(100%/var(--n) - 1px),rgba(148,163,184,.28) calc(100%/var(--n) - 1px),rgba(148,163,184,.28) calc(100%/var(--n)))}
.r3-fr.vt{padding:3px 1px;justify-content:center;align-items:center;border-radius:2px}
.r3-t.r3v{writing-mode:vertical-rl;transform:rotate(180deg);flex:none;width:100%;height:100%;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.1;text-align:center;white-space:normal}
.r3-t.r3v .r3n,.r3-t.r3v .r3s{flex:0 0 auto;white-space:normal;max-height:100%;min-width:0;word-break:break-all}
.r3-t.r3v.nosn .r3s{display:none}
.r3-fr.vt .r3-led{right:auto;left:50%;top:3px;margin:0 0 0 -2px}.r3-fr.vt .r3-led.b{display:none}
.r3-tp{background:linear-gradient(180deg,#334155,#1e293b);border:1px solid rgba(148,163,184,.25)}
.r3-dv.sel{z-index:3}.r3-dv.sel .r3-fr{background:linear-gradient(90deg,var(--ac) 0 3.5px,transparent 3.5px),linear-gradient(180deg,#3b4d6e,#233047);box-shadow:0 0 20px 2px rgba(56,189,248,.65),inset 0 1px 0 rgba(255,255,255,.35);color:#fff}
.r3-ui{position:absolute;z-index:5}
.r3-hd{left:14px;top:12px;max-width:62%;padding:10px 14px;border-radius:14px;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.24);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#f1f5f9;pointer-events:none}
.r3-hd b{display:block;font:700 15px/1.2 "Plus Jakarta Sans","IBM Plex Sans Thai",sans-serif;letter-spacing:.2px}
.r3-hd span{display:block;margin-top:3px;font-size:11.5px;color:#94a3b8}
.r3-hd em{display:inline-block;width:7px;height:7px;margin-right:6px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;animation:r3b 1.8s ease-in-out infinite;vertical-align:1px}
.r3-gs{right:14px;top:12px;display:flex;flex-direction:column;gap:10px;pointer-events:none}
.r3-gi{display:flex;flex-direction:column;align-items:center;gap:4px}
.r3-gi>span{font:600 9.5px/1 "IBM Plex Sans Thai",sans-serif;letter-spacing:.3px;color:#94a3b8}
.r3-gi>span.gk-ok{color:#34d399}.r3-gi>span.gk-wn{color:#fbbf24}.r3-gi>span.gk-bd,.r3-gi>span.gk-bl{color:#fb7185}
.r3-g{--gc:#38bdf8;position:relative;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--gc) calc(var(--p)*1%),rgba(255,255,255,.1) 0);box-shadow:0 0 18px -6px var(--gc)}
.r3-g.gk-ok{--gc:#10b981}.r3-g.gk-wn{--gc:#f59e0b}.r3-g.gk-bd{--gc:#f43f5e}.r3-g.gk-bl{--gc:#ef4444;animation:r3b 1s ease-in-out infinite}.r3-g.gk-z{--gc:#64748b}
.r3-g::before{content:"";position:absolute;inset:6px;border-radius:50%;background:#090e1a}
.r3-g b{position:relative;font:700 14.5px/1 "Plus Jakarta Sans",sans-serif;color:#f1f5f9}
.r3-g small{position:relative;display:block;margin-top:-4px;font-size:8.5px;color:#94a3b8;text-align:center}
.r3-g div{position:relative;text-align:center}
.r3-ch{left:14px;right:14px;bottom:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:none}
.r3-ch i{font-style:normal;font:600 11.5px/1 "IBM Plex Sans Thai",sans-serif;padding:6px 10px;border-radius:99px;color:#e2e8f0;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.r3-ch i.s{color:#fda4af;border-color:rgba(244,63,94,.45)}.r3-ch i.d{color:#6ee7b7;border-color:rgba(16,185,129,.45)}
.r3-tl{right:14px;bottom:56px;display:flex;flex-direction:column;gap:7px}
.r3-tl button{width:38px;height:38px;border-radius:12px;border:1px solid rgba(148,163,184,.28);background:rgba(15,23,42,.78);color:#cbd5e1;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:background .15s,border-color .15s}
.r3-tl button.on{background:linear-gradient(160deg,#3b82f6,#1d4ed8);border-color:rgba(96,165,250,.6);color:#fff}
.r3-tl svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.r3-card{left:12px;right:12px;top:12px;padding:13px 15px;border-radius:16px;background:rgba(15,23,42,.92);border:1px solid rgba(148,163,184,.35);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#f1f5f9;box-shadow:0 16px 32px -10px rgba(0,0,0,.75);animation:r3u .28s cubic-bezier(.2,.85,.25,1)}
@keyframes r3u{from{opacity:0;transform:translateY(-12px)}}
.r3-card b{display:block;padding-right:30px;font:600 14px/1.3 "IBM Plex Sans Thai",sans-serif;word-break:break-word}
.r3-card p{margin:4px 0 0;font-size:12px;color:#94a3b8}
.r3-card .r3-row{display:flex;gap:8px;margin-top:10px}
.r3-card button{font:600 12.5px/1 "IBM Plex Sans Thai",sans-serif;padding:9px 14px;border-radius:11px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.07);color:#f1f5f9;cursor:pointer}
.r3-card button.p{background:linear-gradient(160deg,#3b82f6,#1d4ed8);border-color:transparent}
.r3-card .r3-x{position:absolute;right:8px;top:8px;width:28px;height:28px;padding:0;border-radius:50%}
.r3-card .pl{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600;vertical-align:1px;background:rgba(255,255,255,.12)}
.r3-card .pl.Single{background:rgba(244,63,94,.22);color:#fda4af}.r3-card .pl.Dual{background:rgba(16,185,129,.2);color:#6ee7b7}
@media(min-width:1024px){.rk>.r3-stage{order:0;grid-column:1;grid-row:1;position:sticky;top:calc(112px + env(safe-area-inset-top,0px));margin:0}}
@media(max-width:430px){.r3-stage{height:700px}.r3-hd{max-width:58%}}
@media(prefers-reduced-motion:reduce){.r3-led,.r3-hd em{animation:none!important}}
`;
{ const s = document.createElement('style'); s.id = 'r3-css'; s.textContent = css; document.head.appendChild(s); }

/* ---------- ตัวช่วยสร้างหน้า (face) ของกล่อง 3D ---------- */
const F = (cls, w, h, tf, inner, extra) =>
  '<i class="r3f ' + cls + '" style="width:' + w + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px;transform:' + tf + (extra || '') + '">' + (inner || '') + '</i>';

const kOf = v => v[3] === 'Single' || v[3] === 'Dual' ? v[3] : v[3] === 'วางเครื่องไม่ ON' ? 'off' : 'x';
const devKind = name => {
  const s = String(name || '').toLowerCase();
  if (/(\bsw\b|switch|leaf|spine|core|tor\b|access|dist|nexus|catalyst|arista|juniper)/.test(s)) return 'sw';
  if (/(\bfw\b|firewall|forti|palo|router|gw\b|gateway|bgp|sdwan)/.test(s)) return 'fw';
  if (/(\bups\b|\bpdu\b|\bats\b|power)/.test(s)) return 'pwr';
  return '';
};

function deviceHTML(v, i, p) {
  const t = Math.min(NU, v[0] || NU), b = Math.max(1, v[1] || t), h = (t - b + 1) * UH - 2, w = W - 2 * PAD;
  const sw = p ? w / p.n - 2 : w, xc = p ? -w / 2 + (p.slot - .5) * w / p.n : 0;
  const yc = -H / 2 + (NU - t) * UH + (t - b + 1) * UH / 2, zc = D / 2 - 9 - DD / 2, k = kOf(v);
  const dk = k === 'off' ? '' : devKind(v[2]);
  const on = k === 'Single' || k === 'Dual';
  const led = on ? '<b class="r3-led" style="animation-delay:' + ((i * 370) % 1600) + 'ms"></b><b class="r3-led b" style="animation-delay:' + ((i * 210) % 550) + 'ms"></b>' : '<b class="r3-led"></b>';
  return '<div class="r3-dv ' + k + (dk ? ' ' + dk : '') + (p ? ' vt' : '') + '" data-i="' + i + '" style="transform:translate3d(' + xc + 'px,' + yc + 'px,' + zc + 'px)">' +
    F('r3-fr' + (v.bays?.slots.length ? ' bay-device' : '') + (p ? ' vt' : ''), sw, h, 'translateZ(' + DD / 2 + 'px)', (RackBays.face(v) || '<span class="r3-t' + (p ? ' r3v' : '') + '"><span class="r3n">' + E(v[2]) + '</span>' + (v[12] ? '<span class="r3s">S/N: ' + E(v[12]) + '</span>' : '') + '</span>') + led) +
    F('r3-sd', DD, h, 'rotateY(-90deg) translateZ(' + sw / 2 + 'px)') +
    F('r3-sd', DD, h, 'rotateY(90deg) translateZ(' + sw / 2 + 'px)') +
    F('r3-tp', sw, DD, 'rotateX(90deg) translateZ(' + h / 2 + 'px)') +
    F('r3-sd', sw, h, 'rotateY(180deg) translateZ(' + DD / 2 + 'px)') + '</div>';
}

/* ---------- ย่อชื่อ + S/N ให้พอดีหน้ากล่อง (ไม่ล้น ไม่ตัด) ---------- */
function fitTxt(st) {
  st = st || document.querySelector('.r3-stage'); if (!st) return;
  st.querySelectorAll('.r3-fr').forEach(f => {
    const t = f.querySelector('.r3-t'); if (!t || !t.clientWidth) return;
    const n = t.querySelector('.r3n'), s = t.querySelector('.r3s'), els = s ? [n, s] : [n];
    if (t.classList.contains('r3v')) {
      const badV = () => t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1;
      let okV = false;
      for (const hide of s ? [false, true] : [false]) {
        t.classList.toggle('nosn', hide);
        for (let fs = 8; fs >= 5; fs -= .5) { f.style.fontSize = fs + 'px'; if (!badV()) { okV = true; break; } }
        if (okV) break;
      }
      return;
    }
    const tall = f.clientHeight >= 20;
    const bad = () => f.scrollHeight > f.clientHeight + 1 || els.some(e => e.scrollWidth > e.clientWidth + 1);
    t.classList.remove('r3cnd', 'r3stk'); t.style.transform = ''; f.style.fontSize = '';
    const stk = !!s && tall, floor = stk ? 5.5 : 6;
    t.classList.toggle('r3stk', stk);
    let ok = false;
    for (let fs = 8.5; fs >= floor; fs -= .5) { f.style.fontSize = fs + 'px'; if (!bad()) { ok = true; break; } }
    if (!ok) {
      t.classList.add('r3cnd');
      const cs = getComputedStyle(f), avail = f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), need = t.offsetWidth;
      if (need > avail && avail > 0) t.style.transform = 'scaleX(' + (avail / need) + ')';
    }
  });
}

function sceneHTML(r) {
  const SP = window.RackSlots ? RackSlots.plan(r) : { vt: new Map(), clusters: [] }, w0 = W - 2 * PAD;
  const sbg = SP.clusters.map(c => '<div class="r3-sbw" style="transform:translate3d(0,' + (-H / 2 + (NU - c.top) * UH + (c.top - c.bot + 1) * UH / 2) + 'px,' + (D / 2 - 9 - DD / 2) + 'px)">' +
    F('r3-sb', w0, (c.top - c.bot + 1) * UH - 2, 'translateZ(' + (DD / 2 - 1) + 'px)', '', ';--n:' + c.n) + '</div>').join('');
  const nums = []; for (let u = 1; u <= NU; u++) if (u === 1 || u % 5 === 0 || u === NU) nums.push('<i style="top:' + (NU - u) * UH + 'px">' + u + '</i>');
  const rail = '<span style="position:absolute;inset:0">' + nums.join('') + '</span>';
  return '<div class="r3-cam">' +
    F('r3-floor', 960, 960, 'translate3d(0,' + (H / 2 + 12) + 'px,0) rotateX(90deg)') +
    F('r3-ring', 360, 360, 'translate3d(0,' + (H / 2 + 13) + 'px,0) rotateX(90deg)') +
    F('r3-side', D, H, 'translate3d(' + -W / 2 + 'px,0,0) rotateY(-90deg)') +
    F('r3-side', D, H, 'translate3d(' + W / 2 + 'px,0,0) rotateY(90deg)') +
    F('r3-back', W, H, 'translate3d(0,0,' + -D / 2 + 'px) rotateY(180deg)') +
    F('r3-top', W, D, 'translate3d(0,' + -H / 2 + 'px,0) rotateX(90deg)') +
    F('r3-pdu', 6, H - 18, 'translate3d(' + (-W / 2 + PAD + 4) + 'px,0,' + (-D / 2 + 18) + 'px)') +
    F('r3-pdu b', 6, H - 18, 'translate3d(' + (W / 2 - PAD - 4) + 'px,0,' + (-D / 2 + 18) + 'px)') +
    F('r3-rail', PAD, H, 'translate3d(' + (-W / 2 + PAD / 2) + 'px,0,' + D / 2 + 'px)', rail) +
    F('r3-rail', PAD, H, 'translate3d(' + (W / 2 - PAD / 2) + 'px,0,' + D / 2 + 'px)') +
    F('r3-cap', W + 8, 10, 'translate3d(0,' + (-H / 2 - 5) + 'px,' + D / 2 + 'px)') +
    F('r3-cap', W + 8, 12, 'translate3d(0,' + (H / 2 + 6) + 'px,' + D / 2 + 'px)') +
    F('r3-foot', 16, 8, 'translate3d(' + (-W / 2 + 14) + 'px,' + (H / 2 + 10) + 'px,' + (D / 2 - 14) + 'px)') +
    F('r3-foot', 16, 8, 'translate3d(' + (W / 2 - 14) + 'px,' + (H / 2 + 10) + 'px,' + (D / 2 - 14) + 'px)') +
    sbg + r.dv.map((v, i) => deviceHTML(v, i, SP.vt.get(i))).join('') +
    F('r3-door', W - 4, H - 4, 'translate3d(0,0,' + (D / 2 + 6) + 'px)') +
    '</div>';
}

/* ---------- สร้าง/ใส่ลงหน้า Rack ---------- */
const ICON = {
  rot: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
  door: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M15 12h1"/></svg>',
  rst: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>'
};

function enhance() {
  const rk = M.querySelector('.rk'); if (!rk || rk.querySelector('.r3-stage')) return;
  const m = /^#rack\/(.+)$/.exec(location.hash); const r = m && byId[decodeURIComponent(m[1])];
  if (!r || !r.dv || !r.dv.length) return;
  cur = r;
  const used = window.RackSlots ? RackSlots.usedU(r) : r.dv.reduce((a, v) => a + (Math.min(NU, v[0] || NU) - Math.max(1, v[1] || 1) + 1), 0), pct = Math.min(100, Math.round(used / NU * 100));
  const pm = window.PowerMap && PowerMap.rackPower ? PowerMap.rackPower(r) : null, f1 = (x, d) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pcl = !pm ? '' : 'gk-' + (pm.lv === 'bl' ? 'bl' : pm.lv === 'rd' ? 'bd' : pm.lv === 'yl' ? 'wn' : pm.lv === 'z' ? 'z' : 'ok');
  const capKw = pm ? (pm.capKw != null ? pm.capKw : pm.cap || 0) : 0, pctKw = pm && pm.pct != null ? pm.pct : 0;
  const capA = pm ? (pm.capA || 0) : 0;
  const pwGauge = !pm ? '' : '<div class="r3-gi" title="กำลังไฟ ' + f1(pm.kw, 2) + ' kW (' + f1(pm.a, 1) + ' / ' + f1(capA, 1) + ' A) · ' + pm.n + ' Source × 14.4 A · Design ' + f1(capKw, 1) + ' kW"><div class="r3-g ' + pcl + '" style="--p:' + Math.min(100, pctKw).toFixed(1) + '"><div><b>' + Math.round(pctKw) + '%</b><small>' + f1(pm.kw, 2) + ' kW</small></div></div><span class="' + pcl + '">กำลังไฟ</span></div>';
  const bar = document.createElement('div'); bar.className = 'r3-bar';
  bar.innerHTML = '<span class="sub">มุมมอง Rack 3D · ลากเพื่อหมุน · แตะเครื่องเพื่อดูรายละเอียด</span><div class="r3-seg" role="tablist"><button data-m="2d">2D</button><button data-m="3d">3D</button></div>';
  rk.parentNode.insertBefore(bar, rk);
  const st = document.createElement('div'); st.className = 'r3-stage' + (doorOn ? ' door' : ''); st.tabIndex = 0;
  st.setAttribute('role', 'img'); st.setAttribute('aria-label', 'Rack ' + r.name + ' แบบ 3 มิติ มี ' + r.dv.length + ' เครื่อง ใช้ ' + used + ' จาก 42 U' + (pm ? ' ใช้กำลังไฟ ' + Math.round(pm.pct) + '% ของกำลังรวม ' + f1(pm.capKw, 2) + ' kW' : ''));
  st.innerHTML = sceneHTML(r) +
    '<div class="r3-ui r3-hd"><b><em></em>' + E(r.name) + '</b><span>' + E(r.c) + ' · ' + E(r.zone) + ' ' + E(r.row) + ' · Rack ' + r.n + (r.lb ? ' (' + E(r.lb) + ')' : '') + '</span></div>' +
    '<div class="r3-ui r3-gs"><div class="r3-gi" title="พื้นที่ U ที่ใช้ ' + used + ' จาก 42 U"><div class="r3-g" style="--p:' + pct + '"><div><b>' + pct + '%</b><small>' + used + '/42 U</small></div></div><span>พื้นที่ U</span></div>' + pwGauge + '</div>' +
    '<div class="r3-ui r3-ch"><i class="s">Single ' + r.s + '</i><i class="d">Dual ' + r.d + '</i>' + (r.no ? '<i>ไม่ ON ' + r.no + '</i>' : '') + '<i>ว่าง ' + (NU - used) + ' U</i>' + (r.ups && r.ups.length ? '<i>UPS-' + E(r.ups.join(', ')) + '</i>' : '') + '</div>' +
    '<div class="r3-ui r3-tl"><button data-a="auto" title="หมุนอัตโนมัติ" aria-label="หมุนอัตโนมัติ" class="' + (view.auto ? 'on' : '') + '">' + ICON.rot + '</button><button data-a="door" title="เปิด/ปิดประตูกระจก" aria-label="ประตูกระจก" class="' + (doorOn ? 'on' : '') + '">' + ICON.door + '</button><button data-a="rst" title="รีเซ็ตมุมมอง" aria-label="รีเซ็ตมุมมอง">' + ICON.rst + '</button></div>';
  rk.insertBefore(st, rk.firstChild);
  setMode(mode, rk, bar);
  wire(st, rk, bar, r);
  fit(st); apply(st);
  fitTxt(st); requestAnimationFrame(() => fitTxt(st)); if (document.fonts) document.fonts.ready.then(() => fitTxt(st));
  if (mode === '3d' && !raf) { last = 0; raf = requestAnimationFrame(tick); }
}

function setMode(m, rk, bar) {
  mode = m; rk.classList.toggle('r3on', m === '3d');
  bar.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-selected', b.dataset.m === m); });
  try { localStorage.setItem(KEY, m); } catch (_) { /* ignore */ }
  requestAnimationFrame(() => { fitTxt(); if (window.fitDv) window.fitDv(); });
  if (m === '3d' && !raf) { last = 0; raf = requestAnimationFrame(tick); }
}

const fit = st => { view.scale = Math.max(.6, Math.min(1, st.clientWidth / 440, st.clientHeight / 690)) || 1; };
const apply = st => { const c = st.querySelector('.r3-cam'); if (c) c.style.transform = 'translateY(8px) scale(' + view.scale + ') rotateX(' + view.rx + 'deg) rotateY(' + view.ry + 'deg)'; };

function tick(t) {
  const st = document.querySelector('.r3-stage');
  if (!st || !st.isConnected || st.offsetParent === null) { raf = 0; return; }
  const dt = Math.min(48, t - (last || t)); last = t;
  if (view.auto && !view.drag && !document.hidden && Date.now() > view.pause) {
    view.ry += view.dir * dt * 0.011;
    if (view.ry > 42) view.dir = -1; else if (view.ry < -42) view.dir = 1;
    apply(st);
  }
  raf = requestAnimationFrame(tick);
}

function wire(st, rk, bar, r) {
  bar.onclick = e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m, rk, bar); };
  let moved = false;
  st.addEventListener('pointerdown', e => {
    if (e.target.closest('.r3-ui') && !e.target.closest('.r3-hd,.r3-gs,.r3-ch')) return;
    view.drag = { x: e.clientX, y: e.clientY, ry: view.ry, rx: view.rx, id: e.pointerId, cap: false }; moved = false;
  });
  st.addEventListener('pointermove', e => {
    const d = view.drag; if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.cap && Math.hypot(dx, dy) > 5) { d.cap = true; moved = true; try { st.setPointerCapture(d.id); } catch (_) { /* ignore */ } }
    if (!d.cap) return;
    view.ry = d.ry + dx * 0.55; view.rx = Math.max(-38, Math.min(8, d.rx + (e.pointerType === 'mouse' ? dy * 0.25 : 0)));
    view.pause = Date.now() + 3500; apply(st);
  });
  const end = () => { view.drag = null; view.pause = Date.now() + 3500; };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('click', e => {
    if (moved) { moved = false; return; }
    const tl = e.target.closest('[data-a]');
    if (tl) {
      if (tl.dataset.a === 'auto') { view.auto = !view.auto; tl.classList.toggle('on', view.auto); }
      else if (tl.dataset.a === 'door') { doorOn = !doorOn; st.classList.toggle('door', doorOn); tl.classList.toggle('on', doorOn); try { localStorage.setItem(DKEY, doorOn ? '1' : '0'); } catch (_) {} }
      else { view.ry = -24; view.rx = -11; view.pause = 0; apply(st); }
      return;
    }
    if (e.target.closest('.r3-card')) return;
    const d = e.target.closest('.r3-dv'); if (d) pick(st, r, +d.dataset.i); else closeCard(st);
  });
  st.addEventListener('dblclick', () => { view.ry = -24; view.rx = -11; apply(st); });
  st.addEventListener('keydown', e => {
    const k = { ArrowLeft: -8, ArrowRight: 8 }[e.key]; if (k == null) return;
    e.preventDefault(); view.ry += k; view.pause = Date.now() + 3500; apply(st);
  });
  new ResizeObserver(() => { fit(st); apply(st); fitTxt(st); }).observe(st);
}

function closeCard(st) {
  st.querySelectorAll('.r3-dv.sel').forEach(x => { x.classList.remove('sel'); x.style.transform = x.dataset.t0; });
  const c = st.querySelector('.r3-card'); if (c) c.remove();
  st.querySelectorAll('.r3-hd,.r3-gs,.r3-ch').forEach(x => { x.style.display = ''; });
}

function pick(st, r, i) {
  const v = r.dv[i]; if (!v) return;
  closeCard(st);
  const el = st.querySelector('.r3-dv[data-i="' + i + '"]');
  el.dataset.t0 = el.style.transform; el.classList.add('sel');
  el.style.transform = el.style.transform.replace(/,(-?[\d.]+)px\)$/, (_, z) => ',' + (+z + 22) + 'px)');
  const d2 = document.querySelector('.ub .dv[data-i="' + i + '"]'); if (d2) d2.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const mb = document.querySelector('#inf [data-m]');
  let sub = ''; try { sub = typeof devSub === 'function' ? devSub(v) : ''; } catch (_) { /* ignore */ }
  const t = Math.min(NU, v[0] || NU), b = Math.max(1, v[1] || t);
  const card = document.createElement('div'); card.className = 'r3-ui r3-card';
  card.innerHTML = '<button class="r3-x" aria-label="ปิด">✕</button><b>' + E(v[2]) + '</b><p>' + uTxt(t, b) + (el.classList.contains('vt') && window.RackSlots ? ' · Slot ' + RackSlots.slotOf(v[2]) : '') + ' · <span class="pl ' + kOf(v) + '">' + E(v[3] || '—') + '</span></p>' +
    (sub ? '<p>' + E(sub) + '</p>' : '') + (v[12] ? '<p>S/N: ' + E(v[12]) + '</p>' : '') + (Number(v[6]) > 0 ? '<p>น้ำหนัก: ' + E(Number(v[6]).toLocaleString('th-TH', { maximumFractionDigits: 2 })) + ' kg</p>' : '') + RackBays.details(v) + (mb ? '<div class="r3-row"><button class="p" data-go="1">จัดการเครื่องนี้</button></div>' : '');
  card.onclick = e => { if (e.target.closest('.r3-x')) closeCard(st); else if (e.target.closest('[data-go]') && mb) mb.click(); };
  st.appendChild(card);
  st.querySelectorAll('.r3-hd,.r3-gs,.r3-ch').forEach(x => { x.style.display = 'none'; });
}

let t0 = 0;
const scan = () => { cancelAnimationFrame(t0); t0 = requestAnimationFrame(() => { try { enhance(); } catch (e) { console.error('rack3d', e); } }); };
new MutationObserver(scan).observe(M, { childList: true });
scan();
})();
