/* Rakshak — onboarding wizard and the Drone-to-Defect Intelligence Pipeline */
'use strict';
(function(){const s=document.createElement('style');s.textContent=`
.wiz{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border:1px solid var(--border-subtle);background:var(--card)}
.wstep{display:flex;gap:12px;align-items:center;padding:14px 16px;border-right:1px solid var(--border-subtle);border-top:3px solid transparent;background:none;border-bottom:0;border-left:0;text-align:left;cursor:pointer;color:var(--muted-fg);min-width:0}
.wstep:last-child{border-right:0}
.wstep:disabled{cursor:not-allowed;opacity:.6}
.wstep .ic{width:36px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;border:1.5px solid var(--border);color:var(--muted-fg)}
.wstep b{display:block;color:var(--fg);font-size:14px}
.wstep small{display:block;font-size:12px}
.wstep.on{border-top-color:var(--primary);background:var(--primary-muted)}
.wstep.on .ic{background:var(--primary);border-color:var(--primary);color:#fff}
.wstep.done .ic{background:var(--ok);border-color:var(--ok);color:#fff}
.wstep.done{border-top-color:var(--ok)}
.ic svg,.pi svg,.mi svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.tcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.tcard{border:1.5px solid var(--border-subtle);background:var(--card);cursor:pointer;text-align:left;padding:0;display:grid;color:var(--fg)}
.tcard:hover{border-color:var(--primary)}
.tcard.on{border-color:var(--primary);box-shadow:inset 0 0 0 1px var(--primary)}
.tcard img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#0F172A;display:block}
.tcard .ph{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;background:var(--well);color:var(--muted-fg)}
.tcard .tb{padding:10px 12px;display:grid;gap:2px}
.thctl{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border:1px solid var(--border-subtle);border-radius:12px;background:var(--well)}
.wtop{border-top:0!important;padding:0!important;margin-bottom:-4px}
.wfoot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px;border-top:1px solid var(--border-subtle)}
.mtabs{display:flex;gap:0;border-bottom:1px solid var(--border-subtle)}
.mtabs button{border:0;background:none;padding:10px 16px;cursor:pointer;border-bottom:2px solid transparent;font-weight:500;color:var(--muted-fg)}
.mtabs button.on{border-bottom-color:var(--primary);color:var(--fg)}
.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.vids figure{border:1px solid var(--border-subtle);background:var(--card)}
.vids video{width:100%;display:block;background:#000;aspect-ratio:16/9}
.vids figcaption{padding:8px 10px}
.dgrp{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:4px 16px}
.dit{display:flex;gap:10px;align-items:center;padding:7px 8px;border:1px solid transparent;cursor:pointer;min-width:0}
.dit:hover{background:var(--muted)}
.dit.off span.nm{color:var(--muted-fg);text-decoration:line-through}
.dit .nm{flex:1;min-width:0;font-size:13.5px}
.mtag{font-family:var(--font-mono);font-size:10.5px;padding:1px 5px;border:1px solid var(--border);color:var(--muted-fg);white-space:nowrap}
.mcards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mcard{border:1px solid var(--border-subtle);padding:12px 14px;display:grid;gap:6px;background:var(--card)}
.mi{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:var(--primary-muted);color:var(--primary)}
.runwrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px}
.pl{display:grid}
.prow{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:14px;position:relative;padding-bottom:16px}
.prow:not(:last-child)::before{content:"";position:absolute;left:19px;top:40px;bottom:0;width:2px;background:var(--border-subtle)}
.prow.done:not(:last-child)::before{background:var(--ok)}
.pi{width:40px;height:40px;display:flex;align-items:center;justify-content:center;border:1.5px solid var(--border);color:var(--muted-fg);background:var(--card);position:relative;z-index:1}
.prow.cur .pi{border-color:var(--primary);color:var(--primary);background:var(--primary-muted)}
.prow.cur .pi::after{content:"";position:absolute;inset:-5px;border:2px solid var(--primary);opacity:.35;animation:ring 1.2s ease-out infinite}
@keyframes ring{from{transform:scale(.85);opacity:.5}to{transform:scale(1.15);opacity:0}}
.prow.done .pi{background:var(--ok);border-color:var(--ok);color:#fff}
.prow.skip .pi{border-style:dashed}
.prow.fail .pi{background:var(--crit);border-color:var(--crit);color:#fff}
.prow .pt{display:grid;gap:3px;padding-top:2px;min-width:0}
.prow .pt b{font-size:14px}
.prow .pt .task{font-size:12.5px;color:var(--muted-fg)}
.prow .pt .res{font-size:12.5px;color:var(--fg)}
.prow.fail .pt .res{color:var(--crit)}
.prow .model{display:inline-flex;gap:6px;align-items:center;font-family:var(--font-mono);font-size:11.5px;color:var(--primary);border:1px solid var(--primary);padding:1px 6px;width:fit-content;max-width:100%;overflow-wrap:anywhere;white-space:normal}
.runwrap>*,.pl,.prow>*{min-width:0}
.btn svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.prow .pbar{height:4px;background:var(--border-subtle);position:relative;margin-top:4px;max-width:320px}
.prow .pbar i{position:absolute;inset:0 auto 0 0;background:var(--primary);transition:width .25s}
.prow .tm{font-size:12px;color:var(--muted-fg);padding-top:4px;font-variant-numeric:tabular-nums}
.logp{background:#020617;color:#CBD5E1;font-family:var(--font-mono);font-size:11.8px;line-height:1.65;display:grid;grid-template-rows:auto minmax(0,1fr);min-height:420px;max-height:640px;border:1px solid #1E293B}
.logp .lh{display:flex;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #1E293B;color:#94A3B8;font-family:var(--font-body);font-size:12px}
.logp .lb{overflow-y:auto;padding:10px 14px}
.logp .ln{white-space:pre-wrap;word-break:break-word}
.logp .ts{color:#64748B}
.logp .m{color:#7DA8F7}.logp .ok{color:#4ADE80}.logp .w{color:#FACC15}.logp .e{color:#F87171}
.dot8{display:inline-block;width:8px;height:8px;background:#4ADE80;margin-right:6px;animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:.2}}
@media (max-width:1100px){.wiz{grid-template-columns:repeat(5,minmax(0,1fr))}.wstep small{display:none}.runwrap,.mcards{grid-template-columns:minmax(0,1fr)}}
@media (max-width:820px){.wstep{padding:10px;justify-content:center}.wstep .tx{display:none}}
`;document.head.appendChild(s)})();

const ICON={
 tower:'<path d="M12 2 8 22M12 2l4 20M6 8h12M7 13h10M9 8l6 5M15 8l-6 5"/>',
 media:'<rect x="3" y="4" width="18" height="14"/><path d="m3 15 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/>',
 sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 play:'<path d="M7 4v16l13-8z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 film:'<rect x="3" y="3" width="18" height="18"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>',
 gauge:'<path d="M12 14l4-4"/><path d="M3.5 17a9 9 0 1 1 17 0"/>',
 box:'<path d="M3 7h4M3 7v4M21 7h-4M21 7v4M3 17v-4M3 17h4M21 17v-4M21 17h-4"/><rect x="8" y="9" width="8" height="6"/>',
 bolt:'<path d="M12 2 4 7v10l8 5 8-5V7z"/><circle cx="12" cy="12" r="3"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
 merge:'<path d="M6 3v6a6 6 0 0 0 6 6h6M18 15l-3-3M18 15l-3 3M6 21v-6"/>',
 grade:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 route:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 6h3a3 3 0 0 1 3 3v0a3 3 0 0 0 3 3M8 18h3a3 3 0 0 0 3-3v0a3 3 0 0 1 3-3"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>'
};
const ic=(k)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* models from the field report, and which of the 63 defects each one handles */
const MODELS={
 loc:{name:'Component localiser',arch:'Two-stage detector · ResNet-50 backbone',covers:'Legs, footings, strings, grading rings, debris, foundation cover',icon:'box'},
 fast:{name:'Fastener detector',arch:'Faster R-CNN · ResNet50-FPN-v2, single-class',covers:'Rusted nuts and washers, joints without zinc-rich paint',icon:'bolt'},
 vlm:{name:'Hardware-state reader',arch:'Vision-language model',covers:'Missing horn, check nut, nut and bolt, copper bond, tightening',icon:'eye'}
};
const FAST=new Set([30,35,36,37,38,39,48,49,58]),VLM=new Set([22,23,24,26,31,32,33,47,50,52,54,56,62,63]);
const modelOf=n=>FAST.has(n)?'fast':VLM.has(n)?'vlm':'loc';
const enabledTypes=()=>DT.filter(d=>STATE.enabled[d.n]!==false);

/* ---------- Drone-to-Defect Intelligence Pipeline: state-driven engine ----------
   Each stage calls a handler (STAGE_API) so real ingestion, QC, inference and
   reporting services can replace the in-browser handlers without UI changes. */
