// One chassis occupies one rack range. Its replaceable modules live inside that range.
(() => {
'use strict';
const prefix = 'FRB1:';
const kinds = {B:'Blade Server', H:'HDD', S:'SSD', M:'Module'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Both phase APIs already persist sn on create, edit and move (300 characters).
// Compact versioned tuples keep chassis and modules in the same revision.
function unpack(raw) {
  if (typeof raw !== 'string' || !raw.startsWith(prefix)) return null;
  try {
    const [serial,type,power,slots] = JSON.parse(raw.slice(prefix.length));
    if (typeof serial !== 'string' || !['S','B'].includes(type) || ![0,1].includes(power) ||
        !Array.isArray(slots) || slots.length > 16 || !slots.every(s => s === null ||
        (Array.isArray(s) && Object.prototype.hasOwnProperty.call(kinds,s[0]) && typeof s[1] === 'string' &&
         (s.length === 2 || (s.length === 3 && typeof s[2] === 'number' && Number.isFinite(s[2]) && s[2]>=0))))) return null;
    return {serial,type,power,slots};
  } catch { return null; }
}
function pack(serial,type,power,slots) {
  if (!type) return serial;
  const raw = prefix + JSON.stringify([serial,type,power ? 1 : 0,slots]);
  if (raw.length > 300) throw Error('ข้อมูล Slot และ S/N รวมกันเกินความยาวที่ระบบจัดเก็บได้ (300 ตัวอักษร)');
  return raw;
}
function hydrate(r) {
  return {...r,dv:r.dv.map(v => {
    const bays=unpack(v[12]);
    if (!bays) return v;
    const copy=v.slice(); copy[12]=bays.serial; copy.bays=bays; copy.bayRecord=v[12];
    return copy;
  })};
}
function label(slot) {
  return slot ? [kinds[slot[0]],slot[1] && 'S/N: '+slot[1],slot.length===3 && slot[2]+' kg'].filter(Boolean).join(' · ') : 'ว่าง';
}
function face(v) {
  const data=v.bays;
  if (!data?.slots.length) return '';
  const cells=data.slots.map((slot,i)=>'<span class="bay-cell'+(slot?'':' empty')+'" title="'+esc(label(slot))+'"><b>'+ (i+1) +'</b> '+esc(label(slot))+'</span>');
  if (cells.length%2) cells.push('<span aria-hidden="true"></span>');
  if (data.power) cells.push('<span class="bay-power">Main Power</span>','<span class="bay-power">Main Power</span>');
  const footer=[v[2],v[12] && 'S/N: '+v[12],Number(v[6])>0 && v[6]+' kg',v[3]].filter(Boolean).join(' · ');
  const rows=Math.ceil(data.slots.length/2)+1+Number(data.power);
  const compact=(Number(v[0])-Number(v[1])+1)*20 < rows*9;
  if (compact) {
    const markers=data.slots.map((slot,i)=>'<span class="bay-marker'+(slot?'':' empty')+'" title="'+esc(label(slot))+'">'+(i+1)+'</span>');
    return '<span class="bay-face compact" aria-label="'+esc(footer)+'"><b>'+esc(v[2])+'</b>'+markers.join('')+'</span>';
  }
  return '<span class="bay-face">'+cells.join('')+'<span class="bay-base">'+esc(footer)+'</span></span>';
}
function details(v) {
  if (!v.bays?.slots.length) return '';
  return '<dl class="bay-detail">'+v.bays.slots.map((s,i)=>'<dt>Slot '+(i+1)+'</dt><dd>'+esc(label(s))+'</dd>').join('')+'</dl>';
}
function editor(input,initial) {
  const el=document.createElement('fieldset');
  el.className='bay-editor';
  el.innerHTML='<legend>ประเภทอุปกรณ์</legend><select aria-label="ประเภทอุปกรณ์"><option value="">ทั่วไป</option><option value="S">Server</option><option value="B">Blade Server</option></select><label class="bay-toggle"><input type="checkbox"> มี Slot ภายในเครื่อง</label><section><label>จำนวน Slot <select class="bay-count">'+Array.from({length:16},(_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select></label><label><input type="checkbox" class="bay-psu"> แสดงแถว Main Power</label><div class="bay-inputs"></div></section>';
  input.closest('.fl').after(el);
  const type=el.querySelector('select'), toggle=el.querySelector('.bay-toggle'), enabled=toggle.firstElementChild;
  const section=el.querySelector('section'), count=el.querySelector('.bay-count'), power=el.querySelector('.bay-psu');
  const rows=el.querySelector('.bay-inputs');
  function sync() {
    toggle.hidden=!type.value;
    section.hidden=!type.value || !enabled.checked;
    for (let i=0;i<Math.max(rows.children.length,+count.value);i++) {
      let row=rows.children[i];
      if (!row) {
        row=document.createElement('div');
        const n=i+1;
        row.innerHTML='<b>Slot '+n+'</b><select aria-label="ชนิดโมดูล Slot '+n+'"><option value="">ว่าง</option>'+Object.entries(kinds).map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('')+'</select><input aria-label="S/N Slot '+n+'" placeholder="S/N" autocomplete="off"><input type="number" aria-label="น้ำหนัก Slot '+n+'" placeholder="kg" min="0" step="any">';
        rows.appendChild(row);
      }
      row.hidden=i>=+count.value;
    }
  }
  function reset(data) {
    rows.replaceChildren(); type.value=data?.type || ''; enabled.checked=!!data?.slots.length;
    count.value=data?.slots.length || 8; power.checked=!!data?.power;
    sync();
    data?.slots.forEach((s,i)=>{if(s){const [,kind,sn,kg]=rows.children[i].children;kind.value=s[0];sn.value=s[1];kg.value=s[2]??'';}});
  }
  rows.addEventListener('input',event=>{
    const [,kind,sn,kg]=event.target.parentElement.children;
    if ((event.target===sn || event.target===kg) && !kind.value) kind.value=type.value==='B'?'B':'H';
  });
  el.addEventListener('change',sync);
  reset(initial);
  return {reset, read(serial,qty=1) {
    const slots=[];
    if (type.value && enabled.checked) {
      if (qty!==1) throw Error('กรอก Slot แยกทีละเครื่อง โดยเลือกจำนวนเครื่องเป็น 1');
      for (const row of Array.from(rows.children).slice(0,+count.value)) {
        const [,kind,sn,kg]=row.children;
        if (!kind.value && (sn.value.trim() || kg.value)) throw Error('กรุณาเลือกชนิดโมดูลใน Slot '+(slots.length+1));
        if (kg.validity.badInput || (kg.value && kg.valueAsNumber<0)) throw Error('กรุณาตรวจน้ำหนักใน Slot '+(slots.length+1));
        const s=[kind.value,sn.value.trim()];
        if (kg.value) s.push(kg.valueAsNumber);
        slots.push(kind.value?s:null);
      }
    }
    return pack(serial,type.value,slots.length && power.checked,slots);
  }};
}
window.RackBays={hydrate,face,details,editor,unpack,pack};
})();
