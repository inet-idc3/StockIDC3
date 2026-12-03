/* ════════════════════════════════════════════════════════════════
 *  summary-export.js — Export Summary IDC3 เป็นไฟล์ Excel (.xlsx)
 *  เรียกจาก index.html:  SummaryExport.run({ S, F, K })   (ปุ่ม "Export Excel")
 *  ชีตที่สร้าง:
 *    1 Capacity            Summary Capacity ทั้งหมด (P1 / 2.1 / 2.2 / รวม) + IT Load + Fac Load
 *    1b Capacity (ใหม่)     ตาราง Capacity (Version ใหม่) ตรงกับแท็บ Capacity ในหน้า Summary: Committed/Reserve/Available/Headroom/slot/rack available + Red line + Fac
 *    2 PUE                 PUE ล่าสุด · รายวัน · เฉลี่ยรายเดือน
 *    3 น้ำมัน Gen           ระดับน้ำมัน/ชั่วโมงที่จ่ายได้/เติมเพิ่ม + ประวัติ
 *    4 น้ำหนัก+U Phase 1    โครงเดียวกัน — น้ำหนักเว้นว่างรอกรอก (ใส่ key 1 ใน weight-data.js แล้วจะเติมเอง)
 *    5 น้ำหนัก+U Phase 2    น้ำหนัก (kg) + จำนวน U รายตู้ (ข้อมูลจาก weight-data.js)
 *    6 ไฟฟ้า Phase 1        รายละเอียดทุก Rack → ทุก Source: กระแส (A) · กำลังไฟ (kW)
 *    7 ไฟฟ้า Phase 2        (ผัง Row → Rack → Source ซ้าย/ขวา เหมือนโหมด "⚡ ไฟฟ้า" ในหน้า Rack)
 *    8-9 ไฟฟ้า Phase 1/2 (ตาราง)  ตัวเลขรายตู้/รายแหล่ง สำหรับกรอง + % ของ Quota
 *  ตัวเลขรวม/เปอร์เซ็นต์/คงเหลือ ใช้สูตร Excel — แก้ค่าแล้วคำนวณใหม่เอง
 * ════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
const FONT = 'Tahoma';
const NAVY = '0A1230', TEAL = '09D1C7', P1C = 'D9F5F3', P2C = 'E3E9FF', GREY = 'F2F4F8', LINE = 'C9CFDC', YEL = 'FFF4C2', RED = 'FFC9C9';
const NTZ = 'Network-Telecom', MAXU = 42;
const ST = { use: 'ใช้งาน', off: 'วางเครื่องไม่ ON', empty: 'ว่าง', cage: 'กั้นกรง' };

const L = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
const num = v => (v == null || v === '' || isNaN(v)) ? null : Number(v);
const sum = a => a.reduce((x, y) => x + y, 0);
const natural = (a, b) => String(a).localeCompare(String(b), 'en', { numeric: true });
const fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + c } });
const bd = { style: 'thin', color: { argb: 'FF' + LINE } };
const BORDER = { top: bd, left: bd, bottom: bd, right: bd };
const NF = { kw: '#,##0.00', a: '#,##0.00', n0: '#,##0', n1: '#,##0.0', pct: '0.0%', pct2: '0.00%', pue: '0.000', dash: '#,##0.0;-#,##0.0;"-"', dash0: '#,##0;-#,##0;"-"' };

/* เขียนเซลล์ + สไตล์ */
function put(ws, r, c, v, o) {
  o = o || {}; const cell = ws.getCell(r, c);
  const slave = cell.isMerged && cell.master && cell.master.address !== cell.address;   // ช่องรองของช่วงที่ merge: เขียนค่าไม่ได้ (จะทับช่องหลัก) แต่ยังใส่สไตล์ได้
  if (v !== undefined && !slave) cell.value = v;
  cell.font = { name: FONT, size: o.sz || 10, bold: !!o.b, italic: !!o.i, color: { argb: 'FF' + (o.fg || '1B2233') } };
  if (o.bg) cell.fill = fill(o.bg);
  cell.alignment = { horizontal: o.al || 'left', vertical: 'middle', wrapText: !!o.wrap, indent: o.ind || 0 };
  if (o.nf) cell.numFmt = o.nf;
  if (o.bd !== false) cell.border = BORDER;
  return cell;
}
const F_ = (formula, result) => ({ formula, result: result == null || (typeof result === 'number' && !isFinite(result)) ? undefined : result });
const hdr = (ws, r, c, t, o) => put(ws, r, c, t, Object.assign({ b: 1, fg: 'FFFFFF', bg: NAVY, al: 'center', wrap: 1 }, o));
let TAG = '';
function title(ws, t, sub, span) {
  sub = TAG + sub;
  ws.mergeCells(1, 1, 1, span); put(ws, 1, 1, t, { b: 1, sz: 16, fg: 'FFFFFF', bg: NAVY, bd: false, ind: 1 }); ws.getRow(1).height = 30;
  ws.mergeCells(2, 1, 2, span); put(ws, 2, 1, sub, { sz: 10, fg: '5B6685', bd: false, ind: 1, wrap: 1 }); ws.getRow(2).height = sub.length > 150 ? 30 : 16;
}
function sec(ws, r, t, span, bg) { ws.mergeCells(r, 1, r, span); put(ws, r, 1, t, { b: 1, sz: 12, bg: bg || GREY, bd: false, ind: 1 }); ws.getRow(r).height = 22; }
function widths(ws, a) { a.forEach((w, i) => { ws.getColumn(i + 1).width = w; }); }
const thD = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? m[3] + '/' + m[2] + '/' + String((+m[1] + 543) % 100).padStart(2, '0') : '–'; };
const rowNo = r => { const w = /(\d+)/.exec(String(r.row || '')); return w ? +w[1] : (Number(r.ro) >= 1 ? Number(r.ro) : null); };
const zkey = z => String(z == null ? '' : z).replace(/\s+/g, '');

