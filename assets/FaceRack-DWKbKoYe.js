import{r as w,j as r,A as R,d as P,e as E,i as M}from"./index-Dp38ERPy.js";const k=M(),F="/StockIDC3/",v={1:"https://script.google.com/macros/s/AKfycbw2zpUFB7qxfr_tcnNnTF_svA9gddHA3_5p3vijBLYDrSpKRAFopm6uc7qwMpYLOQ_tQA/exec",2:"https://script.google.com/macros/s/AKfycbwEs4SoGyVF4ZAmzjVhL2raQmMKJfYQZ4C_p-uTXK8HR_BgohzvJNpf1yrMUhvp0ttUEA/exec"},N=[{id:1,tag:"PHASE 1",title:"Face Rack Phase 1",path:"apps/rack/index.html",color:k?"#FF7A6B":"#09D1C7",hint:"Data Hall 1 · ผัง 3D & ตู้ Rack",lines:["Zone 1 & Zone 2","Network–Telecom","3D Hall + Site View"],units:["vent","led","vent","blank","plate","led","vent","vent","led","blank","vent","led"]},{id:2,tag:"PHASE 2",title:"Face Rack Phase 2",path:"apps/rack2/index.html",color:k?"#5FE0A0":"#46DFB1",hint:"Data Hall 2 · ผัง 3D & ตู้ Rack",lines:["Zone 1–2 Row 1–12","NET-A/B · TEL-A/B","3D Hall + Site View"],units:["led","vent","vent","plate","led","blank","vent","led","vent","vent","led","blank"]}],b={tag:"POWER HUB",title:"Power Hub",path:"apps/powerhub/index.html",color:"#FFC857",hint:"สรุปไฟฟ้ารวม 2 เฟส",lines:["สรุป kW / กระแสรวม P1+P2","อัปโหลดไฟล์ชุดเช้าครั้งเดียว","รายการเกินเกณฑ์ · แนวโน้ม"]},u={tag:"SUMMARY",title:"Site Summary",path:"apps/summary/index.html",color:"#FF9F5A",hint:"PUE · น้ำมัน Gen · Office",lines:["PUE รายวัน P1 / P2","Fac & IT Load · น้ำมัน Gen","อัปโหลด MDB log"]},A="'Noto Sans Thai',sans-serif",m=k?"#052f20":"#060E1A",L=k?"95,224,160":"70,223,177",O=`
/* แถบหัว */
.fr-bar{display:flex;align-items:center;gap:8px;flex-shrink:0;font-family:${A};
  padding:calc(4px + env(safe-area-inset-top,0px)) 12px 8px;background:${m};border-bottom:1px solid rgba(255,255,255,.09)}
.fr-bar-pick{position:absolute;top:0;left:0;right:0;z-index:6;background:linear-gradient(180deg,rgba(6,14,26,.72),transparent);border-bottom:0;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.fr-back{display:grid;place-items:center;flex-shrink:0;width:36px;height:36px;border-radius:12px;border:0;background:rgba(255,255,255,.04);color:#E8F4F6;cursor:pointer;transition:background .15s}
.fr-back:active{background:rgba(255,255,255,.12)}
.fr-back:focus-visible{outline:2px solid #E8F4F6;outline-offset:1px}
@media(hover:hover){.fr-back:hover{background:rgba(255,255,255,.1)}}
.fr-bar-t{font-size:15.5px;font-weight:700;letter-spacing:.01em;color:#F0F7FA}
.fr-chip{font-family:'Space Mono',monospace;font-size:11px;line-height:1;padding:5px 10px;border-radius:99px;border:1px solid rgba(9,209,199,.28);background:rgba(9,209,199,.08);color:#8CEBE4}

/* พื้นหลังหน้าเลือก: แสงเรือง + กระเบื้องพื้นห้อง Server จางลงด้านล่าง */
.fr-pickwrap{--glow:${L};position:relative;flex:1;min-height:0;overflow:hidden;font-family:${A};color:#E8F4F6;
  background:
    radial-gradient(75% 38% at 15% 0%, rgba(var(--glow),.16), transparent 70%),
    radial-gradient(60% 35% at 95% 15%, rgba(56,142,255,.12), transparent 70%),
    linear-gradient(180deg, transparent 0%, ${m} 78%),
    linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px) 0 0/32px 32px,
    linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px) 0 0/32px 32px,
    ${m};}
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
@container (min-width:820px){
  .fr-sections{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start}
  .fr-sec+.fr-sec{margin-top:0}
}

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

@media(prefers-reduced-motion:reduce){
  .fr-led,.fr-u,.fr-lt,.fr-bz-in,.fr-sn,.fr-flk,.fr-st,.fr-hero-dot{animation:none}
  .fr-led{opacity:.9}.fr-card{transition:none}.fr-sn{display:none}
}
`;function $(e){return()=>{e|=0,e=e+1831565813|0;let a=Math.imul(e^e>>>15,1|e);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}const y=$(2027),D=["#FFC857","#5FE0A0","#FF7A6B","#7CC8FF"],H=Array.from({length:22},(e,a)=>({x:(a+.5)/22*100,y:3+6*Math.sin(a*.9),c:D[a%4],dl:(a*.37%2.4).toFixed(2)})),G=[{x:9,len:62,d:30,c:"R"},{x:24,len:70,d:34,c:"G"},{x:38,len:90,d:38,c:"R"},{x:52,len:56,d:28,c:"G"},{x:64,len:92,d:38,c:"G"},{x:77,len:72,d:32,c:"R"},{x:89,len:88,d:36,c:"R"},{x:97,len:58,d:28,c:"G"}].map((e,a)=>({...e,dur:(4+a*.7%2.6).toFixed(1),dl:(-(a*.9)%5).toFixed(1)})),U=Array.from({length:26},()=>({l:(y()*100).toFixed(1)+"%",s:(2+y()*3.2).toFixed(1)+"px",d:(9+y()*11).toFixed(1)+"s",dl:(-y()*20).toFixed(1)+"s",x:((y()-.5)*60).toFixed(0)+"px",o:(.35+y()*.55).toFixed(2)})),W=[{l:"5%",t:"62%",s:34},{l:"47%",t:"70%",s:28},{l:"80%",t:"81%",s:36},{l:"92%",t:"50%",s:24}],_=[{l:"14%",t:"56%",s:12},{l:"30%",t:"74%",s:14},{l:"60%",t:"64%",s:11},{l:"86%",t:"70%",s:15},{l:"96%",t:"58%",s:11},{l:"8%",t:"86%",s:13}].map((e,a)=>({...e,dl:(-(a*.8)).toFixed(1)+"s"}));function I({d:e,c:a}){return r.jsxs("svg",{width:e,height:Math.round(e*1.15),viewBox:"0 0 40 46","aria-hidden":"true",focusable:"false",children:[r.jsx("rect",{x:"15",y:"0",width:"10",height:"7",rx:"2",fill:"#C99A2E"}),r.jsx("circle",{cx:"20",cy:"26",r:"19",fill:`url(#frBz${a})`}),r.jsx("ellipse",{cx:"13.5",cy:"17.5",rx:"5",ry:"3.4",transform:"rotate(-30 13.5 17.5)",fill:"#fff",fillOpacity:".55"})]})}function T(){return r.jsx("svg",{viewBox:"0 0 40 40",fill:"none",stroke:"#fff",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[0,60,120,180,240,300].map(e=>r.jsx("g",{transform:`rotate(${e} 20 20)`,children:r.jsx("path",{d:"M20 20V3M15.5 8l4.5 4.5L24.5 8"})},e))})}function X(){return r.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:r.jsx("path",{d:"m12 2 2.6 6.9L22 10l-5.7 4.7L18 22l-6-4-6 4 1.7-7.3L2 10l7.4-1.1z",fill:"#FFC857"})})}function K(){return r.jsxs("svg",{className:"fr-tree",viewBox:"0 0 64 96","aria-hidden":"true",focusable:"false",children:[r.jsx("rect",{x:"28",y:"82",width:"8",height:"12",rx:"1.5",fill:"#6B4A2B"}),r.jsx("path",{d:"M32 18 14 46h8L8 66h10L4 86h56L46 66h10L42 46h8z",fill:"#0F7A47"}),r.jsx("path",{d:"M32 18 20 38h24zM32 40 16 62h32zM32 62 10 84h44z",fill:"#14915A",fillOpacity:".55"}),r.jsx("path",{d:"M26 30l6-6 6 6zM22 52l10-8 10 8zM16 74l16-10 16 10z",fill:"#F6FBF8",fillOpacity:".92"}),r.jsx("path",{d:"m32 4 2.2 5.8 6.2.5-4.8 4 1.5 6-5.1-3.3-5.1 3.3 1.5-6-4.8-4 6.2-.5z",fill:"#FFC857"}),[[26,50,"#FF7A6B"],[40,58,"#FFC857"],[22,72,"#7CC8FF"],[44,76,"#FF7A6B"],[32,66,"#FFC857"]].map(([e,a,l],d)=>r.jsx("circle",{className:"fr-led",cx:e,cy:a,r:"2.2",fill:l,style:{animationDelay:`${d*380}ms`}},d))]})}function V(){return r.jsxs("div",{className:"fr-xd","aria-hidden":"true",children:[r.jsx("svg",{width:"0",height:"0",style:{position:"absolute"},children:r.jsxs("defs",{children:[r.jsxs("radialGradient",{id:"frBzG",cx:".35",cy:".3",r:".85",children:[r.jsx("stop",{offset:"0",stopColor:"#FFE58A"}),r.jsx("stop",{offset:".6",stopColor:"#E7B53A"}),r.jsx("stop",{offset:"1",stopColor:"#A87415"})]}),r.jsxs("radialGradient",{id:"frBzR",cx:".35",cy:".3",r:".85",children:[r.jsx("stop",{offset:"0",stopColor:"#FF7A7A"}),r.jsx("stop",{offset:".6",stopColor:"#E02A3A"}),r.jsx("stop",{offset:"1",stopColor:"#8F0F1F"})]})]})}),H.map((e,a)=>r.jsx("i",{className:"fr-lt",style:{left:e.x+"%",top:e.y,"--c":e.c,"--dl":e.dl+"s"}},a)),G.map((e,a)=>r.jsx("div",{className:"fr-bz",style:{left:e.x+"%","--len":e.len+"px","--dur":e.dur+"s","--dl":e.dl+"s"},children:r.jsxs("div",{className:"fr-bz-in",children:[r.jsx("i",{className:"fr-bz-str"}),r.jsx(I,{d:e.d,c:e.c})]})},a)),U.map((e,a)=>r.jsx("i",{className:"fr-sn",style:{"--l":e.l,"--s":e.s,"--d":e.d,"--dl":e.dl,"--x":e.x,"--o":e.o}},a)),W.map((e,a)=>r.jsx("span",{className:"fr-flk",style:{"--l":e.l,"--t":e.t,"--s":e.s+"px"},children:r.jsx(T,{})},a)),_.map((e,a)=>r.jsx("span",{className:"fr-st",style:{"--l":e.l,"--t":e.t,"--s":e.s+"px","--dl":e.dl},children:r.jsx(X,{})},a)),r.jsx("div",{className:"fr-floor"}),r.jsx(K,{})]})}function Y({units:e,color:a,label:l}){const d="frb"+w.useId().replace(/:/g,""),n=10.5,f=16,o=11,s=56;return r.jsxs("svg",{className:"fr-rack",viewBox:"0 0 96 164","aria-hidden":"true",focusable:"false",children:[r.jsxs("defs",{children:[r.jsxs("linearGradient",{id:d,x1:"0",y1:"0",x2:"0",y2:"1",children:[r.jsx("stop",{offset:"0",stopColor:"#1B2A42"}),r.jsx("stop",{offset:"1",stopColor:"#0A1220"})]}),r.jsxs("linearGradient",{id:d+"s",x1:"0",y1:"0",x2:"1",y2:"0",children:[r.jsx("stop",{offset:"0",stopColor:"#0D1728"}),r.jsx("stop",{offset:"1",stopColor:"#060B14"})]}),r.jsxs("linearGradient",{id:d+"g",x1:"0",y1:"0",x2:"1",y2:"1",children:[r.jsx("stop",{offset:"0",stopColor:"#fff",stopOpacity:".16"}),r.jsx("stop",{offset:".45",stopColor:"#fff",stopOpacity:".02"}),r.jsx("stop",{offset:"1",stopColor:"#fff",stopOpacity:".08"})]})]}),r.jsx("polygon",{points:"78,7 91,14 91,153 78,159",fill:`url(#${d}s)`,stroke:a,strokeOpacity:".35",strokeWidth:"1"}),r.jsx("polygon",{points:"6,7 19,2 91,14 78,7",fill:"#223554",stroke:a,strokeOpacity:".45",strokeWidth:"1"}),r.jsx("rect",{x:"4",y:"7",width:"74",height:"152",rx:"4",fill:`url(#${d})`,stroke:a,strokeOpacity:".75",strokeWidth:"1.4"}),r.jsx("rect",{x:"11",y:"10",width:"60",height:"3",rx:"1.5",fill:a,fillOpacity:".28"}),r.jsx("rect",{x:"11",y:"10",width:"24",height:"3",rx:"1.5",fill:a}),r.jsx("rect",{x:"7",y:"14",width:"3.5",height:"136",rx:"1",fill:"rgba(255,255,255,.08)"}),r.jsx("rect",{x:"67.5",y:"14",width:"3.5",height:"136",rx:"1",fill:"rgba(255,255,255,.08)"}),e.map((h,p)=>r.jsxs("g",{fill:a,fillOpacity:".45",children:[r.jsx("circle",{cx:"8.7",cy:f+p*n+n/2,r:".75"}),r.jsx("circle",{cx:"69.2",cy:f+p*n+n/2,r:".75"})]},"h"+p)),e.map((h,p)=>{const x=f+p*n,j=e.length-1-p;return r.jsx("g",{className:"fr-u",style:{animationDelay:`${j*55}ms`},children:h==="plate"?r.jsxs(r.Fragment,{children:[r.jsx("rect",{x:o,y:x+.7,width:s,height:n-1.4,rx:"1.5",fill:a}),r.jsx("text",{x:o+s/2,y:x+n/2+2.8,textAnchor:"middle",fontSize:"7.5",fontWeight:"700",fill:"#06101C",fontFamily:"'Space Mono',monospace",children:l})]}):r.jsxs(r.Fragment,{children:[r.jsx("rect",{x:o,y:x+.7,width:s,height:n-1.4,rx:"1.5",fill:h==="blank"?"rgba(255,255,255,.03)":"rgba(255,255,255,.08)",stroke:"rgba(255,255,255,.16)",strokeWidth:".55"}),h==="vent"&&[0,1,2,3,4,5,6].map(c=>r.jsx("line",{x1:o+18+c*4.8,x2:o+18+c*4.8,y1:x+2.6,y2:x+n-2.6,stroke:"rgba(255,255,255,.22)",strokeWidth:"1"},c)),h==="led"&&[0,1,2].map(c=>{const t=c===2?"#FFC857":a,i=o+6.5+c*5.5,g=x+n/2;return r.jsxs("g",{className:"fr-led",style:{animationDelay:`${(p*370+c*530)%2400}ms`},children:[r.jsx("circle",{cx:i,cy:g,r:"3.2",fill:t,fillOpacity:".24"}),r.jsx("circle",{cx:i,cy:g,r:"1.5",fill:t})]},c)}),h==="led"&&r.jsx("rect",{x:o+26,y:x+n/2-1,width:"24",height:"2",rx:"1",fill:"rgba(255,255,255,.18)"})]})},p)}),r.jsx("rect",{x:"6",y:"13",width:"70",height:"140",rx:"2",fill:`url(#${d}g)`,pointerEvents:"none"}),r.jsx("rect",{x:"11",y:"152",width:"56",height:"3",rx:"1.5",fill:a,fillOpacity:".35"})]})}function Z(){return r.jsxs("svg",{className:"fr-glyph",viewBox:"0 0 48 48","aria-hidden":"true",focusable:"false",children:[r.jsx("path",{d:"M27 3 10 27h11.5L18 45l20-26H26.5z",fill:"#241600",fillOpacity:".9"}),r.jsx("path",{className:"fr-led",d:"M8 8h5M35 40h5",stroke:"#241600",strokeWidth:"2.4",strokeLinecap:"round"})]})}function Q(){return r.jsxs("svg",{className:"fr-glyph",viewBox:"0 0 48 48","aria-hidden":"true",focusable:"false",children:[r.jsx("path",{d:"M7 32a17 17 0 0 1 34 0",fill:"none",stroke:"#2A1500",strokeOpacity:".35",strokeWidth:"5",strokeLinecap:"round"}),r.jsx("path",{d:"M7 32a17 17 0 0 1 23.5-15.7",fill:"none",stroke:"#2A1500",strokeOpacity:".9",strokeWidth:"5",strokeLinecap:"round"}),r.jsx("path",{className:"fr-led",d:"M24 32 33 21",stroke:"#2A1500",strokeWidth:"3",strokeLinecap:"round"}),r.jsx("circle",{cx:"24",cy:"32",r:"3.4",fill:"#2A1500"}),r.jsx("path",{d:"M12 41h24",stroke:"#2A1500",strokeOpacity:".6",strokeWidth:"2.6",strokeLinecap:"round"})]})}function J({onBack:e}){const[a,l]=w.useState(null),[d,n]=w.useState(!1);w.useEffect(()=>{function t(i){var g,S,C,z;i.origin===window.location.origin&&(((g=i.data)==null?void 0:g.type)==="rack-auth-expired"&&(E(),window.location.reload()),((S=i.data)==null?void 0:S.type)==="rack-open-phase"&&N.some(B=>B.id===i.data.phase)&&l(i.data.phase),((C=i.data)==null?void 0:C.type)==="rack-open-powerhub"&&l("power"),((z=i.data)==null?void 0:z.type)==="rack-open-summary"&&l("summary"))}return window.addEventListener("message",t),()=>window.removeEventListener("message",t)},[]);const f=a==="power",o=a==="summary",s=N.find(t=>t.id===a),h=`${F}${b.path}?g1=${encodeURIComponent(v[1])}&g2=${encodeURIComponent(v[2])}`,p=`${F}${u.path}`,x=!s&&!f&&!o,j=s?v[s.id]:"",c=(s==null?void 0:s.id)===1&&!j;return r.jsxs("div",{style:{position:"absolute",inset:0,display:"flex",flexDirection:"column",background:m},children:[r.jsx("style",{children:O}),r.jsxs("div",{className:`fr-bar${x?" fr-bar-pick":""}`,children:[r.jsx("button",{className:"fr-back",onClick:()=>a?l(null):e(),"aria-label":"กลับ",children:r.jsx("i",{className:"ti ti-chevron-left",style:{fontSize:20}})}),r.jsx("span",{className:"fr-bar-t",children:"Face Rack"}),r.jsxs("span",{className:"fr-chip",children:["IDC3",s?` · P${s.id}`:f?" · Power Hub":o?" · Summary":" · PORTAL"]}),r.jsxs("button",{onClick:()=>n(!0),style:{marginLeft:"auto",padding:"6px 12px",borderRadius:99,border:"1px solid rgba(9,209,199,0.45)",background:"linear-gradient(135deg,#09D1C7,#2563EB)",color:"#fff",fontSize:11.5,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:5,flexShrink:0},children:[r.jsx("span",{children:"✨"}),r.jsx("span",{children:"AI ผู้ช่วย Rack"})]})]}),x&&r.jsxs("div",{className:`fr-pickwrap${k?" fr-xm":""}`,children:[k&&r.jsx(V,{}),r.jsx("div",{className:"fr-pick",children:r.jsxs("div",{className:"fr-wrap",children:[r.jsxs("div",{className:"fr-hero",children:[r.jsxs("div",{children:[r.jsx("h1",{children:"IDC3 Data Center Operations"}),r.jsx("p",{children:"เลือกดูภาพรวมพลังงานระดับไซต์ หรือเข้าจัดการผังห้อง 3D และตู้ Rack รายเฟส"})]}),r.jsxs("span",{className:"fr-hero-badge",children:[r.jsx("i",{className:"fr-hero-dot"})," 2 PHASES"]})]}),r.jsxs("div",{className:"fr-sections",children:[r.jsxs("section",{className:"fr-sec","aria-labelledby":"fr-h-site",children:[r.jsx("h2",{className:"fr-h",id:"fr-h-site",children:"ภาพรวมทั้งไซต์"}),r.jsxs("div",{className:"fr-list",children:[r.jsxs("button",{className:"fr-card",style:{"--c":u.color},onClick:()=>l("summary"),"aria-label":"Summary",children:[r.jsxs("div",{className:"fr-card-top",children:[r.jsx("span",{className:"fr-tile solid",children:r.jsx(Q,{})}),r.jsxs("div",{className:"fr-meta",children:[r.jsx("span",{className:"fr-tag",children:u.tag}),r.jsxs("span",{className:"fr-t",children:[u.title,r.jsx("span",{className:"fr-go",children:"›"})]}),r.jsx("span",{className:"fr-n",children:u.hint})]})]}),r.jsx("div",{className:"fr-lines",children:u.lines.map((t,i)=>r.jsx("span",{className:"fr-ln",children:t},i))})]}),r.jsxs("button",{className:"fr-card",style:{"--c":b.color},onClick:()=>l("power"),"aria-label":"Power Hub",children:[r.jsxs("div",{className:"fr-card-top",children:[r.jsx("span",{className:"fr-tile solid",children:r.jsx(Z,{})}),r.jsxs("div",{className:"fr-meta",children:[r.jsx("span",{className:"fr-tag",children:b.tag}),r.jsxs("span",{className:"fr-t",children:[b.title,r.jsx("span",{className:"fr-go",children:"›"})]}),r.jsx("span",{className:"fr-n",children:b.hint})]})]}),r.jsx("div",{className:"fr-lines",children:b.lines.map((t,i)=>r.jsx("span",{className:"fr-ln",children:t},i))})]})]})]}),r.jsxs("section",{className:"fr-sec","aria-labelledby":"fr-h-rack",children:[r.jsx("h2",{className:"fr-h",id:"fr-h-rack",children:"ตู้ Rack & 3D Hall"}),r.jsx("div",{className:"fr-list",children:N.map(t=>r.jsxs("button",{className:"fr-card",style:{"--c":t.color},onClick:()=>l(t.id),"aria-label":`Face Rack Phase ${t.id}`,children:[r.jsxs("div",{className:"fr-card-top",children:[r.jsx("span",{className:"fr-tile",children:r.jsx(Y,{units:t.units,color:t.color,label:`P${t.id}`})}),r.jsxs("div",{className:"fr-meta",children:[r.jsx("span",{className:"fr-tag",children:t.tag}),r.jsxs("span",{className:"fr-t",children:["Face Rack P",t.id,r.jsx("span",{className:"fr-go",children:"›"})]}),r.jsx("span",{className:"fr-n",children:t.hint})]})]}),r.jsx("div",{className:"fr-lines",children:t.lines.map((i,g)=>r.jsx("span",{className:"fr-ln",children:i},g))})]},t.id))})]})]})]})})]}),f&&r.jsx("iframe",{title:"Power Hub IDC3",src:h,style:{flex:1,minHeight:0,width:"100%",border:0,display:"block",background:m}},"power"),o&&r.jsx("iframe",{title:"Summary IDC3",src:p,style:{flex:1,minHeight:0,width:"100%",border:0,display:"block",background:m}},"summary"),s&&!c&&r.jsx("iframe",{title:`Face Rack IDC3 ${s.tag}`,src:`${F}${s.path}${j?`?gas=${encodeURIComponent(j)}`:""}`,style:{flex:1,minHeight:0,width:"100%",border:0,display:"block",background:m}},s.id),s&&c&&r.jsxs("div",{style:{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:24,textAlign:"center",color:"#E8F4F6",fontFamily:A,fontSize:14,lineHeight:1.7},children:["ยังไม่ได้ตั้งค่า VITE_RACK_GAS_URL ในไฟล์ .env",r.jsx("br",{}),"(ต้อง build ใหม่หลังแก้ .env)"]}),r.jsx(R,{isOpen:d,onClose:()=>n(!1),title:"Face Rack AI",subtitle:"Gemini · วางแผนตู้ Rack & Power",accent:"#09D1C7",dark:!0,app:"facerack",defaultTask:"ask",extraContext:()=>{var t;return{token:((t=P())==null?void 0:t.token)||"",active_view:s?`Phase ${s.id}`:f?"Power Hub":o?"Site Summary":"Portal",rack_gas_p1:v[1],rack_gas_p2:v[2],summary_gas:""}},quickPrompts:[{label:"🔍 หาตู้ว่าง 4U+ (P2)",prompt:"Phase 2 มีตู้ไหนมี U ว่างติดกันอย่างน้อย 4U บ้าง ขอชื่อตู้ โซน และจำนวน U ว่าง"},{label:"📊 สรุปสถานะตู้ P1 vs P2",prompt:"สรุปจำนวนตู้แยกตามสถานะ (ใช้งาน/ว่าง/ไม่ ON/กั้นกรง) ของ Phase 1 และ Phase 2"},{label:"🏢 ลูกค้าที่ใช้ตู้เยอะสุด",prompt:"สรุปรายชื่อลูกค้า/กลุ่มที่ใช้ตู้ Rack เยอะที่สุดใน Phase 1 และ Phase 2"}]})]})}export{J as default};
