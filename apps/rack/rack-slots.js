/* ════════════════════════════════════════════════════════════════
 *  rack-slots.js — อุปกรณ์ที่วาง "แนวตั้ง" เรียงเป็น Slot (กล่อง True HD / TV เรียงตั้ง)
 *
 *  หลักการตรวจจับ (ไม่ต้องแก้ GAS / Sheet):
 *   • ชื่ออุปกรณ์ต้อง "ลงท้าย" ด้วย (slotN)  เช่น  "True HD-H10S (slot4)"
 *   • อุปกรณ์ที่สูง >= 2U และช่วง U ซ้อนกันในตู้เดียวกัน = อยู่ชุดเดียวกัน (cluster)
 *     → แต่ละตัววางเป็นคอลัมน์ตามเลข slot (ซ้าย→ขวา) แทนการกินเต็มความกว้างตู้
 *   • Blade / Chassis ที่ชื่อมี "(Slot1)" อยู่กลางข้อความ (เช่น "B200 M4 (Slot1) 7.2 Kg.") ไม่ถูกนับ
 *
 *  ใช้ร่วมกันทั้ง 2D (index.html), 3D (rack3d.js) และฟอร์มแก้ไข (rack-live.js)
 *    RackSlots.plan(r)        → { vt: Map<index, {slot,n,ct,cb}>, clusters: [{top,bot,n}] }
 *    RackSlots.has(r)         → ตู้นี้มีอุปกรณ์แนวตั้งหรือไม่
 *    RackSlots.usedU(r)       → จำนวน U ที่ใช้จริง (นับ U ที่ซ้อนกันครั้งเดียว)
 *    RackSlots.slotOf(name)   → เลข slot จากชื่อ (null ถ้าไม่ใช่)
 *    RackSlots.sibling(a, b)  → true ถ้าชื่อ a, b เป็นคนละ slot (ซ้อน U กันได้)
 * ════════════════════════════════════════════════════════════════ */
(() => {
'use strict';
if (window.RackSlots) return;

const SLOT_RE = /\(\s*slot\s*(\d{1,2})\s*\)\s*$/i;   // ต้องอยู่ท้ายชื่อเท่านั้น
const MIN_N = 8;                                        // กล่อง True HD 1 ชุด = 8 slot (เพิ่มอัตโนมัติถ้ามีเลขสูงกว่า)
const MIN_U = 2;                                        // สูงอย่างน้อย 2U จึงถือว่าเป็นกล่องตั้ง

const slotOf = name => { const m = SLOT_RE.exec(String(name == null ? '' : name)); return m ? +m[1] : null; };
const sibling = (a, b) => { const x = slotOf(a), y = slotOf(b); return x != null && y != null && x !== y; };

function plan(r) {
  const vt = new Map(), clusters = [];
  const dv = (r && r.dv) || [];
  const c = [];
  dv.forEach((v, i) => {
    const s = slotOf(v[2]), t = Math.min(42, v[0] || 0), b = Math.max(1, v[1] || t);
    if (s != null && s >= 1 && t - b + 1 >= MIN_U) c.push({ i, s, t, b });
  });
  c.sort((x, y) => y.t - x.t);
  let cur = null;                                       // รวมช่วง U ที่ซ้อนกันเป็นชุดเดียว
  c.forEach(x => {
    if (cur && x.t >= cur.bot) { cur.items.push(x); cur.bot = Math.min(cur.bot, x.b); }
    else { cur = { top: x.t, bot: x.b, items: [x] }; clusters.push(cur); }
  });
  clusters.forEach(k => {
    k.n = Math.max(MIN_N, ...k.items.map(x => x.s));
    k.items.forEach(x => vt.set(x.i, { slot: x.s, n: k.n, ct: k.top, cb: k.bot }));
  });
  return { vt, clusters };
}

const has = r => plan(r).vt.size > 0;

function usedU(r) {
  const o = new Array(43).fill(false);
  ((r && r.dv) || []).forEach(v => { for (let u = Math.max(1, v[1] || 1); u <= Math.min(42, v[0] || 0); u++) o[u] = true; });
  return o.filter(Boolean).length;
}

window.RackSlots = { plan, has, usedU, slotOf, sibling, SLOT_RE, MIN_N };
})();