(function(){const s=document.createElement('style');s.textContent=`
.dp{display:grid;gap:16px;min-width:0}
.dp-k{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--border-subtle);background:var(--card)}
.dp-k>div{padding:12px 14px;border-right:1px solid var(--border-subtle);display:grid;gap:2px;min-width:0}
.dp-k>div:last-child{border-right:0}
.dp-k b{font-family:var(--font-display);font-weight:800;font-size:22px;line-height:1.1;font-variant-numeric:tabular-nums}
.dp-k span{font-size:11.5px;color:var(--muted-fg)}
.dp-prog{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:13px}
.dp-prog .trk{flex:1;min-width:160px;height:8px;background:var(--border-subtle);position:relative;overflow:hidden}
.dp-prog .trk i{position:absolute;inset:0 auto 0 0;background:var(--primary);transition:width .4s ease}
.dp-prog.wait .trk i{background:#D97706}.dp-prog.done .trk i{background:var(--ok)}.dp-prog.fail .trk i{background:var(--crit)}
.dp-track{display:grid;grid-template-columns:repeat(var(--n,7),minmax(0,1fr));gap:14px;padding:4px 0 2px}
.nd{min-width:0;text-align:left;border:1.5px solid var(--border-subtle);background:var(--card);padding:0;display:grid;align-content:start;cursor:pointer;color:var(--fg);position:relative}
.nd:disabled{cursor:default}
.nd:not(:disabled):hover{border-color:var(--fg-subtle)}
.nd.sel{box-shadow:0 0 0 2px var(--primary)}
.nd:not(:first-child)::before{content:"";position:absolute;left:-16px;top:42px;width:15px;height:3px;background:var(--border-subtle)}
.nd.lk-done::before{background:var(--ok)}
.nd.lk-flow::before{background:repeating-linear-gradient(90deg,var(--primary) 0 5px,transparent 5px 9px);background-size:9px 3px;animation:flow .45s linear infinite}
.nd-img{position:relative;aspect-ratio:16/9;overflow:hidden;background:#0F172A}
.nd-img img{width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(1);opacity:.55;transition:filter .3s,opacity .3s}
.nd.run .nd-img img,.nd.done .nd-img img,.nd.wait .nd-img img,.nd.fail .nd-img img,.nd.queue .nd-img img{filter:none;opacity:1}
.nd-img .num{position:absolute;top:6px;left:6px;font-family:var(--font-mono);font-size:11px;font-weight:600;background:rgba(2,6,23,.8);color:#fff;padding:1px 6px}
.nd-img .badge{position:absolute;right:6px;bottom:6px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;color:#fff}
.nd-img .badge svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.nd.done .badge{background:var(--ok)}.nd.wait .badge{background:#D97706}.nd.fail .badge{background:var(--crit)}
.nd.run .nd-img::after{content:"";position:absolute;left:0;right:0;height:3px;background:#3B7BF2;box-shadow:0 0 12px 4px rgba(59,123,242,.7);animation:scan 1.1s ease-in-out infinite}
.nd.run .nd-img::before{content:"";position:absolute;inset:0;background:rgba(59,123,242,.16);z-index:1}
.nd-tx{padding:8px 10px 10px;display:grid;gap:5px;min-width:0}
.nd-pill{font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:1px 5px;width:fit-content;color:var(--muted-fg);background:var(--low-bg)}
.nd b{font-size:12.5px;line-height:1.25}
.nd-bar{height:4px;background:var(--border-subtle);position:relative;overflow:hidden}
.nd-bar i{position:absolute;inset:0 auto 0 0;background:var(--muted-fg)}
.nd-m{font-size:11px;color:var(--fg-subtle);min-height:14px;overflow-wrap:anywhere}
.nd-h{font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#B45309}
.nd.done{border-color:var(--ok)}.nd.done .nd-pill{color:var(--ok);background:var(--ok-bg)}.nd.done .nd-bar i{background:var(--ok)}
.nd.run{border-color:var(--primary)}.nd.run .nd-pill{color:var(--primary);background:var(--primary-muted)}
.nd.run .nd-bar i{background:repeating-linear-gradient(45deg,var(--primary) 0 8px,#5A8FF5 8px 16px);background-size:22px 22px;animation:stripes .6s linear infinite;transition:width .25s}
.nd.wait{border-color:#D97706}.nd.wait .nd-pill{color:#B45309;background:rgba(217,119,6,.14)}.nd.wait .nd-bar i{background:#D97706}
.nd.fail{border-color:var(--crit)}.nd.fail .nd-pill{color:var(--crit);background:var(--crit-bg)}
.nd.queue .nd-pill{color:var(--primary);background:transparent;border:1px dashed var(--primary)}
@media (max-width:1180px){.dp-track{grid-template-columns:repeat(4,minmax(0,1fr))}.nd:nth-child(5)::before{display:none}}
@media (max-width:620px){.dp-track{grid-template-columns:repeat(2,minmax(0,1fr))!important}.nd:nth-child(odd)::before{display:none}}
@keyframes stripes{to{background-position:22px 0}}
@keyframes flow{to{background-position:9px 0}}
@keyframes scan{0%{top:0}50%{top:calc(100% - 3px)}100%{top:0}}
@keyframes fadein{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.dp-detail{border:1px solid var(--border-subtle);background:var(--card);animation:fadein .25s ease;min-width:0}
.dp-detail .dh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--border-subtle)}
.dp-detail .db{padding:16px;display:grid;gap:16px;min-width:0}
.fs{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}
.fs figure{margin:0;flex:none;width:118px;display:grid;gap:3px;animation:fadein .3s ease}
.fs img,.fgrid img,.ann img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#0F172A;display:block}
.fs figcaption{font-size:11px;color:var(--muted-fg);font-family:var(--font-mono)}
.fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.fq{border:1px solid var(--border-subtle);display:grid;background:var(--card);position:relative;min-width:0}
.fq .bd{position:absolute;top:6px;left:6px;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:2px 6px;color:#fff}
.bd.Pass{background:#15803D}.bd.Flagged{background:#D97706}.bd.Fail{background:#C81E1E}
.fq .fb{padding:6px 8px;display:grid;gap:4px;font-size:12px}
.fq button.pv{border:0;padding:0;background:none;cursor:zoom-in;display:block}
.acts{display:flex;gap:4px;flex-wrap:wrap}
.acts .btn{padding:3px 8px;font-size:12px}
.acts .btn.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.qmet{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;background:var(--border-subtle);border:1px solid var(--border-subtle)}
.qmet div{background:var(--card);padding:10px 12px;display:grid;gap:2px}
.qmet b{font-size:16px;font-variant-numeric:tabular-nums}
.mdl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mdl>div{border:1px solid var(--border-subtle);padding:12px;display:grid;gap:8px;min-width:0}
.scanv{position:relative;overflow:hidden;background:#0F172A}
.scanv img{width:100%;aspect-ratio:16/9;object-fit:contain;display:block}
.scanv.on::after{content:"";position:absolute;left:0;right:0;height:3px;background:#3B7BF2;box-shadow:0 0 14px 4px rgba(59,123,242,.65);animation:scan 1.4s ease-in-out infinite}
.ann{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.ann button{border:1px solid var(--border-subtle);background:var(--card);padding:0;text-align:left;cursor:pointer;display:grid;color:var(--fg)}
.ann button:hover{border-color:var(--primary)}
.ann .al{padding:8px 10px;display:grid;gap:3px;font-size:12.5px}
.rvrow{display:grid;grid-template-columns:120px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--border-subtle)}
.rvrow:last-child{border-bottom:0}
.rvrow img{width:120px;aspect-ratio:4/3;object-fit:contain;background:#0F172A;display:block;cursor:zoom-in}
.lowc{color:#B45309;font-weight:600}
.audit{display:grid;gap:4px;font-size:12px}
.audit div{display:flex;gap:10px}.audit time{font-family:var(--font-mono);color:var(--muted-fg);flex:none}
@media (max-width:1100px){.dp-k{grid-template-columns:repeat(4,minmax(0,1fr))}.dp-k>div{border-bottom:1px solid var(--border-subtle)}.qmet{grid-template-columns:repeat(3,minmax(0,1fr))}.mdl{grid-template-columns:minmax(0,1fr)}}
@media (max-width:820px){.dp-k{grid-template-columns:repeat(2,minmax(0,1fr))}.rvrow{grid-template-columns:90px minmax(0,1fr)}.rvrow img{width:90px}.rvrow .acts{grid-column:1/-1}.qmet{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.nd,.cn,.nd-ic::after,.scanv::after{animation:none!important}}
`;document.head.appendChild(s)})();
Object.assign(ICON,{
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 cpu:'<rect x="6" y="6" width="12" height="12"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
 shield:'<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 retry:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
 dl:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
 pause:'<path d="M8 5v14M16 5v14"/>'
});
/* L2-3/5 input: Common sequence, visual (_V) stills only. Annotated frames appear after defect detection. */
const COMMON=["DJI_20260808120651_0001_V", "DJI_20260808120703_0002_V", "DJI_20260808120729_0003_V", "DJI_20260808120839_0004_V", "DJI_20260808120946_0006_V", "DJI_20260808121023_0007_V", "DJI_20260808121231_0012_V", "DJI_20260808121305_0013_V", "DJI_20260808121320_0014_V", "DJI_20260808121503_0019_V"].map((n,i)=>({k:i+1,name:n+'.JPG',src:`img/ct${i+1}.jpg`,full:`img/c${i+1}.jpg`}));
const STG=[
 {k:'ingest',img:'c1',name:'Video Ingestion'},
 {k:'extract',img:'c3',name:'Frame Extraction'},
 {k:'quality',img:'c8',name:'Frame Quality Check'},
 {k:'detect',img:117,name:'AI Defect Detection'},
 {k:'localize',img:118,name:'Defect Localization & Classification'},
 {k:'dreview',img:132,name:'Detection Review & Validation',human:true},
 {k:'report',img:79,name:'Final Results & Report'}
];
const CLS={Completed:'done',Processing:'run','Awaiting Approval':'wait',Failed:'fail',Rejected:'fail',Skipped:'skip',Queued:'queue',Pending:''};
let RUN=null,SEL=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hhmmss=d=>d?new Date(d).toTimeString().slice(0,8):'';
const FLAGR=['Motion blur','Low brightness','Partial obstruction','Lens glare','Out of focus'];
const QREJ=['Too blurred to inspect','Tower not in view','Duplicate frame','Over- or under-exposed'];
const rnd=(i,x)=>{const v=Math.sin(i*12.9898+x*78.233)*43758.5453;return v-Math.floor(v)};
let RUNS=[];
const S=(k,R=RUN)=>R.stages.find(s=>s.k===k);
function note(m){toast(m)}
const FINAL=['Completed','Cancelled'];
const liveRuns=()=>RUNS.filter(r=>!FINAL.includes(r.status));
function chk(R){if(R.cancelled)throw new Error('__cancel')}
function upd(R,k,light){if(R===RUN)paint(k,light);else{renderRunbar();refreshQueue()}}
function setS(s,state,msg,R=RUN){s.state=state;if(state==='Processing'&&!s.start)s.start=new Date();if(['Completed','Skipped','Failed','Rejected'].includes(state)){s.end=new Date();s.p=state==='Completed'?1:s.p}
  if(msg!=null)s.msg=msg;s.audit.push({t:new Date(),e:state+(msg?' · '+msg:'')});upd(R,s.k)}
async function tick(R,s,ms,n,fn){for(let k=1;k<=n;k++){await sleep(ms/n);chk(R);s.p=k/n;if(fn)fn(k,n);upd(R,s.k,true)}}
function runPct(R=RUN){if(!R)return 0;return Math.round(R.stages.reduce((a,s)=>a+(['Completed','Skipped'].includes(s.state)?1:s.state==='Processing'||s.state==='Awaiting Approval'?s.p*.9:0),0)/R.stages.length*100)}
function activeStage(R=RUN){if(!R)return null;return R.stages.find(s=>s.state==='Awaiting Approval')||R.stages.find(s=>s.state==='Processing')||R.stages.find(s=>s.state==='Failed')||R.stages.find(s=>s.state==='Queued')||null}

