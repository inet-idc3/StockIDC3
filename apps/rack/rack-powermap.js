/* ════════════════════════════════════════════════════════════════
 *  rack-powermap.js — "โหมดไฟฟ้า" ของหน้า Face Rack (โหลดหลัง rack-power.js)
 *  โหมดปกติ = ผังเดิม (Dual/Single)  ·  โหมดไฟฟ้า = สีตามกระแส + ตัวเลข A ในทุก Rack
 *  - ผูก Rack → Source จากช่อง "RPP / ปลั๊ก" ของเครื่องทุกเครื่อง (รวม "ไม่ ON") จึงเห็น Source ได้แม้กระแสเป็น 0 A
 *  - จุดที่ฝังเข้ากับของเดิม: ปุ่มสลับโหมด (hseg) · ผังห้อง (fcell) · รายการแถว (hall0) · หน้า Rack · ผลค้นหา
 *  - แตะ Source → แนวโน้มกระแสใน ⚡ ไฟฟ้า · แตะ Rack → หน้า Rack
 * ════════════════════════════════════════════════════════════════ */
(() => {
'use strict';
const KEY = 'fr_pmode';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (x, d = 2) => x == null || isNaN(x) ? '–' : Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const P = { map: {}, bySrc: {}, ok: false, loading: false, f: 'all', lim: { limit: 14.4, warn: 80, crit: 100 }, V: 230, chk: null, ts: '',
  mode: (() => { try { return localStorage.getItem(KEY) === 'p'; } catch (_) { return false; } })() };
const getR = () => (typeof R !== 'undefined' ? R : []);
/* kW ใช้ค่าดิบจากระบบ (power_kw) · kwOf = ประมาณ kW จากกระแส ใช้เฉพาะเกณฑ์ Design (W/A เฉลี่ยจริงของไซต์ ถ้ายังไม่มีใช้ V) */
const kwOf = a => (a == null ? 0 : a * ((P.chk && P.chk.eff) || P.V) / 1000);

/* "13/RPP1-A5(P.2) / 3/RPP2-D7" · "11/RPP2- D2" · "19/RPP2B3 (P20)" · "RPP1-D2-16" → ['RPP1-A5-13', ...] */
function parseRpp(s) {
  s = String(s || ''); const out = new Set(); let m;
  const a = /(\d+)\s*\/\s*RPP\s*([12])\s*-?\s*([A-D])\s*(\d)/gi, b = /RPP\s*([12])\s*-\s*([A-D])(\d)\s*-\s*(\d+)/gi;
  while ((m = a.exec(s))) out.add('RPP' + m[2] + '-' + m[3].toUpperCase() + m[4] + '-' + String(+m[1]).padStart(2, '0'));
  while ((m = b.exec(s))) out.add('RPP' + m[1] + '-' + m[2].toUpperCase() + m[3] + '-' + String(+m[4]).padStart(2, '0'));
  return [...out];
}
/* เกณฑ์ Design ใหม่: 1 Rack 2 Source = 4.0 kW (2.0 kW/Source) · ≤4 เขียว · >4–5.5 เหลือง · >5.5–6.6 แดง · >6.6 แดงกระพริบ (4/6 Source เทียบตามสัดส่วน) */
const DES_A = 14.4, DES_KW = 2.0, YL_KW = 2.75, RD_KW = 3.3;
const pct = a => a == null ? null : a / (P.lim.limit || DES_A) * 100;
const ampPct = (a, nSrc) => (a == null || !(nSrc > 0)) ? null : a / ((P.lim.limit || DES_A) * nSrc) * 100;
const kwLv = (kw, nSrc) => { if (kw == null || !(nSrc > 0)) return 'na'; if (kw > +(RD_KW * nSrc).toFixed(4) + 1e-9) return 'bl'; if (kw > +(YL_KW * nSrc).toFixed(4) + 1e-9) return 'rd'; if (kw > +(DES_KW * nSrc).toFixed(4) + 1e-9) return 'yl'; return 'gr'; };
const lvl = (a, kw) => a == null ? 'na' : a < 0.05 ? 'z' : kwLv(kw == null ? kwOf(a) : kw, 1);

function build(RR, d) {
  const cur = {}; (d.breakers || []).forEach(b => { cur[b.id] = b; });
  const unk = new Set((d.unknown || []).map(u => u.source_id || u));
  if (d.limits) P.lim = Object.assign({}, P.lim, d.limits); P.ts = d.ts || '';
  { let sk = 0, sa = 0, n = 0; (d.breakers || []).forEach(b => { if (b.a >= 0.5 && b.kw != null) { sk += b.kw; sa += b.a; n++; } });
    P.chk = { n, eff: sa ? sk / sa * 1000 : null }; }
  P.map = {}; P.bySrc = {};
  RR.forEach(r => { const ids = new Set(), gh = new Set();
    (r.dv || []).forEach(v => { if (v[3] === 'ไม่ใช้ไฟ') return; const live = parseRpp(v[5]);
      if (live.length) live.forEach(i => ids.add(i)); else parseRpp(v[11]).forEach(i => gh.add(i)); });
    const gl = [...gh].filter(i => !ids.has(i)).sort(), rl = parseRpp(r.rpp), cl0 = rl.length ? rl : (window.RACK_CB && window.RACK_CB[r.id]) || [];
    P.map[r.id] = { ids: [...ids].sort(), gids: gl, lids: cl0.filter(i => !ids.has(i) && gl.indexOf(i) < 0) }; ids.forEach(i => (P.bySrc[i] = P.bySrc[i] || []).push(r.id)); });
  RR.forEach(r => { const p = P.map[r.id];
    p.src = p.ids.map(id => { const b = cur[id], n = P.bySrc[id].length, a = b ? b.a : (unk.has(id) ? null : 0), kw = b ? b.kw : 0;
      return { id, fam: id.split('-')[1][0], a, kw, n, k: 1 / n, lv: lvl(a, kw) }; })
      .concat(p.gids.map(id => ({ id, fam: id.split('-')[1][0], a: 0, kw: 0, n: (P.bySrc[id] || []).length, k: 0, lv: 'z', ghost: true })))
      .concat(p.lids.map(id => { const b = cur[id], a = b ? b.a : (unk.has(id) ? null : 0), kw = b ? b.kw : 0; return { id, fam: id.split('-')[1][0], a, kw, n: (P.bySrc[id] || []).length, k: 0, lv: lvl(a, kw), ghost: true, lay: true }; }));
    const lv0 = p.src.filter(s => !s.ghost);
    p.a = lv0.reduce((t, s) => t + (s.a || 0) * s.k, 0); p.kw = lv0.reduce((t, s) => t + (s.kw || 0) * s.k, 0);
    p.nSrc = lv0.reduce((t, s) => t + (s.k || 1), 0); p.capA = (P.lim.limit || DES_A) * p.nSrc; p.capKw = DES_KW * p.nSrc; p.pct = ampPct(p.a, p.nSrc);
    p.max = lv0.reduce((m, s) => Math.max(m, s.a || 0), 0);
    p.zero = p.src.length > 0 && lv0.every(s => s.a == null || s.a < 0.05);
    if (r.st === 'off') p.src.forEach(s => { s.lv = 'z'; });
    p.lv = !p.src.length ? 'nm' : p.zero ? 'z' : !p.nSrc ? 'na' : kwLv(p.kw, p.nSrc); });
}
/* เรียกที่ต้นทุกการวาด: เตรียมข้อมูล (โหลดจาก ⚡ ไฟฟ้า ถ้ายังไม่มี แล้ววาดใหม่ 1 ครั้ง) */
function prep() {
  const rp = window.RackPower, d = rp && rp.cached && rp.cached();
  if (d && !d.empty) { build(getR(), d); P.ok = true; return true; }
  P.ok = false;
  if (rp && !P.loading) { P.loading = true; rp.ensure().then(x => { P.loading = false; if (x && !x.empty && typeof render === 'function') render(); }).catch(() => { P.loading = false; }); }
  return false;
}
const on = () => P.mode && P.ok;
const hit = r => { const p = P.map[r.id]; return !p || P.f === 'all' || (r.st === 'use' && (P.f === 'zero' ? p.zero : (p.lv === 'yl' || p.lv === 'rd' || p.lv === 'bl'))); };

const CSS = `
.pwr-bar{margin:0 0 6px}.pwr-bar .seg{margin-bottom:8px}
.pwr-kpi{grid-template-columns:repeat(4,1fr)}.pwr-kpi div{min-width:0}@media(max-width:560px){.pwr-kpi{grid-template-columns:1fr 1fr}}
.pwr-note{font-size:12.5px;color:var(--mut);margin:2px 0 8px}
.pwr-leg i.z{background:#6f7a93}
.pwr-leg i.fA{background:#c4372b}.pwr-leg i.fB{background:#2368c4}.pwr-leg i.fC{background:#f0c419}.pwr-leg i.fD{background:#1c9c52}
main:has(.pwr-bar.on) .kpi:not(.pwr-kpi),main:has(.pwr-bar.on) .leg:not(.pwr-leg){display:none}
main:has(.pwr-grid){max-width:1240px}
main:has(.pwr-bar.on) .pv.mi{margin-block:8px}
.pwr-d{opacity:.2}
.pwr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;align-items:start}
.pwr-col{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:2px 6px 6px}
.pwr-col .rowh{margin:8px 4px 6px}
.pwr-r{display:grid;grid-template-columns:1fr 76px 1fr;gap:3px;padding:2px;margin:3px 0;border-radius:10px;border:2px solid var(--line);background:var(--card)}
.pwr-r.off{border-style:dashed}
.pwr-L,.pwr-RR{display:flex;flex-direction:column;gap:3px;min-width:0;align-self:stretch}.pwr-L>.pwr-s,.pwr-RR>.pwr-s{flex:1 1 0;min-height:34px}
.pwr-c{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border-radius:8px;background:var(--card2);color:var(--ink);padding:2px 8px 2px 10px;min-height:34px;text-decoration:none;font-size:12.5px;line-height:1.15;border:2px solid var(--line);box-sizing:border-box;position:relative;overflow:hidden;align-self:stretch}
.pwr-c::before,.pwr-c::after{content:'';position:absolute;top:0;bottom:0;width:7px}
.pwr-c::before{left:0;background:var(--gl,var(--line))}.pwr-c::after{right:0;background:var(--gr2,var(--line))}
.pwr-c b{font-size:13.5px}.pwr-c em{font-style:normal;font-size:9.5px;font-weight:700;color:var(--dual)}.pwr-c small{font-size:9.5px;font-weight:600;color:var(--ink);opacity:.8}.pwr-c span{font-size:10px;color:var(--mut);max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pwr-r.empty .pwr-c{opacity:.5}.pwr-r.zero .pwr-c{opacity:.85}
.pwr-s{position:relative;border-radius:8px;padding:2px 6px 5px;color:#fff;min-height:34px;display:flex;flex-direction:column;justify-content:center;cursor:pointer;overflow:hidden;min-width:0}
.pwr-s i{font-style:normal;font-size:9px;opacity:.92;white-space:nowrap;line-height:1.2}.pwr-s b{font-size:13px;line-height:1.15;white-space:nowrap}.pwr-s b small{font-size:9px;font-weight:500;opacity:.85;margin-left:2px}
.pwr-s.fA{background:#c4372b}.pwr-s.fB{background:#2368c4}.pwr-s.fD{background:#1c9c52}.pwr-s.fC{background:#f0c419;color:#1b1b1b}
.pwr-s.z{background:#6f7a93!important;color:#fff!important;opacity:.9;background-image:none;box-shadow:none}
.pwr-s.z i,.pwr-s.z b{color:#fff}
.pwr-r.zero .pwr-s:not(.none),.pwr-r.off .pwr-s:not(.none){background:#6f7a93!important;color:#fff!important;background-image:none}
.pwr-r.off .pwr-c{border-style:dashed}
@keyframes pwrBlink{0%,100%{opacity:1;box-shadow:0 0 0 2px #fff,0 0 10px 2px var(--rd)}50%{opacity:.45;box-shadow:0 0 0 1px #fff,0 0 2px 0 var(--rd)}}
.pwr-s.yl{box-shadow:0 0 0 2px #ffe14d inset}.pwr-s.rd{box-shadow:0 0 0 2px #fff inset,0 0 0 3px #000}.pwr-s.bl{box-shadow:0 0 0 2px #fff inset,0 0 0 3px #000;animation:pwrBlink 1s ease-in-out infinite}
.pwr-s.na{background:#6b7694}.pwr-s.none i{white-space:normal;line-height:1.15}.pwr-s.none{background:transparent;border:1px dashed var(--line);color:var(--mut);cursor:default;opacity:1;background-image:none}
.pwr-s u{position:absolute;right:3px;top:1px;font-size:8px;text-decoration:none;background:#0006;border-radius:4px;padding:0 4px;color:#fff}
.pwr-s .lv{position:absolute;left:0;right:0;bottom:0;height:2px;background:#0004}.pwr-s .lv em{display:block;height:100%;background:#fff}
@media(hover:hover){.pwr-s:hover{filter:brightness(1.12)}}
.pwr-rb,.pwr-card{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;margin:0 0 12px}
.pwr-card{display:block;color:inherit;text-decoration:none;margin:0 0 8px}
.pwr-card.zero,.pwr-rb.zero{box-shadow:inset 3px 0 0 #6f7a93}
.pwr-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.pwr-h b{font-size:15px}
.pwr-tag{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}
.pwr-tag.rd{background:var(--rd);color:#fff}.pwr-tag.bl{background:var(--rd);color:#fff;animation:pwrBlink 1s ease-in-out infinite}.pwr-tag.gy{background:var(--dualbg);color:var(--dual)}.pwr-tag.gr{background:var(--grbg);color:var(--gr)}.pwr-tag.yl{background:var(--yl);color:#3b2d06}
.pwr-warn{margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--card2);border:1px solid var(--line);font-size:13px}
.pwr-sl{display:grid;grid-template-columns:8px 1fr 48px 120px;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);cursor:pointer;font-size:13.5px}
.pwr-sl i{height:24px;border-radius:3px}.pwr-sl .id{font-weight:600}.pwr-sl .id small{color:var(--mut);font-weight:400;margin-left:4px}
.pwr-sl .bar{height:6px;border-radius:4px;background:var(--card2);overflow:hidden}.pwr-sl .bar em{display:block;height:100%}.pwr-sl b{text-align:right}
.pwr-lk{display:inline-block;margin-top:8px;font-size:13px;color:var(--dual);cursor:pointer;text-decoration:underline}

.pwx{margin:0 0 12px;padding:14px;border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 10px 24px -14px var(--sh),inset 0 1px 0 var(--hi)}
.pwx-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px}.pwx-h b{font-size:14.5px;font-weight:600}
.pwx-top{display:flex;align-items:center;gap:16px}
.pwx-ring{--c:var(--gr);position:relative;flex:0 0 88px;width:88px;height:88px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--emp,rgba(128,128,128,.18)) 0)}
.pwx-ring.yl{--c:var(--yl)}.pwx-ring.rd{--c:var(--rd)}.pwx-ring.bl{--c:var(--rd);animation:pwrBlink 1s ease-in-out infinite}.pwx-ring.z{--c:var(--mut)}
.pwx-ring::before{content:"";position:absolute;inset:8px;border-radius:50%;background:var(--cardsolid)}
.pwx-ring b{position:relative;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}.pwx-ring b small{font-size:12px;color:var(--mut);margin-left:1px}
.pwx-cap{font-size:13px;color:var(--mut);line-height:1.5}.pwx-cap b{color:var(--ink);font-size:16px}.pwx-cap small{display:block;font-size:11.5px}
.pwx-sl{margin-top:12px;border-top:1px solid var(--line);padding-top:2px}
.pwx-s{padding:8px 0 4px;cursor:pointer}
.pwx-sh{display:flex;align-items:center;gap:8px;font-size:13px}.pwx-sh>i{flex:0 0 4px;height:15px;border-radius:2px}
.pwx-sh .id{flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pwx-sh .id small{margin-left:6px;font-weight:400;color:var(--mut);font-size:11px}
.pwx-sh .v{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}.pwx-sh .v b{color:var(--ink);font-size:13.5px}.pwx-sh .v em{font-style:normal;margin-left:8px}
.pwx-bar{height:5px;margin-top:6px;border-radius:3px;background:var(--emp,rgba(128,128,128,.18));overflow:hidden}
.pwx-bar em{display:block;height:100%;min-width:2px;border-radius:3px;background:var(--gr)}.pwx-bar em.yl{background:var(--yl)}.pwx-bar em.rd{background:var(--rd)}.pwx-bar em.bl{background:var(--rd);animation:pwrBlink 1s ease-in-out infinite}.pwx-bar em.z{background:var(--mut);opacity:.5}
.pwx-f{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:11.5px;color:var(--mut)}.pwx-f .pwr-lk{margin:0}

/* ════ ผังห้อง · โหมดไฟฟ้า ════
   กติกา: ทุกอย่างในผังใช้ "สี่เหลี่ยมมุมมน 6px" เท่ากันหมด (ช่อง Rack · ป้าย Zone/Net · กรอบโซน) ไม่มีทรงแคปซูลปนกับทรงเหลี่ยม
   ช่อง = [ชิปเลข Rack 26px | kW + ป้ายเล็ก] สูงเท่ากันทุกช่อง แถวจึงเรียงตรงกันทั้งผัง */
main:has(.pwr-bar.on){--pr:6px;--pw-chip:rgba(0,0,0,.24)}
main:has(.pwr-bar.on) .fz{border-radius:8px}
main:has(.pwr-bar.on) :is(.fz>em,.fn>em){border-radius:var(--pr);box-shadow:none;background:#4472c4;background-image:none;font-size:12px;letter-spacing:.02em}
main:has(.pwr-bar.on) .fc-col,main:has(.pwr-bar.on) .fn{gap:4px}
main:has(.pwr-bar.on) .fc{display:flex;align-items:stretch;justify-content:flex-start;gap:0;width:100%;max-width:80px;height:30px;padding:0;border:1px solid transparent;border-radius:var(--pr);box-shadow:none;background-image:none;font-size:11px;line-height:1;font-weight:600;overflow:hidden;transition:transform .15s,box-shadow .15s}
main:has(.pwr-bar.on) .fn .fc{max-width:80px}
@media(hover:hover){main:has(.pwr-bar.on) .fc:hover{transform:scale(1.18);overflow:hidden;box-shadow:0 6px 14px -6px var(--sh,rgba(0,0,0,.4));z-index:3;position:relative}}
/* ซ้าย: ชิปเลข Rack */
main:has(.pwr-bar.on) .fc .pm-n{flex:0 0 26px;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;background:var(--pw-chip);color:inherit}
/* ขวา: kW (ใหญ่) + ป้าย (เล็ก) */
main:has(.pwr-bar.on) .fc .pm-b{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 2px}
main:has(.pwr-bar.on) .fc .pm-k{font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.01em;white-space:nowrap}
main:has(.pwr-bar.on) .fc .pm-l{font-size:8.5px;font-weight:600;opacity:.8;letter-spacing:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
main:has(.pwr-bar.on) .fc .pm-k:empty{display:none}
main:has(.pwr-bar.on) .fc .pm-k:empty + .pm-l{font-size:10px;font-weight:700;opacity:.7}
/* ระดับกระแส */
main:has(.pwr-bar.on) .fc.pm-gr{background:var(--gr);color:#fff}
main:has(.pwr-bar.on) .fc.pm-yl{background:var(--yl);color:#3b2d06;--pw-chip:rgba(0,0,0,.18)}
html[data-skin=soft] main:has(.pwr-bar.on) .fc.pm-yl,html[data-skin=space] main:has(.pwr-bar.on) .fc.pm-yl{color:#fff;--pw-chip:rgba(0,0,0,.24)}
main:has(.pwr-bar.on) .fc.pm-rd{background:var(--rd);color:#fff;box-shadow:0 0 0 1.5px #fff,0 0 0 3px var(--rd);z-index:1;position:relative}
main:has(.pwr-bar.on) .fc.pm-bl{background:var(--rd);color:#fff;z-index:2;position:relative;animation:pwrBlink 1s ease-in-out infinite}
.pm-bl-dot{animation:pwrBlink 1s ease-in-out infinite}
main:has(.pwr-bar.on) .fc.pm-z{background:#6f7a93;color:#fff}
main:has(.pwr-bar.on) .fc:is(.pm-na,.pm-nm){background:var(--dualbg);color:var(--dual);border-color:var(--line);--pw-chip:rgba(128,128,128,.14)}
/* ช่องที่ไม่ใช่ Rack ใช้ไฟ — ทรงเดียวกัน แค่จางลง */
main:has(.pwr-bar.on) .fc.empty{background:var(--emp);color:var(--mut);--pw-chip:rgba(128,128,128,.12)}
main:has(.pwr-bar.on) .fc.cage{background:repeating-linear-gradient(135deg,var(--emp) 0 3px,transparent 3px 6px);border-color:var(--line);color:var(--mut);--pw-chip:transparent}
main:has(.pwr-bar.on) .fc.off{background:transparent;border:1px dashed var(--dual);color:var(--dual);--pw-chip:var(--dualbg)}
main:has(.pwr-bar.on) .fc.off .pm-k{font-size:9.5px;letter-spacing:.04em}
main:has(.pwr-bar.on) .fc.p{outline:none}
main:has(.pwr-bar.on) .fc.pwr-d{opacity:.2}

/* ════ ผังห้อง · โหมดตำแหน่งลูกค้า & Rack ว่าง ════ */
.lf-panel{margin:4px 0 10px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(150deg,var(--card),var(--card2));box-shadow:0 10px 24px -12px var(--sh),inset 0 1px 0 var(--hi)}
.lf-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.lf-row input[type=search],.lf-row select{flex:1 1 200px;min-width:0;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14px;outline:0}
.lf-row input[type=search]:focus,.lf-row select:focus{border-color:var(--dual);box-shadow:0 0 0 3px var(--dualbg)}
.lf-sum{margin-top:9px;font-size:13px;color:var(--mut);display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}
.lf-sum b{color:var(--ink)}
.lf-list{margin-top:9px;max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-right:2px}
.lf-grp{display:flex;flex-wrap:wrap;align-items:center;gap:5px;font-size:12.5px}
.lf-grp>b{color:var(--ink);font-weight:600;margin-right:4px}
.lf-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:12px;font-weight:600;text-decoration:none;transition:transform .15s}
.lf-chip:hover{transform:translateY(-1px);border-color:var(--dual)}
.lf-chip.emp{border-color:var(--grf);background:var(--grbg);color:var(--gr)}
.lf-chip.cust{border-color:var(--dual);background:var(--dualbg);color:var(--dual)}
.lf-chip small{font-weight:400;opacity:.8}
.fc.lf-dim,.t.lf-dim{opacity:.14!important;filter:grayscale(.7)}
.fc.lf-cust-hit{outline:2.5px solid #38bdf8;outline-offset:1px;box-shadow:0 0 14px rgba(56,189,248,.85);z-index:3;position:relative;transform:scale(1.06)}
.t.lf-cust-hit{outline:2.5px solid #38bdf8;outline-offset:1px;box-shadow:0 0 14px rgba(56,189,248,.75);z-index:2;position:relative}
.fc.lf-empty-hit{background:linear-gradient(160deg,#34d399,#059669)!important;color:#fff!important;outline:2px solid #fff;outline-offset:-1px;box-shadow:0 0 14px rgba(16,185,129,.85);z-index:3;position:relative}
/* ผังห้อง · โหมดตำแหน่งลูกค้า: โชว์ [เลข Rack | ชื่อลูกค้า] บนช่องเลย ไม่ต้องกรอง · สีตามลูกค้า (ลูกค้าเดียวกัน = สีเดียวกัน) */
.fc.cu{justify-content:flex-start;gap:0;padding:0;height:30px;max-width:84px;border:1px solid transparent;border-radius:6px;background:var(--cc,var(--dual));color:#fff}
.fc.cu .cu-n{flex:0 0 22px;align-self:stretch;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;background:rgba(0,0,0,.24);color:inherit}
.fc.cu .cu-t{flex:1 1 0;min-width:0;padding:0 3px;font-size:9px;font-weight:600;line-height:1.1;text-align:left;white-space:normal;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.fc.cu.empty{background:var(--emp);color:var(--mut)}.fc.cu.empty .cu-n{background:rgba(128,128,128,.14)}
.fc.cu.cage{background:repeating-linear-gradient(135deg,var(--emp) 0 3px,transparent 3px 6px);border-color:var(--line);color:var(--mut)}.fc.cu.cage .cu-n{background:transparent}
.fc.cu.off{background:var(--dualbg);border:1.5px dashed var(--cc,var(--dual));color:var(--cc,var(--dual))}.fc.cu.off .cu-n{background:rgba(128,128,128,.14)}
.fc.cu.p{outline:none}
/* ════ โหมดเสนอขาย: เลือก Rack ว่างให้ลูกค้า → Export ภาพ (เบลอ Rack ที่มีเจ้าของ / ที่ไม่ได้เลือก) ════ */
.sl-panel .lf-row input[type=text]{flex:1 1 220px;min-width:0;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14px;outline:0}
.sl-panel .lf-row input[type=text]:focus{border-color:var(--dual);box-shadow:0 0 0 3px var(--dualbg)}
.sl-panel .seg{margin:8px 0 0}
.sl-btn{font:inherit;font-size:13.5px;font-weight:700;padding:8px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;transition:transform .15s,filter .15s}
.sl-btn:hover{transform:translateY(-1px)}.sl-btn:disabled{opacity:.4;cursor:not-allowed;transform:none}
.sl-btn.pri{background:var(--dual);border-color:var(--dual);color:#fff}
.sl-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
button.lf-chip{font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.sl-msg{margin-top:8px;font-size:12.5px;color:var(--mut);min-height:1.2em}
.fc[data-rid]{cursor:default}
.fc.sl-ok{cursor:pointer;outline:1.5px dashed rgba(14,165,233,.6);outline-offset:-2px}
.fc.sl-sel{background:linear-gradient(160deg,#38bdf8,#0284c7)!important;color:#fff!important;outline:2px solid #fff;outline-offset:-1px;box-shadow:0 0 0 2px #0ea5e9,0 0 14px rgba(14,165,233,.85);z-index:3;position:relative;cursor:pointer}
.fc.sl-blur{background:var(--emp)!important;background-image:none!important;border-color:transparent!important;color:transparent!important;box-shadow:none!important;filter:blur(3px);opacity:.65;pointer-events:none;-webkit-user-select:none;user-select:none}
.t.lf-empty-hit{background:linear-gradient(160deg,#34d399,#059669)!important;color:#fff!important;box-shadow:0 0 14px rgba(16,185,129,.75);z-index:2;position:relative}
`;
const FC = { A: '#c4372b', B: '#2368c4', C: '#f0c419', D: '#1c9c52' }, LC = { gr: 'var(--gr)', yl: 'var(--yl)', rd: 'var(--rd)', bl: 'var(--rd)', z: '#5a6685', na: '#5a6685' };
const label = r => r.zone === 'Network-Telecom' ? r.name : 'Rack ' + String(r.n).padStart(2, '0');
/* กลุ่ม: Network-Telecom · Cloud · ที่เหลือ (SCG / BAAC / KTC / Co-location) = Co-location */
const grpOf = r => r.zone === 'Network-Telecom' ? 'nt' : r.g === 'Cloud' ? 'cl' : 'co';
function stats(rs) {
  const u = rs.filter(r => r.st === 'use' && P.map[r.id]);
  return { a: rs.reduce((t, r) => t + (P.map[r.id] ? P.map[r.id].a : 0), 0), kw: rs.reduce((t, r) => t + (P.map[r.id] ? P.map[r.id].kw : 0), 0),
    grp: ['co', 'cl', 'nt'].reduce((o, k) => { const l = rs.filter(r => P.map[r.id] && grpOf(r) === k); o[k] = { kw: l.reduce((t, r) => t + P.map[r.id].kw, 0), a: l.reduce((t, r) => t + P.map[r.id].a, 0) }; return o; }, {}),
    zero: u.filter(r => P.map[r.id].zero).length, hot: u.filter(r => ['yl', 'rd', 'bl'].includes(P.map[r.id].lv)).length };
}


/* ── โหมดค้นหาตำแหน่งลูกค้า & Rack ว่าง (ไม่มี Track ชื่อลูกค้า) ── */
const ls = { get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : v; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(KEY + k, v); } catch (_) { /* ignore */ } } };
const LF = { view: (() => { try { return localStorage.getItem(KEY + '_v') || (P.mode ? 'p' : 'n'); } catch (_) { return P.mode ? 'p' : 'n'; } })(),
  csub: ls.get('_cs', 'find'),
  cust: '', custQ: '', emptyZone: '',
  /* โหมดเสนอขาย */
  sel: new Set((() => { try { return JSON.parse(ls.get('_sel', '[]')) || []; } catch (_) { return []; } })()),
  sname: ls.get('_sn', ''), sbm: ls.get('_sbm', 'owned') === 'unsel' ? 'unsel' : 'owned', sprev: ls.get('_sprev', '1') !== '0', smsg: '' };
