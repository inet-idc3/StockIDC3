import{r as x,j as e,A as G,e as U,f as W,i as K}from"./index-BQgoNfqQ.js";const F=K(),_="/StockIDC3/",z={1:"https://script.google.com/macros/s/AKfycbw2zpUFB7qxfr_tcnNnTF_svA9gddHA3_5p3vijBLYDrSpKRAFopm6uc7qwMpYLOQ_tQA/exec",2:"https://script.google.com/macros/s/AKfycbwEs4SoGyVF4ZAmzjVhL2raQmMKJfYQZ4C_p-uTXK8HR_BgohzvJNpf1yrMUhvp0ttUEA/exec"},R=[{id:1,tag:"PHASE 1",title:"Face Rack Phase 1",path:"apps/rack/index.html",color:F?"#FF7A6B":"#09D1C7",hint:"Data Hall 1 · ผัง 3D & ตู้ Rack",lines:["Zone 1 & Zone 2","Network–Telecom","3D Hall + Site View"],units:["vent","led","vent","blank","plate","led","vent","vent","led","blank","vent","led"]},{id:2,tag:"PHASE 2",title:"Face Rack Phase 2",path:"apps/rack2/index.html",color:F?"#5FE0A0":"#46DFB1",hint:"Data Hall 2 · ผัง 3D & ตู้ Rack",lines:["Zone 1–2 Row 1–12","NET-A/B · TEL-A/B","3D Hall + Site View"],units:["led","vent","vent","plate","led","blank","vent","led","vent","vent","led","blank"]}],k={tag:"SITE HUB",title:"Site Hub",path:"apps/hub/index.html",color:"#FFC857",hint:"Power · PUE · Capacity · น้ำมัน Gen",lines:["สรุปไฟฟ้า P1+P2 · เทียบเมื่อวาน","PUE · Capacity · น้ำมัน Gen · น้ำหนัก","เพิ่มข้อมูลทุกชนิดในที่เดียว"]},P="'Noto Sans Thai',sans-serif",w=F?"#052f20":"#060E1A",X=F?"95,224,160":"70,223,177",V=`
/* แถบหัว */
.fr-bar{display:flex;align-items:center;gap:8px;flex-shrink:0;font-family:${P};
  padding:calc(4px + env(safe-area-inset-top,0px)) 12px 8px;background:${w};border-bottom:1px solid rgba(255,255,255,.09)}
.fr-bar.fr-bar-hub{background:#07111e;border-bottom:0;padding-bottom:2px}
.fr-bar-pick{position:absolute;top:0;left:0;right:0;z-index:6;background:linear-gradient(180deg,rgba(6,14,26,.72),transparent);border-bottom:0;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.fr-back{display:grid;place-items:center;flex-shrink:0;width:36px;height:36px;border-radius:12px;border:0;background:rgba(255,255,255,.04);color:#E8F4F6;cursor:pointer;transition:background .15s}
.fr-back:active{background:rgba(255,255,255,.12)}
.fr-back:focus-visible{outline:2px solid #E8F4F6;outline-offset:1px}
@media(hover:hover){.fr-back:hover{background:rgba(255,255,255,.1)}}
.fr-bar-t{font-size:15.5px;font-weight:700;letter-spacing:.01em;color:#F0F7FA}
.fr-chip{font-family:'Space Mono',monospace;font-size:11px;line-height:1;padding:5px 10px;border-radius:99px;border:1px solid rgba(9,209,199,.28);background:rgba(9,209,199,.08);color:#8CEBE4}

/* พื้นหลังหน้าเลือก: แสงเรือง + กระเบื้องพื้นห้อง Server จางลงด้านล่าง */
.fr-pickwrap{--glow:${X};position:relative;flex:1;min-height:0;overflow:hidden;font-family:${P};color:#E8F4F6;
  background:
    radial-gradient(75% 38% at 15% 0%, rgba(var(--glow),.16), transparent 70%),
    radial-gradient(60% 35% at 95% 15%, rgba(56,142,255,.12), transparent 70%),
    linear-gradient(180deg, transparent 0%, ${w} 78%),
    linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px) 0 0/32px 32px,
    linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px) 0 0/32px 32px,
    ${w};}
.fr-xm{
  background:
    radial-gradient(22% 15% at 10% 40%, rgba(255,200,87,.20), transparent 72%),
    radial-gradient(20% 16% at 92% 46%, rgba(255,110,80,.22), transparent 72%),
    radial-gradient(28% 18% at 4% 92%, rgba(255,80,70,.24), transparent 72%),
    radial-gradient(70% 36% at 20% 0%, rgba(95,224,160,.22), transparent 70%),
    radial-gradient(60% 34% at 100% 6%, rgba(255,200,87,.10), transparent 70%),
    linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px) 0 0/28px 28px,
    linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px) 0 0/28px 28px,
    linear-gradient(180deg,#0b4a31 0%,#08392a 50%,#052f20 100%);}
.fr-pick{position:absolute;inset:0;z-index:2;overflow-y:auto;padding:calc(68px + env(safe-area-inset-top,0px)) 16px calc(36px + env(safe-area-inset-bottom,0px))}
.fr-xm .fr-pick{padding-top:calc(64px + env(safe-area-inset-top,0px));padding-bottom:calc(100px + env(safe-area-inset-bottom,0px))}
.fr-wrap{container-type:inline-size;max-width:max(760px,var(--app-w,0px));margin:0 auto}

/* Hero Banner เล็กๆ ด้านบน */
.fr-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 2px 22px;padding:14px 18px;border-radius:18px;
  background:linear-gradient(135deg,rgba(255,255,255,.05),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.08)}
.fr-hero h1{margin:0;font-size:18px;font-weight:700;color:#F3FAFC;letter-spacing:-.01em}
.fr-hero p{margin:4px 0 0;font-size:12.5px;color:rgba(232,244,246,.62)}
.fr-hero-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;font-family:'Space Mono',monospace;font-size:11px;
  background:rgba(70,223,177,.1);border:1px solid rgba(70,223,177,.28);color:#6EF0C8;white-space:nowrap}
.fr-hero-dot{width:7px;height:7px;border-radius:50%;background:#46DFB1;box-shadow:0 0 8px #46DFB1;animation:frBlink 2s ease-in-out infinite}

.fr-sec+.fr-sec{margin-top:26px}

/* หัวข้อกลุ่ม */
.fr-h{display:flex;align-items:center;gap:10px;margin:0 2px 12px;font-size:12.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:rgba(232,244,246,.65)}
.fr-h::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.16),transparent)}
.fr-xm .fr-h{font-size:12.5px;font-weight:500;letter-spacing:.14em;color:rgba(232,244,246,.55)}
.fr-xm .fr-h::after{display:none}
.fr-list{display:grid;grid-template-columns:1fr;gap:12px}
@container (min-width:460px){.fr-list{grid-template-columns:repeat(2,minmax(0,1fr))}}

/* การ์ด Bento NOC (กระจกโปร่ง + ไอคอน 2.5D + รายละเอียดด้านล่าง) */
.fr-card{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:14px;cursor:pointer;
  color:inherit;font:inherit;border-radius:20px;border:1px solid rgba(255,255,255,.1);padding:18px 16px 16px;
  background:linear-gradient(165deg,rgba(255,255,255,.065),rgba(255,255,255,.02));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 18px 32px -22px rgba(0,0,0,.92);
  transition:transform .24s cubic-bezier(.3,1.3,.5,1),border-color .2s,box-shadow .24s}
.fr-card::before{content:'';position:absolute;inset:0;z-index:-1;
  background:radial-gradient(90% 65% at 18% 0%,color-mix(in srgb,var(--c) 20%,transparent),transparent 72%)}
.fr-card::after{content:'';position:absolute;top:0;left:16px;right:16px;height:2px;border-radius:0 0 3px 3px;background:var(--c);opacity:.85;box-shadow:0 0 14px var(--c)}
.fr-card:active{transform:scale(.98)}
.fr-card:focus-visible{outline:2px solid var(--c);outline-offset:3px}
@media(hover:hover){.fr-card:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--c) 60%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 20px 36px -18px color-mix(in srgb,var(--c) 65%,#000)}
  .fr-card:hover .fr-led{animation-duration:.55s}
  .fr-card:hover .fr-go{transform:translateX(3px);color:var(--c)}}
.fr-xm .fr-card{padding-top:26px;border-color:rgba(255,255,255,.14);border-radius:22px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.035))}
.fr-xm .fr-card::after{top:0;left:0;right:0;height:12px;border-radius:0;box-shadow:none;opacity:.96;
  background:radial-gradient(circle at 8px 0,#f6fbf8 0 6.4px,transparent 7px) 0 0/16px 12px repeat-x}

.fr-card-top{display:flex;align-items:center;gap:14px}
.fr-tile{width:68px;height:76px;border-radius:18px;display:grid;place-items:center;flex-shrink:0;position:relative;
  background:linear-gradient(155deg,color-mix(in srgb,var(--c) 26%,#0d1b2e),color-mix(in srgb,var(--c) 10%,#07101d));
  border:1px solid color-mix(in srgb,var(--c) 42%,transparent);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 10px 20px -12px color-mix(in srgb,var(--c) 80%,#000)}
.fr-tile.solid{width:68px;height:68px;
  background:linear-gradient(145deg,color-mix(in srgb,var(--c) 92%,#fff),color-mix(in srgb,var(--c) 62%,#000));
  border-color:rgba(255,255,255,.28)}
.fr-tile .fr-rack{height:64px;width:auto;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.55))}
.fr-tile .fr-glyph{width:38px;height:38px;display:block}
.fr-meta{flex:1;min-width:0}
.fr-tag{display:inline-block;font-family:'Space Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;padding:3px 7px;border-radius:6px;
  color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 30%,transparent);margin-bottom:5px}
.fr-t{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:16.5px;font-weight:700;line-height:1.25;color:#F0F7FA}
.fr-go{font-size:18px;font-weight:400;color:rgba(232,244,246,.45);transition:transform .2s,color .2s}
.fr-n{display:block;font-weight:400;font-size:12px;line-height:1.35;color:rgba(232,244,246,.62);margin-top:3px}

/* รายการคุณสมบัติย่อยในการ์ด */
.fr-lines{display:flex;flex-wrap:wrap;gap:6px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07)}
.fr-ln{font-size:11px;line-height:1.2;padding:4px 8px;border-radius:8px;color:rgba(232,244,246,.78);background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.06)}

.fr-led{animation:frBlink 2.4s ease-in-out infinite both}
@keyframes frBlink{0%,100%{opacity:.25}45%,55%{opacity:1}}
.fr-u{animation:frBoot .5s ease-out both}
@keyframes frBoot{from{opacity:0}to{opacity:1}}

/* ───── เครื่องประดับคริสต์มาส (อยู่ใต้การ์ด · กดทะลุได้) ───── */
.fr-xd{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.fr-lt{position:absolute;width:7px;height:10px;border-radius:50% 50% 60% 60%;background:var(--c);box-shadow:0 0 10px 3px var(--c);
  transform:translateX(-50%);animation:frTwk 2.4s ease-in-out var(--dl) infinite}
@keyframes frTwk{0%,100%{opacity:.45}50%{opacity:1}}
.fr-bz{position:absolute;top:0;transform:translateX(-50%)}
.fr-bz-in{display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;animation:frSwing var(--dur) ease-in-out var(--dl) infinite alternate}
.fr-bz-str{display:block;width:1px;height:var(--len);background:rgba(255,255,255,.4)}
.fr-bz-in svg{display:block;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))}
@keyframes frSwing{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}
.fr-sn{position:absolute;top:-10px;left:var(--l);width:var(--s);height:var(--s);border-radius:50%;background:#fff;opacity:var(--o);
  animation:frSnow var(--d) linear var(--dl) infinite}
@keyframes frSnow{to{transform:translate3d(var(--x),105vh,0)}}
.fr-flk{position:absolute;left:var(--l);top:var(--t);width:var(--s);height:var(--s);opacity:.85;animation:frSpin 26s linear infinite}
.fr-flk svg{width:100%;height:100%;display:block}
@keyframes frSpin{to{transform:rotate(360deg)}}
.fr-st{position:absolute;left:var(--l);top:var(--t);width:var(--s);height:var(--s);animation:frStar 2.8s ease-in-out var(--dl) infinite}
.fr-st svg{width:100%;height:100%;display:block;filter:drop-shadow(0 0 5px rgba(255,200,87,.8))}
@keyframes frStar{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
.fr-floor{position:absolute;left:0;right:0;bottom:0;height:58px;
  background:
    radial-gradient(ellipse 50% 100% at 50% 100%,#f6fbf8 0 97%,transparent 100%) 0 100%/150px 46px repeat-x,
    radial-gradient(ellipse 50% 100% at 50% 100%,#d9ece3 0 97%,transparent 100%) 75px 100%/150px 58px repeat-x}
.fr-tree{position:absolute;left:50%;bottom:30px;height:96px;width:auto;transform:translateX(-50%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}


/* ───── ปรับสำหรับมือถือ / จอสัมผัส ───── */
.fr-bar{min-width:0}
.fr-bar-t,.fr-chip{white-space:nowrap}
.fr-chip{overflow:hidden;text-overflow:ellipsis;min-width:0}
.fr-ai{margin-left:auto;padding:7px 13px;border-radius:99px;border:1px solid rgba(9,209,199,.45);background:linear-gradient(135deg,#09D1C7,#2563EB);
  color:#fff;font:700 11.5px ${P};cursor:pointer;display:flex;align-items:center;gap:5px;flex-shrink:0;min-height:36px}
.fr-ai:active{filter:brightness(.9)}
.fr-ai:focus-visible{outline:2px solid #fff;outline-offset:2px}
.fr-sec+.fr-sec{margin-top:24px}
.fr-xm .fr-hero{background:rgba(5,47,32,.8);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.fr-list.fr-list-one{grid-template-columns:minmax(0,1fr)}
@container (min-width:560px){
  .fr-card-wide{flex-direction:row;align-items:center;gap:20px}
  .fr-card-wide .fr-card-top{flex:0 0 46%}
  .fr-card-wide .fr-lines{flex:1;border-top:0;padding-top:0;padding-left:20px;border-left:1px solid rgba(255,255,255,.08)}
}
@media(pointer:coarse){.fr-back{width:42px;height:42px}}
@media(max-width:480px){
  .fr-bar{gap:6px;padding-left:8px;padding-right:8px}
  .fr-bar-t{font-size:14.5px}
  .fr-chip{font-size:10px;padding:5px 8px}
  .fr-ai{padding:7px 11px}
  .fr-pick{padding-left:12px;padding-right:12px}
  .fr-hero{flex-direction:column;align-items:flex-start;padding:14px 14px;margin-bottom:18px}
  .fr-hero h1{font-size:16.5px}
  .fr-hero p{font-size:12px}
  .fr-card{padding:16px 13px 14px;gap:12px;border-radius:18px}
  .fr-tile,.fr-tile.solid{width:56px;height:56px;border-radius:15px}
  .fr-tile{height:64px}
  .fr-tile .fr-rack{height:54px}
  .fr-tile .fr-glyph{width:32px;height:32px}
  .fr-t{font-size:15.5px}
  .fr-n{font-size:11.5px}
  .fr-ln{font-size:10.5px;padding:4px 7px}
  .fr-h{font-size:12px;margin-bottom:10px}
}
@media(max-width:360px){.fr-ai-tx{display:none}.fr-chip{max-width:34vw}}
/* ปุ่ม AI ลอยมุมขวาล่าง (ทุกหน้า) — หน้า Phase ใช้ปุ่มในหน้า Rack ซึ่งหน้าตาและตำแหน่งเดียวกัน */
.fr-ai.fr-ai-float{position:absolute;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:7;margin:0;width:58px;height:58px;padding:0;border:0;border-radius:50%;flex-direction:column;justify-content:center;gap:1px;font-size:10px;box-shadow:0 10px 24px -8px #2563EB,0 0 0 3px rgba(255,255,255,.85)}
@media(min-width:1100px){.fr-ai.fr-ai-float{right:16px;bottom:20px}}

@media(prefers-reduced-motion:reduce){
  .fr-led,.fr-u,.fr-lt,.fr-bz-in,.fr-sn,.fr-flk,.fr-st,.fr-hero-dot{animation:none}
  .fr-led{opacity:.9}.fr-card{transition:none}.fr-sn{display:none}
}
`;function Z(r){return()=>{r|=0,r=r+1831565813|0;let t=Math.imul(r^r>>>15,1|r);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const v=Z(2027),Q=["#FFC857","#5FE0A0","#FF7A6B","#7CC8FF"],Y=Array.from({length:22},(r,t)=>({x:(t+.5)/22*100,y:3+6*Math.sin(t*.9),c:Q[t%4],dl:(t*.37%2.4).toFixed(2)})),q=[{x:9,len:62,d:30,c:"R"},{x:24,len:70,d:34,c:"G"},{x:38,len:90,d:38,c:"R"},{x:52,len:56,d:28,c:"G"},{x:64,len:92,d:38,c:"G"},{x:77,len:72,d:32,c:"R"},{x:89,len:88,d:36,c:"R"},{x:97,len:58,d:28,c:"G"}].map((r,t)=>({...r,dur:(4+t*.7%2.6).toFixed(1),dl:(-(t*.9)%5).toFixed(1)})),J=Array.from({length:26},()=>({l:(v()*100).toFixed(1)+"%",s:(2+v()*3.2).toFixed(1)+"px",d:(9+v()*11).toFixed(1)+"s",dl:(-v()*20).toFixed(1)+"s",x:((v()-.5)*60).toFixed(0)+"px",o:(.35+v()*.55).toFixed(2)})),ee=[{l:"5%",t:"62%",s:34},{l:"47%",t:"70%",s:28},{l:"80%",t:"81%",s:36},{l:"92%",t:"50%",s:24}],re=[{l:"14%",t:"56%",s:12},{l:"30%",t:"74%",s:14},{l:"60%",t:"64%",s:11},{l:"86%",t:"70%",s:15},{l:"96%",t:"58%",s:11},{l:"8%",t:"86%",s:13}].map((r,t)=>({...r,dl:(-(t*.8)).toFixed(1)+"s"}));function te({d:r,c:t}){return e.jsxs("svg",{width:r,height:Math.round(r*1.15),viewBox:"0 0 40 46","aria-hidden":"true",focusable:"false",children:[e.jsx("rect",{x:"15",y:"0",width:"10",height:"7",rx:"2",fill:"#C99A2E"}),e.jsx("circle",{cx:"20",cy:"26",r:"19",fill:`url(#frBz${t})`}),e.jsx("ellipse",{cx:"13.5",cy:"17.5",rx:"5",ry:"3.4",transform:"rotate(-30 13.5 17.5)",fill:"#fff",fillOpacity:".55"})]})}function ae(){return e.jsx("svg",{viewBox:"0 0 40 40",fill:"none",stroke:"#fff",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[0,60,120,180,240,300].map(r=>e.jsx("g",{transform:`rotate(${r} 20 20)`,children:e.jsx("path",{d:"M20 20V3M15.5 8l4.5 4.5L24.5 8"})},r))})}function ie(){return e.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:e.jsx("path",{d:"m12 2 2.6 6.9L22 10l-5.7 4.7L18 22l-6-4-6 4 1.7-7.3L2 10l7.4-1.1z",fill:"#FFC857"})})}function se(){return e.jsxs("svg",{className:"fr-tree",viewBox:"0 0 64 96","aria-hidden":"true",focusable:"false",children:[e.jsx("rect",{x:"28",y:"82",width:"8",height:"12",rx:"1.5",fill:"#6B4A2B"}),e.jsx("path",{d:"M32 18 14 46h8L8 66h10L4 86h56L46 66h10L42 46h8z",fill:"#0F7A47"}),e.jsx("path",{d:"M32 18 20 38h24zM32 40 16 62h32zM32 62 10 84h44z",fill:"#14915A",fillOpacity:".55"}),e.jsx("path",{d:"M26 30l6-6 6 6zM22 52l10-8 10 8zM16 74l16-10 16 10z",fill:"#F6FBF8",fillOpacity:".92"}),e.jsx("path",{d:"m32 4 2.2 5.8 6.2.5-4.8 4 1.5 6-5.1-3.3-5.1 3.3 1.5-6-4.8-4 6.2-.5z",fill:"#FFC857"}),[[26,50,"#FF7A6B"],[40,58,"#FFC857"],[22,72,"#7CC8FF"],[44,76,"#FF7A6B"],[32,66,"#FFC857"]].map(([r,t,l],d)=>e.jsx("circle",{className:"fr-led",cx:r,cy:t,r:"2.2",fill:l,style:{animationDelay:`${d*380}ms`}},d))]})}function ne(){return e.jsxs("div",{className:"fr-xd","aria-hidden":"true",children:[e.jsx("svg",{width:"0",height:"0",style:{position:"absolute"},children:e.jsxs("defs",{children:[e.jsxs("radialGradient",{id:"frBzG",cx:".35",cy:".3",r:".85",children:[e.jsx("stop",{offset:"0",stopColor:"#FFE58A"}),e.jsx("stop",{offset:".6",stopColor:"#E7B53A"}),e.jsx("stop",{offset:"1",stopColor:"#A87415"})]}),e.jsxs("radialGradient",{id:"frBzR",cx:".35",cy:".3",r:".85",children:[e.jsx("stop",{offset:"0",stopColor:"#FF7A7A"}),e.jsx("stop",{offset:".6",stopColor:"#E02A3A"}),e.jsx("stop",{offset:"1",stopColor:"#8F0F1F"})]})]})}),Y.map((r,t)=>e.jsx("i",{className:"fr-lt",style:{left:r.x+"%",top:r.y,"--c":r.c,"--dl":r.dl+"s"}},t)),q.map((r,t)=>e.jsx("div",{className:"fr-bz",style:{left:r.x+"%","--len":r.len+"px","--dur":r.dur+"s","--dl":r.dl+"s"},children:e.jsxs("div",{className:"fr-bz-in",children:[e.jsx("i",{className:"fr-bz-str"}),e.jsx(te,{d:r.d,c:r.c})]})},t)),J.map((r,t)=>e.jsx("i",{className:"fr-sn",style:{"--l":r.l,"--s":r.s,"--d":r.d,"--dl":r.dl,"--x":r.x,"--o":r.o}},t)),ee.map((r,t)=>e.jsx("span",{className:"fr-flk",style:{"--l":r.l,"--t":r.t,"--s":r.s+"px"},children:e.jsx(ae,{})},t)),re.map((r,t)=>e.jsx("span",{className:"fr-st",style:{"--l":r.l,"--t":r.t,"--s":r.s+"px","--dl":r.dl},children:e.jsx(ie,{})},t)),e.jsx("div",{className:"fr-floor"}),e.jsx(se,{})]})}function oe({units:r,color:t,label:l}){const d="frb"+x.useId().replace(/:/g,""),n=10.5,N=16,p=11,A=56;return e.jsxs("svg",{className:"fr-rack",viewBox:"0 0 96 164","aria-hidden":"true",focusable:"false",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:d,x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0",stopColor:"#1B2A42"}),e.jsx("stop",{offset:"1",stopColor:"#0A1220"})]}),e.jsxs("linearGradient",{id:d+"s",x1:"0",y1:"0",x2:"1",y2:"0",children:[e.jsx("stop",{offset:"0",stopColor:"#0D1728"}),e.jsx("stop",{offset:"1",stopColor:"#060B14"})]}),e.jsxs("linearGradient",{id:d+"g",x1:"0",y1:"0",x2:"1",y2:"1",children:[e.jsx("stop",{offset:"0",stopColor:"#fff",stopOpacity:".16"}),e.jsx("stop",{offset:".45",stopColor:"#fff",stopOpacity:".02"}),e.jsx("stop",{offset:"1",stopColor:"#fff",stopOpacity:".08"})]})]}),e.jsx("polygon",{points:"78,7 91,14 91,153 78,159",fill:`url(#${d}s)`,stroke:t,strokeOpacity:".35",strokeWidth:"1"}),e.jsx("polygon",{points:"6,7 19,2 91,14 78,7",fill:"#223554",stroke:t,strokeOpacity:".45",strokeWidth:"1"}),e.jsx("rect",{x:"4",y:"7",width:"74",height:"152",rx:"4",fill:`url(#${d})`,stroke:t,strokeOpacity:".75",strokeWidth:"1.4"}),e.jsx("rect",{x:"11",y:"10",width:"60",height:"3",rx:"1.5",fill:t,fillOpacity:".28"}),e.jsx("rect",{x:"11",y:"10",width:"24",height:"3",rx:"1.5",fill:t}),e.jsx("rect",{x:"7",y:"14",width:"3.5",height:"136",rx:"1",fill:"rgba(255,255,255,.08)"}),e.jsx("rect",{x:"67.5",y:"14",width:"3.5",height:"136",rx:"1",fill:"rgba(255,255,255,.08)"}),r.map((g,c)=>e.jsxs("g",{fill:t,fillOpacity:".45",children:[e.jsx("circle",{cx:"8.7",cy:N+c*n+n/2,r:".75"}),e.jsx("circle",{cx:"69.2",cy:N+c*n+n/2,r:".75"})]},"h"+c)),r.map((g,c)=>{const h=N+c*n,C=r.length-1-c;return e.jsx("g",{className:"fr-u",style:{animationDelay:`${C*55}ms`},children:g==="plate"?e.jsxs(e.Fragment,{children:[e.jsx("rect",{x:p,y:h+.7,width:A,height:n-1.4,rx:"1.5",fill:t}),e.jsx("text",{x:p+A/2,y:h+n/2+2.8,textAnchor:"middle",fontSize:"7.5",fontWeight:"700",fill:"#06101C",fontFamily:"'Space Mono',monospace",children:l})]}):e.jsxs(e.Fragment,{children:[e.jsx("rect",{x:p,y:h+.7,width:A,height:n-1.4,rx:"1.5",fill:g==="blank"?"rgba(255,255,255,.03)":"rgba(255,255,255,.08)",stroke:"rgba(255,255,255,.16)",strokeWidth:".55"}),g==="vent"&&[0,1,2,3,4,5,6].map(f=>e.jsx("line",{x1:p+18+f*4.8,x2:p+18+f*4.8,y1:h+2.6,y2:h+n-2.6,stroke:"rgba(255,255,255,.22)",strokeWidth:"1"},f)),g==="led"&&[0,1,2].map(f=>{const b=f===2?"#FFC857":t,i=p+6.5+f*5.5,B=h+n/2;return e.jsxs("g",{className:"fr-led",style:{animationDelay:`${(c*370+f*530)%2400}ms`},children:[e.jsx("circle",{cx:i,cy:B,r:"3.2",fill:b,fillOpacity:".24"}),e.jsx("circle",{cx:i,cy:B,r:"1.5",fill:b})]},f)}),g==="led"&&e.jsx("rect",{x:p+26,y:h+n/2-1,width:"24",height:"2",rx:"1",fill:"rgba(255,255,255,.18)"})]})},c)}),e.jsx("rect",{x:"6",y:"13",width:"70",height:"140",rx:"2",fill:`url(#${d}g)`,pointerEvents:"none"}),e.jsx("rect",{x:"11",y:"152",width:"56",height:"3",rx:"1.5",fill:t,fillOpacity:".35"})]})}function le(){return e.jsxs("svg",{className:"fr-glyph",viewBox:"0 0 48 48","aria-hidden":"true",focusable:"false",children:[e.jsx("path",{d:"M27 3 10 27h11.5L18 45l20-26H26.5z",fill:"#241600",fillOpacity:".9"}),e.jsx("path",{className:"fr-led",d:"M8 8h5M35 40h5",stroke:"#241600",strokeWidth:"2.4",strokeLinecap:"round"})]})}const M="idc3_fr_open",I="idc3_fr_phase",O="idc3_fr_hash_",j={get:r=>{try{return sessionStorage.getItem(r)||""}catch{return""}},set:(r,t)=>{try{t?sessionStorage.setItem(r,t):sessionStorage.removeItem(r)}catch{}}},de=()=>{var t;const r=j.get(I);return r==="hub"?r:((t=R.find(l=>String(l.id)===r))==null?void 0:t.id)??null};function ce({onBack:r}){const[t,l]=x.useState(de);x.useEffect(()=>{j.set(M,"1"),j.set(I,t?String(t):"")},[t]);const d=x.useMemo(()=>t?j.get(O+t):"",[t]),n=(a,s)=>{try{const o=a.contentWindow;o.addEventListener("hashchange",()=>j.set(O+s,o.location.hash))}catch{}},[N,p]=x.useState(!1),[A,g]=x.useState(null);x.useEffect(()=>{g(null)},[t]);const c=x.useRef(null),h=x.useRef(null),C=()=>{var a,s,o;try{(o=(a=h.current)==null?void 0:a.contentDocument)==null||o.documentElement.style.setProperty("--sat",`${((s=c.current)==null?void 0:s.offsetHeight)||0}px`)}catch{}};x.useEffect(()=>{const a=()=>setTimeout(C,300);return window.addEventListener("resize",a),()=>window.removeEventListener("resize",a)},[]),x.useEffect(()=>{function a(s){var o,u,y,m,S,D,L;s.origin===window.location.origin&&(((o=s.data)==null?void 0:o.type)==="rack-ai"&&p(!0),((u=s.data)==null?void 0:u.type)==="rack-back"&&l(null),((y=s.data)==null?void 0:y.type)==="rack-auth-expired"&&(W(),window.location.reload()),((m=s.data)==null?void 0:m.type)==="rack-open-phase"&&R.some(T=>T.id===s.data.phase)&&l(s.data.phase),(((S=s.data)==null?void 0:S.type)==="rack-open-powerhub"||((D=s.data)==null?void 0:D.type)==="rack-open-summary"||((L=s.data)==null?void 0:L.type)==="rack-open-hub")&&l("hub"))}return window.addEventListener("message",a),()=>window.removeEventListener("message",a)},[]);function f(a,s,o=0){setTimeout(()=>{if(a.isConnected){try{const u=a.contentDocument,y=u==null?void 0:u.getElementById("pt-ai"),m=y==null?void 0:y.getBoundingClientRect(),S=m&&u.elementFromPoint(m.left+m.width/2,m.top+m.height/2);if(S&&y.contains(S)){g(s);return}}catch{}o<20&&f(a,s,o+1)}},700)}const b=t==="hub",i=R.find(a=>a.id===t),B=`${_}${k.path}?g1=${encodeURIComponent(z[1])}&g2=${encodeURIComponent(z[2])}`,H=!i&&!b,$=i?z[i.id]:"",E=(i==null?void 0:i.id)===1&&!$;return e.jsxs("div",{style:{position:"absolute",inset:0,display:"flex",flexDirection:"column",background:w},children:[e.jsx("style",{children:V}),i&&!E?e.jsx("div",{ref:c,"aria-hidden":"true",style:{position:"absolute",top:0,width:0,height:"env(safe-area-inset-top,0px)",visibility:"hidden"}}):e.jsxs("div",{className:`fr-bar${H?" fr-bar-pick":""}${b?" fr-bar-hub":""}`,children:[e.jsx("button",{className:"fr-back",onClick:()=>{t?l(null):(j.set(M,""),r())},"aria-label":"กลับ",children:e.jsx("i",{className:"ti ti-chevron-left",style:{fontSize:20}})}),e.jsx("span",{className:"fr-bar-t",children:"Face Rack"}),e.jsxs("span",{className:"fr-chip",children:["IDC3",i?` · P${i.id}`:b?" · Site Hub":" · PORTAL"]})]}),H&&e.jsxs("div",{className:`fr-pickwrap${F?" fr-xm":""}`,children:[F&&e.jsx(ne,{}),e.jsx("div",{className:"fr-pick",children:e.jsxs("div",{className:"fr-wrap",children:[e.jsxs("div",{className:"fr-hero",children:[e.jsxs("div",{children:[e.jsx("h1",{children:"IDC3 Data Center Operations"}),e.jsx("p",{children:"เลือกดูภาพรวมพลังงานระดับไซต์ หรือเข้าจัดการผังห้อง 3D และตู้ Rack รายเฟส"})]}),e.jsxs("span",{className:"fr-hero-badge",children:[e.jsx("i",{className:"fr-hero-dot"})," 2 PHASES"]})]}),e.jsxs("div",{className:"fr-sections",children:[e.jsxs("section",{className:"fr-sec","aria-labelledby":"fr-h-site",children:[e.jsx("h2",{className:"fr-h",id:"fr-h-site",children:"ภาพรวมทั้งไซต์"}),e.jsx("div",{className:"fr-list fr-list-one",children:e.jsxs("button",{className:"fr-card fr-card-wide",style:{"--c":k.color},onClick:()=>l("hub"),"aria-label":"Site Hub",children:[e.jsxs("div",{className:"fr-card-top",children:[e.jsx("span",{className:"fr-tile solid",children:e.jsx(le,{})}),e.jsxs("div",{className:"fr-meta",children:[e.jsx("span",{className:"fr-tag",children:k.tag}),e.jsxs("span",{className:"fr-t",children:[k.title,e.jsx("span",{className:"fr-go",children:"›"})]}),e.jsx("span",{className:"fr-n",children:k.hint})]})]}),e.jsx("div",{className:"fr-lines",children:k.lines.map((a,s)=>e.jsx("span",{className:"fr-ln",children:a},s))})]})})]}),e.jsxs("section",{className:"fr-sec","aria-labelledby":"fr-h-rack",children:[e.jsx("h2",{className:"fr-h",id:"fr-h-rack",children:"ตู้ Rack & 3D Hall"}),e.jsx("div",{className:"fr-list",children:R.map(a=>e.jsxs("button",{className:"fr-card",style:{"--c":a.color},onClick:()=>l(a.id),"aria-label":`Face Rack Phase ${a.id}`,children:[e.jsxs("div",{className:"fr-card-top",children:[e.jsx("span",{className:"fr-tile",children:e.jsx(oe,{units:a.units,color:a.color,label:`P${a.id}`})}),e.jsxs("div",{className:"fr-meta",children:[e.jsx("span",{className:"fr-tag",children:a.tag}),e.jsxs("span",{className:"fr-t",children:["Face Rack P",a.id,e.jsx("span",{className:"fr-go",children:"›"})]}),e.jsx("span",{className:"fr-n",children:a.hint})]})]}),e.jsx("div",{className:"fr-lines",children:a.lines.map((s,o)=>e.jsx("span",{className:"fr-ln",children:s},o))})]},a.id))})]})]})]})})]}),b&&e.jsx("iframe",{title:"Site Hub IDC3",src:B,style:{flex:1,minHeight:0,width:"100%",border:0,display:"block",background:w}},"hub"),i&&!E&&e.jsx("iframe",{title:`Face Rack IDC3 ${i.tag}`,ref:h,onLoad:a=>{n(a.currentTarget,i.id),C(),f(a.currentTarget,i.id)},src:`${_}${i.path}${$?`?gas=${encodeURIComponent($)}`:""}${d}`,style:{flex:1,minHeight:0,width:"100%",border:0,display:"block",background:w}},i.id),!(i&&!E&&A===i.id)&&e.jsxs("button",{type:"button",className:"fr-ai fr-ai-float",onClick:()=>p(!0),"aria-label":"AI ผู้ช่วย Rack",children:[e.jsx("span",{style:{fontSize:18},children:"✨"}),e.jsx("span",{children:"AI ช่วย"})]}),i&&E&&e.jsxs("div",{style:{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:24,textAlign:"center",color:"#E8F4F6",fontFamily:P,fontSize:14,lineHeight:1.7},children:["ยังไม่ได้ตั้งค่า VITE_RACK_GAS_URL ในไฟล์ .env",e.jsx("br",{}),"(ต้อง build ใหม่หลังแก้ .env)"]}),e.jsx(G,{isOpen:N,onClose:()=>p(!1),title:"Face Rack AI",subtitle:"Gemini · วางแผนตู้ Rack & Power",accent:"#09D1C7",dark:!0,app:"facerack",defaultTask:"ask",extraContext:()=>{var a;return{token:((a=U())==null?void 0:a.token)||"",active_view:i?`Phase ${i.id}`:b?"Site Hub":"Portal",rack_gas_p1:z[1],rack_gas_p2:z[2],summary_gas:""}},quickPrompts:[{label:"🔍 หาตู้ว่าง 4U+ (P2)",prompt:"Phase 2 มีตู้ไหนมี U ว่างติดกันอย่างน้อย 4U บ้าง ขอชื่อตู้ โซน และจำนวน U ว่าง"},{label:"📊 สรุปสถานะตู้ P1 vs P2",prompt:"สรุปจำนวนตู้แยกตามสถานะ (ใช้งาน/ว่าง/ไม่ ON/กั้นกรง) ของ Phase 1 และ Phase 2"},{label:"🏢 ลูกค้าที่ใช้ตู้เยอะสุด",prompt:"สรุปรายชื่อลูกค้า/กลุ่มที่ใช้ตู้ Rack เยอะที่สุดใน Phase 1 และ Phase 2"}]})]})}export{ce as default};