/* stage handlers: each gets its own request (R), so several requests run side by side. Swap for real service calls later. */
const STAGE_API={
  async ingest(s,R){const inp=R.inputs;
    if(!inp.length)throw new Error('No media found for this tower. Add a video or images to retry.');
    for(const x of inp){x.status='Uploading';x.prog=0}upd(R,s.k);
    await tick(R,s,2000,10,(k,n)=>inp.forEach(x=>{x.prog=k/n;x.status=k===n?'Received':'Uploading'}));
    for(const x of inp.filter(x=>x.file&&x.kind==='video')){const m=await videoMeta(x.file);Object.assign(x,m);chk(R)}
    return `${inp.length} input${inp.length>1?'s':''} received`},
  async extract(s,R){const out=[];R.frames=out;
    const vids=R.inputs.filter(x=>x.kind==='video'&&x.file);
    R.inputs.filter(x=>x.kind==='image'&&x.file).forEach(x=>{const u=URL.createObjectURL(x.file);out.push({id:x.name,src:u,full:u,t:null,res:'Pass'})});
    for(const v of vids){const fr=await extractFrames(v.file,(k,n)=>{s.p=k/n*.6;upd(R,s.k,true)});chk(R);fr.forEach((f,i)=>out.push({id:`${v.name.replace(/\.[^.]+$/,'')} · ${String(i+1).padStart(3,'0')}`,src:f.src,full:f.src,t:f.t,res:`${f.w}×${f.h}`,vid:v.name}))}
    if(R.real&&R.repo){const ids=COMMON;
      const per=Math.ceil(ids.length/10);for(let b=0;b<10;b++){await sleep(180);chk(R);ids.slice(b*per,(b+1)*per).forEach(c=>out.push({id:c.name.replace(/\.JPG$/,''),src:c.src,full:c.full,t:null,res:'4000×3000'}));s.p=.6+.4*(b+1)/10;upd(R,s.k,true)}}
    else{await tick(R,s,1800,10)}
    if(!out.length)throw new Error('No frames could be extracted. Check the video codec (MP4 / H.264) and retry.');
    return `${out.length} frames extracted`},
  async quality(s,R){await tick(R,s,2500,12);R.frames.forEach(f=>f.cls='Pass');return `${R.frames.length} frames checked`},
  async detect(s,R){const st=R.det,fr=R.frames,N=40;for(let k=1;k<=N;k++){await sleep(125);chk(R);const to=Math.round(k/N*fr.length);for(let i=st.done;i<to;i++)fr[i].inferred=true;st.done=to;st.cur=fr[Math.max(0,to-1)];s.p=k/N;upd(R,s.k,true)}st.cur=null;return `${st.done} frames processed by 3 model families`},
  async localize(s,R){await tick(R,s,3000,15);R.dets=detsFor(R);return `${R.dets.reduce((a,f)=>a+f.dets.length,0)} detections · ${R.dets.length} categories`},
  async report(s,R){await tick(R,s,2000,10);return 'Report ready'}
};
function qc(f,i,used){const r=x=>rnd(i+1,x);
  f.q={blur:Math.round(140+r(1)*260),sharp:Math.round(70+r(2)*28),bright:Math.round(95+r(3)*90),obs:Math.round(r(4)*9),vis:Math.round(88+r(5)*12)};
  f.cls='Pass';f.why='';
  if(i%11===5){f.cls='Flagged';f.why=FLAGR[i%FLAGR.length];f.q.sharp=Math.round(48+r(6)*14);f.q.blur=Math.round(70+r(7)*50)}
  else if(i%23===17&&!(f.img&&used.has(f.img))){f.cls='Fail';f.why='Severe motion blur';f.q.sharp=Math.round(20+r(8)*15);f.q.blur=Math.round(20+r(9)*30);f.q.vis=Math.round(40+r(10)*20)}}
const accepted=f=>true;
// L2-3/5: detections on the survey frames are the field-run findings, shown on their annotated frames
function detsFor(R){if(!R.real)return[];return F.filter(f=>f.real&&enabled(f)).map(f=>({f,dets:f.dets}))}
async function videoMeta(file){const u=URL.createObjectURL(file),v=document.createElement('video');v.muted=true;v.preload='metadata';v.src=u;
  try{await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=()=>no(new Error(`Cannot decode ${file.name}. Use an MP4 (H.264) file and retry.`))});
    v.currentTime=Math.min(1,(v.duration||1)/2);await new Promise(r=>{v.onseeked=r});const c=document.createElement('canvas');c.width=240;c.height=Math.round(240*v.videoHeight/v.videoWidth)||135;c.getContext('2d').drawImage(v,0,0,c.width,c.height);
    return{dur:v.duration,thumb:c.toDataURL('image/jpeg',.7),w:v.videoWidth,h:v.videoHeight}}finally{URL.revokeObjectURL(u)}}
async function extractFrames(file,onP){
  const url=URL.createObjectURL(file),v=document.createElement('video');v.muted=true;v.preload='auto';v.src=url;
  await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=()=>no(new Error(`Cannot decode ${file.name}. Use an MP4 (H.264) file and retry.`))});
  const dur=v.duration||0,n=Math.min(16,Math.max(1,Math.floor(dur))),out=[],c=document.createElement('canvas'),W=320;c.width=W;c.height=Math.round(W*v.videoHeight/v.videoWidth)||180;const g=c.getContext('2d');
  for(let k=0;k<n;k++){const t=Math.min(dur-.05,k*dur/n);v.currentTime=t;await new Promise(r=>{v.onseeked=r});g.drawImage(v,0,0,c.width,c.height);out.push({src:c.toDataURL('image/jpeg',.75),t,w:v.videoWidth,h:v.videoHeight});if(onP)onP(k+1,n)}
  URL.revokeObjectURL(url);return out;
}

async function startMedia({tower,files=[],source='repo'}){
  const real=tower===REAL,o=STATE.onb.find(x=>x.id===tower),vids=files.filter(f=>f.type.startsWith('video'));
  const id='R-'+String(413+STATE.runs.filter(r=>r.id!=='R-0412').length).padStart(4,'0');
  const inputs=files.map(f=>({kind:f.type.startsWith('video')?'video':'image',file:f,name:f.name,size:f.size,status:'Queued',prog:0}));
  if(source==='repo'&&real)inputs.unshift({kind:'repo',name:'L2-3/5 · Common sequence · visual stills',path:o?.repo||'',thumb:COMMON[0].src,count:COMMON.length,status:'Queued',prog:0});
  const R={id,tower,real,repo:source==='repo',status:'Running',started:new Date(),inputs,frames:[],dets:[],
    det:{done:0,cur:null,total(){return R.frames.length}},th:STATE.threshold,
    stages:STG.map(s=>({...s,state:'Pending',p:0,start:null,end:null,appr:null,msg:'',audit:[]}))};
  R.rec={id,tower,source:[real&&source==='repo'?`Repository · ${COMMON.length} visual stills`:'',vids.length?`${vids.length} video${vids.length>1?'s':''}`:'',files.length>vids.length?`${files.length-vids.length} image${files.length-vids.length>1?'s':''}`:''].filter(Boolean).join(' + ')||'—',started:R.started.toISOString(),status:'Running',found:'',defects:enabledTypes().length,videos:vids.length,frames:0};
  STATE.runs.push(R.rec);RUNS.push(R);save();
  if(tower===OB.tower){RUN=R;SEL='ingest'}paintAll();refreshQueue();
  await pipeline(R,'A');
}
async function startRun(){const R=RUN;
  if(!R||R.tower!==OB.tower||S('quality',R).state!=='Completed'){toast('Process the media for this tower first');return}
  if(['Running','Awaiting Approval'].includes(R.status)){toast(`${R.id} is already running`);return}
  R.status='Running';R.rec.status='Running';R.rec.defects=enabledTypes().length;save();SEL='detect';paintAll();refreshQueue();await pipeline(R,'B');
}
async function auto(R,k,fn){const s=S(k,R);if(['Completed','Skipped'].includes(s.state))return true;
  setS(s,'Processing',null,R);try{const r=await fn(s,R);chk(R);setS(s,'Completed',r,R);return true}
  catch(e){if(e.message==='__cancel'||R.cancelled)return false;s.err=e.message;setS(s,'Failed',e.message,R);R.status='Failed';R.rec.status='Failed';R.rec.found=e.message;save();note(`${R.id} · ${R.tower}: stage failed. ${e.message}`);if(R===RUN){SEL=k;paintAll()}refreshQueue();return false}}
function done(R,status,found,msg){R.status=status;Object.assign(R.rec,{status,found});if(status!=='Media ready')R.rec.ended=new Date().toISOString();save();if(R===RUN)paintAll();else renderRunbar();refreshQueue();if(msg)note(`${R.id} · ${R.tower}: ${msg}`)}
async function pipeline(R,phase){
  R.status='Running';R.rec.status='Running';
  if(phase!=='B'){
    if(!await auto(R,'ingest',STAGE_API.ingest))return;
    if(!await auto(R,'extract',STAGE_API.extract))return;R.rec.frames=R.frames.length;
    if(!await auto(R,'quality',STAGE_API.quality))return;
    done(R,'Media ready',`${R.frames.length} frame${R.frames.length===1?'':'s'} ready for detection`,`media processed, ${R.frames.length} frame${R.frames.length===1?'':'s'} ready`);if(R===RUN&&location.hash==='#workflow'&&OB.step===1){OB.mtab='proc';renderWizard()}return}
  const d=S('detect',R);
  if(!await auto(R,'detect',STAGE_API.detect))return;
  if(!await auto(R,'localize',STAGE_API.localize))return;
  const dr=S('dreview',R);
  if(dr.state==='Pending'){applyRules();const low=lowConf(R);R.dets.forEach(x=>{x.rv=low.includes(x);x.v=null;x.flag=false});const na=R.dets.length-low.length;R.rv={h:low.length,a:na};
    if(low.length){setS(dr,'Awaiting Approval',`${low.length} sent for human review · ${na} auto-approved`,R);R.status='Awaiting Approval';R.rec.status='Awaiting Approval';save();if(R===RUN){SEL='dreview';paintAll()}refreshQueue();note(`${R.id} · ${R.tower}: ${low.length} sent for human review, ${na} auto-approved at ≥ ${R.th}%`);
      await waitFor(()=>dr.state!=='Awaiting Approval'||R.cancelled);if(R.cancelled)return}
    else setS(dr,'Skipped',`All ${na} auto-approved at ≥ ${R.th}%`,R)}
  R.status='Running';R.rec.status='Running';
  if(!await auto(R,'report',STAGE_API.report))return;
  const fs=R.dets.filter(x=>x.v!=='r');if(R===RUN)SEL='report';
  done(R,'Completed',fs.length?`${fs.length} defect types · ${fs.reduce((a,x)=>a+x.f.count,0)} positions`:`No defects detected · ${R.det.done} frames analysed`,'inspection complete');
}
function waitFor(c){return new Promise(r=>{const t=setInterval(()=>{if(c()){clearInterval(t);r()}},150)})}
function lowConf(R=RUN){return R.dets.filter(x=>!STATE.autoOn||x.f.conf<R.th)}
const runTh=R=>R?R.th:STATE.threshold;
function routeCounts(th){const fs=F.filter(f=>f.real&&enabled(f));const h=fs.filter(f=>!STATE.autoOn||f.conf<th).length;return{h,a:fs.length-h}}
function retry(k){const R=RUN,s=S(k,R);s.state='Pending';s.p=0;s.end=null;const ph=['ingest','extract','quality'].includes(k)?'A':'B';s.audit.push({t:new Date(),e:'Retry requested'});save();pipeline(R,ph)}
function removeRun(id){const R=RUNS.find(r=>r.id===id);
  if(R){R.cancelled=true;RUNS=RUNS.filter(r=>r!==R);Object.assign(R.rec,{status:'Cancelled',found:'Removed by user',ended:new Date().toISOString()});if(RUN===R)RUN=null}
  else{const rec=STATE.runs.find(r=>r.id===id);if(rec)Object.assign(rec,{status:'Cancelled',found:'Removed by user',ended:new Date().toISOString()})}
  save();toast(`${id} removed`);renderRunbar();if(location.hash==='#workflow')vWorkflow();else refreshQueue()}