if (LF.view === 'empty' || LF.view === 'sell') { LF.csub = LF.view; LF.view = 'cust'; }
if (!['n', 'p', 'cust'].includes(LF.view)) LF.view = P.mode ? 'p' : 'n';
if (!['find', 'empty', 'sell'].includes(LF.csub)) LF.csub = 'find';
P.mode = LF.view === 'p';

const isPureEmpty = r => r && r.st === 'empty' && (!r.c || r.c === 'Rack ว่าง' || r.c === '(ไม่ระบุ)' || r.c === '-');
function custList() {
  const m = new Map();
  getR().forEach(r => {
    const c = (r.c || '').trim();
    if (!c || c === 'Rack ว่าง' || c === '(ไม่ระบุ)' || c.startsWith('(')) return;
    m.set(c, (m.get(c) || 0) + 1);
  });
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'th'));
}
function groupByRow(rs) {
  const g = new Map();
  rs.slice().sort((a, b) => (+a.ro - +b.ro) || a.zone.localeCompare(b.zone) || (a.n - b.n)).forEach(r => {
    const k = r.zone + ' · ' + r.row;
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  });
  return [...g.entries()];
}
/* ════════════════════════════════════════════════════════════════
 *  โหมด 🛒 เสนอขาย — เลือกตำแหน่ง Rack ว่างให้ลูกค้า แล้ว Export เป็นภาพ (PNG / PDF / คัดลอก / แชร์)
 *  - แตะ Rack ว่างบนผังห้องเพื่อเลือก/ยกเลิก (เลือกได้เฉพาะ Rack ว่างที่ไม่มีชื่อลูกค้า Track)
 *  - เบลอ 2 แบบ: (ก) เบลอ Rack ที่มีเจ้าของทั้งหมด  (ข) เบลอทุก Rack ที่ไม่ได้เลือก
 *  - ภาพที่ Export วาดใหม่จากผังห้องจริงบนหน้าจอ (ตำแหน่ง/สี/ขนาดเท่าของจริง) แล้วทำเป็นภาพแบน (raster)
 *    ข้อมูลที่เบลอจึงกู้คืนไม่ได้ และชื่อลูกค้า/เลข Rack ที่ถูกเบลอไม่หลุดไปกับไฟล์
 * ════════════════════════════════════════════════════════════════ */