/* ───────────────────────── 1) Capacity ───────────────────────── */
function sheetCapacity(wb, C) {
  const { S, F, K } = C, ws = wb.addWorksheet('Capacity', { properties: { tabColor: { argb: 'FF09D1C7' } } });
  widths(ws, [20, 26, 10, 14, 11, 14, 11, 14, 12, 11, 12, 12, 11, 12]);
  title(ws, 'IDC3 · Summary Capacity', 'ข้อมูล ณ ' + C.when + ' · Capacity (kW) = จำนวน Rack × kW/Rack ตาม Design · Usage (kW) = ผลรวม kW รายตู้จากข้อมูลไฟล่าสุด', 14);
  const D = F.capData();
  if (!D) { put(ws, 4, 1, 'ยังไม่มีข้อมูล Rack (โหลดไม่สำเร็จ) — กดรีเฟรชแล้ว Export ใหม่', { fg: 'B71C1C', bd: false }); return ws; }
  // header 2 ชั้น
  ['Site', 'Service', 'kW / Rack (Design)'].forEach((t, i) => { ws.mergeCells(4, i + 1, 5, i + 1); hdr(ws, 4, i + 1, t); hdr(ws, 5, i + 1, null); });
  ws.mergeCells(4, 4, 4, 8); hdr(ws, 4, 4, 'กำลังไฟ (kW)', { bg: '0E6F6A' }); ws.mergeCells(4, 9, 4, 14); hdr(ws, 4, 9, 'จำนวน Rack', { bg: '33478F' });
  ['Capacity (kW)', 'Capacity (%)', 'Usage (kW)', 'Usage (%)', 'Available (kW)'].forEach((t, i) => hdr(ws, 5, 4 + i, t, { bg: '0E6F6A' }));
  ['Capacity (Rack)', 'Capacity (%)', 'Usage (Rack)', 'Usage กั้นกรง', 'Usage (%)', 'Available (Rack)'].forEach((t, i) => hdr(ws, 5, 9 + i, t, { bg: '33478F' }));
  ws.getRow(5).height = 32; ws.views = [{ state: 'frozen', xSplit: 2, ySplit: 5 }];
  const lab = { p1: ['IDC3 Phase 1', 1, P1C], p21: ['IDC3 Phase 2.1', 2, P2C], p22: ['IDC3 Phase 2.2', 2, 'EEE6FF'] };
  let r = 6; const blocks = [];
  ['p1', 'p21', 'p22'].forEach(g => {
    const [name, n, bg] = lab[g];
    if (!D.have[n]) { ws.mergeCells(r, 1, r, 14); put(ws, r, 1, name + ' — ไม่มีข้อมูล', { i: 1, fg: '5B6685', bg }); r++; return; }
    if (D.allNo[n]) { ws.mergeCells(r, 1, r, 14); put(ws, r, 1, name + ' — ยังไม่มีข้อมูล Service จริง (RackCB) จาก GAS Phase ' + n, { i: 1, fg: 'B71C1C', bg }); r++; return; }
    const r0 = r, tr = r + K.SVC.length;
    ws.mergeCells(r0, 1, tr, 1); put(ws, r0, 1, name + '\n(' + C.todayTH + ')', { b: 1, bg, wrap: 1, al: 'center' });
    for (let q = r0 + 1; q <= tr; q++) put(ws, q, 1, null, { bg });
    K.SVC.forEach(([k, lbl], i) => {
      const o = D.G[g][k] || { n: 0, use: 0, cage: 0, kw: 0, cust: {} }, rate = K.CAPKW[n][k], q = r0 + i;
      const cust = Object.keys(o.cust || {}).sort((a, b) => o.cust[b] - o.cust[a]).map(c => c + (o.cust[c] > 1 ? ' ×' + o.cust[c] : '')).join(', ');
      const cap = o.n * rate, av = cap - o.kw, T = { n: 0 };
      put(ws, q, 2, lbl + (k === 'path' && cust ? '\n(' + cust + ')' : ''), { wrap: 1 });
      put(ws, q, 3, rate, { al: 'right', nf: '0.0##' });
      put(ws, q, 4, F_(`I${q}*C${q}`, cap), { al: 'right', nf: NF.kw });
      put(ws, q, 5, F_(`IF($D$${tr}>0,D${q}/$D$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 6, o.kw, { al: 'right', nf: NF.kw });
      put(ws, q, 7, F_(`IF($D$${tr}>0,F${q}/$D$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 8, F_(`D${q}-F${q}`, av), { al: 'right', nf: NF.kw });
      put(ws, q, 9, o.n, { al: 'right', nf: NF.n0 });
      put(ws, q, 10, F_(`IF($I$${tr}>0,I${q}/$I$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 11, o.use, { al: 'right', nf: NF.n0 });
      put(ws, q, 12, o.cage, { al: 'right', nf: NF.n0 });
      put(ws, q, 13, F_(`IF($I$${tr}>0,(K${q}+L${q})/$I$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 14, F_(`I${q}-K${q}-L${q}`, o.n - o.use - o.cage), { al: 'right', nf: NF.n0 });
      if (k === 'path' && cust) ws.getRow(q).height = 14 * (1 + Math.ceil(cust.length / 24));
    });
    const tt = { b: 1, bg: GREY, al: 'right' };
    put(ws, tr, 2, 'Total', { b: 1, bg: GREY }); put(ws, tr, 3, null, { bg: GREY });
    [[4, NF.kw], [6, NF.kw], [8, NF.kw], [9, NF.n0], [11, NF.n0], [12, NF.n0], [14, NF.n0]].forEach(([c, nf]) => put(ws, tr, c, F_(`SUM(${L(c)}${r0}:${L(c)}${tr - 1})`), Object.assign({ nf }, tt)));
    put(ws, tr, 5, F_(`SUM(E${r0}:E${tr - 1})`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 7, F_(`IF(D${tr}>0,F${tr}/D${tr},0)`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 10, F_(`SUM(J${r0}:J${tr - 1})`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 13, F_(`IF(I${tr}>0,(K${tr}+L${tr})/I${tr},0)`), Object.assign({ nf: NF.pct2 }, tt));
    blocks.push({ r0, tr }); r = tr + 2;
  });
  // รวมทั้งหมด
  if (blocks.length > 1) {
    sec(ws, r, 'รวมทั้งหมด (' + ['Phase 1', 'Phase 2.1', 'Phase 2.2'].filter((_, i) => D.have[[1, 2, 2][i]] && !D.allNo[[1, 2, 2][i]]).join(' + ') + ')', 14, 'D8F0E4'); r++;
    const r0 = r, tr = r + K.SVC.length;
    K.SVC.forEach(([k, lbl], i) => {
      const q = r0 + i, ref = c => blocks.map(b => `${c}${b.r0 + i}`).join('+');
      put(ws, q, 1, null); put(ws, q, 2, lbl); put(ws, q, 3, null);
      [[4, NF.kw], [6, NF.kw], [9, NF.n0], [11, NF.n0], [12, NF.n0]].forEach(([c, nf]) => put(ws, q, c, F_(ref(L(c))), { al: 'right', nf }));
      put(ws, q, 5, F_(`IF($D$${tr}>0,D${q}/$D$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 7, F_(`IF($D$${tr}>0,F${q}/$D$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 8, F_(`D${q}-F${q}`), { al: 'right', nf: NF.kw });
      put(ws, q, 10, F_(`IF($I$${tr}>0,I${q}/$I$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 13, F_(`IF($I$${tr}>0,(K${q}+L${q})/$I$${tr},0)`), { al: 'right', nf: NF.pct2 });
      put(ws, q, 14, F_(`I${q}-K${q}-L${q}`), { al: 'right', nf: NF.n0 });
    });
    const tt = { b: 1, bg: GREY, al: 'right' };
    put(ws, tr, 1, null, { bg: GREY }); put(ws, tr, 2, 'Total (ทั้งไซต์)', { b: 1, bg: GREY }); put(ws, tr, 3, null, { bg: GREY });
    [[4, NF.kw], [6, NF.kw], [8, NF.kw], [9, NF.n0], [11, NF.n0], [12, NF.n0], [14, NF.n0]].forEach(([c, nf]) => put(ws, tr, c, F_(`SUM(${L(c)}${r0}:${L(c)}${tr - 1})`), Object.assign({ nf }, tt)));
    put(ws, tr, 5, F_(`SUM(E${r0}:E${tr - 1})`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 7, F_(`IF(D${tr}>0,F${tr}/D${tr},0)`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 10, F_(`SUM(J${r0}:J${tr - 1})`), Object.assign({ nf: NF.pct2 }, tt));
    put(ws, tr, 13, F_(`IF(I${tr}>0,(K${tr}+L${tr})/I${tr},0)`), Object.assign({ nf: NF.pct2 }, tt));
    r = tr + 2;
  }
  // IT Load + Fac Load
  const facHdr = () => { ws.mergeCells(r, 1, r, 3); hdr(ws, r, 1, 'Facility'); ['Design (kW)', 'Usage (kW)', 'Available (kW)', 'Usage (%)'].forEach((t, i) => hdr(ws, r, 4 + i, t)); };
  const tbl = rows => rows.forEach(([nm, design, use]) => {
    r++; ws.mergeCells(r, 1, r, 3); put(ws, r, 1, nm, { b: 1 });
    put(ws, r, 4, design, { al: 'right', nf: NF.kw }); put(ws, r, 5, use, { al: 'right', nf: NF.kw });
    put(ws, r, 6, F_(`IF(ISNUMBER(E${r}),D${r}-E${r},"")`), { al: 'right', nf: NF.kw });
    put(ws, r, 7, F_(`IF(AND(ISNUMBER(E${r}),D${r}>0),E${r}/D${r},"")`), { al: 'right', nf: NF.pct });
  });
  sec(ws, r, 'IT Load (อ้างอิง Design) — Usage = ผลรวม kW ของ Breaker ทั้งไซต์', 14); r++; facHdr();
  tbl([['Phase 1', K.DIT[1], num(F.itBrk(1))], ['Phase 2 (2.1 + 2.2)', K.DIT[2], num(F.itBrk(2))]]);
  r += 2; sec(ws, r, 'Fac Load (อ้างอิง Design) — Usage = Total kW − IT kW จากค่าอ่าน MDB ล่าสุด', 14); r++; facHdr();
  const fac = n => { const lr = F.latestReading(S.data.mdb, n); return lr ? (lr.fac_kw != null ? lr.fac_kw : (lr.total_kw != null && lr.it_kw != null ? lr.total_kw - lr.it_kw : null)) : null; };
  tbl([['Phase 1', K.DESIGN_FAC[1], num(fac(1))], ['Phase 2 (2.1 + 2.2)', K.DESIGN_FAC[2], num(fac(2))]]);
  r += 2;
  const notes = ['Usage (Rack) = Rack ที่ใช้งาน/วางเครื่อง · กั้นกรง = Rack ที่ลูกค้าเช่ากั้นกรง · Available = Capacity − Usage − กั้นกรง',
    'Phase 2.1 = Network/Telecom + แถว 7–12 ทุก Zone · Phase 2.2 = ที่เหลือ (แถว 1–6) · Service = ค่าจริงจาก RackCB · Path Network: ถ้าเป็น Rack ลูกค้าจะระบุชื่อในวงเล็บ',
    'kW / Rack (Design) เป็นค่าคงที่ตาม Design (แก้ได้ที่คอลัมน์ C — Capacity คำนวณใหม่ให้อัตโนมัติ)'];
  [D.fb && [1, 2].some(n => D.fb[n] && D.fb[n].n) ? 'หมายเหตุ: มี Rack ที่ไม่มี Service ใน RackCB ' + [1, 2].map(n => D.fb[n] ? 'Phase ' + n + ' = ' + D.fb[n].n : '').filter(Boolean).join(', ') + ' ตู้ (ระบบเดาจากข้อมูล Rack)' : null].concat(notes).filter(Boolean)
    .forEach(t => { ws.mergeCells(r, 1, r, 14); put(ws, r, 1, t, { sz: 9, fg: '5B6685', bd: false, wrap: 1 }); r++; });
  return ws;
}

/* ───────────────────────── 1b) Capacity (Version ใหม่) ─────────────────────────
   ตรงกับแท็บ "Capacity (Version ใหม่)" ในหน้า Summary (ลอจิกชีต Capacity (New) ของ Excel)
   Capacity = Rack × kW/Rack · Committed = Usage(Rack) × kW/Rack · Reserve = Committed − Usage · Available = Capacity − Committed
   Load Headroom = Capacity − Usage · slot available = Cap − Usage − กั้นกรง · rack available = MIN(slot, ไฟเหลือ ÷ kW/Rack) */
function sheetCapacityNew(wb, C) {
  const { S, F, K } = C, ws = wb.addWorksheet('Capacity (ใหม่)', { properties: { tabColor: { argb: 'FF46DFB1' } } });
  const NC = 15, NEG = '#,##0.00;[Red]-#,##0.00;0.00', DIT = K.DESIGN_IT || { p1: 1944 };
  widths(ws, [18, 30, 9, 13, 12, 13, 12, 13, 15, 11, 11, 11, 13, 13, 46]);
  title(ws, 'IDC3 · Capacity (Version ใหม่)', 'ข้อมูล ณ ' + C.when + ' · ลอจิกตามชีต Capacity (New) ของ Excel · ช่อง Capacity/Committed/Reserve/Available/Headroom/slot/rack เป็นสูตร — แก้ kW/Rack (คอลัมน์ C) หรือจำนวน Rack แล้วคำนวณใหม่เอง', NC);
  if (typeof F.capCalc !== 'function') throw new Error('index.html เป็นเวอร์ชันเก่า (ไม่มี capCalc) — กด Ctrl+F5 หรืออัปโหลด index.html ใหม่ให้ตรงกับ summary-export.js');
  const Q = F.capCalc();
  if (!Q) { put(ws, 4, 1, 'ยังไม่มีข้อมูล Rack (โหลดไม่สำเร็จ) — กดรีเฟรชแล้ว Export ใหม่', { fg: 'B71C1C', bd: false }); return ws; }
  const { R, fac } = Q;
  // ── หัวตาราง (แถว 7-8) · แถว 4-5 เว้นไว้ใส่ KPI ──
  const H1 = 7, H2 = 8;
  [['Site', 1], ['Service', 2], ['kW / Rack', 3], ['Remark', 15]].forEach(([t, c]) => { ws.mergeCells(H1, c, H2, c); hdr(ws, H1, c, t); hdr(ws, H2, c, null); });
  ws.mergeCells(H1, 4, H1, 9); hdr(ws, H1, 4, 'Power Consumption (kW)', { bg: '0E6F6A' }); ws.mergeCells(H1, 10, H1, 14); hdr(ws, H1, 10, 'Rack', { bg: '33478F' });
  ['Capacity (kW)', 'Usage (kW)', 'Committed (kW)', 'Reserve (kW)', 'Available (kW)', 'Load Headroom (kW) ไฟเหลือถึงเพดาน'].forEach((t, i) => hdr(ws, H2, 4 + i, t, { bg: '0E6F6A' }));
  ['Capacity (Amount)', 'Usage (Amount)', 'Usage กั้นกรง', 'slot available พื้นที่จริง', 'rack available เพิ่มได้จริง'].forEach((t, i) => hdr(ws, H2, 10 + i, t, { bg: '33478F' }));
  ws.getRow(H2).height = 46; ws.views = [{ state: 'frozen', xSplit: 2, ySplit: H2 }];
  const lab = { p1: ['IDC3 Phase 1', P1C], p21: ['IDC3 Phase 2.1', P2C], p22: ['IDC3 Phase 2.2', 'EEE6FF'] };
  const subs = [], facs = [], sub = {};
  let r = H2 + 1;
  const cell = (q, c, v, o) => put(ws, q, c, v, Object.assign({ al: 'right', nf: NEG }, o || {}));
  const dash = (q, c, o) => put(ws, q, c, '–', Object.assign({ al: 'right' }, o || {}));
  const siteCol = (r0, r1, text, bg) => { if (r1 > r0) ws.mergeCells(r0, 1, r1, 1); put(ws, r0, 1, text, { b: 1, bg, wrap: 1, al: 'center' }); for (let q = r0 + 1; q <= r1; q++) put(ws, q, 1, null, { bg }); };
  const copyRack = (q, from) => [10, 11, 12, 13, 14].forEach(c => cell(q, c, F_(`${L(c)}${from}`), { nf: NF.n0, b: 1, bg: 'FFFFFF' }));
  const subRow = (q, r0, r1, T, tag) => {
    const t = { b: 1, bg: GREY };
    put(ws, q, 2, 'Total IT Load', t); put(ws, q, 3, null, { bg: GREY });
    [[4, T.cap], [5, T.D], [6, T.E], [7, T.F], [8, T.G], [9, T.H]].forEach(([c, v]) => cell(q, c, F_(`SUM(${L(c)}${r0}:${L(c)}${r1})`, v), Object.assign({ nf: NEG }, t)));
    [[10, T.I], [11, T.J], [12, T.K], [13, T.L], [14, T.M]].forEach(([c, v]) => cell(q, c, F_(`SUM(${L(c)}${r0}:${L(c)}${r1})`, v), Object.assign({ nf: NF.n0 }, t)));
    put(ws, q, 15, null, { bg: GREY }); subs.push(q); sub[tag] = q;
  };
  const facRow = (q, d, u, tag) => {
    const t = { b: 1, bg: YEL };
    put(ws, q, 2, 'Total Fac Load', t); put(ws, q, 3, null, { bg: YEL });
    cell(q, 4, d, Object.assign({ nf: NEG }, t)); cell(q, 5, u == null ? null : u, Object.assign({ nf: NEG }, t));
    [6, 7].forEach(c => dash(q, c, t)); cell(q, 8, F_(`IF(ISNUMBER(E${q}),D${q}-E${q},"")`, u == null ? null : d - u), Object.assign({ nf: NEG }, t));
    for (let c = 9; c <= 14; c++) dash(q, c, t); put(ws, q, 15, u == null ? 'ยังไม่มีค่าอ่าน MDB' : '', { bg: YEL, sz: 9, fg: '8A2B00' }); facs.push(q);
  };
  // ── Phase 1 / 2.1 / 2.2 ──
  ['p1', 'p21', 'p22'].forEach(g => {
    const [name, bg] = lab[g], X = R[g], n = g === 'p1' ? 1 : 2;
    if (X.miss) { ws.mergeCells(r, 1, r, NC); put(ws, r, 1, name + ' — ' + X.miss, { i: 1, fg: '5B6685', bg }); r++; return; }
    const r0 = r, r1 = r0 + X.rows.length - 1, rows = X.rows.length + 1 + (g === 'p1' ? 2 : 0);
    siteCol(r0, r0 + rows - 1, name + (g === 'p1' ? '\n(' + C.todayTH + ')' : ''), bg);
    X.rows.forEach((x, i) => { const q = r0 + i, cust = Object.keys(x.cust || {}).sort((a, b) => x.cust[b] - x.cust[a]).map(c => c + (x.cust[c] > 1 ? ' ×' + x.cust[c] : '')).join(', ');
      put(ws, q, 2, x.name + (x.k === 'path' && cust ? '\n(' + cust + ')' : ''), { wrap: 1 });
      put(ws, q, 3, x.rt, { al: 'right', nf: '0.0##' });
      cell(q, 4, F_(`J${q}*C${q}`, x.cap)); cell(q, 5, x.D); cell(q, 6, F_(`K${q}*C${q}`, x.E)); cell(q, 7, F_(`F${q}-E${q}`, x.F));
      cell(q, 8, F_(`D${q}-F${q}`, x.G)); cell(q, 9, F_(`D${q}-E${q}`, x.H));
      cell(q, 10, x.I, { nf: NF.n0 }); cell(q, 11, x.J, { nf: NF.n0 }); cell(q, 12, x.K, { nf: NF.n0 });
      cell(q, 13, F_(`J${q}-K${q}-L${q}`, x.L), { nf: NF.n0 });
      cell(q, 14, F_(`IF(I${q}<0,"ขยายไม่ได้",MIN(M${q},INT(H${q}/C${q}+0.000000001)))`, x.M == null ? 'ขยายไม่ได้' : x.M), { nf: NF.n0, fg: x.M == null ? 'B71C1C' : '1B2233', b: x.M == null });
      put(ws, q, 15, x.rm, { wrap: 1, sz: 9, fg: '8A2B00' }); ws.getRow(q).height = Math.max(x.rm && x.rm.length > 44 ? 26 : 16, x.k === 'path' && cust ? 14 * (1 + Math.ceil(cust.length / 26)) : 16); });
    let q = r1 + 1; subRow(q, r0, r1, X.T, g);
    if (g === 'p1') {
      const rl = q + 1, S_ = q, t = { b: 1, bg: 'FFE3E3' };
      put(ws, rl, 2, 'Total IT Load Red line', t); put(ws, rl, 3, null, { bg: 'FFE3E3' });
      cell(rl, 4, DIT.p1, Object.assign({ nf: NEG }, t)); cell(rl, 5, F_(`E${S_}`, X.T.D), Object.assign({ nf: NEG }, t)); cell(rl, 6, F_(`F${S_}`, X.T.E), Object.assign({ nf: NEG }, t));
      cell(rl, 7, F_(`F${rl}-E${rl}`), Object.assign({ nf: NEG }, t)); cell(rl, 8, F_(`D${rl}-D${S_}+H${S_}`), Object.assign({ nf: NEG }, t)); cell(rl, 9, F_(`G${rl}+H${rl}`), Object.assign({ nf: NEG }, t));
      [10, 11, 12, 13, 14].forEach(c => cell(rl, c, F_(`${L(c)}${S_}`), Object.assign({ nf: NF.n0 }, t))); put(ws, rl, 15, 'Capacity = Design IT Load · Available = Design − Capacity รวม + Available รวม', { bg: 'FFE3E3', sz: 9, fg: '5B6685', wrap: 1 }); ws.getRow(rl).height = 26;
      facRow(rl + 1, K.DESIGN_FAC[1], fac[1], 'f1'); q = rl + 1;
    }
    r = q + 2;
  });
  // ── Phase 2 รวม ──
  if (sub.p21 && sub.p22) {
    const a = sub.p21, b = sub.p22, rl = r, t = { b: 1, bg: 'FFE3E3' };
    siteCol(rl, rl + 1, 'IDC3 Phase 2', P2C);
    put(ws, rl, 2, 'Total IT Load Red line', t); put(ws, rl, 3, null, { bg: 'FFE3E3' });
    cell(rl, 4, DIT.p1, Object.assign({ nf: NEG }, t)); cell(rl, 5, F_(`E${a}+E${b}`), Object.assign({ nf: NEG }, t)); cell(rl, 6, F_(`F${a}+F${b}`), Object.assign({ nf: NEG }, t));
    cell(rl, 7, F_(`F${rl}-E${rl}`), Object.assign({ nf: NEG }, t)); cell(rl, 8, F_(`D${rl}-D${a}-D${b}+H${a}+H${b}`), Object.assign({ nf: NEG }, t)); cell(rl, 9, F_(`G${rl}+H${rl}`), Object.assign({ nf: NEG }, t));
    [10, 11, 12, 13, 14].forEach(c => cell(rl, c, F_(`${L(c)}${a}+${L(c)}${b}`), Object.assign({ nf: NF.n0 }, t))); put(ws, rl, 15, 'รวม Phase 2.1 + 2.2 เทียบ Design IT Load', { bg: 'FFE3E3', sz: 9, fg: '5B6685', wrap: 1 });
    facRow(rl + 1, K.DESIGN_FAC[2], fac[2], 'f2'); r = rl + 3;
  }
  // ── KPI (แถว 4-5) ──
  const fr = n => facs.map(q => `D${q}`).join(','), sumC = c => subs.length ? subs.map(q => `${c}${q}`).join('+') : '0';
  const U_F = facs.map(q => `N(E${q})`).join('+') || '0', D_F = facs.map(q => `D${q}`).join('+') || '0';
  const pue = (s, f) => s && f ? F_(`IF(E${s}>0,(E${s}+N(E${f}))/E${s},"")`) : null;
  const tiles = [[1, 2, 'Total Capacity (kW) · IT+Fac', F_(`${sumC('D')}+${D_F}`), NF.kw, P1C], [3, 5, 'Usage (kW) · IT+Fac', F_(`${sumC('E')}+${U_F}`), NF.kw],
    [6, 7, 'Reserve (kW) · IT', F_(sumC('G')), NF.kw], [8, 9, 'Available (kW) · IT', F_(sumC('H')), NF.kw],
    [10, 12, 'PUE (Capacity) Phase 1', pue(sub.p1, facs[0]), NF.pue, YEL], [13, 15, 'PUE (Capacity) Phase 2', sub.p21 && sub.p22 && facs[1] ? F_(`IF((E${sub.p21}+E${sub.p22})>0,(E${sub.p21}+E${sub.p22}+N(E${facs[1]}))/(E${sub.p21}+E${sub.p22}),"")`) : null, NF.pue, YEL]];
  ws.getRow(4).height = 22; ws.getRow(5).height = 30;
  tiles.forEach(([a, b, t, f, nf, bg]) => { ws.mergeCells(4, a, 4, b); ws.mergeCells(5, a, 5, b);
    put(ws, 4, a, t, { b: 1, sz: 9, fg: '5B6685', al: 'center', bg: GREY, wrap: 1 }); for (let c = a + 1; c <= b; c++) { put(ws, 4, c, null, { bg: GREY }); put(ws, 5, c, null, { bg }); }
    put(ws, 5, a, f, { b: 1, sz: 14, al: 'center', nf, bg }); });
  put(ws, 6, 1, 'Total Capacity = IT Phase 1 + 2.1 + 2.2 + Fac Phase 1 + Fac Phase 2 · PUE (Capacity) = (Usage IT + Fac) ÷ Usage IT', { sz: 9, fg: '5B6685', bd: false }); ws.mergeCells(6, 1, 6, NC);
  const notes = ['Capacity = จำนวน Rack × kW/Rack · Usage (kW) = ผลรวม kW รายตู้จากข้อมูลไฟล่าสุด · Committed = Usage (Amount) × kW/Rack · Reserve = Committed − Usage · Available = Capacity − Committed · Load Headroom = Capacity − Usage',
    'slot available = Capacity − Usage − กั้นกรง · rack available = MIN(slot available, ไฟเหลือ ÷ kW/Rack) · ถ้า Load Headroom < 0 (ดึงไฟเกิน Capacity) = "ขยายไม่ได้" · Co-location: Rack ที่ยังว่างนับเป็น Usage ทั้งหมด (พื้นที่เต็ม ติดที่ ไม่ใช่ไฟ)',
    'Phase 2.1 = Network/Telecom + แถว 7–12 ทุก Zone · Phase 2.2 = แถว 1–6 · Fac Load Usage = Total kW − IT kW จากค่าอ่าน MDB ล่าสุด'];
  notes.forEach(t => { ws.mergeCells(r, 1, r, NC); put(ws, r, 1, t, { sz: 9, fg: '5B6685', bd: false, wrap: 1 }); ws.getRow(r).height = 26; r++; });
  return ws;
}

/* ───────────────────────── 2) PUE ───────────────────────── */
function sheetPue(wb, C) {
  const { S, F } = C, D = S.data, ws = wb.addWorksheet('PUE', { properties: { tabColor: { argb: 'FF8FA8FF' } } });
  widths(ws, [25, 24, 16, 16, 14, 12, 28, 16, 16, 14, 16, 26]);
  title(ws, 'IDC3 · PUE', 'PUE ของวัน D = (ค่าอ่าน D+1 07:00 − ค่าอ่าน D 07:00) ของ Total ÷ IT · Phase 1 Total = MDB-1+2+R, IT = PDU 1A–2D · Phase 2 Total = MDB-1_1+2_1+R_1, IT = RPP1/2 A/B 1–4', 12);
  const ph = [1, 2].map(n => { const P = F.pairsOf(D.mdb, n); return { n, P, lp: F.latestPair(P), lr: F.latestReading(D.mdb, n) }; });
  let r = 4; sec(ws, r, 'PUE ล่าสุด', 12); r++;
  ['Phase', 'ช่วงที่คิด', 'Total (kWh)', 'IT (kWh)', 'Fac (kWh)', 'PUE', 'ค่าอ่านล่าสุด', 'Total (kW)', 'IT (kW)', 'Fac (kW)', 'IT Load Breaker (kW)', 'หมายเหตุ'].forEach((t, i) => hdr(ws, r, i + 1, t));
  ws.getRow(r).height = 44; ph.forEach(x => {
    r++; const lp = x.lp, lr = x.lr, bg = x.n === 1 ? P1C : P2C;
    const fac = lr ? (lr.fac_kw != null ? lr.fac_kw : (lr.total_kw != null && lr.it_kw != null ? lr.total_kw - lr.it_kw : null)) : null;
    put(ws, r, 1, 'IDC3 Phase ' + x.n, { b: 1, bg });
    put(ws, r, 2, lp ? F.pairLabel(lp) : '–', { wrap: 1 });
    put(ws, r, 3, lp ? lp.dT : null, { al: 'right', nf: NF.n0 }); put(ws, r, 4, lp ? lp.dI : null, { al: 'right', nf: NF.n0 });
    put(ws, r, 5, F_(`IF(AND(ISNUMBER(C${r}),ISNUMBER(D${r})),C${r}-D${r},"")`, lp ? lp.dT - lp.dI : null), { al: 'right', nf: NF.n0 });
    put(ws, r, 6, F_(`IF(AND(ISNUMBER(C${r}),ISNUMBER(D${r}),D${r}>0),C${r}/D${r},"")`, lp ? lp.pue : null), { al: 'right', nf: NF.pue, b: 1, bg: YEL });
    put(ws, r, 7, lr ? 'ค่าอ่าน 07:00 ของ ' + thD(lr.date) : '–');
    put(ws, r, 8, lr ? num(lr.total_kw) : null, { al: 'right', nf: NF.kw }); put(ws, r, 9, lr ? num(lr.it_kw) : null, { al: 'right', nf: NF.kw });
    put(ws, r, 10, num(fac), { al: 'right', nf: NF.kw }); put(ws, r, 11, num(F.itBrk(x.n)), { al: 'right', nf: NF.kw });
    put(ws, r, 12, lp && lp.days > 1 ? 'ไม่ใช่ค่ารายวัน (เฉลี่ย ' + lp.days + ' วัน)' : '', { fg: '8A2B00', wrap: 1 });
  });
  // รายเดือน
  r += 2; sec(ws, r, 'PUE เฉลี่ยรายเดือน (เฉลี่ยจาก PUE รายวัน เฉพาะวันที่มีค่าอ่านติดกัน)', 12); r++;
  const m1 = F.monthlyPue(ph[0].P), m2 = F.monthlyPue(ph[1].P), ms = [...new Set([...m1, ...m2].map(x => x.month))].sort();
  ['เดือน', 'Phase 1 PUE', 'จำนวนวัน', 'Phase 2 PUE', 'จำนวนวัน'].forEach((t, i) => hdr(ws, r, i + 1, t));
  ms.forEach(m => { r++; const a = m1.find(x => x.month === m), b = m2.find(x => x.month === m);
    put(ws, r, 1, m.slice(5) + '/' + String((+m.slice(0, 4) + 543) % 100).padStart(2, '0') + '  (' + m + ')', { b: 1 });
    put(ws, r, 2, a ? a.avg : null, { al: 'right', nf: NF.pue, bg: P1C }); put(ws, r, 3, a ? a.n : null, { al: 'right' });
    put(ws, r, 4, b ? b.avg : null, { al: 'right', nf: NF.pue, bg: P2C }); put(ws, r, 5, b ? b.n : null, { al: 'right' }); });
  if (!ms.length) { r++; put(ws, r, 1, 'ยังไม่มีข้อมูล', { i: 1, bd: false }); }
  // รายวัน
  r += 2; sec(ws, r, 'PUE รายวัน (PUE = ΔTotal ÷ ΔIT — เป็นสูตร)', 12); r++;
  ws.mergeCells(r, 2, r, 5); hdr(ws, r, 2, 'Phase 1', { bg: '0E6F6A' }); ws.mergeCells(r, 6, r, 9); hdr(ws, r, 6, 'Phase 2', { bg: '33478F' }); hdr(ws, r, 1, 'วันที่ใช้ไฟ');
  r++; hdr(ws, r, 1, null); ['ΔTotal (kWh)', 'ΔIT (kWh)', 'PUE', 'หมายเหตุ', 'ΔTotal (kWh)', 'ΔIT (kWh)', 'PUE', 'หมายเหตุ'].forEach((t, i) => hdr(ws, r, 2 + i, t, { bg: i < 4 ? '0E6F6A' : '33478F' }));
  const idx = ph.map(x => { const m = {}; x.P.forEach(p => { m[p.date] = p; }); return m; });
  const dates = [...new Set(ph.flatMap(x => x.P.map(p => p.date)))].sort();
  const dr0 = r + 1;
  dates.forEach(d => { r++; put(ws, r, 1, thD(d) + '  (' + d + ')');
    idx.forEach((m, k) => { const p = m[d], c = 2 + k * 4, bg = k ? P2C : P1C;
      put(ws, r, c, p ? p.dT : null, { al: 'right', nf: NF.n0 }); put(ws, r, c + 1, p ? p.dI : null, { al: 'right', nf: NF.n0 });
      put(ws, r, c + 2, F_(`IF(AND(ISNUMBER(${L(c)}${r}),ISNUMBER(${L(c + 1)}${r}),${L(c + 1)}${r}>0),${L(c)}${r}/${L(c + 1)}${r},"")`, p ? p.pue : null), { al: 'right', nf: NF.pue, bg: p && p.bad ? RED : bg });
      put(ws, r, c + 3, p ? (p.bad ? 'ผิดปกติ (นอกช่วง 1–3)' : p.days > 1 ? 'เฉลี่ย ' + p.days + ' วัน' : '') : '', { sz: 9, fg: p && p.bad ? 'B71C1C' : '8A2B00' }); }); });
  if (dates.length) { ws.views = [{ state: 'normal' }]; }
  put(ws, r + 2, 1, 'พื้นแดง = PUE นอกช่วง 1–3 (ตรวจค่าอ่าน) · "เฉลี่ย n วัน" = มีวันที่ขาดข้อมูลคั่น จึงเป็นค่าเฉลี่ยของช่วงนั้น', { sz: 9, fg: '5B6685', bd: false });
  return ws;
}

/* ───────────────────────── 3) น้ำมัน Gen ───────────────────────── */
function sheetFuel(wb, C) {
  const { S, F } = C, D = S.data, ws = wb.addWorksheet('น้ำมัน Gen', { properties: { tabColor: { argb: 'FFFFC857' } } });
  widths(ws, [24, 14, 14, 11, 11, 14, 14, 14, 14, 14]);
  title(ws, 'IDC3 · น้ำมัน Generator', '% = ลิตร ÷ ความจุ · ชั่วโมงที่จ่ายได้ = ลิตร ÷ อัตราสิ้นเปลือง (L/hr) · Total ใช้น้ำมันรวมทุกถัง ÷ อัตราของ Gen ทั้งหมด (ตามชีต Summary)', 8);
  let r = 4;
  [['IDC3 Phase 1', 'p1', P1C], ['IDC3 Phase 2', 'p2', P2C], ['IDC3 Office', 'office', YEL]].forEach(([nm, grp, bg]) => {
    const g = F.fuelGroup(D.fuel, D.cfg, grp);
    sec(ws, r, nm + (g.date ? '  ·  ข้อมูล ณ ' + thD(g.date) : '  ·  ยังไม่มีข้อมูล'), 8, bg); r++;
    ['ถัง / Gen', 'ลิตรตอนนี้', 'ความจุ (L)', '%', 'L/hr', 'จ่ายได้ (ชม.)', 'เติมเพิ่ม (L)', 'ชม. เมื่อเต็ม'].forEach((t, i) => hdr(ws, r, i + 1, t));
    const r0 = r + 1;
    g.rows.forEach(x => { r++;
      put(ws, r, 1, x.label, { b: 1 }); put(ws, r, 2, x.lit == null ? null : x.lit, { al: 'right', nf: NF.n0 }); put(ws, r, 3, x.cap, { al: 'right', nf: NF.n0 });
      put(ws, r, 4, F_(`IF(ISNUMBER(B${r}),B${r}/C${r},"")`, x.pct == null ? null : x.pct / 100), { al: 'right', nf: NF.pct });
      put(ws, r, 5, x.rate || null, { al: 'right', nf: NF.n0 });
      put(ws, r, 6, F_(`IF(AND(ISNUMBER(B${r}),N(E${r})>0),B${r}/E${r},"")`, x.hrs), { al: 'right', nf: NF.n1 });
      put(ws, r, 7, F_(`IF(ISNUMBER(B${r}),C${r}-B${r},"")`, x.need), { al: 'right', nf: NF.n0 });
      put(ws, r, 8, F_(`IF(N(E${r})>0,C${r}/E${r},"")`, x.fullHrs), { al: 'right', nf: NF.n1 }); });
    if (g.tot) { r++; const t = { b: 1, bg: GREY, al: 'right' }, rt = g.rows.reduce((a, x) => a + (x.rate || 0), 0);
      put(ws, r, 1, 'รวม', { b: 1, bg: GREY });
      put(ws, r, 2, F_(`SUM(B${r0}:B${r - 1})`, g.tot.lit), Object.assign({ nf: NF.n0 }, t)); put(ws, r, 3, F_(`SUM(C${r0}:C${r - 1})`, g.tot.cap), Object.assign({ nf: NF.n0 }, t));
      put(ws, r, 4, F_(`IF(C${r}>0,B${r}/C${r},"")`, g.tot.pct / 100), Object.assign({ nf: NF.pct }, t));
      put(ws, r, 5, F_(`SUM(E${r0}:E${r - 1})`, rt), Object.assign({ nf: NF.n0 }, t));
      put(ws, r, 6, F_(`IF(E${r}>0,B${r}/E${r},"")`, g.tot.hrs), Object.assign({ nf: NF.n1 }, t));
      put(ws, r, 7, F_(`C${r}-B${r}`, g.tot.need), Object.assign({ nf: NF.n0 }, t));
      put(ws, r, 8, F_(`IF(E${r}>0,C${r}/E${r},"")`, g.tot.fullHrs), Object.assign({ nf: NF.n1 }, t)); }
    r += 2; });
  // ประวัติ
  const keys = Object.keys(D.cfg.fuel);
  sec(ws, r, 'ประวัติระดับน้ำมัน (ลิตร) ตามวันที่บันทึก', Math.max(8, keys.length + 1)); r++;
  hdr(ws, r, 1, 'วันที่'); keys.forEach((k, i) => hdr(ws, r, 2 + i, D.cfg.fuel[k].label, { wrap: 1 })); ws.getRow(r).height = 32;
  [...D.fuel].sort((a, b) => a.date < b.date ? -1 : 1).forEach(f => { r++; put(ws, r, 1, thD(f.date) + '  (' + f.date + ')');
    keys.forEach((k, i) => put(ws, r, 2 + i, f[k] == null ? null : Number(f[k]), { al: 'right', nf: NF.n0 })); });
  for (let i = 11; i <= keys.length + 1; i++) ws.getColumn(i).width = 14;
  return ws;
}

/* ───────────────────────── 4/5) น้ำหนัก + U ───────────────────────── */
function weightModel(ph, C) {
  const { S } = C, WD = root.WEIGHT_DATA || {}, PD = WD.phases && WD.phases[ph], R = (S.cap && S.cap[ph] && S.cap[ph].R) || [];
  const U = {}, N = {}, nets = {}, W = {}, WN = {};
  const wt = r => Math.round((Array.isArray(r.dv) ? r.dv.reduce((a, v) => a + (Number(v[6]) || 0), 0) : 0) * 100) / 100;
  R.forEach(r => {
    if (r.zone === NTZ) {
      const s = (r.id + ' ' + r.name).toUpperCase(), g = /TEL/.test(s) ? 'Telecom' : 'Network', q = /(?:NET|TEL)[A-Z]*[-_ ]?([AB12])(?![A-Z])/.exec(s);
      if (!q) return; const n = r.n || +((/(\d+)\D*$/.exec(r.id) || [])[1]);
      N[g + ((q[1] === 'A' || q[1] === '1') ? 1 : 2) + '|' + n] = r.u || 0; WN[g + ((q[1] === 'A' || q[1] === '1') ? 1 : 2) + '|' + n] = wt(r); (nets[g + ((q[1] === 'A' || q[1] === '1') ? 1 : 2)] = nets[g + ((q[1] === 'A' || q[1] === '1') ? 1 : 2)] || []).push(n); return;
    }
    const rw = rowNo(r); if (rw != null) { U[zkey(r.zone) + '|' + rw + '|' + r.n] = r.u || 0; W[zkey(r.zone) + '|' + rw + '|' + r.n] = wt(r); }
  });
  const live = R.length > 0 && R.some(r => Array.isArray(r.dv));   // มีข้อมูลสด → ใช้ val รวมแทนตัวเลขใน weight-data.js
  let zones, extra, hasW = !!PD;
  if (PD) {
    zones = PD.zones.map(z => { const full = Array.from({ length: 12 }, (_, i) => i + 1);
      return { name: z.name, rows: full, racks: z.racks.map(rk => [rk[0], full.map(n => { if (live) return W[zkey(z.name) + '|' + n + '|' + (rk[0] === 'Patch' ? 1 : rk[0])] || 0; const i = z.rows.indexOf(n); return i < 0 ? 0 : rk[1][i]; })]) }; });
    extra = (PD.extra || []).map(e => ({ name: e.name, w: (live && Object.keys(WN).length) ? e.v.map((_, i) => WN[zkey(e.name) + '|' + (i + 1)] || 0) : e.v }));
  } else {
    const by = {}; R.forEach(r => { if (r.zone === NTZ) return; const rw = rowNo(r); if (rw == null) return; (by[r.zone] = by[r.zone] || []).push({ rw, n: r.n }); });
    zones = Object.keys(by).sort(natural).map(zn => { const rows = [...new Set(by[zn].map(x => x.rw))].sort((a, b) => a - b), ns = [...new Set(by[zn].map(x => x.n))].sort((a, b) => a - b);
      return { name: zn, rows, racks: ns.map(n => [n === 1 ? 'Patch' : n, rows.map(() => null)]) }; });
    extra = Object.keys(nets).sort().map(k => { const mx = Math.max(...nets[k]); return { name: k.replace(/(\d)$/, ' $1'), w: Array.from({ length: mx }, () => null) }; });
  }
  const uOf = (z, rw, rk) => U[zkey(z.name) + '|' + rw + '|' + (rk === 'Patch' ? 1 : rk)] || 0;
  const uEx = (e, i) => N[zkey(e.name) + '|' + (i + 1)] || 0;
  return { zones, extra, hasW, uOf, uEx, limit: (WD.limit) || 1090, unit: WD.unit || 'kg', hasR: R.length > 0 };
}
function sheetWeight(wb, ph, C) {
  const M = weightModel(ph, C), tab = ph === 2 ? 'FF8FA8FF' : 'FF09D1C7';
  const ws = wb.addWorksheet('น้ำหนัก+U Phase ' + ph, { properties: { tabColor: { argb: tab } } });
  const NC = 14; widths(ws, [14].concat(Array(12).fill(10.5), [13]));
  title(ws, 'IDC3 Phase ' + ph + ' · น้ำหนักอุปกรณ์ + จำนวน U รายตู้', M.hasW ? 'หน่วย ' + M.unit + ' · 1 ช่อง = 1 Rack (Zone × Row × เลขตู้) · U = ช่อง U ที่ใช้จริงจากข้อมูล Rack (เต็ม ' + MAXU + ' U/ตู้)'
    : 'ยังไม่มีข้อมูลน้ำหนัก Phase ' + ph + ' — ช่องสีเหลือง = รอกรอก (U ดึงจากข้อมูล Rack ให้แล้ว) · เมื่อพร้อมให้เพิ่ม key ' + ph + ' ใน weight-data.js หรือพิมพ์ทับในช่องนี้ได้เลย สูตรรวม/KPI คำนวณใหม่เอง', NC);
  if (!M.zones.length && !M.extra.length) { put(ws, 4, 1, 'ไม่มีข้อมูล Rack ของ Phase ' + ph, { i: 1, bd: false, fg: 'B71C1C' }); return ws; }
  // KPI (เติมสูตรทีหลัง)
  const kr = 4; sec(ws, kr, 'สรุป', NC);
  let r = kr + 4;
  const wRanges = [], uRanges = [], wTot = [], uTot = [];
  const heat = { type: 'colorScale', cfvo: [{ type: 'num', value: 0 }, { type: 'num', value: M.limit / 2 }, { type: 'num', value: M.limit }], color: [{ argb: 'FFFFFFFF' }, { argb: 'FFFFE699' }, { argb: 'FFF8696B' }] };
  const blank = o => Object.assign({ al: 'right' }, o);
  M.zones.forEach(z => {
    const nr = z.racks.length;
    // น้ำหนัก
    sec(ws, r, z.name + ' · น้ำหนัก (' + M.unit + ')', NC, P2C); r++;
    hdr(ws, r, 1, 'Rack'); z.rows.forEach((rw, i) => hdr(ws, r, 2 + i, 'Row ' + rw));
    const w0 = r + 1;
    z.racks.forEach(rk => { r++; put(ws, r, 1, rk[0] === 'Patch' ? 'Patch' : 'Rack ' + rk[0], { b: 1, bg: GREY, al: 'center' });
      rk[1].forEach((v, i) => put(ws, r, 2 + i, v == null ? null : v, blank({ nf: NF.dash, bg: v == null ? YEL : undefined }))); });
    const w1 = r; r++; put(ws, r, 1, 'รวม', { b: 1, bg: GREY, al: 'center' });
    z.rows.forEach((_, i) => put(ws, r, 2 + i, F_(`SUM(${L(2 + i)}${w0}:${L(2 + i)}${w1})`), blank({ b: 1, bg: GREY, nf: NF.dash0 })));
    const tc = 2 + z.rows.length, lc = L(tc - 1), tL = L(tc);
    put(ws, r, tc, F_(`SUM(B${r}:${lc}${r})`), blank({ b: 1, bg: 'D8F0E4', nf: NF.n1 })); put(ws, r - nr - 1, tc, 'รวม Zone (' + M.unit + ')', { b: 1, fg: 'FFFFFF', bg: NAVY, al: 'center', wrap: 1 });
    wTot.push(`${tL}${r}`); wRanges.push(`B${w0}:${lc}${w1}`);
    ws.addConditionalFormatting({ ref: `B${w0}:${lc}${w1}`, rules: [{ type: 'colorScale', priority: 1, cfvo: heat.cfvo, color: heat.color }] });
    r += 2;
    // U
    sec(ws, r, z.name + ' · จำนวน U ที่ใช้ (จาก ' + MAXU + ' U)', NC, P1C); r++;
    hdr(ws, r, 1, 'Rack'); z.rows.forEach((rw, i) => hdr(ws, r, 2 + i, 'Row ' + rw));
    const u0 = r + 1;
    z.racks.forEach(rk => { r++; put(ws, r, 1, rk[0] === 'Patch' ? 'Patch' : 'Rack ' + rk[0], { b: 1, bg: GREY, al: 'center' });
      z.rows.forEach((rw, i) => put(ws, r, 2 + i, M.hasR ? M.uOf(z, rw, rk[0]) : null, blank({ nf: NF.dash0 }))); });
    const u1 = r; r++; put(ws, r, 1, 'รวม', { b: 1, bg: GREY, al: 'center' });
    z.rows.forEach((_, i) => put(ws, r, 2 + i, F_(`SUM(${L(2 + i)}${u0}:${L(2 + i)}${u1})`), blank({ b: 1, bg: GREY, nf: NF.dash0 })));
    put(ws, r, tc, F_(`SUM(B${r}:${lc}${r})`), blank({ b: 1, bg: 'D8F0E4', nf: NF.n0 })); put(ws, r - nr - 1, tc, 'รวม Zone (U)', { b: 1, fg: 'FFFFFF', bg: NAVY, al: 'center', wrap: 1 });
    r++; put(ws, r, 1, '% ใช้', { b: 1, bg: GREY, al: 'center' });
    z.rows.forEach((_, i) => put(ws, r, 2 + i, F_(`IF(${nr}>0,${L(2 + i)}${r - 1}/(${nr}*${MAXU}),"")`), blank({ bg: GREY, nf: '0%' })));
    put(ws, r, tc, F_(`IF(${nr}>0,${tL}${r - 1}/(${nr}*${MAXU}*${z.rows.length}),"")`), blank({ b: 1, bg: 'D8F0E4', nf: '0%' }));
    uTot.push(`${tL}${r - 1}`); uRanges.push(`B${u0}:${lc}${u1}`);
    ws.addConditionalFormatting({ ref: `B${u0}:${lc}${u1}`, rules: [{ type: 'colorScale', priority: 2, cfvo: [{ type: 'num', value: 0 }, { type: 'num', value: MAXU }], color: [{ argb: 'FFFFFFFF' }, { argb: 'FF7FD1CC' }] }] });
    r += 3;
  });
  // Network / Telecom
  if (M.extra.length) {
    sec(ws, r, 'ตู้ Network / Telecom', NC, YEL); r++;
    hdr(ws, r, 1, 'ตู้'); M.extra.forEach((e, i) => { ws.mergeCells(r, 2 + i * 2, r, 3 + i * 2); hdr(ws, r, 2 + i * 2, e.name); }); r++;
    hdr(ws, r, 1, null); M.extra.forEach((e, i) => { hdr(ws, r, 2 + i * 2, M.unit, { bg: '33478F' }); hdr(ws, r, 3 + i * 2, 'U', { bg: '0E6F6A' }); });
    const mx = Math.max(...M.extra.map(e => e.w.length)), e0 = r + 1;
    for (let k = 0; k < mx; k++) { r++; put(ws, r, 1, 'ตู้ ' + (k + 1), { b: 1, bg: GREY, al: 'center' });
      M.extra.forEach((e, i) => { const v = e.w[k];
        put(ws, r, 2 + i * 2, v === undefined ? null : v, blank({ nf: NF.dash, bg: v === null ? YEL : undefined }));
        put(ws, r, 3 + i * 2, M.hasR ? M.uEx(e, k) : null, blank({ nf: NF.dash0 })); }); }
    r++; put(ws, r, 1, 'รวม', { b: 1, bg: GREY, al: 'center' });
    M.extra.forEach((e, i) => { const c1 = L(2 + i * 2), c2 = L(3 + i * 2);
      put(ws, r, 2 + i * 2, F_(`SUM(${c1}${e0}:${c1}${r - 1})`), blank({ b: 1, bg: GREY, nf: NF.n1 })); put(ws, r, 3 + i * 2, F_(`SUM(${c2}${e0}:${c2}${r - 1})`), blank({ b: 1, bg: GREY, nf: NF.dash0 })); });
    M.extra.forEach((e, i) => { wTot.push(`${L(2 + i * 2)}${r}`); uTot.push(`${L(3 + i * 2)}${r}`); wRanges.push(`${L(2 + i * 2)}${e0}:${L(2 + i * 2)}${r - 1}`); });
    r += 2;
  }
  // KPI formulas
  const lim = '$E$' + (kr + 2);
  const k = (c, t, f, nf, bg) => { put(ws, kr + 1, c, t, { b: 1, fg: '5B6685', sz: 9, wrap: 1, al: 'center', bg: GREY }); const cell = put(ws, kr + 2, c, f, { b: 1, sz: 13, al: 'center', nf, bg: bg }); return cell; };
  ws.getRow(kr + 1).height = 30; ws.getRow(kr + 2).height = 26;
  for (let c = 1; c <= 13; c++) { put(ws, kr + 1, c, null, { bg: GREY }); put(ws, kr + 2, c, null); }
  [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12]].forEach(([a, b]) => { ws.mergeCells(kr + 1, a, kr + 1, b); ws.mergeCells(kr + 2, a, kr + 2, b); });
  const SW = wTot.length ? wTot.join('+') : '0', SU = uTot.length ? uTot.join('+') : '0';
  k(1, 'น้ำหนักรวมทั้งห้อง (' + M.unit + ')', F_(SW), NF.n1);
  k(3, 'น้ำหนักรวม (ตัน)', F_(`A${kr + 2}/1000`), '#,##0.00');
  k(5, 'เกณฑ์ต่อ Rack (' + M.unit + ') — แก้ได้', M.limit, NF.n0, YEL);
  k(7, 'ตู้ที่เกินเกณฑ์ (ช่อง)', F_(wRanges.length ? wRanges.map(x => `COUNTIF(${x},">="&${lim})`).join('+') : '0'), NF.n0);
  k(9, 'ตู้หนักสุด (' + M.unit + ')', F_(wRanges.length ? `MAX(${wRanges.join(',')})` : '0'), NF.n1);
  k(11, 'U ที่ใช้รวม (ทั้งห้อง)', F_(`${SU}`), NF.n0);
  put(ws, kr + 2, 13, F_(`IF(K${kr + 2}>0,A${kr + 2}/K${kr + 2},"")`), { b: 1, sz: 13, al: 'center', nf: NF.n1 }); put(ws, kr + 1, 13, M.unit + ' / U เฉลี่ย', { b: 1, fg: '5B6685', sz: 9, al: 'center', bg: GREY, wrap: 1 });
  // legend
  const lg = ['สีช่องน้ำหนัก: ขาว (เบา) → เหลือง → แดง (ถึงเกณฑ์ ' + M.limit + ' ' + M.unit + ') · ช่อง 0 แสดงเป็น "-"', 'U = ผลรวมช่อง U ที่มีอุปกรณ์จริงในแต่ละตู้ (นับจากข้อมูล Rack ณ เวลา Export) · "Patch" = ตู้ Patch Panel (Rack 1 ของแถว)'];
  if (!M.hasW) lg.unshift('ช่องสีเหลือง = ยังไม่มีข้อมูลน้ำหนัก (รออัปเดต) — พิมพ์ตัวเลขลงช่องได้ทันที ตัวรวม/KPI/สีจะคำนวณใหม่');
  lg.forEach(t => { ws.mergeCells(r, 1, r, NC); put(ws, r, 1, t, { sz: 9, fg: '5B6685', bd: false, wrap: 1 }); r++; });
  ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 2 }];
  return ws;
}


/* ───────────────────────── โมเดลข้อมูลไฟฟ้า (ใช้ร่วมกันทั้ง 2 ชีต) ─────────────────────────
   Phase 1: get_power ไม่ได้ส่ง Rack→Source มาให้ (หน้า Rack จับคู่เองจากช่อง "RPP / ปลั๊ก" ของเครื่อง) → จับคู่แบบเดียวกันที่นี่
   Phase 2: ใช้ src/miss จาก get_power (ตาม RackCB) · ถ้าไม่มี → เติมจาก breakers[].racks
   ค่า A/kW ของแต่ละ Source มาจาก breakers (เหมือนที่หน้า Rack แสดง) */
function parseRpp(s) {
  s = String(s || ''); const out = new Set(); let m;
  const a = /(\d+)\s*\/\s*RPP\s*([12])\s*-?\s*([A-D])\s*(\d)/gi, b = /RPP\s*([12])\s*-\s*([A-D])(\d)\s*-\s*(\d+)/gi;
  while ((m = a.exec(s))) out.add('RPP' + m[2] + '-' + m[3].toUpperCase() + m[4] + '-' + String(+m[1]).padStart(2, '0'));
  while ((m = b.exec(s))) out.add('RPP' + m[1] + '-' + m[2].toUpperCase() + m[3] + '-' + String(+m[4]).padStart(2, '0'));
  return [...out];
}
const famOf = (ph, id) => ph === 1 ? ((String(id).split('-')[1] || '')[0] || '') : ((/-\d?([AB])\d-/.exec(id) || [])[1] || (/-([A-D])\d/.exec(id) || [])[1] || '');
function powerModel(ph, C) {
  const cap = C.S.cap && C.S.cap[ph], P = cap && cap.P; if (!P) return null;
  const R = cap.R || [], brk = P.breakers || [], cur = {}; brk.forEach(b => { cur[b.id] = b; });
  const unk = new Set((P.unknown || []).map(u => u.source_id || u)), G = P.racks || {}, racks = {}, bySrc = {};
  const fromBrk = id => { const out = []; brk.forEach(b => { if ((b.racks || []).indexOf(id) >= 0) out.push(b); }); return out; };
  const mk = (id, n, extra) => { const b = cur[id], a = b ? b.a : (unk.has(id) ? null : 0);
    return Object.assign({ id, fam: famOf(ph, id), phase: famOf(ph, id), a, kw: b ? b.kw : 0, n, k: 1 / Math.max(n, 1) }, extra || {}); };
  if (ph === 1) {
    const info = {};
    R.forEach(r => { const ids = new Set(), gh = new Set();
      (r.dv || []).forEach(v => { if (v[3] === 'ไม่ใช้ไฟ') return; const live = parseRpp(v[5]); if (live.length) live.forEach(i => ids.add(i)); else parseRpp(v[11]).forEach(i => gh.add(i)); });
      const gl = [...gh].filter(i => !ids.has(i)).sort(), rl = parseRpp(r.rpp), cl0 = [...new Set(rl.concat((cap.cb || {})[r.id] || []))], ll = cl0.filter(i => !ids.has(i) && gl.indexOf(i) < 0);
      info[r.id] = { ids: [...ids].sort(), gl, ll }; info[r.id].ids.forEach(i => { (bySrc[i] = bySrc[i] || []).push(r.id); }); });
    R.forEach(r => { const f = info[r.id]; let src = f.ids.map(id => mk(id, bySrc[id].length))
        .concat(f.gl.map(id => mk(id, (bySrc[id] || []).length, { a: 0, kw: 0, k: 0, ghost: true })))
        .concat(f.ll.map(id => mk(id, (bySrc[id] || []).length, { k: 0, ghost: true })));
      let a = 0, kw = 0; src.forEach(s => { if (!s.ghost) { a += (s.a || 0) * s.k; kw += (s.kw || 0) * s.k; } });
      if (!src.length) {                       // ไม่มี RPP ในช่องเครื่อง → ลองใช้ข้อมูล get_power / breakers
        const o = G[r.id], bl = fromBrk(r.id);
        if (o && o.src && o.src.length) { src = o.src.map(s => Object.assign({ fam: s.phase, n: Math.round(1 / (s.k || 1)) }, s)); a = o.a; kw = o.kw; }
        else if (bl.length) { src = bl.map(b => ({ id: b.id, fam: famOf(1, b.id), phase: famOf(1, b.id), a: b.a, kw: b.kw, k: 1 / Math.max((b.racks || []).length, 1), n: (b.racks || []).length }));
          src.forEach(s => { a += (s.a || 0) * s.k; kw += (s.kw || 0) * s.k; }); } }
      racks[r.id] = { src, miss: [], a, kw, cap: null }; });
  } else {
    R.forEach(r => { const o = G[r.id];
      if (o && ((o.src && o.src.length) || (o.miss && o.miss.length))) {
        racks[r.id] = { src: (o.src || []).map(s => Object.assign({ fam: s.phase, n: Math.round(1 / (s.k || 1)) }, s)), miss: (o.miss || []).slice(), a: num(o.a) || 0, kw: num(o.kw) || 0, cap: num(o.cap) }; return; }
      const bl = fromBrk(r.id);
      if (bl.length) { const src = bl.map(b => ({ id: b.id, fam: b.phase || famOf(2, b.id), phase: b.phase || famOf(2, b.id), a: b.a, kw: b.kw, k: 1 / Math.max((b.racks || []).length, 1), n: (b.racks || []).length }));
        racks[r.id] = { src, miss: [], a: sum(src.map(s => (s.a || 0) * s.k)), kw: sum(src.map(s => (s.kw || 0) * s.k)), cap: o ? num(o.cap) : null }; }
      else if (o) racks[r.id] = { src: [], miss: [], a: num(o.a) || 0, kw: num(o.kw) || 0, cap: num(o.cap) }; });
  }
  return { P, R, racks, site: P.site || {} };
}

/* ───────────────────────── 6/7) ไฟฟ้า แบบผัง Row เรียงแนวนอน (Rack 01 → 19 บนลงล่าง · [ค่า|Source|Rack|Source|ค่า] · ผลรวม · ชื่อ Row) ───────────────────────── */
const GF = { A: 'FF0000', B: '0070C0', C: 'FFFF00', D: '00B050' }, GT = { A: '000000', B: 'FFFFFF', C: '000000', D: '000000' };
const f2 = (v, d) => v == null || isNaN(v) ? '–' : Number(v).toLocaleString('en-US', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d });
function sheetPowerBoard(wb, ph, C) {
  const M = powerModel(ph, C), ws = wb.addWorksheet('ไฟฟ้า Phase ' + ph, { properties: { tabColor: { argb: ph === 2 ? 'FF8FA8FF' : 'FF09D1C7' } } });
  const P = M && M.P, CW = [8, 8, 15, 34, 15, 8, 8, 2], BN = CW.length;
  if (!M) {
    title(ws, 'IDC3 Phase ' + ph + ' · ไฟฟ้ารายตู้ → รายแหล่ง', '', 10);
    const why = C.S.cap && C.S.cap[ph] && C.S.cap[ph].pWhy;
    put(ws, 4, 1, 'ไม่มีข้อมูลไฟฟ้าของ Phase ' + ph + (why ? ' — ระบบตอบกลับว่า: ' + why : ' (ยังไม่ได้อัปโหลดไฟล์ชุดเช้าที่ Power Hub หรือไม่มีสิทธิ์ดูไฟฟ้า)'), { i: 1, bd: false, fg: 'B71C1C' }); return ws;
  }
  const lim = (P.limits && P.limits.limit) || 14.4, WARN = (P.limits && P.limits.warn) || 80, CRIT = (P.limits && P.limits.crit) || 100;
  const rowNum = r => { const w = rowNo(r); return w == null ? 0 : w; }, isNT = x => x.zone === 'Network-Telecom';
  const gkey = x => x.zone + '|' + rowNum(x) + '|' + (x.row || '');
  const groups = rs => { const m = {}; rs.forEach(x => { (m[gkey(x)] = m[gkey(x)] || []).push(x); });
    return Object.keys(m).sort((a, b) => { const A = a.split('|'), B = b.split('|'); return natural(A[0], B[0]) || (+A[1] - +B[1]) || natural(A[2], B[2]); }).map(k => ({ label: (m[k][0].zone + ' ' + (m[k][0].row || 'Row ' + rowNum(m[k][0]))).trim(), list: m[k].slice().sort((a, b) => Number(a.n) - Number(b.n) || natural(a.name, b.name)) })); };
  const main = groups(M.R.filter(x => !isNT(x))), nt = groups(M.R.filter(isNT)), NB = Math.max(main.length, nt.length, 1), NC = Math.max(NB * BN - 1, 10);
  for (let b = 0; b < NB; b++) CW.forEach((w, i) => { ws.getColumn(b * BN + i + 1).width = w; });
  let nSrc = 0, nRack = 0; M.R.forEach(x => { const m = M.racks[x.id]; if (m) { const n = m.src.filter(s => !s.ghost).length; nSrc += n; nRack += n ? 1 : 0; } });
  const sk = num(M.site.kw);
  title(ws, 'IDC3 Phase ' + ph + ' · ผังกระแส/กำลังไฟรายตู้ → รายแหล่ง (กระแส A + กำลังไฟ kW)', 'Zone1 แถวบน · Zone2 แถวถัดมา · Network-Telecom ล่างสุด (แต่ละโซนเรียง Row แนวนอน) · ในแต่ละ Row: Rack 01 → 19 บนลงล่าง · [A | kW | Source | Rack | Source | kW | A] · แถวล่าง = ผลรวมฝั่งซ้าย / รวม / ฝั่งขวา · สี Source: A แดง · B น้ำเงิน · C เหลือง · D เขียว · สีค่า: เขียว ปกติ · เหลือง ≥' + WARN + '% · แดง ≥' + CRIT + '% · ขาว 0 · Network-Telecom อยู่ล่างสุด' + (P.ts ? ' · ข้อมูล ณ ' + P.ts : ''), NC);
  ws.mergeCells(4, 1, 4, NC); put(ws, 4, 1, 'Rack ที่มี Source ' + nRack + ' ตู้ · ' + nSrc + ' Source ที่ใช้งาน' + (sk != null ? ' · รวมทั้งไซต์ตามระบบ ' + f2(sk, 1) + ' kW' : ''), { b: 1, bg: GREY, bd: false, ind: 1 }); ws.getRow(4).height = 20;
  const rack19 = x => Number(x.n) === 19, hold = (rr, h) => { const row = ws.getRow(rr); row.height = Math.max(row.height || 0, h); };
  const lvBg = (v, x, m) => { if (v == null || v < 0.005 || x.st === 'off') return x.st === 'off' && v >= 0.005 ? 'BFBFBF' : 'FFFFFF';
    const pc = ph === 1 ? v / lim * 100 : (m.cap ? m.kw / m.cap * 100 : 0); return pc >= CRIT ? 'FF0000' : pc >= WARN ? 'FFFF00' : '00FF00'; };
  function block(c0, r0, g) {
    let rr = r0, sA = [0, 0], sK = [0, 0]; const fam = {}; g.list.forEach(x => { const m = M.racks[x.id]; if (m) new Set(m.src.map(s => s.fam)).forEach(f => { fam[f] = (fam[f] || 0) + 1; }); });
    const anchor = Object.keys(fam).sort((a, b) => fam[b] - fam[a] || (a < b ? -1 : 1))[0], RK = c0 + 3;
    g.list.forEach(x => {
      const m = M.racks[x.id] || { src: [], miss: [], a: 0, kw: 0, cap: null };
      const all = m.src.map(s => Object.assign({}, s)).concat((m.miss || []).map(id => ({ id, fam: famOf(ph, id), a: null, kw: null, k: 1, n: 1 })));
      all.sort((a, b) => (a.fam < b.fam ? -1 : a.fam > b.fam ? 1 : natural(a.id, b.id)));
      let L, Rt;
      if (ph === 2) { L = all.filter(s => s.fam === 'A'); Rt = all.filter(s => s.fam !== 'A'); }
      else { const an = all.filter(s => s.fam === anchor), ot = all.filter(s => s.fam !== anchor); if (an.length && ot.length) { L = an; Rt = ot; } else { const h = Math.ceil(all.length / 2); L = all.slice(0, h); Rt = all.slice(h); } }
      const rows = Math.max(L.length, Rt.length, 1), top = rr, bot = rr + rows - 1;
      /* side: ซ้าย = [A, kW, Source] คอลัมน์ c0, c0+1, c0+2 · ขวา = [Source, kW, A] คอลัมน์ c0+4, c0+5, c0+6 */
      const side = (arr, aC, kC, sC, si) => {
        if (!arr.length) { [aC, kC, sC].forEach(c => { if (rows > 1) ws.mergeCells(top, c, bot, c); for (let q = top; q <= bot; q++) put(ws, q, c, undefined, { bg: 'FFFFFF' }); }); return; }
        arr.forEach((s, i) => { const t0 = top + Math.floor(i * rows / arr.length), t1 = top + Math.floor((i + 1) * rows / arr.length) - 1;
          if (t1 > t0) [aC, kC, sC].forEach(c => ws.mergeCells(t0, c, t1, c));
          const na = s.a == null || isNaN(s.a) ? null : Number(s.a), nk = s.kw == null || isNaN(s.kw) ? null : Number(s.kw), fg = GF[s.fam] || 'D9D9D9', bgv = lvBg(ph === 1 ? na : nk, x, m);
          if (na != null) sA[si] += na; if (nk != null) sK[si] += nk;
          for (let q = t0; q <= t1; q++) { put(ws, q, aC, q === t0 ? na : undefined, { b: 1, al: 'center', nf: NF.a, bg: bgv }); put(ws, q, kC, q === t0 ? nk : undefined, { b: 1, al: 'center', nf: NF.kw, bg: bgv });
            put(ws, q, sC, q === t0 ? (ph === 2 ? short2(s.id) : s.id) : undefined, { b: 1, al: 'center', bg: fg, fg: GT[s.fam] || '000000' }); } });
      };
      side(L, c0, c0 + 1, c0 + 2, 0); side(Rt, c0 + 6, c0 + 5, c0 + 4, 1);
      const lbl = isNT(x) ? String(x.name || x.id) : 'Rack ' + String(x.n).padStart(2, '0'), lb = x.lb ? ' (' + String(x.lb).replace(/^\((.*)\)$/, '$1') + ')' : (rack19(x) && !isNT(x) ? ' (Path)' : '');
      const cust = (x.st === 'use' || x.st === 'off') && x.c && !/^\(ไม่ระบุ\)$|^Rack ว่าง$/.test(x.c) ? ' ' + x.c : '';
      if (rows > 1) ws.mergeCells(top, RK, bot, RK);
      const rbg = x.st === 'empty' ? 'D9D9D9' : x.st === 'cage' ? 'BFBFBF' : x.st === 'off' ? 'FFE699' : rack19(x) && !isNT(x) ? 'FF8080' : '80FF80';
      for (let q = top; q <= bot; q++) { put(ws, q, RK, q === top ? lbl + lb + cust : undefined, { b: 1, al: 'center', bg: rbg, wrap: 1 }); hold(q, 20); }
      rr = bot + 1;
    });
    const end = rr - 1, cA = [L(c0), L(c0 + 6)], cK = [L(c0 + 1), L(c0 + 5)], PU = '7030A0', PL = 'A569D4';
    put(ws, rr, c0, F_(`SUM(${cA[0]}${r0}:${cA[0]}${end})`, sA[0]), { b: 1, al: 'center', nf: NF.a, bg: PL }); put(ws, rr, c0 + 1, F_(`SUM(${cK[0]}${r0}:${cK[0]}${end})`, sK[0]), { b: 1, al: 'center', nf: NF.kw, bg: PL });
    if (true) { /* ซ้าย: A = c0, kW = c0+1 · ขวา: kW = c0+5, A = c0+6 → สลับตำแหน่งให้ตรงกับหัวคอลัมน์ */
      put(ws, rr, c0 + 5, F_(`SUM(${cK[1]}${r0}:${cK[1]}${end})`, sK[1]), { b: 1, al: 'center', nf: NF.kw, bg: PL });
      put(ws, rr, c0 + 6, F_(`SUM(${cA[1]}${r0}:${cA[1]}${end})`, sA[1]), { b: 1, al: 'center', nf: NF.a, bg: PL }); }
    ws.mergeCells(rr, c0 + 2, rr, c0 + 4);
    put(ws, rr, c0 + 2, F_(`TEXT(${cA[0]}${rr}+${cA[1]}${rr},"#,##0.00")&" A · "&TEXT(${cK[0]}${rr}+${cK[1]}${rr},"#,##0.00")&" kW"`, f2(sA[0] + sA[1]) + ' A · ' + f2(sK[0] + sK[1]) + ' kW'), { b: 1, al: 'center', bg: PU, fg: 'FFFFFF' });
    put(ws, rr, c0 + 3, undefined, { bg: PU }); put(ws, rr, c0 + 4, undefined, { bg: PU }); hold(rr, 20); rr++;
    ws.mergeCells(rr, c0, rr, c0 + 6); put(ws, rr, c0, g.label, { b: 1, al: 'center', bg: PU, fg: 'FFFFFF' }); for (let q = c0 + 1; q <= c0 + 6; q++) put(ws, rr, q, undefined, { bg: PU }); hold(rr, 20);
    return rr + 1;
  }
  let r = 6;
  const strip = gs => { let end = r; gs.forEach((g, i) => { end = Math.max(end, block(i * BN + 1, r, g)); }); r = end + 1; };
  const zs = []; main.forEach(g => { const z = g.list[0].zone; if (zs.indexOf(z) < 0) zs.push(z); });
  zs.forEach(z => { sec(ws, r, z, NC, ph === 1 ? P1C : P2C); r++; strip(main.filter(g => g.list[0].zone === z)); });
  if (nt.length) { sec(ws, r, 'Network-Telecom', NC, ph === 1 ? P1C : P2C); r++; strip(nt); }
  ws.mergeCells(r, 1, r, NC); put(ws, r, 1, 'ช่องค่า = กระแส (A) และกำลังไฟ (kW) ของเบรกเกอร์ · ' + (ph === 1 ? 'แสดง Source ที่ผูกกับ Rack แม้เป็น 0 (Rack ว่าง/ไม่ ON ก็แสดง) · สีตาม Design ' + lim + ' A ต่อ Source' : 'สีตาม % ของ quota_kw ทั้ง Rack') + ' · Source ที่ใช้ร่วมหลาย Rack แสดงค่าเต็มของเบรกเกอร์ (ผลรวมแถวล่างจึงนับซ้ำได้) · ตัวเลข kW/A รายตู้ ดูชีต "ไฟฟ้า Phase ' + ph + ' (ตาราง)"', { sz: 9, fg: '5B6685', bd: false, wrap: 1 }); ws.getRow(r).height = 28;
  return ws;
}
const sheetPower = sheetPowerBoard;

/* ───────────────────────── 6/7) ไฟฟ้า รายตู้ → รายแหล่ง (Source) ───────────────────────── */
const short2 = id => { const m = /^(?:DC2-)?(.*)_cb0?(\d+)$/.exec(String(id)); return m ? m[2] + '/' + m[1] : String(id); };
function sheetPowerTable(wb, ph, C) {
  const { S } = C, cap = S.cap && S.cap[ph], P = cap && cap.P, M = powerModel(ph, C), ws = wb.addWorksheet('ไฟฟ้า Phase ' + ph + ' (ตาราง)', { properties: { tabColor: { argb: ph === 2 ? 'FF8FA8FF' : 'FF09D1C7' } } });
  widths(ws, [16, 22, 24, 13, 26, 7, 12, 13, 12, 13, 11, 28, 9]);
  title(ws, 'IDC3 Phase ' + ph + ' · การใช้ไฟรายตู้ → รายละเอียดแต่ละ Source', 'รูปแบบเดียวกับการ์ด "กำลังไฟฟ้า" ในหน้า Rack' + ph + ' · แถวหนา = ยอดรวมของ Rack · แถวย่อย = Source (A = กระแสแอมป์, kW = กำลังไฟฟ้า)' + (P && P.ts ? ' · ข้อมูล ณ ' + P.ts : ''), 13);
  if (!P || !M) { put(ws, 4, 1, 'ไม่มีข้อมูลไฟฟ้าของ Phase ' + ph + ' (ยังไม่ได้อัปโหลดไฟล์ชุดเช้าที่ Power Hub หรือไม่มีสิทธิ์ดูไฟฟ้า)', { i: 1, bd: false, fg: 'B71C1C' }); return ws; }
  const lim = (P.limits && P.limits.limit) || 14.4, bk = (P.breakers || []);
  let sk = 0, sa = 0; bk.forEach(b => { if (b.a >= 0.5 && b.kw != null) { sk += b.kw; sa += b.a; } }); const eff = sa ? sk / sa * 1000 : 230;
  const R = (cap.R || []).filter(r => r.st !== 'empty' && M.racks[r.id] && (M.racks[r.id].src.length || M.racks[r.id].miss.length)).sort((a, b) => natural(a.zone, b.zone) || ((rowNo(a) || 0) - (rowNo(b) || 0)) || (Number(a.n) - Number(b.n)));
  const KR = 4; sec(ws, KR, 'สรุปทั้งไซต์', 13);
  const site = P.site || {}, kl = ['Rack ที่มีข้อมูลไฟ', 'รวมกระแสทุก Rack (A)', 'รวมกำลังไฟทุก Rack (kW)', 'รวมทั้งไซต์ตามระบบ (kW)', 'จำนวน Source', 'Rack ≥ 80% Quota', 'Rack เกิน 100% Quota'];
  const spans = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 13]];
  spans.forEach(([a, b], i) => { if (b > a) { ws.mergeCells(KR + 1, a, KR + 1, b); ws.mergeCells(KR + 2, a, KR + 2, b); } put(ws, KR + 1, a, kl[i], { b: 1, fg: '5B6685', sz: 9, al: 'center', bg: GREY, wrap: 1 }); put(ws, KR + 2, a, null, { b: 1, sz: 13, al: 'center' }); if (b > a) { put(ws, KR + 1, b, undefined, { bg: GREY }); put(ws, KR + 2, b, undefined); } });
  ws.getRow(KR + 1).height = 30; ws.getRow(KR + 2).height = 26;
  let r = KR + 4;
  ['Zone / Row', 'Rack', 'ลูกค้า', 'สถานะ', 'Source', 'ฝั่ง', 'กระแส (A)', 'กำลังไฟ (kW)', ph === 1 ? 'Design (A)' : '–', 'Quota (kW)', '% ของ Quota', 'หมายเหตุ', 'ชนิดแถว'].forEach((t, i) => hdr(ws, r, i + 1, t));
  ws.getRow(r).height = 30; const HR = r; ws.views = [{ state: 'frozen', xSplit: 2, ySplit: HR }];
  const gcol = ph === 1 ? P1C : P2C; let nSrc = 0;
  R.forEach(rk => {
    const o = M.racks[rk.id], src = (o.src || []).slice(), miss = (o.miss || []);
    const nA = src.filter(s => s.phase === 'A').length + miss.filter(i => (/-\d?([AB])\d-/.exec(i) || [])[1] === 'A').length, nB = src.length + miss.length - nA;
    let qA = null, qKw = null;
    if (ph === 1) { qA = src.reduce((t, s) => t + lim * (s.k == null ? 1 : s.k), 0); qKw = qA * eff / 1000; } else { qKw = num(o.cap); }
    const zero = rk.st === 'use' && num(o.kw) != null && o.kw < 0.02, dead = src.filter(s => s.a != null && s.a < 0.05).length;
    const note = zero ? 'ทุก Source เป็น 0 — ตรวจเครื่องปิด/ปลั๊ก/เบรกเกอร์ OFF' : miss.length ? miss.length + ' Source ไม่มีค่าในไฟล์ (kW รวมอาจต่ำกว่าจริง)' : (rk.st === 'use' && dead && dead < src.length ? dead + ' Source เป็น 0 A — ตรวจ feed ที่ขาด' : '');
    const cust = rk.c && rk.c !== '(ไม่ระบุ)' && rk.c !== 'Rack ว่าง' ? rk.c : '';
    r++; const hr = r, B = { b: 1, bg: gcol };
    put(ws, r, 1, [rk.zone, rowNo(rk) != null ? 'Row ' + rowNo(rk) : ''].filter(Boolean).join(' / '), B);
    put(ws, r, 2, (P.names && P.names[rk.id]) || rk.name || rk.id, B); put(ws, r, 3, cust, B); put(ws, r, 4, ST[rk.st] || rk.st || '', B);
    put(ws, r, 5, ph === 1 ? src.length + miss.length + ' Source × ' + lim + ' A' : src.length + miss.length + ' Source (' + nA + 'A + ' + nB + 'B)', B); put(ws, r, 6, null, B);
    put(ws, r, 7, num(o.a), Object.assign({ al: 'right', nf: NF.a }, B)); put(ws, r, 8, num(o.kw), Object.assign({ al: 'right', nf: NF.kw }, B));
    put(ws, r, 9, qA, Object.assign({ al: 'right', nf: NF.a }, B)); put(ws, r, 10, qKw, Object.assign({ al: 'right', nf: NF.kw }, B));
    put(ws, r, 11, F_(`IF(N(J${r})>0,H${r}/J${r},"")`, qKw > 0 ? o.kw / qKw : null), Object.assign({ al: 'right', nf: NF.pct }, B));
    put(ws, r, 12, note, Object.assign({ wrap: 1, fg: note ? '8A2B00' : '1B2233' }, B)); put(ws, r, 13, 'RACK', { sz: 8, fg: '8892AA', al: 'center', bg: gcol });
    if (note) ws.getRow(r).height = 28;
    const all = src.map(s => ({ id: s.id, fam: s.phase, a: s.a, kw: s.kw, k: s.k })).concat(miss.map(id => ({ id, fam: (/-\d?([AB])\d-/.exec(id) || [])[1] || (/-([A-D])\d/.exec(id) || [])[1] || '', a: null, kw: null, k: 1, miss: 1 })))
      .sort((x, y) => (x.fam < y.fam ? -1 : x.fam > y.fam ? 1 : natural(x.id, y.id)));
    all.forEach(s => { r++; nSrc++; 
      const sh = s.k && s.k < 1 ? 'ใช้ร่วม ' + Math.round(1 / s.k) + ' Rack' : '';
      put(ws, r, 1, null); put(ws, r, 2, null); put(ws, r, 3, null); put(ws, r, 4, null);
      put(ws, r, 5, ph === 2 ? short2(s.id) : s.id, { ind: 1 }); put(ws, r, 6, s.fam, { al: 'center', b: 1, fg: s.fam === 'A' ? 'C4372B' : s.fam === 'B' ? '2368C4' : '1B2233' });
      put(ws, r, 7, s.a == null ? null : s.a, { al: 'right', nf: NF.a }); put(ws, r, 8, s.kw == null ? null : s.kw, { al: 'right', nf: NF.kw });
      put(ws, r, 9, null); put(ws, r, 10, null); put(ws, r, 11, null);
      put(ws, r, 12, s.miss ? 'ไม่มีค่าในไฟล์' : (s.a != null && s.a < 0.05 ? '0 A' + (sh ? ' · ' + sh : '') : sh), { sz: 9, fg: s.miss ? 'B71C1C' : '5B6685' });
      put(ws, r, 13, 'SRC', { sz: 8, fg: 'B0B7C8', al: 'center' }); });
  });
  const LR = r;
  const cnt = (cond) => `COUNTIFS($M$${HR + 1}:$M$${LR},"RACK"${cond})`;
  const setK = (c, f, nf) => put(ws, KR + 2, c, f, { b: 1, sz: 13, al: 'center', nf });
  setK(1, F_(cnt('')), NF.n0);
  setK(3, F_(`SUMIF($M$${HR + 1}:$M$${LR},"RACK",$G$${HR + 1}:$G$${LR})`), NF.a);
  setK(5, F_(`SUMIF($M$${HR + 1}:$M$${LR},"RACK",$H$${HR + 1}:$H$${LR})`), NF.kw);
  setK(7, num(site.kw) == null ? null : Number(site.kw), NF.kw);
  setK(9, nSrc, NF.n0);
  setK(11, F_(cnt(`,$K$${HR + 1}:$K$${LR},">=0.8"`)), NF.n0);
  setK(13, F_(cnt(`,$K$${HR + 1}:$K$${LR},">=1"`)), NF.n0);
  ws.getColumn(13).width = 11;
  r += 2;
  [ph === 1 ? 'Phase 1: Quota = Design ' + lim + ' A ต่อ Source × สัดส่วนที่ Rack ใช้ (ถ้าหลาย Rack ใช้ Source เดียวกันจะหารตามสัดส่วน) · kW ของ Quota = A × (kW÷A เฉลี่ยจริงของไซต์)' : 'Phase 2: Quota = quota_kw ของ Rack (รวมทุก Source ของ Rack) · Source แสดงรหัสแบบ "เลข CB/แผง" เช่น 3/EFU1-1A1-1 · ฝั่ง A/B ดูจากชื่อแผง',
    '% ของ Quota ≥ 80% = เตือน · ≥ 100% = เกิน (ตรงกับเกณฑ์ในหน้าไฟฟ้า) · แถวหนาใช้ค่ารวมของ Rack ตามระบบ (ไม่ใช่ผลบวกแถวย่อย เพราะ Source ที่ใช้ร่วมถูกหารสัดส่วนแล้ว)',
    'แถวที่ไม่มีข้อมูลไฟ/ไม่ได้ผูก Source ใน RackCB จะไม่ถูกแสดง · คอลัมน์ "ชนิดแถว" ใช้กับสูตรสรุปด้านบน — อย่าลบ'].forEach(t => { ws.mergeCells(r, 1, r, 13); put(ws, r, 1, t, { sz: 9, fg: '5B6685', bd: false, wrap: 1 }); r++; });
  ws.autoFilter = { from: { row: HR, column: 1 }, to: { row: LR, column: 13 } };
  const red = { type: 'cellIs', operator: 'greaterThanOrEqual', formulae: [1], style: { font: { color: { argb: 'FFB71C1C' }, bold: true }, fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC9C9' } } } };
  const yel = { type: 'cellIs', operator: 'greaterThanOrEqual', formulae: [0.8], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFE699' } } } };
  ws.addConditionalFormatting({ ref: `K${HR + 1}:K${LR}`, rules: [Object.assign({ priority: 1 }, red), Object.assign({ priority: 2 }, yel)] });
  return ws;
}


/* ───────────────────────── รวม + ดาวน์โหลด ───────────────────────── */
function build(ExcelJS, C) {
  const wb = new ExcelJS.Workbook(); wb.creator = 'IDC3 Summary'; wb.created = new Date();
  C.when = C.when || new Date().toLocaleString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  C.todayTH = thD(C.F.todayTH());
  TAG = C.sample ? '⚠ ตัวอย่างรูปแบบ — ข้อมูลจำลอง (ยกเว้นน้ำหนัก Phase 2 ที่เป็นข้อมูลจริงจาก weight-data.js) · ' : '';
  wb.calcProperties = { fullCalcOnLoad: true };
  const steps = [() => sheetCapacity(wb, C), () => sheetCapacityNew(wb, C), () => sheetPue(wb, C), () => sheetFuel(wb, C), () => sheetWeight(wb, 1, C), () => sheetWeight(wb, 2, C), () => sheetPowerBoard(wb, 1, C), () => sheetPowerBoard(wb, 2, C), () => sheetPowerTable(wb, 1, C), () => sheetPowerTable(wb, 2, C)], names = ['Capacity', 'Capacity (ใหม่)', 'PUE', 'น้ำมัน', 'น้ำหนัก P1', 'น้ำหนัก P2', 'ไฟฟ้า P1', 'ไฟฟ้า P2', 'ไฟฟ้า P1 (ตาราง)', 'ไฟฟ้า P2 (ตาราง)'], warn = [];
  steps.forEach((f, i) => { try { f(); } catch (e) { warn.push(names[i] + ': ' + (e.message || e)); if (typeof console !== 'undefined') console.error(names[i], e); } });
  wb.worksheets.forEach(ws => { ws.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }; });
  return { wb, warn };
}
function loadExcelJS() {
  if (root.ExcelJS) return Promise.resolve(root.ExcelJS);
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
    s.onload = () => ok(root.ExcelJS); s.onerror = () => no(new Error('โหลดตัวสร้างไฟล์ Excel (ExcelJS) ไม่ได้ — ตรวจอินเทอร์เน็ตแล้วลองใหม่')); document.head.appendChild(s); });
}
async function run(C) {
  const ExcelJS = await loadExcelJS(), { wb, warn } = build(ExcelJS, C), buf = await wb.xlsx.writeBuffer();
  const d = C.F.todayTH(), name = 'IDC3_Summary_' + d + '.xlsx', blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return { name, warn };
}
const api = { run, build };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SummaryExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