const STALE_ST=['Running','Awaiting Approval','Media ready','Queued','Failed'];
function staleRecs(){const live=new Set(RUNS.map(r=>r.id));return STATE.runs.filter(r=>STALE_ST.includes(r.status)&&!live.has(r.id))}
function openRun(id){const R=RUNS.find(r=>r.id===id);if(!R)return;MEDIA[OB.tower]={files:OB.files,urls:OB.urls};OB.tower=R.tower;const m=MEDIA[R.tower]||{files:[],urls:[]};OB.files=m.files;OB.urls=m.urls;RUN=R;
  const st=k=>S(k,R).state;OB.step=st('quality')!=='Completed'?1:st('detect')==='Pending'?2:R.status==='Completed'?3:3;SEL=(activeStage(R)||{}).k||null;if(location.hash!=='#workflow')location.hash='workflow';else vWorkflow();scrollTo(0,0)}
function queueHTML(){const L=liveRuns(),old=staleRecs();if(!L.length&&!old.length)return'';
  const row=(id,tower,stage,status,pct,started,live)=>`<tr><td class="mono">${id}</td><td>${esc(tower)}</td><td class="small">${esc(stage)}</td><td><span class="chip ${status==='Awaiting Approval'?'st-Inprogress':status==='Failed'?'st-Open':status==='Running'?'st-Assigned':'st-Pendingreview'}">${esc(status)}${live?'':' · stale'}</span></td><td style="min-width:110px">${pct==null?'<span class="small muted">—</span>':`<div class="bar"><i style="width:${pct}%"></i></div>`}</td><td class="small tnum">${fmtT(started)}</td><td style="text-align:right;white-space:nowrap">${live?`<button class="btn sm" data-qopen="${id}">Open</button> `:''}<button class="btn sm danger" data-qrm="${id}">Remove</button></td></tr>`;
  return`<section class="panel"><div class="panel-h"><div><h2>Inspection requests · ${L.length} active${old.length?` · ${old.length} stale`:''}</h2><p class="small muted">Requests run independently. Open one to review it, or remove any you no longer need.</p></div>${old.length?`<button class="btn sm danger" id="qrmStale">Remove ${old.length} stale</button>`:''}</div>
   <div class="tblwrap"><table><thead><tr><th>Request</th><th>Tower</th><th>Stage</th><th>Status</th><th>Progress</th><th>Started</th><th></th></tr></thead><tbody>
   ${L.map(R=>{const a=activeStage(R);return row(R.id,R.tower,a?a.name:R.status==='Media ready'?'Media processed':'—',R.status,runPct(R),R.started,true)}).join('')}${old.map(r=>row(r.id,r.tower,'—',r.status,null,r.started,false)).join('')}</tbody></table></div></section>`}
function refreshQueue(){const h=$('hist');if(h)h.innerHTML=histHTML();const q=$('reqs');if(!q)return;q.innerHTML=queueHTML();bindQueue()}
function bindQueue(){const q=$('reqs');if(!q)return;q.querySelectorAll('[data-qopen]').forEach(b=>b.onclick=()=>openRun(b.dataset.qopen));q.querySelectorAll('[data-qrm]').forEach(b=>b.onclick=()=>removeRun(b.dataset.qrm));if($('qrmStale'))$('qrmStale').onclick=()=>{staleRecs().forEach(r=>Object.assign(r,{status:'Cancelled',found:'Removed by user',ended:new Date().toISOString()}));save();toast('Stale requests removed');vWorkflow()}}

/* ---------- rendering ---------- */
function renderRunbar(){const b=$('runbar');if(!b)return;const R=RUN||liveRuns().at(-1),n=liveRuns().length;if(!R){b.hidden=true;return}
  const a=activeStage(R),w=R.status==='Awaiting Approval';b.hidden=false;b.classList.toggle('done',R.status==='Completed');b.style.background=w?'rgba(217,119,6,.12)':'';
  b.innerHTML=`<b>${R.id} · ${esc(R.tower)}</b><span>${w?`<b style="color:#B45309">Awaiting your approval</b> · ${esc(a.name)}`:R.status==='Running'&&a?`Stage ${String(R.stages.indexOf(a)+1).padStart(2,'0')} of 07 · ${esc(a.name)}`:esc(R.rec.found||R.status)}</span><span class="track"><i style="width:${runPct(R)}%;${w?'background:#D97706':''}"></i></span><span class="tnum">${runPct(R)}%</span>${n>1?`<span class="chip st-Assigned">${n} requests active</span>`:''}<a href="#workflow" id="rbo">${w?'Review now':R.status==='Running'?'Watch':'Open pipeline'}</a>${['Completed','Failed','Queued'].includes(R.status)?'<button class="btn sm" id="rbx">Dismiss</button>':''}`;
  $('rbo').onclick=e=>{e.preventDefault();if(RUNS.includes(R))openRun(R.id);else location.hash='workflow'};
  if($('rbx'))$('rbx').onclick=()=>{if(R.status==='Completed')RUNS=RUNS.filter(r=>r!==R);if(RUN===R)RUN=null;renderRunbar();if(location.hash==='#workflow')route()}}
const refreshPipe=()=>paintAll();
function nodeHTML(s,i,prev){const c=CLS[s.state]||'',d=x=>x&&['Completed','Skipped'].includes(x.state),lk=!prev?'':d(prev)&&(d(s)||s.state==='Awaiting Approval')?'lk-done':d(prev)&&s.state==='Processing'?'lk-flow':d(prev)?'lk-done':'',dis=!RUN||s.state==='Pending';
  return`<button class="nd ${c} ${lk} ${SEL===s.k&&!dis?'sel':''}" data-sk="${s.k}" ${dis?'disabled':''} aria-label="Stage ${i+1}: ${esc(s.name)}, ${s.state}">
  <span class="nd-img"><img src="${typeof s.img==='string'?`img/ct${s.img.slice(1)}.jpg`:thm(s.img)}" alt=""><span class="num">${String(i+1).padStart(2,'0')}</span>${['Completed','Awaiting Approval','Failed'].includes(s.state)?`<span class="badge">${ic(s.state==='Completed'?'check':s.state==='Failed'?'x':'pause')}</span>`:''}</span>
  <span class="nd-tx">${s.human?'<span class="nd-h">Human checkpoint</span>':''}<span class="nd-pill">${s.state==='Awaiting Approval'?'Awaiting approval':s.state}</span><b>${esc(s.name)}</b><span class="nd-bar"><i style="width:${Math.round((s.state==='Completed'?1:s.p)*100)}%"></i></span><span class="nd-m">${esc(shortMsg(s))}</span></span></button>`}
function shortMsg(s){if(!RUN)return'';if(s.state==='Pending')return'';if(s.k==='detect'&&s.state==='Processing')return`${RUN.det.done} / ${RUN.det.total()} frames`;if(s.k==='extract'&&s.state==='Processing')return`${RUN.frames.length} frames`;return(s.msg||'').split(' · ').slice(0,2).join(' · ')}
let TK=null;
function trackHTML(){const all=RUN?RUN.stages:STG.map(s=>({...s,state:'Pending',p:0})),st=all.filter(s=>!TK||TK.includes(s.k));return st.map((s,j)=>nodeHTML(s,all.indexOf(s),st[j-1])).join('')}
function kpis(){const all=STATE.runs,r=RUN,fr=r?r.frames:[],a=activeStage();
  const pend=r?r.stages.filter(s=>s.state==='Awaiting Approval').length:0,defs=r?r.dets.reduce((x,d)=>x+d.dets.length,0):0;
  const k=[['Overall progress',(r?runPct():0)+'%'],['Current stage',a?String(r.stages.indexOf(a)+1).padStart(2,'0')+' · '+a.name.split(' ')[0]+(a.name.split(' ')[1]?' '+a.name.split(' ')[1]:''):r?r.status:'Idle'],['Videos processed',all.reduce((x,q)=>x+(q.videos||0),0)+(r?0:0)],['Frames extracted',all.reduce((x,q)=>x+(q.frames||0),0)],['Frames analysed',r?r.det.done:0],['Defects detected',defs],['Pending approvals',pend]];
  return k.map(([l,v],i)=>`<div><span>${l}</span><b${i===6&&pend?' style="color:#B45309"':''}${i===1?' style="font-size:16px;padding-top:4px"':''}>${esc(String(v))}</b></div>`).join('')}
function progHTML(){const a=activeStage(),c=!RUN?'':RUN.status==='Awaiting Approval'?'wait':RUN.status==='Completed'?'done':RUN.status==='Failed'?'fail':'';
  return`<div class="dp-prog ${c}"><b>${RUN?RUN.id+' · '+esc(RUN.tower):'No run yet'}</b><span class="muted">${!RUN?'Choose a tower and start an inspection':RUN.status==='Awaiting Approval'?'Paused at a human checkpoint · '+esc(a.name):RUN.status==='Running'&&a?'Running · '+esc(a.name):esc(RUN.status)}</span><span class="trk"><i style="width:${RUN?runPct():0}%"></i></span><span class="tnum">${RUN?runPct():0}%</span></div>`}
function pipeSection(controls,keys,lite){TK=keys||null;if(TK&&!TK.includes(SEL))SEL=TK[0];return`<section class="dp" id="dp">${lite?'':`<div class="head"><div><h2>Drone-to-Defect Intelligence Pipeline</h2><p class="sub">End-to-end automated transmission tower inspection</p></div>${controls||''}</div>
  <div class="dp-k" id="dpK">${kpis()}</div><div id="dpP">${progHTML()}</div>`}<div class="dp-track" id="dpT" style="--n:${TK?TK.length:7};${TK&&TK.length<7?`grid-template-columns:repeat(${TK.length},minmax(0,${lite?220:260}px))`:''}">${trackHTML()}</div><div id="dpD">${detailHTML()}</div></section>`}