const selRacks = () => getR().filter(r => LF.sel.has(r.id));
const saveSel = () => { ls.set('_sel', JSON.stringify([...LF.sel])); };
const sellBlur = r => !LF.sel.has(r.id) && (LF.sbm === 'unsel' ? true : !isPureEmpty(r));
const ZORD = { Zone1: 0, Zone2: 1, 'Network-Telecom': 2 };
function rowLabels() {
  const m = {};
  ['Zone1', 'Zone2'].forEach(z => {
    [...new Set(getR().filter(r => r.zone === z).map(r => +r.ro))].sort((a, b) => a - b).forEach((ro, i) => { m[z + '|' + ro] = 'Row ' + (i + 1); });
  });
  return m;
}
/* เลือกแล้วเรียงตาม Zone → Row → เลข Rack แล้วจัดกลุ่มเป็น "Zone1 · Row 3" → [Rack...] */
function sellGroups(list) {
  const lab = rowLabels(), g = new Map();
  list.slice().sort((a, b) => ((ZORD[a.zone] ?? 9) - (ZORD[b.zone] ?? 9)) || (+a.ro - +b.ro) || (a.n - b.n) || String(a.id).localeCompare(String(b.id))).forEach(r => {
    const k = r.zone === 'Network-Telecom' ? 'Network-Telecom' : r.zone + ' · ' + (lab[r.zone + '|' + (+r.ro)] || r.row || '');
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  });
  return [...g.entries()];
}
const sellTag = r => r.zone === 'Network-Telecom' ? String(r.name || r.id) : 'R' + r.n;
const canShareFiles = (() => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch (_) { return false; } })();

function sellPanel(c) {
  if (c !== 'plan') return '<div class="sl-sub"><div class="lf-sum">โหมดเลือกตำแหน่ง Rack ให้ลูกค้าใหม่ใช้งานบน <a href="#hall/plan" style="color:var(--dual);text-decoration:underline">ผังห้อง</a> — แตะ Rack ว่างเพื่อเลือกให้ลูกค้า แล้ว Export เป็นภาพ/PowerPoint ส่งทางอีเมล</div></div>';
  const sel = selRacks(), grps = sellGroups(sel), nPure = getR().filter(isPureEmpty).length;
  const allC = custList();
  return '<div class="sl-sub">' +
    '<div class="lf-row">' +
      '<input type="text" data-sname placeholder="พิมพ์ชื่อลูกค้า / บริษัท (แสดงบนหัวภาพ)" value="' + esc(LF.sname) + '">' +
      '<select data-spickcust><option value="">-- หรือเลือกจากลูกค้าเดิม --</option>' +
      allC.map(([n]) => '<option value="' + esc(n) + '"' + (n === LF.sname ? ' selected' : '') + '>' + esc(n) + '</option>').join('') +
      '</select>' +
    '</div>' +
    '<div class="seg">' +
      '<a data-sbm="owned" class="' + (LF.sbm === 'owned' ? 'on' : '') + '">เบลอ Rack ที่มีเจ้าของ</a>' +
      '<a data-sbm="unsel" class="' + (LF.sbm === 'unsel' ? 'on' : '') + '">เบลอ Rack ที่ไม่ได้เลือก</a>' +
      '<a data-sprev class="' + (LF.sprev ? 'on' : '') + '">👁 ดูตัวอย่างเบลอบนผัง: ' + (LF.sprev ? 'เปิด' : 'ปิด') + '</a></div>' +
    '<div class="lf-sum"><span>แตะ Rack <b>ว่าง</b> ในผังเพื่อเลือก/ยกเลิก (Rack ว่างที่ไม่มีชื่อ Track ทั้งหมด ' + nPure + ' Rack) · เลือกแล้ว <b>' + sel.length + '</b> Rack</span>' +
      (sel.length ? '<button type="button" class="lf-chip" data-sclr>ล้างที่เลือก</button>' : '') + '</div>' +
    (grps.length ? '<div class="lf-list">' + grps.map(([k, l]) => '<div class="lf-grp"><b>' + esc(k) + '</b>' + l.map(r => '<button type="button" class="lf-chip cust" data-sdel="' + esc(r.id) + '" title="เอาออก">' + esc(sellTag(r)) + ' ✕</button>').join('') + '</div>').join('') + '</div>' : '') +
    '<div class="sl-act">' +
      '<button type="button" class="sl-btn pri" data-sx="png"' + (sel.length ? '' : ' disabled') + '>⬇ ภาพ PNG</button>' +
      '<button type="button" class="sl-btn" data-sx="pdf"' + (sel.length ? '' : ' disabled') + '>⬇ PDF</button>' +
      '<button type="button" class="sl-btn" data-sx="pptx"' + (sel.length ? '' : ' disabled') + '>📊 PowerPoint (.pptx)</button>' +
      '<button type="button" class="sl-btn" data-sx="copy"' + (sel.length ? '' : ' disabled') + '>📋 คัดลอกรูป (วางในอีเมล)</button>' +
      (canShareFiles ? '<button type="button" class="sl-btn" data-sx="share"' + (sel.length ? '' : ' disabled') + '>📤 แชร์</button>' : '') + '</div>' +
    '<div class="sl-msg" id="sl-msg">' + esc(LF.smsg || '') + '</div>' +
  '</div>';
}
function sellCell(r, html) {
  const m = /^<(a|span) class="fc ([^"]*)"([^>]*)>/.exec(html); if (!m) return html;
  const sel = LF.sel.has(r.id), blur = LF.sprev && sellBlur(r);
  const cls = m[2].trim() + (sel ? ' sl-sel' : '') + (!sel && isPureEmpty(r) ? ' sl-ok' : '') + (blur ? ' sl-blur' : '');
  const attrs = m[3].replace(/\shref="[^"]*"/, '');
  return html.replace(m[0], '<' + m[1] + ' class="fc ' + cls + '" data-rid="' + esc(r.id) + '"' + attrs + '>');
}
const sellMsg = t => { LF.smsg = t || ''; const el = document.getElementById('sl-msg'); if (el) el.textContent = LF.smsg; };