function paint(k,light){if(!$('dp')){renderRunbar();return}
  const T=$('dpT');if(T){const sl=T.scrollLeft;T.innerHTML=trackHTML();T.scrollLeft=sl}if($('dpK'))$('dpK').innerHTML=kpis();if($('dpP'))$('dpP').innerHTML=progHTML();renderRunbar();syncCtl();refreshQueue();
  if(SEL===k&&!(light&&['dreview'].includes(k)))renderDetail()}
function syncCtl(){const w=$('wizRunCtl');if(w)w.innerHTML=runCtlHTML();const tc=$('runTh');if(tc&&RUN&&RUN.tower===OB.tower){const lk=S('detect').state!=='Pending';if(lk&&!tc.disabled){tc.disabled=true;const m=tc.parentElement.lastElementChild;if(m)m.textContent='Locked for this run'}}const g=$('wGo');if(g){const busy=RUN&&['Running','Awaiting Approval'].includes(RUN.status);g.disabled=!!busy;g.innerHTML=`${ic('play')} ${busy?(RUN.status==='Awaiting Approval'?'Awaiting approval':'Running…'):'Run inspection'}`;}}
function paintAll(){if(!$('dp')){renderRunbar();return}paint(null);renderDetail();const n=document.querySelector(`.nd[data-sk="${SEL}"]`);if(n){const T=$('dpT');T.scrollLeft=Math.max(0,n.offsetLeft-T.clientWidth/2+n.clientWidth/2)}}
function renderDetail(){const d=$('dpD');if(!d)return;d.innerHTML=detailHTML();bindDetail()}
document.addEventListener('click',e=>{const n=e.target.closest('.nd[data-sk]:not(:disabled)');if(n&&$('dp')){SEL=n.dataset.sk;paint(null);renderDetail()}});

function detailHTML(){if(!SEL)SEL='ingest';const i=STG.findIndex(s=>s.k===SEL),s=RUN?S(SEL):{...STG[i],state:'Pending',audit:[]};
  const pill=`<span class="nd-pill" style="font-size:11px;${s.state==='Completed'?'color:var(--ok);background:var(--ok-bg)':s.state==='Processing'?'color:var(--primary);background:var(--primary-muted)':s.state==='Awaiting Approval'?'color:#B45309;background:rgba(217,119,6,.14)':s.state==='Failed'?'color:var(--crit);background:var(--crit-bg)':''}">${s.state}</span>`;
  const body=!RUN?`<div class="empty">Start an inspection to run the pipeline.</div>`:(SVIEW[SEL]||(()=>''))(s);
  return`<div class="dp-detail"><div class="dh"><div><div class="label">Stage ${String(i+1).padStart(2,'0')}${STG[i].human?' · Human checkpoint':''}</div><h2 style="margin-top:4px">${esc(STG[i].name)}</h2>${s.msg?`<p class="small muted" style="margin-top:2px">${esc(s.msg)}</p>`:''}</div><div class="chips">${pill}${s.state==='Failed'?`<button class="btn sm primary" id="dRetry">${ic('retry')} Retry stage</button>`:''}</div></div>
   <div class="db">${body}${RUN&&s.audit.length?`<details><summary class="small" style="cursor:pointer">Stage history · ${s.audit.length} events</summary><div class="audit" style="margin-top:8px">${s.audit.map(a=>`<div><time>${hhmmss(a.t)}</time><span>${esc(a.e)}</span></div>`).join('')}</div></details>`:''}</div></div>`}