/* ── วาดภาพ Export: อ่านตำแหน่ง/สีจากผังห้องจริงบนหน้าจอ (.fp) แล้ววาดลง Canvas ── */
function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function wrapText(ctx, text, maxW) {
  const out = []; let line = '';
  String(text).split(' ').forEach(w => {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW || !line) line = t; else { out.push(line); line = w; }
  });
  if (line) out.push(line); return out;
}
async function sellRender(report, compactImage) {
  const fp = document.querySelector('.pv:not(.mi) .fp');
  if (!fp) throw new Error('ต้องอยู่ที่หน้าผังห้อง');
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (_) { /* ignore */ } }
  const sel = report.rows, selectedIds = new Set(sel.map(r => r.id)), grps = report.title === 'ผัง Rack ว่าง' ? [] : sellGroups(sel), idm = new Map(getR().map(r => [r.id, r]));
  const W = fp.offsetWidth, H = fp.offsetHeight, fpr = fp.getBoundingClientRect(), k = (fpr.width / W) || 1;
  const box = el => { const b = el.getBoundingClientRect(); return { x: (b.left - fpr.left) / k, y: (b.top - fpr.top) / k, w: b.width / k, h: b.height / k }; };
  const root = getComputedStyle(document.documentElement), body = getComputedStyle(document.body);
  const ff = body.fontFamily || 'sans-serif', ink = root.getPropertyValue('--ink').trim() || '#222', mut = root.getPropertyValue('--mut').trim() || '#777';
  const bg = root.getPropertyValue('--cardsolid').trim() || '#ffffff', emp = root.getPropertyValue('--emp').trim() || 'rgba(128,128,128,.2)';
  const PAD = 28, CW = W + PAD * 2, date = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  const cust = report.customer, mode = report.mask;
  const marker = report.title === 'ผัง Rack ว่าง' ? 'Rack ว่าง' : report.title === 'ผังตำแหน่ง Rack ลูกค้า' ? 'Rack ของลูกค้า' : 'ตำแหน่งที่เลือก';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };

  /* ส่วนหัว: ชื่อเรื่อง + ลูกค้า + วันที่ + รายการตำแหน่งที่เลือก */
  const tc = mk(10, 10).getContext('2d'), maxW = CW - PAD * 2;
  const lines = [];
  lines.push({ t: report.title, f: '700 30px ' + ff, c: ink, h: 40 });
  if (cust) lines.push({ t: cust, f: '600 20px ' + ff, c: ink, h: 30 });
  lines.push({ t: 'จัดทำเมื่อ ' + date, f: '400 13px ' + ff, c: mut, h: 24 });
  lines.push({ t: marker + ' · ' + sel.length + ' Rack', f: '700 15px ' + ff, c: '#0284c7', h: 26 });
  const gl = grps.map(([key, l]) => key + ':  ' + l.map(sellTag).join(', '));
  const para = gl.length > 8 ? [gl.join('    ·    ')] : gl;
  tc.font = '500 14px ' + ff;
  para.forEach(p => wrapText(tc, p, maxW).forEach(t => lines.push({ t, f: '500 14px ' + ff, c: ink, h: 22 })));
  const headerH = 50 + PAD + lines.reduce((t, l) => t + l.h, 0) + 14 + 30;
  const footH = 44, TH = headerH + H + footH;
  // Bound both dimensions and the backing store on mobile browsers.
  const pixels = compactImage ? 4000000 : 16000000;
  const maxSide = compactImage ? 4096 : 8192;
  const SC = Math.min(4, Math.sqrt(pixels / (CW * TH)), maxSide / Math.max(CW, TH));
  const cv = mk(CW * SC, TH * SC), ctx = cv.getContext('2d', {alpha:false});
  ctx.scale(SC, SC); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, TH);

  /* หัวกระดาษ */
  const band = ctx.createLinearGradient(0,0,CW,0);
  band.addColorStop(0,'#102d45'); band.addColorStop(1,'#125a60');
  ctx.fillStyle=band; ctx.fillRect(0,0,CW,headerH-36);
  ctx.fillStyle='#5eead4'; ctx.fillRect(0,0,8,headerH-36);
  ctx.font='700 16px '+ff; ctx.fillText('IDC3   /   PHASE 1',PAD,30);
  ctx.textAlign='right'; ctx.fillText('RACK LAYOUT',CW-PAD,30); ctx.textAlign='left';
  let y=50+PAD; lines.forEach(l=>{ctx.font=l.f;ctx.fillStyle='#f0fdfa';ctx.fillText(l.t,PAD,y+l.h/2,maxW);y+=l.h});
  /* legend */
  const ly = y + 14 + 6; let lxp = PAD;
  const leg = (draw, text) => { draw(lxp, ly); ctx.font = '500 12.5px ' + ff; ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.fillText(text, lxp + 30, ly); lxp += 30 + ctx.measureText(text).width + 22; };
  leg((x, yy) => { rr(ctx, x, yy - 9, 24, 18, 4); const g = ctx.createLinearGradient(0, yy - 9, 0, yy + 9); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0284c7'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }, marker);
  if (mode === 'owned') leg((x, yy) => { rr(ctx, x, yy - 9, 24, 18, 4); ctx.fillStyle = emp; ctx.fill(); }, 'Rack ว่าง');
  leg((x, yy) => { rr(ctx, x, yy - 9, 24, 18, 4); ctx.fillStyle = 'rgba(148,163,184,.42)'; ctx.fill(); ctx.setLineDash([3, 2]); ctx.strokeStyle = mut; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); }, mode === 'owned' ? 'Rack ที่มีผู้ใช้งาน (ปิดบัง)' : 'ส่วนที่ไม่ได้เลือก (ปิดบัง)');

  const ox = PAD, oy = headerH;
  const tr = x => { x.save(); x.translate(ox, oy); };
  /* พื้นโซน (คงสีและตำแหน่งตามผังเดิม 100%) */
  fp.querySelectorAll('.fz').forEach(el => { const b = box(el), cs = getComputedStyle(el); tr(ctx); rr(ctx, b.x, b.y, b.w, b.h, parseFloat(cs.borderTopLeftRadius) || 6); ctx.fillStyle = cs.backgroundColor; ctx.fill(); ctx.restore(); });

  /* วาดช่อง Rack (คงลักษณะ layout และสีธีมเดิม) */
  const cells = [...fp.querySelectorAll('.fc[data-rid],.fc[data-layout-id]')].map(el => ({ el, r: idm.get(el.dataset.rid || el.dataset.layoutId), b: box(el) })).filter(o => o.r);
  const drawCell = (x, o, selected) => {
    const { el, r, b } = o, cs = getComputedStyle(el), rad = parseFloat(cs.borderTopLeftRadius) || 4;
    x.save(); x.translate(ox, oy);

    rr(x, b.x, b.y, b.w, b.h, rad);
    if (selected) { const g = x.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0284c7'); x.fillStyle = g; x.fill(); x.shadowBlur = 0; x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke(); }
    else if (el.classList.contains('cage')) { x.fillStyle = bg; x.fill(); x.save(); x.clip(); x.strokeStyle = emp; x.lineWidth = 3; for (let i = -b.h; i < b.w; i += 6) { x.beginPath(); x.moveTo(b.x + i, b.y + b.h); x.lineTo(b.x + i + b.h, b.y); x.stroke(); } x.restore(); rr(x, b.x, b.y, b.w, b.h, rad); x.lineWidth = 1; x.strokeStyle = cs.borderTopColor; x.stroke(); }
    else {
      x.fillStyle = cs.backgroundColor; x.fill();
      const bw = parseFloat(cs.borderTopWidth) || 0;
      if (bw > 0 && cs.borderTopStyle !== 'none' && cs.borderTopColor !== 'rgba(0, 0, 0, 0)') { if (cs.borderTopStyle === 'dashed') x.setLineDash([3, 2]); x.lineWidth = bw; x.strokeStyle = cs.borderTopColor; x.stroke(); x.setLineDash([]); }
    }
    const fs = parseFloat(cs.fontSize) || 10.5, num = String(r.n), lb = r.lb ? '(' + r.lb + ')' : '';
    x.font = (selected ? '800 ' : '600 ') + (fs + (selected ? 1 : 0)) + 'px ' + ff; const wn = x.measureText(num).width;
    x.font = '600 9px ' + ff; const wl = lb ? x.measureText(lb).width : 0, tot = wn + (lb ? 3 + wl : 0), sx = b.x + (b.w - tot) / 2, cy = b.y + b.h / 2 + .5;
    x.fillStyle = selected ? '#fff' : cs.color; x.textAlign = 'left';
    x.font = (selected ? '800 ' : '600 ') + (fs + (selected ? 1 : 0)) + 'px ' + ff; x.fillText(num, sx, cy);
    if (lb) { x.font = '600 9px ' + ff; x.fillText(lb, sx + wn + 3, cy); }
    x.restore();
  };
  const drawMasked = (x, o) => {
    const { el, b } = o, cs = getComputedStyle(el), rad = parseFloat(cs.borderTopLeftRadius) || 4;
    x.save(); x.translate(ox, oy);
    rr(x, b.x, b.y, b.w, b.h, rad);
    x.fillStyle = 'rgba(148,163,184,.36)'; x.fill();
    x.lineWidth = 1; x.strokeStyle = 'rgba(148,163,184,.28)'; x.stroke();
    x.restore();
  };
  const masked = r => !selectedIds.has(r.id) && (mode !== 'owned' || !isPureEmpty(r));
  const blurred=cells.filter(o=>masked(o.r)), clear=cells.filter(o=>!masked(o.r)&&!selectedIds.has(o.r.id)), picked=cells.filter(o=>selectedIds.has(o.r.id));
  blurred.forEach(o => drawMasked(ctx, o));

  /* กรอบโซน · ป้าย Zone/Net · หัวคอลัมน์ Row (คมชัดทับบนส่วนที่เบลอ คงสีเดิม 100%) */
  fp.querySelectorAll('.fz').forEach(el => { const b = box(el), cs = getComputedStyle(el); tr(ctx); rr(ctx, b.x, b.y, b.w, b.h, parseFloat(cs.borderTopLeftRadius) || 6); ctx.lineWidth = parseFloat(cs.borderTopWidth) || 2; ctx.strokeStyle = cs.borderTopColor; ctx.stroke(); ctx.restore(); });
  fp.querySelectorAll('.fz>em,.fn>em').forEach(el => { const b = box(el), cs = getComputedStyle(el); tr(ctx); rr(ctx, b.x, b.y, b.w, b.h, parseFloat(cs.borderTopLeftRadius) || 4); ctx.fillStyle = cs.backgroundColor; ctx.fill(); ctx.font = '700 ' + (parseFloat(cs.fontSize) || 12) + 'px ' + ff; ctx.fillStyle = cs.color; ctx.textAlign = 'center'; ctx.fillText(el.textContent, b.x + b.w / 2, b.y + b.h / 2 + .5); ctx.restore(); });
  fp.querySelectorAll('.fc-col>b').forEach(el => { const b = box(el), cs = getComputedStyle(el); tr(ctx); ctx.font = '700 ' + (parseFloat(cs.fontSize) || 12) + 'px ' + ff; ctx.fillStyle = cs.color; ctx.textAlign = 'center'; ctx.fillText(el.textContent, b.x + b.w / 2, b.y + b.h / 2); ctx.restore(); });
  clear.forEach(o => drawCell(ctx, o, false));
  picked.forEach(o => drawCell(ctx, o, true));

  /* ท้ายกระดาษ */
  ctx.textAlign = 'left'; ctx.font = '400 12px ' + ff; ctx.fillStyle = mut;
  const note = 'สีฟ้า · ' + marker + '   /   สีเทา · ' + (mode === 'owned' ? 'ปิดบัง Rack ที่มีผู้ใช้งาน' : 'ปิดบังตำแหน่งอื่น');
  ctx.fillText(note, PAD, headerH + H + 20); ctx.textAlign = 'right'; ctx.fillText('สร้างจากระบบ Face Rack · ' + date, CW - PAD, headerH + H + 20);
  return { cv, w: cv.width, h: cv.height };
}
async function layoutPdf(canvas) {
  const iw = canvas.width, ih = canvas.height, ctx = canvas.getContext('2d');
  // Stream lossless RGB strips to avoid a second full-size pixel buffer.
  let row = 0;
  const rgbStream = new ReadableStream({
    pull(controller) {
      if (row >= ih) { controller.close(); return; }
      const count = Math.min(32, ih - row);
      const pixels = ctx.getImageData(0, row, iw, count).data;
      const rgb = new Uint8Array(iw * count * 3);
      for (let i = 0, j = 0; i < pixels.length; i += 4) {
        rgb[j++] = pixels[i]; rgb[j++] = pixels[i + 1]; rgb[j++] = pixels[i + 2];
      }
      row += count; controller.enqueue(rgb);
    }
  });
  const compressed = typeof CompressionStream !== 'undefined';
  const stream = compressed ? rgbStream.pipeThrough(new CompressionStream('deflate')) : rgbStream;
  const rgbBytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const land = iw > ih, PW = land ? 841.89 : 595.28, PH = land ? 595.28 : 841.89, M = 24;
  const sc = Math.min((PW - 2 * M) / iw, (PH - 2 * M) / ih), w = iw * sc, h = ih * sc, x = (PW - w) / 2, y = (PH - h) / 2;
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = u => { parts.push(u); len += u.length; }, str = s => push(enc.encode(s));
  const obj = (n, body) => { offs[n] = len; str(n + ' 0 obj\n' + body + '\nendobj\n'); };
  str('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW.toFixed(2) + ' ' + PH.toFixed(2) + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offs[4] = len; str('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + iw + ' /Height ' + ih + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 ' + (compressed ? '/Filter /FlateDecode ' : '') + '/Length ' + rgbBytes.length + ' >>\nstream\n'); push(rgbBytes); str('\nendstream\nendobj\n');
  const cs = 'q ' + w.toFixed(2) + ' 0 0 ' + h.toFixed(2) + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' cm /Im0 Do Q';
  obj(5, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
  const xr = len; let t = 'xref\n0 6\n0000000000 65535 f \n';
  for (let n = 1; n <= 5; n++) t += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
  str(t + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
function zipStore(entries) {
  const enc = new TextEncoder();
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); tbl[i] = c >>> 0; }
  const crc32 = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = tbl[(c ^ u[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u16 = n => new Uint8Array([n & 255, (n >>> 8) & 255]);
  const u32 = n => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  const loc = [], cen = []; let off = 0;
  entries.forEach(([name, data]) => {
    const nm = enc.encode(name), dt = typeof data === 'string' ? enc.encode(data) : data, cr = crc32(dt), sz = dt.length;
    loc.push(new Uint8Array([80, 75, 3, 4, 20, 0, 0, 8, 0, 0, 0, 0, 0, 0]), u32(cr), u32(sz), u32(sz), u16(nm.length), u16(0), nm, dt);
    cen.push(new Uint8Array([80, 75, 1, 2, 20, 0, 20, 0, 0, 8, 0, 0, 0, 0, 0, 0]), u32(cr), u32(sz), u32(sz), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), nm);
    off += 30 + nm.length + sz;
  });
  const cdSz = cen.reduce((t, a) => t + a.length, 0);
  const eocd = [new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0]), u16(entries.length), u16(entries.length), u32(cdSz), u32(off), u16(0)];
  return new Blob([...loc, ...cen, ...eocd], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}
function pngToPptx(png, iw, ih) {
  const SW = 12192000, SH = 6858000, M = 320000;
  const sc = Math.min((SW - 2 * M) / iw, (SH - 2 * M) / ih), w = Math.round(iw * sc), h = Math.round(ih * sc), x = Math.round((SW - w) / 2), y = Math.round((SH - h) / 2);
  return zipStore([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>'],
    ['ppt/presentation.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'],
    ['ppt/_rels/presentation.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/></Relationships>'],
    ['ppt/slideMasters/slideMaster1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'],
    ['ppt/slideMasters/_rels/slideMaster1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>'],
    ['ppt/slideLayouts/slideLayout1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld></p:sldLayout>'],
    ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>'],
    ['ppt/theme/theme1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Default"><a:themeElements><a:clrScheme name="Default"><a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F2937"/></a:dk2><a:lt2><a:srgbClr val="F3F4F6"/></a:lt2><a:accent1><a:srgbClr val="0284C7"/></a:accent1><a:accent2><a:srgbClr val="38BDF8"/></a:accent2><a:accent3><a:srgbClr val="10B981"/></a:accent3><a:accent4><a:srgbClr val="F59E0B"/></a:accent4><a:accent5><a:srgbClr val="EF4444"/></a:accent5><a:accent6><a:srgbClr val="64748B"/></a:accent6><a:hlink><a:srgbClr val="0284C7"/></a:hlink><a:folHlink><a:srgbClr val="6366F1"/></a:folHlink></a:clrScheme><a:fontScheme name="Default"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Default"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>'],
    ['ppt/slides/slide1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/><p:pic><p:nvPicPr><p:cNvPr id="2" name="RackLayout"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld></p:sld>'],
    ['ppt/slides/_rels/slide1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/></Relationships>'],
    ['ppt/media/image1.png', png]
  ]);
}
const toBlob = (cv, type, q) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('สร้างไฟล์ไม่สำเร็จ (ภาพใหญ่เกินหน่วยความจำ)')), type, q));
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
const fileBase = () => {
  const d = new Date(), p = n => String(n).padStart(2, '0'), safe = (LF.sname || '').trim().replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40);
  return 'Rack-Proposal' + (safe ? '_' + safe : '') + '_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
};
function mobileLayoutExport() {
  return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && matchMedia('(max-width: 1024px)').matches;
}
let releaseReadyFile = null;
function showReadyImage(blob, name) {
  if (releaseReadyFile) releaseReadyFile();
  const host = document.querySelector('.lf-panel');
  if (!host) return;
  const panel = document.createElement('div');
  panel.className = 'map-export'; panel.setAttribute('aria-label', 'ไฟล์ PNG พร้อมแล้ว');
  const url = URL.createObjectURL(blob);
  const file = new File([blob], name, {type:'image/png'});
  const link = document.createElement('a');
  link.className = 'sl-btn'; link.textContent = 'ดาวน์โหลด PNG';
  link.href = url; link.download = name; link.target = '_blank'; link.rel = 'noopener';
  panel.append(link);
  if (navigator.canShare && navigator.canShare({files:[file]})) {
    const share = document.createElement('button');
    share.type = 'button'; share.textContent = 'บันทึก / แชร์รูป';
    share.onclick = async () => {
      try { await navigator.share({files:[file], title:name}); }
      catch (err) { if (err.name !== 'AbortError') sellMsg('ใช้ปุ่มดาวน์โหลด PNG เพื่อบันทึกรูป'); }
    };
    panel.prepend(share);
  }
  host.prepend(panel);
  // Keep the URL alive while the viewer is open. Release it when its panel is replaced.
  const observer = new MutationObserver(() => { if (!panel.isConnected) clear(); });
  function clear() {
    observer.disconnect(); URL.revokeObjectURL(url); panel.remove();
    if (releaseReadyFile === clear) releaseReadyFile = null;
  }
  releaseReadyFile = clear;
  observer.observe(document.getElementById('m'), {childList:true, subtree:true});
}
let sellBusy = false;
function layoutReport() {
  if(LF.csub==='empty') return {title:'ผัง Rack ว่าง',customer:LF.emptyZone||'ทุกโซน',mask:'unsel',rows:getR().filter(r=>isPureEmpty(r)&&(!LF.emptyZone||r.zone===LF.emptyZone))};
  if(LF.csub==='find') return {title:'ผังตำแหน่ง Rack ลูกค้า',customer:LF.cust,mask:'unsel',rows:getR().filter(r=>LF.cust&&r.c===LF.cust)};
  return {title:'ข้อเสนอตำแหน่ง Rack',customer:LF.sname.trim(),mask:LF.sbm,rows:selRacks()};
}
async function sellExport(kind) {
  if (sellBusy) return;
  const report=layoutReport();
  if (!report.rows.length) { sellMsg('ยังไม่ได้เลือก Rack — แตะ Rack ว่างในผังก่อน'); return; }
  sellBusy = true; sellMsg('กำลังสร้างภาพ…');
  if (releaseReadyFile) releaseReadyFile();
  let canvas;
  try {
    const compactImage = ['png','share','copy'].includes(kind) && mobileLayoutExport();
    const rendered = await sellRender(report, compactImage);
    canvas = rendered.cv;
    const {cv, w, h} = rendered, base = LF.csub==='sell' ? fileBase() : ('IDC3-P1_'+report.title+'_'+report.customer+'_'+new Date().toISOString().slice(0,10)).replace(/[\\/:*?"<>|]/g,'_');
    if (kind === 'pdf') {
      saveBlob(await layoutPdf(cv), base + '.pdf'); sellMsg('✓ ดาวน์โหลด PDF แล้ว');
    } else if (kind === 'pptx') {
      const pb = await toBlob(cv, 'image/png'), png = new Uint8Array(await pb.arrayBuffer());
      saveBlob(pngToPptx(png, w, h), base + '.pptx'); sellMsg('✓ ดาวน์โหลด PowerPoint (.pptx) แล้ว');
    } else {
      const blob = await toBlob(cv, 'image/png');
      cv.width = cv.height = 1; canvas = null;
      if (compactImage && kind !== 'copy') {
        showReadyImage(blob, base + '.png'); sellMsg('รูปพร้อมแล้ว เลือกบันทึกหรือดาวน์โหลด PNG');
      } else if (kind === 'copy') {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); sellMsg('✓ คัดลอกรูปแล้ว — กด Ctrl+V / วางในอีเมลได้เลย'); }
        catch (_) { saveBlob(blob, base + '.png'); sellMsg('เบราว์เซอร์นี้ไม่อนุญาตให้คัดลอกรูป — ดาวน์โหลดเป็นไฟล์ PNG ให้แทนแล้ว'); }
      } else if (kind === 'share') {
        try { await navigator.share({ files: [new File([blob], base + '.png', { type: 'image/png' })], title: 'ข้อเสนอตำแหน่ง Rack' }); sellMsg('✓ แชร์แล้ว'); }
        catch (err) { sellMsg(err && err.name === 'AbortError' ? '' : 'แชร์ไม่ได้ — ลองดาวน์โหลดแทน'); }
      } else { saveBlob(blob, base + '.png'); sellMsg('✓ ดาวน์โหลดภาพ PNG แล้ว'); }
    }
  } catch (err) { sellMsg('Export ไม่สำเร็จ: ' + (err && err.message || err)); }
  finally { if (canvas) canvas.width = canvas.height = 1; sellBusy = false; }
}
/* อัปเดตช่อง/แผงในที่เดิม (ไม่เรียก render ใหม่ เพราะผังจะรีเซ็ตซูมกลับเป็นภาพรวมทุกครั้ง) */
function sellSync(el) {
  const r = getR().find(x => x.id === el.dataset.rid); if (!r) return;
  const sel = LF.sel.has(r.id);
  el.classList.toggle('sl-sel', sel); el.classList.toggle('sl-ok', !sel && isPureEmpty(r)); el.classList.toggle('sl-blur', !!(LF.sprev && sellBlur(r)));
}
function sellRefresh(all) {
  if (all) document.querySelectorAll('.fc[data-rid]').forEach(sellSync);
  const p = document.querySelector('.sl-sub');
  if (p) { const t = document.createElement('div'); t.innerHTML = sellPanel('plan'); p.replaceWith(t.firstElementChild); }
}
document.addEventListener('click', e => {
  const exportBtn=e.target.closest('[data-layout-export]');
  if(exportBtn){sellExport(exportBtn.dataset.layoutExport);return}
  if (LF.view !== 'cust' || LF.csub !== 'sell') return;
  const q = s => e.target.closest && e.target.closest(s);
  const c = q('.fc[data-rid]'), bm = q('[data-sbm]'), pv = q('[data-sprev]'), del = q('[data-sdel]'), clr = q('[data-sclr]'), xp = q('[data-sx]');
  if (c) {
    e.preventDefault();
    const id = c.dataset.rid, r = getR().find(x => x.id === id); if (!r) return;
    if (LF.sel.has(id)) { LF.sel.delete(id); LF.smsg = ''; }
    else if (isPureEmpty(r)) { LF.sel.add(id); LF.smsg = ''; }
    else LF.smsg = 'Rack นี้มีผู้ใช้งาน/ถูกจองไว้แล้ว — เลือกได้เฉพาะ Rack ว่าง';
    saveSel(); sellSync(c); sellRefresh(false);
  } else if (bm) { LF.sbm = bm.dataset.sbm; ls.set('_sbm', LF.sbm); sellRefresh(true); }
  else if (pv) { LF.sprev = !LF.sprev; ls.set('_sprev', LF.sprev ? '1' : '0'); sellRefresh(true); }
  else if (del) { LF.sel.delete(del.dataset.sdel); saveSel(); sellRefresh(true); }
  else if (clr) { LF.sel.clear(); LF.smsg = ''; saveSel(); sellRefresh(true); }
  else if (xp) { sellExport(xp.dataset.sx); }
});
document.addEventListener('input', e => {
  if (e.target && e.target.matches && e.target.matches('[data-sname]')) { LF.sname = e.target.value; ls.set('_sn', LF.sname); }
});