const fmtDur=t=>t==null?'':`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const mb=b=>b>1e6?(b/1e6).toFixed(1)+' MB':(b/1024).toFixed(0)+' KB';
const SVIEW={
 ingest:s=>`<div class="tblwrap"><table><thead><tr><th></th><th>Input</th><th>Duration</th><th>Size</th><th>Upload</th><th>Status</th></tr></thead><tbody>${RUN.inputs.map(x=>`<tr><td style="width:96px">${x.thumb?`<img src="${x.thumb}" alt="" style="width:88px;aspect-ratio:16/9;object-fit:contain;background:#0F172A;display:block">`:`<span class="nd-ic" style="width:88px;height:50px">${ic(x.kind==='video'?'film':'db')}</span>`}</td><td><b>${esc(x.name)}</b><div class="small muted">${x.kind==='repo'?esc(x.path)+' · '+x.count+' frames':'Drone video'+(x.w?` · ${x.w}×${x.h}`:'')}</div></td><td class="tnum">${x.dur?fmtDur(x.dur):x.kind==='repo'?'Stills':'—'}</td><td class="tnum">${x.size?mb(x.size):'—'}</td><td style="min-width:140px"><div class="bar"><i style="width:${Math.round((x.prog||0)*100)}%;${x.status==='Received'?'background:var(--ok)':''}"></i></div></td><td><span class="chip ${x.status==='Received'?'st-Closed':'st-Assigned'}">${x.status}</span></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No inputs</td></tr>'}</tbody></table></div>
   ${s.state==='Failed'?`<label class="drop" for="dAdd"><b>Add a video or images, then retry</b><span class="small muted">MP4 (H.264) recommended</span></label><input type="file" id="dAdd" accept="video/*" multiple hidden>`:''}`,
 extract:s=>`${kpiMini([['Frames extracted',RUN.frames.length],['Source',RUN.inputs.map(x=>x.kind==='video'?'video':'survey set').join(' + ')],['Progress',Math.round((s.state==='Completed'?1:s.p)*100)+'%']])}
   <div class="fs">${RUN.frames.map(f=>`<figure><img src="${f.src}" alt="" loading="lazy"><figcaption>${f.t!=null?fmtDur(f.t)+' · ':''}${esc(f.id)}</figcaption></figure>`).join('')||'<span class="muted small">Frames appear here as they are extracted.</span>'}</div>`,
 quality:s=>`${kpiMini([['Frames checked',s.state==='Completed'?RUN.frames.length:Math.round(s.p*RUN.frames.length)],['Usable',s.state==='Completed'?RUN.frames.length:'—','var(--ok)']])}`,
 detect:s=>{const st=RUN.det,on=enabledTypes(),cur=st.cur,run=s.state==='Processing',el=s.start?(((s.end||new Date())-s.start)/1000).toFixed(1)+' s':'—';
   if(s.state==='Queued')return`<div class="callout">${esc(s.msg)}</div>${kpiMini([['Validated frames',RUN.det.total()],['Defect types configured',on.length]])}`;
   return`${kpiMini([['Frames processed',`${st.done} / ${st.total()}`],['Elapsed',el],['Defect types configured',`${on.length} of 63`]])}
   <div class="scanv ${run?'on':''}" style="max-width:640px"><img src="${cur?cur.full||cur.src:RUN.frames.at(-1)?.full||''}" alt="Frame being processed"></div>
`},
 localize:s=>{if(!RUN.dets.length)return`<div class="empty">${s.state==='Processing'?'Drawing boxes and labels…':'Detections appear here once inference completes.'}</div>`;
   return`${kpiMini([['Detections',RUN.dets.reduce((a,x)=>a+x.dets.length,0)],['Defect categories',RUN.dets.length],['Critical categories',RUN.dets.filter(x=>sev(x.f)==='Critical').length,'var(--crit)']])}
   <div class="ann">${RUN.dets.map(x=>`<button data-open="${x.f.id}" data-di="${x.f.dets.indexOf(x.dets[0])}"><img src="${thm(x.dets[0].img)}" alt="" loading="lazy"><span class="al"><b>${esc(x.f.label)}</b><span class="chips">${chipSev(sev(x.f))}<span class="band ${x.f.band}">${x.f.conf}%</span><span class="small muted">${x.dets.length} detection${x.dets.length>1?'s':''}</span></span></span></button>`).join('')}</div>`},
 dreview:s=>{const open=s.state==='Awaiting Approval',list=RUN.dets.filter(x=>x.rv),th=runTh(RUN),na=RUN.dets.length-list.length;
   if(s.state==='Pending')return`<div class="empty">Detections at or above ${th}% are auto-approved. The rest come here for review.</div>`;
   const st=x=>x.v==='c'?'Confirmed':x.v==='r'?'Rejected':x.v==='f'?'Flagged':'';const dec=list.filter(st).length;
   const summ=kpiMini([['Sent for human review',list.length,'#B45309'],['Auto-approved',na,'var(--ok)'],['Threshold for this run',`≥ ${th}%`],['Decided',`${dec} / ${list.length}`]]);
   if(!list.length)return summ+`<div class="callout">Every detection was at or above ${th}%, so all ${na} were auto-approved and the pipeline did not pause here.</div>`;
   return summ+`<div class="callout" style="border-color:rgba(217,119,6,.35);background:rgba(217,119,6,.07)"><b>${list.length} defect types sent for human review</b>, ${na} auto-approved at or above ${th}%. Confirm, reject, reclassify or flag each one, then approve to compile the report. Open any image to correct its bounding box.</div>
   ${open?`<div class="chips"><button class="btn sm" id="rAll">Confirm all undecided</button><button class="btn sm primary" id="rGo" ${list.some(x=>!st(x))?'disabled':''}>${ic('play')} Approve results and continue</button></div>`:''}
   <div>${list.map(x=>{const i=RUN.dets.indexOf(x),v=st(x);return`<div class="rvrow"><img src="${thm(x.dets[0].img)}" alt="" data-open="${x.f.id}" data-di="${x.f.dets.indexOf(x.dets[0])}"><div style="display:grid;gap:4px;min-width:0"><b>${esc(x.f.label)}</b><span class="chips">${chipSev(sev(x.f))}<span class="lowc">${x.f.conf}% confidence</span><span class="small muted">${x.dets.length} detection${x.dets.length>1?'s':''}</span>${v?`<span class="chip ${v==='Confirmed'?'st-Closed':v==='Rejected'?'st-Open':'st-Inprogress'}">${v}</span>`:''}</span>
     ${x.recls?`<span class="small">Reclassified to <b>${esc(DTn[x.recls].name)}</b></span>`:''}${x.v==='r'&&x.why?`<span class="small muted">${esc(x.why)}</span>`:''}</div>
     ${open?`<div class="acts" style="justify-content:flex-end"><button class="btn ${x.v==='c'?'on':''}" data-ra="${i}" data-v="c">Confirm</button><button class="btn ${x.v==='r'?'on':''}" data-ra="${i}" data-v="r">Reject</button><select class="in" data-rc="${i}" style="font-size:12px;max-width:170px" aria-label="Edit classification"><option value="">Edit classification…</option>${DT.map(d=>`<option value="${d.n}">${esc(d.name)}</option>`).join('')}</select><button class="btn ${x.v==='f'?'on':''}" data-ra="${i}" data-v="f">Flag</button><button class="btn" data-open="${x.f.id}" data-di="${x.f.dets.indexOf(x.dets[0])}">Correct box</button></div>`:''}</div>`}).join('')}</div>`},
 report:s=>{if(s.state!=='Completed')return`<div class="empty">${s.state==='Processing'?'Compiling annotated images, summaries and statistics…':'The report is compiled once detections are validated.'}</div>`;if(!RUN.dets.length)return`${kpiMini([['Frames analysed',RUN.det.done],['Defect types found',0],['Defect types configured',enabledTypes().length+' of 63']])}<div class="callout">No defects were detected on the ${RUN.det.done} frames analysed for ${esc(RUN.tower)}.</div>`;
   const fs=RUN.dets.filter(x=>x.v!=='r'),pos=fs.reduce((a,x)=>a+x.f.count,0),avg=fs.length?Math.round(fs.reduce((a,x)=>a+x.f.conf,0)/fs.length):0;
   return`${kpiMini([['Frames analysed',RUN.det.done],['Defect types confirmed',fs.length],['Positions',pos],['Critical',fs.filter(x=>sev(x.f)==='Critical').length,'var(--crit)'],['Rejected',RUN.dets.length-fs.length],['Avg confidence',avg+'%']])}
   <div class="chips"><button class="btn primary" id="rpView">${ic('doc')} View report</button><button class="btn" id="rpCsv">${ic('dl')} Export CSV</button><a class="btn" href="#results-L2-3-5">Open defect results</a><a class="btn" href="#tickets">Tickets</a></div>
   <div class="tblwrap"><table><thead><tr><th>Defect</th><th>Severity</th><th class="num">Positions</th><th class="num">Confidence</th><th>Validation</th><th>Status</th></tr></thead><tbody>${fs.map(x=>`<tr><td>${esc(x.f.label)}</td><td>${chipSev(sev(x.f))}</td><td class="num">${x.f.count}</td><td class="num">${x.f.conf}%</td><td>${x.rv?'<span class="tag human">Inspector</span>':'<span class="tag auto">Auto</span>'}</td><td>${esc(x.f.status)}</td></tr>`).join('')}</tbody></table></div>
   <div class="ann">${fs.slice(0,8).map(x=>`<button data-open="${x.f.id}" data-di="${x.f.dets.indexOf(x.dets[0])}"><img src="${thm(x.dets[0].img)}" alt="" loading="lazy"><span class="al"><b>${esc(x.f.label)}</b><span class="small muted">${x.f.conf}% · ${x.f.count} positions</span></span></button>`).join('')}</div>`}
};
let QF='All';
const kpiMini=a=>`<div class="qmet" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${a.map(([l,v,c])=>`<div><span class="label">${l}</span><b${c?` style="color:${c}"`:''}>${esc(String(v))}</b></div>`).join('')}</div>`;
function bindDetail(){const d=$('dpD');if(!d||!RUN)return;
  if($('dRetry'))$('dRetry').onclick=()=>retry(SEL);
  if($('dAdd'))$('dAdd').onchange=e=>{[...e.target.files].forEach(f=>RUN.inputs.push({kind:'video',file:f,name:f.name,size:f.size,status:'Queued',prog:0}));RUN.rec.videos=RUN.inputs.filter(x=>x.kind==='video').length;renderDetail();toast('Media added. Retry the stage to continue.')};
  d.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const list=RUN.frames,f=RUN.frames[+b.dataset.pv];gallery(list.map(x=>x.full||x.src),list.indexOf(f))});
  d.querySelectorAll('[data-open]').forEach(b=>b.onclick=e=>{e.stopPropagation();openViewer(b.dataset.open,Math.max(0,+b.dataset.di||0))});
  const now=()=>new Date().toISOString();
  d.querySelectorAll('[data-ra]').forEach(b=>b.onclick=()=>{const x=RUN.dets[+b.dataset.ra],v=b.dataset.v;
    x.v=v;if(v==='f'){x.flag=true;STATE.fb.push({at:now(),det:x.dets[0].id,img:x.dets[0].img,fid:x.f.id,type:x.f.type,kind:'Flagged for further review',reason:'Flagged during detection validation'})}
    else{x.flag=false;x.dets.forEach(dd=>{STATE.dec[dd.id]=v==='c'?{d:'confirmed',by:'You (SME)',at:now()}:{d:'rejected',by:'You (SME)',at:now(),reason:'Rejected during detection validation',kind:REJECT_KINDS[0]}});
      if(v==='r')x.why=REJECT_KINDS[0];STATE.fb.push({at:now(),det:x.dets[0].id,img:x.dets[0].img,fid:x.f.id,type:x.f.type,kind:v==='c'?'Confirmed':REJECT_KINDS[0],reason:v==='c'?'':'Rejected during detection validation'})}
    S('dreview').audit.push({t:new Date(),e:`${x.f.label}: ${v==='c'?'Confirmed':v==='r'?'Rejected':'Flagged'}`});save();applyRules();renderDetail();paint(null)});
  d.querySelectorAll('[data-rc]').forEach(x=>x.onchange=()=>{if(!x.value)return;const it=RUN.dets[+x.dataset.rc];it.recls=+x.value;STATE.fb.push({at:now(),det:it.dets[0].id,img:it.dets[0].img,fid:it.f.id,type:+x.value,kind:'Wrong defect type',reason:`Reclassified from ${it.f.label} to ${DTn[+x.value].name}`});S('dreview').audit.push({t:new Date(),e:`${it.f.label}: reclassified to ${DTn[+x.value].name}`});save();renderDetail()});
  if($('rAll'))$('rAll').onclick=()=>{RUN.dets.filter(x=>x.rv&&!x.v).forEach(x=>{x.v='c';x.dets.forEach(dd=>STATE.dec[dd.id]={d:'confirmed',by:'You (SME)',at:now()})});S('dreview').audit.push({t:new Date(),e:'Bulk confirm'});save();applyRules();renderDetail();paint(null)};
  if($('rGo'))$('rGo').onclick=()=>{const s=S('dreview');s.appr=new Date();RUN.status='Running';const l=RUN.dets.filter(x=>x.rv);setS(s,'Completed',`${l.length} reviewed (${l.filter(x=>x.v==='c').length} confirmed · ${l.filter(x=>x.v==='r').length} rejected · ${l.filter(x=>x.v==='f').length} flagged) · ${RUN.dets.length-l.length} auto-approved`);SEL='report';paintAll();toast('Detections approved. Compiling the report.')};
  if($('rpView'))$('rpView').onclick=reportModal;
  if($('rpCsv'))$('rpCsv').onclick=()=>{const fs=RUN.dets.filter(x=>x.v!=='r');const rows=[['Run','Tower','Defect','Severity','Positions','Confidence','Validation','Status','Frames']].concat(fs.map(x=>[RUN.id,RUN.tower,x.f.label,sev(x.f),x.f.count,x.f.conf,x.rv?'Inspector':'Auto',x.f.status,x.dets.map(d=>'F'+String(d.img).padStart(4,'0')).join(' ')]));
    const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`${RUN.id}_${RUN.tower.replace(/\W/g,'-')}_inspection.csv`;document.body.appendChild(a);a.click();a.remove();toast('Report exported as CSV')};
}
function reportModal(){const fs=RUN.dets.filter(x=>x.v!=='r'),m=$('modal'),fr=RUN.frames;
  m.innerHTML=`<div class="mbox" style="grid-template-columns:1fr;max-width:920px;overflow:auto;background:var(--card)"><div style="padding:28px;display:grid;gap:18px">
  <div style="display:flex;justify-content:space-between;gap:12px"><div><div class="label">Inspection report · ${RUN.id}</div><h2 style="margin-top:6px">Tower ${esc(RUN.tower)}</h2><p class="small muted">${fmtT(RUN.started)} · ${esc(RUN.rec.source)}</p></div><button class="x" id="rmx" aria-label="Close">×</button></div>
  ${kpiMini([['Frames extracted',fr.length],['Frames analysed',RUN.det.done],['Defect types',fs.length],['Positions',fs.reduce((a,x)=>a+x.f.count,0)],['Critical',fs.filter(x=>sev(x.f)==='Critical').length,'var(--crit)']])}
  <table><thead><tr><th>Defect</th><th>Severity</th><th class="num">Positions</th><th class="num">Confidence</th><th>Validated by</th></tr></thead><tbody>${fs.map(x=>`<tr><td>${esc(x.f.label)}</td><td>${chipSev(sev(x.f))}</td><td class="num">${x.f.count}</td><td class="num">${x.f.conf}%</td><td>${x.rv?'Inspector':'Auto-approved'}</td></tr>`).join('')}</tbody></table>
  <div class="ann">${fs.map(x=>`<figure style="margin:0;border:1px solid var(--border-subtle)"><img src="${img(x.dets[0].img)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#0F172A;display:block"><figcaption class="small" style="padding:6px 8px"><b>${esc(x.f.label)}</b> · ${x.f.conf}%</figcaption></figure>`).join('')}</div>
  <div class="audit"><span class="label">Pipeline audit</span>${RUN.stages.map((s,i)=>`<div><time>${String(i+1).padStart(2,'0')}</time><span><b>${esc(s.name)}</b> · ${s.state}${s.start?' · '+hhmmss(s.start):''}${s.end?' → '+hhmmss(s.end):''}${s.appr?' · approved '+hhmmss(s.appr):''}</span></div>`).join('')}</div></div></div>`;
  m.hidden=false;document.body.style.overflow='hidden';$('rmx').onclick=()=>{m.hidden=true;document.body.style.overflow=''}}