function lfPanel(c) {
  if (LF.view !== 'cust') return '';
  const rs = getR(), allPure = rs.filter(isPureEmpty);
  const subBar = '<div class="seg" style="margin-bottom:8px">' +
    '<a data-csub="find" class="' + (LF.csub === 'find' ? 'on' : '') + '">ค้นหาลูกค้า</a>' +
    '<a data-csub="empty" class="' + (LF.csub === 'empty' ? 'on' : '') + '">Rack ว่าง (' + allPure.length + ')</a>' +
    '<a data-csub="sell" class="' + (LF.csub === 'sell' ? 'on' : '') + '">เสนอ Rack' + (LF.sel.size ? ' (' + LF.sel.size + ')' : '') + '</a>' +
  '</div>';

  const exportActions = c === 'plan' && LF.csub!=='sell' && layoutReport().rows.length ? '<div class="map-export">ส่งออกผัง '+['png','pdf','pptx'].map(k=>'<button type="button" data-layout-export="'+k+'">'+k.toUpperCase()+'</button>').join('')+'<span id="sl-msg" role="status"></span></div>' : '';
  if (LF.csub === 'sell') {
    return '<div class="lf-panel sl-panel">' + subBar + sellPanel(c) + '</div>';
  }
  if (LF.csub === 'empty') {
    const trackedEmpty = rs.filter(r => r.st === 'empty' && !isPureEmpty(r)).length;
    const zCounts = ['Zone1', 'Zone2', 'Network-Telecom'].map(z => [z, allPure.filter(r => r.zone === z).length]);
    const hits = allPure.filter(r => (c === 'plan' ? (!LF.emptyZone || r.zone === LF.emptyZone) : r.zone === c));
    return '<div class="lf-panel">' + subBar + exportActions +
      (c === 'plan' ? '<div class="seg" style="margin-bottom:6px"><a data-pez="" class="' + (!LF.emptyZone ? 'on' : '') + '">ทุกโซน (' + allPure.length + ')</a>' +
        zCounts.map(([z, n]) => '<a data-pez="' + esc(z) + '" class="' + (LF.emptyZone === z ? 'on' : '') + '">' + esc(z) + ' (' + n + ')</a>').join('') + '</div>' : '') +
      '<div class="lf-sum"><span>Rack ว่าง (ไม่มีชื่อลูกค้า Track): <b>' + hits.length + '</b> Rack</span>' +
      (trackedEmpty ? '<span>· ไม่นับ Rack ว่างที่มีชื่อลูกค้า Track อยู่ ' + trackedEmpty + ' Rack</span>' : '') + '</div>' +
    '</div>';
  }

  const allC = custList(), q = LF.custQ.trim().toLowerCase();
  const filtC = q ? allC.filter(([n]) => n.toLowerCase().includes(q)) : allC;
  if (LF.cust && !allC.some(([n]) => n === LF.cust)) LF.cust = '';
  const hits = LF.cust ? rs.filter(r => r.c === LF.cust && (c === 'plan' || r.zone === c)) : [];
  const allHits = LF.cust ? rs.filter(r => r.c === LF.cust) : [];
  const byZ = ['Zone1', 'Zone2', 'Network-Telecom'].map(z => [z, allHits.filter(r => r.zone === z).length]).filter(x => x[1] > 0);
  const grps = groupByRow(hits);
  return '<div class="lf-panel">' + subBar + exportActions +
    '<div class="lf-row">' +
      '<input type="search" data-pcq placeholder="พิมพ์ชื่อลูกค้าเพื่อไฮไลต์..." value="' + esc(LF.custQ) + '">' +
      '<select data-pcust><option value="">-- เลือกลูกค้า (' + filtC.length + ' ราย) --</option>' +
      filtC.map(([n, cnt]) => '<option value="' + esc(n) + '"' + (n === LF.cust ? ' selected' : '') + '>' + esc(n) + ' (' + cnt + ' Rack)</option>').join('') +
      '</select>' +
    '</div>' +
    (LF.cust ? (
      '<div class="lf-sum"><span>ลูกค้า <b>' + esc(LF.cust) + '</b> · พบทั้งหมด <b>' + allHits.length + '</b> Rack' +
      (c !== 'plan' ? ' (ในหน้านี้ ' + hits.length + ' Rack)' : '') + '</span>' +
      (byZ.length ? '<span>' + byZ.map(([z, n]) => '<a href="#hall/L:' + encodeURIComponent(z) + '" style="color:var(--dual);text-decoration:underline">' + esc(z) + ': ' + n + '</a>').join(' · ') + '</span>' : '') +
      '</div>' +
      (grps.length ? '<div class="lf-list">' + grps.map(([k, l]) =>
        '<div class="lf-grp"><b>' + esc(k) + '</b>' + l.map(r => '<a class="lf-chip cust" href="#rack/' + encodeURIComponent(r.id) + '">R' + esc(r.n) + (r.lb ? '<small>(' + esc(r.lb) + ')</small>' : '') + (r.st === 'empty' ? '<small>· ว่าง</small>' : r.st === 'cage' ? '<small>· กรง</small>' : '') + '</a>').join('') + '</div>'
      ).join('') + '</div>' : '<div class="lf-sum">ไม่พบ Rack ของลูกค้ารายนี้ในโซนที่เลือก</div>')
    ) : '<div class="lf-sum">ชื่อลูกค้าแสดงบนช่อง Rack ในผังแล้ว (สีเดียวกัน = ลูกค้าเดียวกัน) · เลือก/พิมพ์ชื่อด้านบนเพื่อไฮไลต์เฉพาะรายที่ต้องการ</div>') +
  '</div>';
}
function lfClass(r) {
  if (LF.view === 'cust' && LF.csub === 'find' && LF.cust) return r.c === LF.cust ? ' lf-cust-hit' : ' lf-dim';
  if (LF.view === 'cust' && LF.csub === 'empty') {
    const ok = isPureEmpty(r) && (!LF.emptyZone || r.zone === LF.emptyZone);
    return ok ? ' lf-empty-hit' : ' lf-dim';
  }
  return '';
}
function tile(r, base) {
  const html = base(r);
  const cls = lfClass(r);
  if (!cls) return html;
  return html.replace(/^<a class="t ([^"]*)"/, '<a class="t $1' + cls + '"');
}