/* ---------- Onboarding: tower registration only ---------- */
const OB={step:1,tower:REAL,files:[],urls:[],mtab:'img',dq:'',justAdded:null};
const MEDIA={};
function setTower(id){MEDIA[OB.tower]={files:OB.files,urls:OB.urls};OB.tower=id;const m=MEDIA[id]||{files:[],urls:[]};OB.files=m.files;OB.urls=m.urls;OB.step=1;RUN=RUNS.filter(r=>r.tower===id&&r.status!=='Cancelled').at(-1)||null;SEL=null}
const route2=()=>{$('footOnb').textContent=`${STATE.onb.length} tower${STATE.onb.length>1?'s':''} onboarded`};
function vOnboarding(){crumbs([['Onboarding']]);const j=OB.justAdded&&STATE.onb.find(o=>o.id===OB.justAdded);
  main.innerHTML=head('Onboard','Onboard a tower','Register the tower and where its survey images and videos are stored. Inspection runs from the Workflow page.')+
  `${j?`<section class="panel" style="border-color:var(--ok)"><div class="panel-h"><div><h2>${esc(j.id)} is onboarded</h2><p class="small muted">${esc(j.name)} · ${esc(lineOf(j.line)?.name||j.line)} · ${esc(j.repo)}</p></div><button class="btn primary" data-insp="${esc(j.id)}">${ic('play')} Inspect</button></div></section>`:''}
  <section class="panel"><div class="panel-h"><h2>Tower details</h2></div><form class="form panel-b" id="onbForm" style="max-width:720px">
   <div class="grid g2"><label class="field"><span class="label">Tower name</span><input class="in" id="oName" required placeholder="Halvad L2 location 4/5"></label><label class="field"><span class="label">Tower number</span><input class="in" id="oNum" required placeholder="L2-4/5"></label></div>
   <div class="grid g2"><label class="field"><span class="label">Line</span><select class="in" id="oLine">${LINES.map(L=>`<option value="${L.id}">${esc(L.name)}</option>`).join('')}</select></label><label class="field"><span class="label">Media type</span><select class="in" id="oMedia"><option>Stills + orbit video</option><option>Stills only</option><option>Orbit video only</option></select></label></div>
   <label class="field"><span class="label">Image / video repository location</span><input class="in" id="oRepo" required placeholder="SharePoint · Rakshak/Surveys/L2-4_5"></label>
   <div class="row"><button class="btn primary" type="submit">${ic('plus')} Onboard tower</button></div></form></section>
  <section class="panel"><div class="panel-h"><h2>Onboarded towers · ${STATE.onb.length}</h2></div><div class="tblwrap"><table><thead><tr><th>Tower</th><th>Name</th><th>Line</th><th>Repository</th><th>Onboarded</th><th></th></tr></thead><tbody>
   ${[...STATE.onb].reverse().map(o=>`<tr><td class="mono">${esc(o.id)}</td><td>${esc(o.name)}</td><td>${esc(lineOf(o.line)?.name||o.line)}</td><td class="small">${esc(o.repo)}</td><td class="small tnum">${fmt(o.added)}</td><td style="text-align:right"><button class="btn sm" data-insp="${esc(o.id)}">Inspect →</button></td></tr>`).join('')}</tbody></table></div></section>`;
  $('onbForm').onsubmit=e=>{e.preventDefault();const num=$('oNum').value.trim().toUpperCase();if(STATE.onb.some(o=>o.id===num)){toast(num+' is already onboarded');return}
    STATE.onb.push({id:num,name:$('oName').value.trim(),number:num,line:$('oLine').value,repo:$('oRepo').value.trim(),media:$('oMedia').value,added:new Date().toISOString()});save();OB.justAdded=num;toast(num+' onboarded');route2();vOnboarding();scrollTo(0,0)};
  main.querySelectorAll('[data-insp]').forEach(b=>b.onclick=()=>{setTower(b.dataset.insp);location.hash='workflow'})}

/* ---------- Workflow: Media → Defects → Run → Results ---------- */
const STEPS=[['media','Media','Ingest, extract, quality check'],['sliders','Defects','Choose what to detect'],['play','Run','Detect, review, report'],['check','Results','What was found']];
const busyRun=()=>RUN&&['Running','Awaiting Approval'].includes(RUN.status);
const mediaDone=()=>RUN&&RUN.tower===OB.tower&&RUN.stages.find(s=>s.k==='quality').state==='Completed';
function vWorkflow(){crumbs([['Workflow']]);if(!STATE.onb.some(o=>o.id===OB.tower))OB.tower=REAL;if(RUN&&RUN.tower!==OB.tower)RUN=RUNS.filter(r=>r.tower===OB.tower&&r.status!=='Cancelled').at(-1)||null;main.innerHTML='<div id="reqs" style="margin-bottom:20px">'+queueHTML()+'</div><div id="wiz" class="grid" style="gap:20px"></div><div id="hist">'+histHTML()+'</div>';bindQueue();renderWizard()}
function renderWizard(){
  const host=$('wiz');if(!host)return;const done=s=>s<OB.step,o=obTower();
  host.innerHTML=head('Inspect',`Inspect ${esc(OB.tower)}`,`${esc(o?.name||'')}${o?' · '+esc(lineOf(o.line)?.name||o.line):''}`,`<div class="chips"><select class="in" id="wTower" aria-label="Tower">${STATE.onb.map(t=>`<option value="${esc(t.id)}" ${t.id===OB.tower?'selected':''}>${esc(t.id)}</option>`).join('')}</select><label class="btn" for="mUp">${ic('upload')} Add images or video</label><input type="file" id="mUp" accept="image/*,video/*" multiple hidden></div>`)+
  `<nav class="wiz" style="grid-template-columns:repeat(4,minmax(0,1fr))" aria-label="Steps">${STEPS.map(([icn,t,d],i)=>`<button class="wstep ${OB.step===i+1?'on':done(i+1)?'done':''}" data-st="${i+1}" ${busyRun()||i+1>=OB.step?'disabled':''}><span class="ic">${ic(done(i+1)?'check':icn)}</span><span class="tx"><b>${i+1}. ${t}</b><small>${d}</small></span></button>`).join('')}</nav>
  ${(()=>{WNAV='';const body=[w1,w2,w3,w4][OB.step-1]();return WNAV+`<section class="panel" id="wbody">${body}</section>`})()}`;
  host.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const t=+b.dataset.st;if(t<OB.step&&!busyRun()){OB.step=t;renderWizard()}});
  $('wTower').onchange=e=>{setTower(e.target.value);renderWizard()};
  $('mUp').onchange=e=>{const add=[...e.target.files];if(!add.length)return;OB.files=OB.files.concat(add);OB.urls=OB.urls.concat(add.map(f=>URL.createObjectURL(f)));MEDIA[OB.tower]={files:OB.files,urls:OB.urls};
    if(mediaDone()){RUN=null;renderRunbar()}OB.step=1;if(add.some(f=>f.type.startsWith('video')))OB.mtab='vid';toast(`${add.length} file${add.length>1?'s':''} added to ${OB.tower}. Process the media again to include them.`);renderWizard()};
  [b1,b2,b3,b4][OB.step-1]();
  host.querySelectorAll('[data-wnav]').forEach(x=>x.onclick=()=>{if(x.disabled)return;OB.step+=x.dataset.wnav==='next'?1:-1;renderWizard();$('wiz').scrollIntoView({block:'start'})});
}
let WNAV='';
const wnav=(back,next,extra,dis,top)=>`<div class="wfoot${top?' wtop':''}">${back?`<button class="btn" data-wnav="back" ${top?'id="wBack"':''} ${busyRun()?'disabled':''}>← ${back}</button>`:'<span></span>'}<div class="chips">${top?'':extra}${next?`<button class="btn primary" data-wnav="next" ${top?'id="wNext"':''} ${dis?'disabled':''}>${next} →</button>`:''}</div></div>`;
const wfoot=(back,next,extra='',dis=false)=>{WNAV=(back||next)?wnav(back,next,extra,dis,true):'';return wnav(back,next,extra,dis,false)};
const obTower=()=>STATE.onb.find(o=>o.id===OB.tower);
function mediaFrames(){return OB.tower===REAL?COMMON:[]}
const procFrames=()=>mediaDone()?RUN.frames:[];
function w1(){const o=obTower(),inp=mediaFrames(),ims=OB.files.filter(f=>f.type.startsWith('image')),vids=OB.files.filter(f=>f.type.startsWith('video')),md=mediaDone(),busy=RUN&&RUN.tower===OB.tower&&RUN.status==='Running'&&!md,pf=procFrames(),nIn=inp.length+ims.length;
 if(OB.mtab==='proc'&&!md)OB.mtab='img';
 const tile=(key,src,cap,tag='')=>`<button class="thumb" data-gal="${key}"><img src="${src}" alt="" loading="lazy"><span class="cap"><span>${esc(cap)}</span><span>${tag}</span></span></button>`;
 return`<div class="panel-h"><div><h2>Media · ${nIn} image${nIn===1?'':'s'} · ${vids.length} video${vids.length===1?'':'s'}</h2><p class="small muted">${esc(o?.repo||'')}</p></div><div class="chips">${md?'<span class="chip st-Closed">Media processed</span>':''}<button class="btn primary" id="mGo" ${busy?'disabled':''}>${ic('play')} ${busy?'Processing…':md?'Process again':'Process media'}</button></div></div>
 <div class="panel-b grid" style="gap:16px">${(RUN&&RUN.tower===OB.tower)||busy?pipeSection('',['ingest','extract','quality'],true):''}
 <div><div class="mtabs" role="tablist"><button data-mt="img" class="${OB.mtab==='img'?'on':''}">Input images · ${nIn}</button>${md?`<button data-mt="proc" class="${OB.mtab==='proc'?'on':''}">Processed frames · ${pf.length}</button>`:''}<button data-mt="vid" class="${OB.mtab==='vid'?'on':''}">Videos · ${vids.length}</button></div>
 <div style="padding-top:14px">${OB.mtab==='img'?(nIn?`<div class="thumbs">${ims.map((f,i)=>tile('u'+i,OB.urls[OB.files.indexOf(f)],f.name,'Added')).join('')}${inp.map(c=>tile('c'+c.k,c.src,c.name)).join('')}</div>`:`<label class="drop" for="mUp"><b>No images yet</b><span class="small muted">Use Add images or video to append survey media to ${esc(OB.tower)}.</span></label>`)
  :OB.mtab==='proc'?`<div class="thumbs">${pf.map((f,i)=>tile('p'+i,f.src,f.id)).join('')}</div>`
  :`${vids.length?`<div class="vids">${vids.map(f=>`<figure><video src="${OB.urls[OB.files.indexOf(f)]}" controls preload="metadata"></video><figcaption class="small"><b>${esc(f.name)}</b> · ${(f.size/1e6).toFixed(1)} MB</figcaption></figure>`).join('')}</div>`:`<label class="drop" for="mUp"><b>Add a survey video</b><span class="small muted">MP4 recommended</span></label>`}`}</div></div>
 </div>${wfoot('','Defects','',!md)}`}