/* ── ปุ่มสลับโหมด + KPI + legend + ตัวกรอง (แทรกที่ต้น hseg) ── */
function modeBar(c) {
  const ok = prep(), rs = getR().filter(r => c === 'plan' || r.zone === c), s = ok ? stats(rs) : null;
  let h = '<div class="pwr-bar' + (on() ? ' on' : '') + '"><div class="seg">' +
    '<a data-pm="n" class="' + (LF.view === 'n' ? 'on' : '') + '">ปกติ</a>' +
    '<a data-pm="p" class="' + (LF.view === 'p' ? 'on' : '') + '">⚡ ไฟฟ้า</a>' +
    '<a data-pm="cust" class="' + (LF.view === 'cust' ? 'on' : '') + '">ลูกค้า / พื้นที่ว่าง</a></div>' + lfPanel(c);
  if (P.mode && !ok) h += '<p class="pwr-note">กำลังโหลดข้อมูลไฟฟ้า… (ต้องมีสิทธิ์ดูไฟฟ้า และมีไฟล์กระแสที่อัปโหลดแล้ว)</p>';
  if (on()) {
    h += '<div class="kpi pwr-kpi">' + [['กำลังรวม', s.kw, s.a], ['Co-location', s.grp.co.kw, s.grp.co.a], ['Cloud', s.grp.cl.kw, s.grp.cl.a], ['Network / Telecom', s.grp.nt.kw, s.grp.nt.a]]
      .map(k => '<div class="tb"><b>' + fmt(k[1], 1) + '</b><span class="sub">kW ' + k[0] + ' · ' + fmt(k[2], 1) + ' A</span></div>').join('') + '</div>' +
      '<div class="leg pwr-leg"><span><i style="background:var(--gr)"></i>≤4 kW (ปกติ)</span><span><i style="background:var(--yl)"></i>&gt;4–5.5 kW</span><span><i style="background:var(--rd);box-shadow:0 0 0 2px #fff inset"></i>&gt;5.5–6.6 kW (≤45%)</span><span><i class="pm-bl-dot" style="background:var(--rd)"></i>&gt;6.6 kW (กระพริบ)</span><span><i class="z"></i>0 A</span>' +
      '<span><i class="fA"></i>Source A</span><span><i class="fB"></i>B</span><span><i class="fC"></i>C</span><span><i class="fD"></i>D</span></div>' +
      '<div class="seg"><a data-pf="zero" class="' + (P.f === 'zero' ? 'on' : '') + '">เฉพาะ 0 A (' + s.zero + ')</a><a data-pf="hot" class="' + (P.f === 'hot' ? 'on' : '') + '">เฉพาะเกิน Design (' + s.hot + ')</a></div>' +
      '<p class="pwr-note">สีตาม kW เทียบ Design (มาตรฐาน 2 Source: ≤4 เขียว · ≤5.5 เหลือง · ≤6.6 แดง · &gt;6.6 แดงกระพริบ · 4/6 Source เทียบตามสัดส่วน) · ' + (c === 'plan' ? 'ในผัง: ช่องซ้าย = เลข Rack · ช่องขวา = กำลังไฟ kW · ตัวเล็กใต้ kW = ป้าย/รหัส · แตะ Rack เพื่อดูรายละเอียด' : 'ตัวเลข = กำลังไฟ kW (ค่าจริงจากระบบ) · กลางแถว = เลข Rack / ลูกค้า / kW รวมของ Rack · แตะ Rack เพื่อดูรายละเอียด · แตะ Source เพื่อดูแนวโน้ม') + '</p>'
  }
  return h + '</div>';
}

/* ── โหมดตำแหน่งลูกค้า: สีประจำลูกค้า (เรียงตามจำนวน Rack → มุมสี golden-angle ให้ลูกค้าข้างกันสีต่างกัน) ── */
let _cc = null, _ccN = -1;
function custColor(name) {
  const l = custList();
  if (!_cc || _ccN !== l.length) { _cc = new Map(); l.forEach(([n], i) => _cc.set(n, 'hsl(' + Math.round((i * 137.508) % 360) + ',' + (i % 2 ? 52 : 60) + '%,' + (i % 3 === 0 ? 36 : i % 3 === 1 ? 42 : 32) + '%)')); _ccN = l.length; }
  return _cc.get(name) || 'var(--dual)';
}
function custCell(r, html) {
  const m = /^<(a|span) class=\"fc ([^\"]*)\"([^>]*)>/.exec(html); if (!m) return html;
  const c = (r.c || '').trim(), isCust = !!c && !isPureEmpty(r) && c !== 'Rack ว่าง' && c !== '(ไม่ระบุ)' && !c.startsWith('(');
  /* ตัดคลาสสีเดิม (g/y/r/nu) ออก ใช้สีลูกค้าแทน */
  const keep = m[2].split(/\s+/).filter(x => x && !['g', 'y', 'r', 'nu'].includes(x));
  const txt = isCust ? c : r.st === 'cage' ? 'กรง' : r.st === 'empty' ? 'ว่าง' : '';
  const style = isCust && r.st !== 'empty' && r.st !== 'cage' ? ' style=\"--cc:' + custColor(c) + '\"' : '';
  const attrs = m[3].replace(/title=\"([^\"]*)\"/, (x, t) => 'title=\"' + t + '\"');
  return '<' + m[1] + ' class=\"fc cu ' + keep.join(' ') + lfClass(r) + '\"' + style + attrs + '><i class=\"cu-n\">' + esc(r.n) + '</i><span class=\"cu-t\">' + esc(txt) + '</span></' + m[1] + '>';
}

/* ── ผังห้อง: ทุกช่องใช้โครงเดียวกัน  [ เลข Rack | kW ]  + ป้ายเล็ก (เช่น B8) ใต้ kW ──
 *  ซ้าย = ชิปเลข Rack (กว้างคงที่)  ·  ขวา = กำลังไฟ kW (ตัวใหญ่) และป้ายลูกค้า/รหัส (ตัวเล็กจาง)
 *  เก็บ href/title/FM เดิมไว้ · ช่องว่าง/กรง/ไม่ ON ก็ใช้โครงเดียวกัน ทรงจึงเท่ากันทั้งผัง */
function cell(r, base) {
  const html = base(r).replace(/(class="fc [^"]*")/, '$1 data-layout-id="' + esc(r.id) + '"');
  if (!on() && LF.view === 'cust' && LF.csub === 'sell') return sellCell(r, html);
  if (!on() && LF.view === 'cust' && LF.csub === 'find') return custCell(r, html);
  if (!on()) { const lc = lfClass(r); return lc ? html.replace(/^<(a|span) class="fc ([^"]*)"/, '<$1 class="fc $2' + lc + '"') : html; }
  const m = /^<(a|span) class="fc ([^"]*)"([^>]*)>/.exec(html); if (!m) return html;
  const p = P.map[r.id], use = r.st === 'use', dim = hit(r) ? '' : ' pwr-d';
  let cls, val = '', tip = '';
  if (use) {
    const lv = p ? p.lv : 'nm';
    cls = 'pm-' + lv;
    val = !p || lv === 'nm' ? '–' : p.zero ? '0' : fmt(p.kw, p.kw >= 10 ? 1 : 2);
    if (p) { const src = p.src.map(s => s.id + ' ' + fmt(s.kw) + ' kW (' + fmt(s.a) + ' A)').join('\n');
      tip = ' · ⚡ ' + fmt(p.kw, 2) + ' kW (' + fmt(p.a, 1) + (p.capA ? ' / ' + fmt(p.capA, 1) + ' A · ' + fmt(p.pct, 0) + '%' : ' A') + ')' + (p.zero ? ' (0 A ทั้ง Rack)' : '') + (src ? '&#10;' + esc(src) : lv === 'nm' ? ' (ยังไม่ระบุ Source)' : ''); }
  } else { cls = m[2].trim(); if (r.st === 'off') val = 'OFF'; }
  const attrs = m[3].replace(/title="([^"]*)"/, (x, t) => 'title="' + t + tip + '"');
  const lb = r.lb ? '<small class="pm-l">' + esc(String(r.lb).replace(/^\((.*)\)$/, '$1')) + '</small>' : '';
  return '<' + m[1] + ' class="fc ' + cls + (r.n == 19 ? ' p' : '') + dim + '"' + attrs + '><i class="pm-n">' + esc(r.n) + '</i><span class="pm-b"><b class="pm-k">' + val + '</b>' + lb + '</span></' + m[1] + '>';
}

/* ── รายการแถว: แถวละ 1 การ์ด ตามผังไฟของคุณ ── */
function scell(s) {
  const w = s.a == null ? 0 : Math.min(pct(s.a), 100);
  return '<div class="pwr-s f' + s.fam + ' ' + s.lv + '" data-psrc="' + esc(s.id) + '" title="' + esc(s.id + ' · ' + fmt(s.kw) + ' kW (' + fmt(s.a) + ' A) · แตะดูแนวโน้ม' + (s.n > 1 ? ' · ใช้ร่วม ' + s.n + ' Rack' : '')) + '"><i>' + esc(s.id) + '</i><b>' + (s.a == null ? '–' : fmt(s.kw) + '<small>kW · ' + fmt(s.a, 1) + ' A</small>') + '</b>' + (s.lay ? '' : s.ghost ? '<u>OFF · เดิม</u>' : s.n > 1 ? '<u>ร่วม ' + s.n + '</u>' : '') + '<span class="lv"><em style="width:' + w + '%"></em></span></div>';
}
function col(rh, l) {
  const none0 = t => '<div class="pwr-s none"><i>' + t + '</i></div>', s = stats(l);
  rh = rh.replace(/<span class="sub">เสี่ยง[^<]*<\/span><\/div>$/, '<span class="sub"><b style="color:var(--ink)">' + fmt(s.kw, 1) + ' kW</b> · ' + fmt(s.a, 1) + ' A' + (s.zero ? ' · <b>0 A ' + s.zero + ' Rack</b>' : '') + '</span></div>');
  return '<div class="pwr-col">' + rh + l.slice().sort((a, b) => b.n - a.n).map(r => {
    const p = P.map[r.id], srt = p.src.slice().sort((x, y) => x.fam < y.fam ? -1 : x.fam > y.fam ? 1 : x.id < y.id ? -1 : 1), h = Math.ceil(srt.length / 2), L = srt.slice(0, h), Rt = srt.slice(h);
    const cl = x => { if (!x.length) return 'var(--line)'; const n = x.length; return 'linear-gradient(to bottom,' + x.map((q, i) => FC[q.fam] + ' ' + (i * 100 / n) + '% ' + ((i + 1) * 100 / n) + '%').join(',') + ')'; }, off = r.st === 'off';
    return '<div class="pwr-r ' + (r.st === 'empty' ? 'empty ' : '') + (r.st === 'use' && p.zero ? 'zero ' : '') + (off ? 'off ' : '') + (hit(r) ? '' : 'pwr-d') + '"><div class="pwr-L">' + (L.map(scell).join('') || (p.src.length ? none0('–') : none0(r.st === 'empty' ? 'ว่าง' : r.st === 'off' ? 'ไม่ ON · ไม่ระบุ RPP' : 'ไม่ระบุ RPP'))) + '</div>' +
      '<a class="pwr-c" style="--gl:' + cl(L) + ';--gr2:' + cl(Rt) + '" href="#rack/' + encodeURIComponent(r.id) + '" title="' + esc(r.name + ' · ' + r.c + (p.src.length ? '\n⚡ ' + fmt(p.kw) + ' kW (' + fmt(p.a, 1) + ' A)\nSource: ' + p.src.map(x => x.id).join(', ') : '') + (off ? '\n(วางเครื่อง ไม่ ON)' : '')) + '"><b>' + esc(label(r)) + '</b>' + (r.lb ? '<em>(' + esc(r.lb) + ')</em>' : '') + '<span>' + esc(r.st === 'empty' ? 'ว่าง' : r.c) + '</span>' + (r.st === 'use' && p.src.some(x => !x.ghost) ? '<small>' + (p.zero ? '0' : fmt(p.kw, p.kw >= 10 ? 1 : 2)) + ' kW</small>' : '') + '</a><div class="pwr-RR">' + (Rt.map(scell).join('') || (p.src.length ? none0('–') : '')) + '</div></div>';
  }).join('') + '</div>';
}

/* ── กำลังไฟของ Rack: Design = 2.0 kW ต่อ 1 Source (2 Source = 4.0 kW · 4 Source = 8.0 kW · 6 Source = 12.0 kW) ── */
function rackPower(r) {
  if (!r || (!P.ok && !prep())) return null;
  const p = P.map[r.id]; if (!p) return null;
  const src = p.src.filter(s => !s.ghost); if (!src.length) return null;
  const L = P.lim.limit || DES_A, nSrc = src.reduce((t, s) => t + (s.k || 1), 0), capA = L * nSrc, capKw = DES_KW * nSrc, pc = capA ? p.a / capA * 100 : 0;
  const lv = p.zero ? 'z' : kwLv(p.kw, nSrc);
  return { n: src.length, nSrc, L, a: p.a, kw: p.kw, capA, capKw, warnKw: YL_KW * nSrc, critKw: RD_KW * nSrc, pct: pc, lv, src, zero: p.zero };
}

/* ── หน้า Rack: การ์ดกำลังไฟ (โดนัท % เทียบ 14.4 A/Source + สีสถานะตาม kW) ── */
function rackBlock(r) {
  const m = rackPower(r); if (!m) return '';
  const rows = m.src.map(s => '<div class="pwx-s" data-psrc="' + esc(s.id) + '" title="แตะดูแนวโน้ม"><div class="pwx-sh"><i style="background:' + FC[s.fam] + '"></i><span class="id">' + esc(s.id) + (s.n > 1 ? '<small>ใช้ร่วม ' + s.n + ' Rack</small>' : '') + '</span>' +
    '<span class="v">' + (s.a == null ? 'ไม่มีในไฟล์' : '<b>' + fmt(s.kw) + '</b> kW<em>' + fmt(s.a, 1) + ' A (' + fmt(pct(s.a), 0) + '%)</em>') + '</span></div>' +
    '<div class="pwx-bar"><em class="' + s.lv + '" style="width:' + (s.a == null ? 0 : Math.min(pct(s.a), 100)) + '%"></em></div></div>').join('');
  return '<div class="pwx"><div class="pwx-h"><b>กำลังไฟฟ้า</b><span class="sub">' + fmt(m.kw) + ' kW · ' + fmt(m.a, 1) + ' A</span></div>' +
    (r.st === 'use' && m.zero ? '<div class="pwr-warn">กระแสของทุก Source ใน Rack นี้เป็น 0 A — ตรวจว่าเครื่องปิดอยู่ ปลั๊กไม่ได้เสียบ หรือเบรกเกอร์ OFF</div>' : '') +
    '<div class="pwx-top"><div class="pwx-ring ' + m.lv + '" style="--p:' + Math.min(m.pct, 100).toFixed(1) + '"><div><b>' + fmt(m.pct, 0) + '<small>%</small></b></div></div>' +
    '<div class="pwx-cap">ใช้ <b>' + fmt(m.a, 1) + '</b> / <b>' + fmt(m.capA, 1) + '</b> A (<b>' + fmt(m.kw) + '</b> kW)<small>' + m.n + ' Source × ' + fmt(m.L, 1) + ' A · Design ' + fmt(m.capKw, 1) + ' / ' + fmt(m.warnKw, 1) + ' / ' + fmt(m.critKw, 1) + ' kW</small></div></div>' +
    '<div class="pwx-sl">' + rows + '</div>' +
    '<div class="pwx-f"><a class="pwr-lk" data-prk="' + esc(r.id) + '">ดูแนวโน้มทั้ง Rack ›</a><span>ข้อมูล ณ ' + esc(P.ts || '–') + '</span></div></div>';
}

/* ── ผลค้นหา: Rack ที่ตรงชื่อ/ลูกค้า หรือรหัส Source ── */
function searchBlock(rs, q) {
  if (!prep()) return ''; q = (q || '').trim().toLowerCase();
  const seen = new Set(rs.map(r => r.id)), more = q.length >= 3 ? getR().filter(r => !seen.has(r.id) && P.map[r.id] && P.map[r.id].ids.some(i => i.toLowerCase().includes(q))) : [];
  const l = rs.concat(more).filter(r => P.map[r.id] && (P.map[r.id].src.length || r.st === 'use')).slice(0, 10); if (!l.length) return '';
  return '<h2>⚡ ไฟฟ้า</h2>' + l.map(r => { const p = P.map[r.id], z = r.st === 'use' && p.zero;
    return '<a class="pwr-card ' + (z ? 'zero' : '') + '" href="#rack/' + encodeURIComponent(r.id) + '" onclick="clr()"><div class="pwr-h"><b>' + esc(r.name) + '</b>' +
      (!p.src.length ? '<span class="pwr-tag gy">ยังไม่ระบุ Source</span>' : z ? '<span class="pwr-tag gy">0 A ทั้ง Rack</span>' : '<span class="pwr-tag ' + (p.lv || 'gr') + '">' + fmt(p.kw) + ' kW' + (p.pct != null ? ' · ' + fmt(p.pct, 0) + '%' : '') + '</span>') + '</div><div class="sub">' + esc(r.c) + ' / ' + esc(r.zone) + ' ' + esc(r.row || '') + '</div>' +
      p.src.map(s => '<div class="pwr-sl" style="cursor:inherit"><i style="background:' + FC[s.fam] + '"></i><span class="id">' + esc(s.id) + '</span><span></span><b>' + (s.a == null ? '–' : fmt(s.a) + ' A') + '</b></div>').join('') + '</a>'; }).join('');
}

const rerender = () => { const y = scrollY; if (typeof render === 'function') render(); scrollTo(0, y); };
document.addEventListener('click', e => {
  const q = s => e.target.closest && e.target.closest(s), m = q('[data-pm]'), f = q('[data-pf]'), s = q('[data-psrc]'), k = q('[data-prk]'), ez = q('[data-pez]');
  if (m) { LF.view = m.dataset.pm; P.mode = LF.view === 'p'; try { localStorage.setItem(KEY, P.mode ? 'p' : 'n'); localStorage.setItem(KEY + '_v', LF.view); } catch (_) { /* ignore */ } if (!P.mode) P.f = 'all'; rerender(); }
  else if (q('[data-csub]')) { LF.csub = q('[data-csub]').dataset.csub; ls.set('_cs', LF.csub); rerender(); }
  else if (ez) { LF.emptyZone = ez.dataset.pez; rerender(); }
  else if (f) { P.f = P.f === f.dataset.pf ? 'all' : f.dataset.pf; rerender(); }
  else if (s && window.RackPower && window.RackPower.openSrc) { e.preventDefault(); window.RackPower.openSrc(s.dataset.psrc); }
  else if (k && window.RackPower && window.RackPower.openRack) window.RackPower.openRack(k.dataset.prk);
});
if (!document.getElementById('pwr-css')) { const st = document.createElement('style'); st.id = 'pwr-css'; st.textContent = CSS; document.head.appendChild(st); }
/* ตั้งค่า Rack → Source สดจากชีต RackCB (GAS ส่งมาใน get_data เป็น cb:[{rack_id,cb_layout}]) · ถ้าไม่มี/ว่าง ใช้ rack-cb.js เดิม */
function setCB(rows) {
  if (!Array.isArray(rows) || !rows.length) return;
  const m = {};
  rows.forEach(x => { const k = String((x && x.rack_id) || ''), g = /^RPP([12])-([A-D])(\d)-(\d+)$/i.exec(String((x && x.cb_layout) || '').trim());
    if (!k || !g) return; const id = 'RPP' + g[1] + '-' + g[2].toUpperCase() + g[3] + '-' + String(+g[4]).padStart(2, '0'); (m[k] = m[k] || []);
    if (m[k].indexOf(id) < 0) m[k].push(id); });
  Object.keys(m).forEach(k => m[k].sort());
  window.RACK_CB = m;
}
document.addEventListener('input', e => {
  if (e.target && e.target.matches && e.target.matches('[data-pcq]')) {
    LF.custQ = e.target.value;
    const pos = e.target.selectionStart;
    rerender();
    const inp = document.querySelector('[data-pcq]');
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
  }
});
document.addEventListener('change', e => {
  if (e.target && e.target.matches && e.target.matches('[data-pcust]')) {
    LF.cust = e.target.value;
    rerender();
  } else if (e.target && e.target.matches && e.target.matches('[data-spickcust]')) {
    LF.sname = e.target.value; ls.set('_sn', LF.sname);
    const inp = document.querySelector('[data-sname]');
    if (inp) inp.value = LF.sname;
  }
});
window.PowerMap = { setCB, on, modeBar, cell, tile, col, rackBlock, rackPower, searchBlock, parseRpp, state: P };
})();