function b1(){$('wiz').querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{OB.mtab=b.dataset.mt;renderWizard()});
  $('mGo').onclick=()=>{if(OB.tower!==REAL&&!OB.files.length){toast('Add images or video for this tower first');return}OB.mtab='img';startMedia({tower:OB.tower,files:OB.files,source:'repo'});renderWizard()};
  $('wiz').querySelectorAll('[data-gal]').forEach(b=>b.onclick=()=>{const k=b.dataset.gal;
    if(k[0]==='p'){const pf=procFrames();gallery(pf.map(f=>f.full||f.src),+k.slice(1));return}
    const ims=OB.files.filter(f=>f.type.startsWith('image'));const all=[...ims.map(f=>OB.urls[OB.files.indexOf(f)]),...mediaFrames().map(c=>c.full)];const keys=[...ims.map((f,i)=>'u'+i),...mediaFrames().map(c=>'c'+c.k)];gallery(all,keys.indexOf(k))});
  if($('dp'))bindDetail()}
function gallery(srcs,i){const m=$('modal');const show=()=>{m.innerHTML=`<div class="mbox" style="grid-template-columns:1fr"><div class="mimg"><div class="stage"><img src="${srcs[i]}" alt=""></div><div class="zooms" style="justify-content:space-between;align-items:center;color:#CBD5E1"><button class="btn sm" id="gp" ${i?'':'disabled'}>← Previous</button><span class="small tnum">${i+1} of ${srcs.length}</span><span class="chips"><button class="btn sm" id="gn" ${i<srcs.length-1?'':'disabled'}>Next →</button><button class="x" id="gx" aria-label="Close">×</button></span></div></div></div>`;
  $('gp').onclick=()=>{i--;show()};$('gn').onclick=()=>{i++;show()};$('gx').onclick=()=>{m.hidden=true;document.body.style.overflow=''}};show();m.hidden=false;document.body.style.overflow='hidden'}

function w2(){const on=enabledTypes().length,q=OB.dq.toLowerCase(),grp=s=>DT.filter(d=>sevOf(d.n)===s&&(!q||d.name.toLowerCase().includes(q)));
 return`<div class="panel-h"><div><h2>Defects to detect · ${on} of 63</h2><p class="small muted">All 63 are on by default. Untick any you want this run to skip.</p></div>
 <div class="chips"><input class="in" id="dq" placeholder="Search defects" value="${esc(OB.dq)}" style="width:200px"><button class="btn sm" data-bk="all">All</button><button class="btn sm" data-bk="crit">Critical only</button><button class="btn sm" data-bk="none">None</button></div></div>
 <div class="panel-b grid" style="gap:18px">
 ${['Critical','Non-critical'].map(s=>{const g=grp(s);return g.length?`<div class="grid" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="chips">${chipSev(s)}<span class="small muted">${g.filter(d=>STATE.enabled[d.n]!==false).length} of ${g.length} on</span></span></div><div class="dgrp">${g.map(d=>{const en=STATE.enabled[d.n]!==false;return`<label class="dit ${en?'':'off'}"><input type="checkbox" class="cbx" data-dn="${d.n}" ${en?'checked':''}><span class="nm">${esc(d.name)}</span></label>`}).join('')}</div></div>`:''}).join('')}
 </div>${wfoot('Media','Run')}`}
function b2(){$('wiz').querySelectorAll('[data-dn]').forEach(c=>c.onchange=()=>{STATE.enabled[c.dataset.dn]=c.checked;save();renderWizard()});
  $('wiz').querySelectorAll('[data-bk]').forEach(b=>b.onclick=()=>{DT.forEach(d=>STATE.enabled[d.n]=b.dataset.bk==='all'||(b.dataset.bk==='crit'&&sevOf(d.n)==='Critical'));save();renderWizard()});
  $('dq').oninput=e=>{OB.dq=e.target.value;const p=e.target.selectionStart;renderWizard();$('dq').focus();$('dq').setSelectionRange(p,p)}}

function runCtlHTML(){const busy=busyRun(),fin=RUN&&RUN.tower===OB.tower&&RUN.status==='Completed';
 return busy?`<button class="btn primary" disabled>${RUN.status==='Awaiting Approval'?'Waiting for your approval':'Running '+esc(RUN.id)+'…'}</button>`:fin?`<button class="btn primary" id="wSee">See results →</button>`:RUN&&RUN.status==='Queued'?`<span class="chip st-Assigned">Queued for detection</span>`:`<button class="btn primary" id="go">${ic('play')} Run inspection</button>`}
function thCtl(){const R=RUN&&RUN.tower===OB.tower?RUN:null,locked=!R||S('detect',R).state!=='Pending',th=runTh(R),c=routeCounts(th),real=OB.tower===REAL;
 return`<div class="thctl"><label class="small" for="runTh"><b>Auto-approve at ≥</b></label><input class="in" type="number" id="runTh" min="50" max="99" step="1" value="${th}" ${locked?'disabled':''} style="width:74px"><span class="small">%</span>${real?`<span class="small muted" id="runThN">→ <b style="color:#B45309">${c.h}</b> to human review · <b style="color:var(--ok)">${c.a}</b> auto-approved</span>`:''}<span class="small muted">${R&&S('detect',R).state!=='Pending'?'Locked for this run':`This run only · default ${STATE.threshold}% from Defect configuration`}</span></div>`}
function w3(){return`<div class="panel-b">${pipeSection(`<div class="chips"><span class="small muted">${esc(OB.tower)} · ${RUN?RUN.frames.length:0} frames · ${enabledTypes().length} of 63 defects</span><span id="wizRunCtl">${runCtlHTML()}</span></div>`,['detect','localize','dreview','report']).replace('<div class="dp-k"',thCtl()+'<div class="dp-k"')}</div>${wfoot('Defects','')}`}
function b3(){bindDetail();const t=$('runTh');if(t)t.oninput=()=>{const v=Math.max(50,Math.min(99,Math.round(+t.value||0)));if(RUN&&RUN.tower===OB.tower){RUN.th=v}const c=routeCounts(v),n=$('runThN');if(n)n.innerHTML=`→ <b style="color:#B45309">${c.h}</b> to human review · <b style="color:var(--ok)">${c.a}</b> auto-approved`}}
$('main').addEventListener('click',e=>{if(e.target.closest('#go')&&location.hash==='#workflow')startRun();if(e.target.closest('#wSee')){OB.step=4;renderWizard();scrollTo(0,0)}});
function w4(){const isReal=OB.tower===REAL,fs=F.filter(f=>f.real&&enabled(f)),ok=fs.filter(confirmed),last=[...STATE.runs].reverse().find(r=>r.tower===OB.tower);
 if(!isReal)return`<div class="panel-h"><h2>Results for ${esc(OB.tower)}</h2></div><div class="panel-b"><div class="callout">${last?`Run ${esc(last.id)} · ${esc(last.found||last.status)}.`:'No run yet for this tower.'}</div></div>${wfoot('Run','')}`;
 return`<div class="panel-h"><div><h2>${fs.length} defect types found on L2-3/5</h2><p class="small muted">${last?`Run ${esc(last.id)} · ${fmtT(last.ended||last.started)}`:''}</p></div><div class="chips"><a class="btn" href="#review">Human review (${fs.filter(pending).length})</a><a class="btn primary" href="#results-L2-3-5">Open defect results</a></div></div>
 <div class="panel-b grid" style="gap:16px">${kpiRow([['Positions',fs.reduce((a,f)=>a+f.count,0),'detected on frames'],['Critical',fs.filter(f=>sev(f)==='Critical').length,'defect types','var(--crit)'],['Tickets opened',fs.filter(f=>f.auto||openish(f)).length,`auto-approved ≥ ${STATE.threshold}%`],['To human review',fs.filter(pending).length,'below the threshold','var(--primary)']])}

 <div class="thumbs">${ok.slice(0,12).map(f=>`<button class="thumb" data-open="${f.id}"><img src="${thm(f.dets[0].img)}" alt="" loading="lazy"><span class="cap"><span>${esc(f.label.split(' ').slice(0,3).join(' '))}</span><span>${f.conf}%</span></span></button>`).join('')}</div></div>${wfoot('Run','')}`}
function b4(){$('wiz').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openViewer(b.dataset.open,0))}

function histHTML(){return`<section class="panel" style="margin-top:20px"><div class="panel-h"><h2>Run history</h2></div><div class="tblwrap"><table><thead><tr><th>Run</th><th>Tower</th><th>Input</th><th class="num">Frames</th><th>Started</th><th>Status</th><th>Result</th></tr></thead><tbody>${[...STATE.runs].reverse().map(x=>`<tr><td class="mono">${x.id}</td><td>${Tid[x.tower]?towerLink(x.tower):esc(x.tower)}</td><td class="small" style="max-width:300px">${esc(x.source)}</td><td class="num">${x.frames||'—'}</td><td class="small tnum">${fmtT(x.started)}</td><td>${histChip(x)}</td><td class="small">${esc(x.found)}</td></tr>`).join('')}</tbody></table></div></section>`}
const histChip=x=>{const live=RUNS.some(r=>r.id===x.id&&!FINAL.includes(r.status)),st=x.status,stale=STALE_ST.includes(st)&&!live;const c=st==='Completed'?'st-Closed':st==='Failed'?'st-Open':st==='Cancelled'?'st-Rejected':st==='Awaiting Approval'?'st-Inprogress':st==='Running'?'st-Assigned':'st-Pendingreview';return`<span class="chip ${c}">${esc(st)}${stale?' · stale':''}</span>`};
setInterval(()=>{if(RUN&&RUN.stages.some(s=>s.state==='Processing')&&$('dpT')){const T=$('dpT'),sl=T.scrollLeft;T.innerHTML=trackHTML();T.scrollLeft=sl}},500);
/* fit the open image to the viewer so the whole frame is always visible */
function fitStage(){const st=document.querySelector('#modal:not([hidden]) .mimg .stage');if(!st)return;const im=st.querySelector('img');if(!im)return;
  const go=()=>{const W=st.clientWidth-16,H=st.clientHeight-16,r=Math.min(W/im.naturalWidth,H/im.naturalHeight);if(!isFinite(r)||r<=0)return;Object.assign(im.style,{width:Math.floor(im.naturalWidth*r)+'px',height:Math.floor(im.naturalHeight*r)+'px',maxWidth:'none',maxHeight:'none'})};
  if(im.complete&&im.naturalWidth)go();else im.addEventListener('load',go,{once:true})}
addEventListener('resize',fitStage);
new MutationObserver(()=>fitStage()).observe($('modal'),{childList:true,attributes:true,attributeFilter:['hidden']});
/* Reset Demo: clears everything saved in this browser and reloads a brand-new console */
(function(){const b=$('resetDemo');if(!b)return;let t=null;
  b.onclick=()=>{if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent='Click again to reset';clearTimeout(t);t=setTimeout(()=>{b.classList.remove('arm');b.textContent='Reset Demo'},3500);return}
    RUNS.forEach(r=>r.cancelled=true);try{localStorage.removeItem(SKEY)}catch(e){}b.textContent='Resetting…';location.hash='overview';location.reload()}})();
applyRules();route();
