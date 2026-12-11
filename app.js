/* Rakshak inspection console — data, state and shared UI helpers */
'use strict';
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261210);
const pick=a=>a[Math.floor(R()*a.length)];
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const day=864e5;
const TODAY=new Date('2026-12-10T12:00:00');
const fmt=d=>d?new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'—';
const fmtS=d=>d?new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'—';
const fmtT=d=>d?new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);

/* ---------- 63-defect taxonomy (first 21 are critical) ---------- */
const TAX=['Backfilling/levelling required','Conductor damage','Earthwire damaged','Insulator damaged','Mid-span joint issue for conductor','Mid-span joint issue for earthwire','OPGW continuation & jointing issue','OPGW damage','Sag mismatch (conductor)','Tower member bend/damaged','Tower members missing/shortage','Tree clearance issue','Sag mismatch (OPGW)','Sag mismatch (earthwire)','Bird dropping observed','Chimney condition','Insulator dusty/contamination','Jumper condition','Stub condition','Tower footing condition','Tower member hanging','ACD member/wire issue','Arcing horn issue','Barbed wire issue','Bird diverter issue','Copper bond issue','Corona/CC ring issue','Extra holes/hole mismatch','Grading ring issue','Nut/bolt/washer issues','Plates/signages issue (number/name plate)','Plates/signages issue (phase/pole/circuit plate)','Plates/signages issue (danger plate)','Spacer issue (rigid spacer cap and line spacer)','Split/cotter pin','Step bolt missing','Tack welding issue','Tack welding painting issue','Tower member corrosion','Counterpoise earthing','Bird nest','Coping condition','Permanent construction within ROW','Pollution area','Vibration damper','Water logging','OPGW hardware issue','Tower member galvanization defect','B&N/washers','Anchor shackle installation improper/missing','Bird guard missing','Clamp improper/missing','Clearance issue','Clipping improper','Conductor touching hardware fittings','Day/night marker missing','Mud accumulation','Step bolt bent/damaged','Wrong placement of tower member','Site-fabricated member','Wrong placement of tower cleat/plate','Yoke plate improper/missing','Earthwire hardware / shield wire earthing'];
const DT=TAX.map((name,i)=>({n:i+1,name,crit:i<21}));
const DTn=Object.fromEntries(DT.map(d=>[d.n,d]));

/* ---------- Tower L2-3/5: the 21 findings and their frames, from the Rakshak field report ---------- */
// det: each detection = [primary image, ...zoomed views]; pc: confidence printed on the frame
const REP=[
 {k:1,name:'Grading ring missing',cat:'Stringing',count:5,band:'MEDIUM',conf:87,tax:29,remark:'Five positions per the site sheet: two confirmed in imagery on two views each, three to confirm on site.',det:[[55],[56],[57],[58],[59]],pc:{56:87}},
 {k:2,name:'Bird guard missing',cat:'Stringing',count:6,band:'HIGH',conf:91,tax:51,remark:'No guard at any of the six crossarm tips, both models agree at each.',det:[[60],[61],[62],[63],[64],[65]],pc:{60:91}},
 {k:3,name:'Danger Plate missing',cat:'Stringing',count:1,band:'MEDIUM',conf:78,tax:33,remark:'Mounting zone bare on the imaged face. One frame.',det:[[66]],pc:{66:78}},
 {k:4,name:'Galvanization defects',cat:'Erection',count:238,band:'HIGH',conf:93,tax:48,remark:'238 rusted nuts: 38 close up, 96 on six splice plates, and 104 fasteners in 23 joints on frame 0050.',det:[[67,68,69],[70,71,72,73,74],[75],[76,77]],pc:{67:93,74:71}},
 {k:5,name:'Tack welding Painting balance',cat:'Stringing',count:86,band:'HIGH',conf:94,tax:37,remark:'86 rusted nuts in 15 joints on frame 0042.',det:[[78,79]],pc:{}},
 {k:6,name:'Circuit plate missing',cat:'Erection',count:2,band:'MEDIUM',conf:84,tax:32,remark:'No circuit plate on the left or right leg of the front face, frame 0052.',det:[[80,82],[81,83]],pc:{81:84}},
 {k:7,name:'Tension clamp, U Clamp Suspension Clamp improper installation/missing',cat:'Stringing',count:3,band:'MEDIUM',conf:74,tax:52,remark:'Three clamp fastener positions on close circuit 2 frames: a missing clevis nut, a single nut on a U-bolt leg, and an unseated keeper nut.',det:[[84],[85],[86]],pc:{84:74,86:68}},
 {k:8,name:'Tightening of bolts',cat:'Erection',count:3,band:'MEDIUM',conf:75,tax:30,remark:'Three nut positions on one inspector-marked link assembly.',det:[[87]],pc:{87:75}},
 {k:9,name:'Bend/Damaged tower member',cat:'Erection',count:4,band:'MEDIUM',conf:86,tax:10,remark:'Four bent bracing members at the waist, frames 0104, 0048, 0099 and 0050.',det:[[88,89],[90,91],[92],[93]],pc:{88:86,90:84,93:76}},
 {k:10,name:'Copper bond improper installation/missing',cat:'Stringing',count:1,band:'LOW',conf:68,tax:26,remark:'One footing, frame 0019. Marked on review; needs a close view of the stub. Same footing as the mud accumulation finding.',det:[[94,95]],pc:{94:68}},
 {k:11,name:'ACD wire missing',cat:'Stringing',count:1,band:'MEDIUM',conf:80,tax:22,remark:'Logged once. Requirement at this position to be confirmed with AESL.',det:[[96]],pc:{96:80}},
 {k:12,name:'CC Ring improper installation/missing',cat:'Stringing',count:6,band:'MEDIUM',conf:86,tax:27,remark:'No ring at the tower end of any of the six strings. Matches the site count of six.',det:[[97],[98],[99],[100],[101],[102]],pc:{97:86}},
 {k:13,name:'Grading ring damage',cat:'Stringing',count:6,band:'MEDIUM',conf:84,tax:29,remark:'One deformed ring at LOW. Six marked positions at MEDIUM, not resolvable.',det:[[103],[104],[105]],pc:{103:84,104:84}},
 {k:14,name:'Shield wire earthing',cat:'Stringing',count:1,band:'MEDIUM',conf:87,tax:63,remark:'Clamp and shackle present, no earthing bond at the peak. Both models agree on a native crop.',det:[[106,107]],pc:{106:87}},
 {k:15,name:'Number plate missing',cat:'Erection',count:1,band:'MEDIUM',conf:89,tax:31,remark:'Mounting zone bare on the imaged face, both models agree. Same leg as the danger plate.',det:[[108,109]],pc:{108:89}},
 {k:16,name:'Phase plate missing',cat:'Stringing',count:6,band:'HIGH',conf:91,tax:32,remark:'No phase plate on any of the six crossarms, both models agree at each.',det:[[110],[111],[112],[113],[114],[115]],pc:{115:91}},
 {k:17,name:'Tack welding Painting Issue',cat:'Stringing',count:6,band:'HIGH',conf:96,tax:38,remark:'Six bolt groups on frame 0050. Boxes without nuts or bolts removed.',det:[[116,117,118]],pc:{116:96}},
 {k:18,name:'Arching Horn improper installation/missing',cat:'Stringing',count:10,band:'HIGH',conf:91,tax:23,remark:'Horn arms absent at all six string tops, one horn clamp bolt without a nut, three horn bolts without a check nut.',det:[[119],[120],[121],[122],[123],[124],[125],[126],[127],[128]],pc:{119:86,124:86,125:91,126:91}},
 {k:19,name:'Miscellaneous (Mud Accumulation)',cat:'Erection',count:1,band:'HIGH',conf:92,tax:57,remark:'Loose stone heaped over the coping at one leg footing. Same footing as the copper bond finding.',det:[[129]],pc:{129:92}},
 {k:20,name:'Barbed wire missing',cat:'Erection',count:1,band:'MEDIUM',conf:89,tax:24,remark:'No barbed strands at the anti-climbing zone, both models agree. Same leg as the ACD finding.',det:[[130,131]],pc:{130:89}},
 {k:21,name:'Grading ring improper installation',cat:'Stringing',count:7,band:'MEDIUM',conf:87,tax:29,remark:'One bunched joint ring pair, four joint rings not fitted true on one string, and two conductor-end ring assemblies.',det:[[132],[133],[134],[135]],pc:{133:87,134:85,135:85}},
];
const REAL='L2-3/5';
const img=i=>`img/f${i}.jpg`, thm=i=>`img/t${i}.jpg`;

/* ---------- network ---------- */
const VISITS=[{n:1,label:'Visit 1',date:new Date('2026-02-02')},{n:2,label:'Visit 2',date:new Date('2026-04-20')},{n:3,label:'Visit 3',date:new Date('2026-06-29')},{n:4,label:'Visit 4',date:new Date('2026-08-31')}];
const CUR=4, CV=VISITS[CUR-1];
const TOWNS=[['Bhuj',23.25,69.67],['Halvad',23.02,71.18],['Morbi',22.82,70.84],['Rajkot',22.30,70.80],['Ahmedabad',23.02,72.57],['Jamnagar',22.47,70.06],['Mundra',22.84,69.72],['Gandhidham',23.08,70.13],['Surendranagar',22.73,71.64],['Palanpur',24.17,72.43],['Viramgam',23.12,72.03],['Radhanpur',23.83,71.60]];
const LINES=[
 {id:'L2',name:'L2 · 400 kV · Halvad',kv:400,a:[23.02,71.18],b:[22.82,70.84],stage:'Under construction'},
 {id:'L4',name:'L4 · 765 kV',kv:765,a:[23.25,69.67],b:[23.40,70.60],stage:'Operational'},
 {id:'L7',name:'L7 · 400 kV',kv:400,a:[22.84,69.72],b:[23.08,70.13],stage:'Operational'},
 {id:'L9',name:'L9 · 765 kV',kv:765,a:[23.40,70.60],b:[24.17,71.80],stage:'Operational'},
 {id:'L11',name:'L11 · 220 kV',kv:220,a:[22.82,70.84],b:[22.30,70.80],stage:'Operational'},
 {id:'L14',name:'L14 · 400 kV',kv:400,a:[23.02,71.18],b:[23.12,72.03],stage:'Under construction'},
];
const lineOf=id=>LINES.find(l=>l.id===id);
const CREWS=['Field crew 01','Field crew 02','Field crew 03','Field crew 04','Line engineer · L2','Line engineer · L4','Stringing contractor (EPC)','Erection contractor (EPC)'];
const REVIEWERS=['SME · Transmission QC','SME · Stringing','SME · Erection'];
const REJECT_KINDS=['False positive: no defect present','Wrong defect type','Box on the wrong component','Image too blurred to judge','Duplicate of another detection'];
const TYPES=['Suspension (DA)','Tension (DB)','Angle (DC)','Dead end (DD)'];

const TOWERS=[];
LINES.forEach(L=>{for(let i=1;i<=8;i++){
  const t=(i-.5)/8, j=(R()-.5)*.03, id=`${L.id}-${i}/5`;
  TOWERS.push({id,slug:id.replace('/','-'),line:L.id,lat:L.a[0]+(L.b[0]-L.a[0])*t+j,lng:L.a[1]+(L.b[1]-L.a[1])*t+j,
    type:pick(TYPES),height:ri(L.kv===765?52:38,L.kv===765?68:52),stage:L.stage,circuit:'Double',span:ri(320,420)});
}});
const Tid=Object.fromEntries(TOWERS.map(t=>[t.id,t]));
const Tslug=Object.fromEntries(TOWERS.map(t=>[t.slug,t]));
Tid[REAL].lat=23.012;Tid[REAL].lng=71.172;Tid[REAL].type='Suspension (DA)';

/* ---------- persisted demo state ---------- */
const SKEY='rakshak-console-v4'; // fresh start: earlier saved demo data is cleared
try{['rakshak-console-v1','rakshak-console-v2','rakshak-console-v3'].forEach(k=>localStorage.removeItem(k))}catch(e){}
const DEFAULT_STATE=()=>({threshold:87,autoOn:true,enabled:Object.fromEntries(DT.map(d=>[d.n,true])),sev:{},dec:{},fb:[],fix:{},
  onb:[{id:REAL,name:'Halvad L2 location 3/5',number:REAL,line:'L2',repo:'Teams · Sumanth Kumar · L2-3_5-20260831T074035Z-1-001.zip',media:'Stills + orbit video',added:'2026-12-08T10:12:00'}],
  runs:[{id:'R-0412',tower:REAL,source:'Repository · 268 stills (125 visual, 143 thermal), 4 orbit videos',started:'2026-12-08T10:20:00',ended:'2026-12-08T10:41:00',status:'Completed',found:'21 defect types · 395 positions',defects:63}],
  retrains:[],
  up:null});
let STATE;
try{STATE=Object.assign(DEFAULT_STATE(),JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){STATE=DEFAULT_STATE()}
if(STATE.onbReset1===undefined){STATE.onbReset1=true;STATE.thSet87=true}
function save(){try{localStorage.setItem(SKEY,JSON.stringify({...STATE,fix:{}}))}catch(e){}}
// one-time cleanup: keep only L2-3/5 as an onboarded tower, drop runs for towers added earlier
if(!STATE.onbReset1){STATE.onb=(STATE.onb||[]).filter(o=>o.id===REAL);if(!STATE.onb.length)STATE.onb=DEFAULT_STATE().onb;STATE.runs=(STATE.runs||[]).filter(r=>r.tower===REAL);STATE.onbReset1=true;save()}
if(!STATE.thSet87){STATE.threshold=87;STATE.thSet87=true;save()}
const sevOf=n=>STATE.sev[n]||(DTn[n].crit?'Critical':'Non-critical');

/* ---------- findings: one per defect type per tower per visit ---------- */
const F=[];let seq=1000;
const GROW={39:1,48:1,38:1,49:1,30:1};
TOWERS.forEach(T=>{
  let prev=new Set();
  VISITS.forEach(V=>{
    const curSet=new Set();
    if(T.id===REAL&&V.n===CUR){
      REP.forEach(r=>{
        F.push({id:'RK-'+(5100+r.k),tower:REAL,line:'L2',visit:CUR,type:r.tax,label:r.name,cat:r.cat,count:r.count,band:r.band,conf:r.conf,remark:r.remark,
          real:true,k:r.k,dets:r.det.map((d,i)=>({id:'D'+d[0],img:d[0],zooms:d.slice(1),conf:r.pc[d[0]]||null,n:i+1})),
          status:'Open',auto:false,assignee:null,opened:new Date('2026-12-08T10:41:00'),due:null,closed:null,started:null,review:null,repeat:prev.has(r.tax)});
      });
      return;
    }
    DT.forEach(D=>{
      let p=D.crit?.03:.06; if(GROW[D.n])p=.1+.05*V.n; if(prev.has(D.n))p=Math.min(.85,p*2.2);
      if(R()>p)return;
      const count=GROW[D.n]?ri(4,60):ri(1,6), band=R()<.42?'HIGH':R()<.86?'MEDIUM':'LOW';
      const conf=band==='HIGH'?ri(90,97):band==='MEDIUM'?ri(70,89):ri(65,69);
      const opened=new Date(V.date.getTime()+ri(2,5)*day), sv=D.crit?'Critical':'Non-critical';
      let status,assignee=null,closed=null,started=null,review=null;
      const low=conf<80;
      if(low&&R()<.27){status='Rejected';review={decision:'Rejected',by:pick(REVIEWERS),reason:pick(REJECT_KINDS),at:new Date(opened.getTime()+ri(1,3)*day)}}
      else{
        if(low)review={decision:'Confirmed',by:pick(REVIEWERS),reason:'',at:new Date(opened.getTime()+ri(1,2)*day)};
        const r=R(), closeP=V.n<CUR?.88:.6;
        if(r<closeP){status='Closed';assignee=pick(CREWS);closed=new Date(opened.getTime()+ri(2,(sv==='Critical'?9:34))*day)}
        else{status=pick(['Open','Assigned','In progress']);if(status!=='Open')assignee=pick(CREWS);if(status==='In progress')started=new Date(opened.getTime()+ri(2,6)*day)}
      }
      if(V.n===CUR&&low&&status!=='Rejected'&&R()<.45){status='Pending review';review=null;assignee=null;closed=null;started=null}
      F.push({id:'RK-'+V.n+(seq++),tower:T.id,line:T.line,visit:V.n,type:D.n,label:D.name,count,band,conf,remark:'',real:false,dets:[],
        status,auto:!low,assignee,opened,due:null,closed,started,review,repeat:prev.has(D.n)});
      if(status!=='Rejected')curSet.add(D.n);
    });
    prev=curSet;
  });
});
const Fid=Object.fromEntries(F.map(f=>[f.id,f]));
F.forEach(f=>{let n=1;for(let v=f.visit-1;v>=1;v--){if(F.some(g=>g.tower===f.tower&&g.type===f.type&&g.visit===v&&g.status!=='Rejected'))n++;else break}f.streak=n});

/* ---------- rules ---------- */
const SLA={Critical:7,'Non-critical':30};
const sev=f=>sevOf(f.type);
function dueOf(f){return new Date(new Date(f.opened).getTime()+SLA[sev(f)]*day)}
const openish=f=>['Open','Assigned','In progress'].includes(f.status);
const pending=f=>f.status==='Pending review';
const confirmed=f=>f.status!=='Rejected'&&f.status!=='Pending review';
const overdue=f=>openish(f)&&dueOf(f)<TODAY;
const enabled=f=>STATE.enabled[f.type]!==false;
const cur=()=>F.filter(f=>f.visit===CUR&&enabled(f));
const sevOrder={Critical:0,'Non-critical':1};

// apply saved human decisions to L2-3/5 and the confidence rule to undecided current findings
function decOf(det){return STATE.dec[det.id]||null}
function applyRules(){
  F.filter(f=>f.real).forEach(f=>{
    const ov=STATE.L?.[f.id]; if(ov)Object.assign(f,ov,{opened:new Date(ov.opened||f.opened),closed:ov.closed?new Date(ov.closed):null,started:ov.started?new Date(ov.started):null});
    const ds=f.dets.map(decOf);
    const anyC=ds.some(d=>d&&d.d==='confirmed'), allR=ds.length&&ds.every(d=>d&&d.d==='rejected');
    if(allR){f.status='Rejected';f.human=true;f.auto=false;return}
    if(anyC){f.human=true;f.auto=false;if(f.status==='Pending review'||f.status==='Rejected')f.status='Open';return}
    f.human=false;
    if(['Assigned','In progress','Closed'].includes(f.status))return;
    if(STATE.autoOn&&f.conf>=STATE.threshold){f.status='Open';f.auto=true}else{f.status='Pending review';f.auto=false}
  });
  F.filter(f=>!f.real&&f.visit===CUR&&!f.review&&(f.status==='Open'||f.status==='Pending review')&&!f.assignee).forEach(f=>{
    if(STATE.autoOn&&f.conf>=STATE.threshold){f.status='Open';f.auto=true}else{f.status='Pending review';f.auto=false}
  });
}
function persistReal(f){STATE.L=STATE.L||{};STATE.L[f.id]={status:f.status,assignee:f.assignee,started:f.started,closed:f.closed,note:f.note||'',opened:f.opened};save()}

/* ---------- small UI helpers ---------- */
const chipSev=s=>`<span class="chip sev-${s}">${s}</span>`;
const chipSt=s=>`<span class="chip st-${s.replace(' ','')}">${s}</span>`;
const bandEl=f=>`<span class="band ${f.band}">${f.band} · ${f.conf}%</span>`;
const towerLink=id=>`<a href="#tower-${Tid[id].slug}">${esc(id)}</a>`;
function towerOpen(id){return cur().filter(f=>f.tower===id&&openish(f))}
function towerColor(id){const o=towerOpen(id);if(o.some(f=>sev(f)==='Critical'))return'var(--crit)';if(o.length)return'var(--warn)';return'var(--ok)'}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,2600)}
function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
const onboarded=()=>STATE.onb.map(o=>o.id);
const isOnb=id=>onboarded().includes(id);

/* ---------- geographic map: Natural Earth 1:10m coastline and border, Gujarat ---------- */
// basemap: 'sat' = Sentinel-2 cloudless 2016 mosaic (EOX, CC BY 4.0) pre-rendered to img/sat.jpg on the same lat/long extent as GEO; 'map' = vector outline
let BASEMAP=(()=>{try{return localStorage.getItem('rakshak-basemap')||'sat'}catch(e){return'sat'}})();
const SAT_CSS=`<style>.geo.sat .pk,.geo.sat .in{fill:none;stroke:rgba(255,255,255,.5);stroke-width:1}.geo.sat .grat{stroke:rgba(255,255,255,.16)}.geo.sat .gl{fill:#E2E8F0}.geo.sat .town{fill:#fff!important;stroke:rgba(2,6,23,.8)!important}.geo.sat .tdot{fill:#fff}.geo.sat .ln{stroke:rgba(255,255,255,.8)}.geo.sat .ln.hl{stroke:#5A8FF5}.geo.sat .hit{fill:#9EC2FF!important;stroke:rgba(2,6,23,.85)!important}.geo.sat .attr{fill:rgba(255,255,255,.85);font-size:10px;paint-order:stroke;stroke:rgba(2,6,23,.7);stroke-width:3px}</style>`;
function geoXY(lat,lng){const g=GEO;return[(lng-g.L0)*g.c*g.k,(g.B1-lat)*g.k]}
function geoMap({hlLine=null,focus=null}={}){
  const g=GEO,sat=BASEMAP==='sat';let s=`<svg class="geo${sat?' sat':''}" data-hl="${hlLine||''}" data-focus="${focus||''}" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="${sat?'Satellite map':'Map'} of transmission lines and towers in western Gujarat">`;
  s+=`<style>.geo .ln,.geo .grat,.geo .pk,.geo .in{vector-effect:non-scaling-stroke}.geo.zin .gl{display:none}</style>`;
  if(sat)s+=SAT_CSS+`<image href="img/sat.jpg" x="0" y="0" width="${g.W}" height="${g.H}" preserveAspectRatio="none"/><g class="hd"></g>`;
  s+=`<path class="pk" d="${g.paths.Pakistan}"/><path class="in" d="${g.paths.India}"/>`;
  for(let lo=69;lo<=73;lo++){const[x]=geoXY(0,lo);s+=`<line class="grat" x1="${x}" y1="0" x2="${x}" y2="${g.H}"/><text class="gl" x="${x+4}" y="${g.H-8}">${lo}°E</text>`}
  for(let la=21;la<=24;la++){const[,y]=geoXY(la,0);s+=`<line class="grat" x1="0" y1="${y}" x2="${g.W}" y2="${y}"/><text class="gl" x="6" y="${y-4}">${la}°N</text>`}
  LINES.forEach(L=>{const[a,b]=geoXY(...L.a),[c,d]=geoXY(...L.b);s+=`<line class="ln ${hlLine===L.id?'hl':''}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`});
  TOWNS.forEach(([n,la,lo])=>{const[x,y]=geoXY(la,lo);s+=`<g data-ax="${x}" data-ay="${y}"><circle class="tdot" cx="${x}" cy="${y}" r="2.5" fill="var(--muted-fg)"/><text class="town" x="${x+6}" y="${y-5}" style="paint-order:stroke;stroke:var(--land);stroke-width:3px">${n}</text></g>`});
  let hi='';
  TOWERS.forEach(T=>{if(hlLine&&T.line!==hlLine)return;const[x,y]=geoXY(T.lat,T.lng),on=isOnb(T.id);
    s+=`<a href="#tower-${T.slug}" class="twr"><title>${T.id} · ${towerOpen(T.id).length} open${on?' · onboarded':''}</title><rect x="${x-5}" y="${y-5}" width="10" height="10" fill="${towerColor(T.id)}" stroke="var(--bg)" stroke-width="1.5" data-ax="${x}" data-ay="${y}" data-t="rotate(45 ${x} ${y})" transform="rotate(45 ${x} ${y})"/></a>`;
    if(T.id===REAL||T.id===focus)hi+=`<g data-ax="${x}" data-ay="${y}"><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--primary)" stroke-width="2"/><text class="hit" x="${x+16}" y="${y+18}" style="fill:var(--primary);font-weight:600;font-size:12px;paint-order:stroke;stroke:var(--land);stroke-width:4px">${T.id}</text></g>`});
  return s+hi+`</svg>`;
}
const bmBtn=(v,l)=>`<button type="button" data-bm="${v}" aria-pressed="${BASEMAP===v}" style="border:0;padding:4px 10px;font-size:12px;cursor:pointer;${BASEMAP===v?'background:var(--fg);color:var(--bg)':'background:transparent;color:inherit'}">${l}</button>`;
const legend={toString(){return`<div class="legend"><span><i style="background:var(--crit);transform:rotate(45deg)"></i>Critical open</span><span><i style="background:var(--warn);transform:rotate(45deg)"></i>Non-critical open</span><span><i style="background:var(--ok);transform:rotate(45deg)"></i>All closed</span><span class="bmt" role="group" aria-label="Basemap" style="display:inline-flex;border:1px solid var(--border)">${bmBtn('sat','Satellite')}${bmBtn('map','Map')}</span></div>`}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bm]');if(!b)return;BASEMAP=b.dataset.bm;try{localStorage.setItem('rakshak-basemap',BASEMAP)}catch(err){}
  document.querySelectorAll('svg.geo').forEach(s=>{(s.closest('.geowrap')||s).outerHTML=geoMap({hlLine:s.dataset.hl||null,focus:s.dataset.focus||null})});
  document.querySelectorAll('.bmt').forEach(t=>{t.outerHTML=`<span class="bmt" role="group" aria-label="Basemap" style="display:inline-flex;border:1px solid var(--border)">${bmBtn('sat','Satellite')}${bmBtn('map','Map')}</span>`})});

/* ---------- map pan & zoom: wheel/pinch to zoom, drag to pan; detail tiles (img/hd, Sentinel-2 at ~75 m) load past 1.6x ---------- */
const HD={x0:195.5556,y0:57.7694,s:8,W:4978,H:3774,t:512,cols:10,rows:8},PZMAX=10,MAPV={};
const pzKey=s=>(s.dataset.hl||'')+'|'+(s.dataset.focus||'');
function pzZoom(s,f,ux,uy){const g=GEO,v=s._v,nw=Math.min(g.W,Math.max(g.W/PZMAX,v.w/f)),r=nw/v.w;v.x=ux-(ux-v.x)*r;v.y=uy-(uy-v.y)*r;v.w=nw;pzSet(s)}
function pzSet(s){const g=GEO,v=s._v,h=v.w*g.H/g.W;v.x=Math.max(0,Math.min(g.W-v.w,v.x));v.y=Math.max(0,Math.min(g.H-h,v.y));
  s.setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${h}`);const z=g.W/v.w,k=1/z;MAPV[pzKey(s)]={...v};
  s.querySelectorAll('[data-ax]').forEach(e=>{const ax=e.dataset.ax,ay=e.dataset.ay;e.setAttribute('transform',`translate(${ax} ${ay}) scale(${k}) translate(${-ax} ${-ay}) ${e.dataset.t||''}`)});
  s.classList.toggle('zin',z>1.4);
  const zl=s.parentNode&&s.parentNode.querySelector('.pzz');if(zl)zl.textContent=z<1.05?'Scroll or pinch to zoom · drag to pan':`${z.toFixed(1)}×`;
  if(s.classList.contains('sat')&&z>=1.6)pzTiles(s,v,h)}
function pzTiles(s,v,h){const G=s.querySelector('g.hd');if(!G)return;const T=HD.t/HD.s;
  const c0=Math.max(0,Math.floor((v.x-HD.x0)/T)),c1=Math.min(HD.cols-1,Math.floor((v.x+v.w-HD.x0)/T)),r0=Math.max(0,Math.floor((v.y-HD.y0)/T)),r1=Math.min(HD.rows-1,Math.floor((v.y+h-HD.y0)/T));
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const id=r+'_'+c;if(G.querySelector(`[data-id="${id}"]`))continue;
    const im=document.createElementNS('http://www.w3.org/2000/svg','image');im.setAttribute('data-id',id);im.setAttribute('href',`img/hd/${id}.jpg`);
    im.setAttribute('x',HD.x0+c*T);im.setAttribute('y',HD.y0+r*T);im.setAttribute('width',Math.min(HD.t,HD.W-c*HD.t)/HD.s+.05);im.setAttribute('height',Math.min(HD.t,HD.H-r*HD.t)/HD.s+.05);im.setAttribute('preserveAspectRatio','none');G.appendChild(im)}}
function pzInit(s){s.dataset.pz='1';const g=GEO,sat=s.classList.contains('sat');
  const w=document.createElement('div');w.className='geowrap';w.style.cssText='position:relative;overflow:hidden';s.parentNode.insertBefore(w,s);w.appendChild(s);
  s.style.cssText+='display:block;width:100%;height:auto;cursor:grab;touch-action:none;user-select:none';
  const tx=sat?'color:#fff;text-shadow:0 0 3px #000':'color:var(--muted-fg)';
  w.insertAdjacentHTML('beforeend',`<div style="position:absolute;top:8px;left:8px;display:grid;gap:4px">${['+','−','⟲'].map((t,i)=>`<button type="button" data-zb="${i}" aria-label="${['Zoom in','Zoom out','Reset view'][i]}" title="${['Zoom in','Zoom out','Reset view'][i]}" style="width:32px;height:32px;border:1px solid var(--border);background:var(--card);color:var(--fg);cursor:pointer;font-size:16px;line-height:1;padding:0">${t}</button>`).join('')}</div><div class="pzz" style="position:absolute;top:12px;left:48px;font-size:11px;pointer-events:none;${tx}"></div>${sat?`<div style="position:absolute;right:6px;bottom:4px;font-size:10px;pointer-events:none;${tx}">Sentinel-2 cloudless 2016 by EOX · contains modified Copernicus Sentinel data</div>`:''}`);
  s._v=MAPV[pzKey(s)]?{...MAPV[pzKey(s)]}:{x:0,y:0,w:g.W};
  const toU=(cx,cy)=>{const p=new DOMPoint(cx,cy).matrixTransform(s.getScreenCTM().inverse());return[p.x,p.y]};
  const P=new Map();let drag=false,st=null;
  s.addEventListener('pointerdown',e=>{if(e.button)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1){st={x:e.clientX,y:e.clientY};drag=false}});
  s.addEventListener('pointermove',e=>{const pr=P.get(e.pointerId);if(!pr)return;
    if(P.size===1){if(!drag&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>4){drag=true;try{s.setPointerCapture(e.pointerId)}catch(_){}s.style.cursor='grabbing'}
      if(drag){const u=s._v.w/s.getBoundingClientRect().width;s._v.x-=(e.clientX-pr.x)*u;s._v.y-=(e.clientY-pr.y)*u;pzSet(s)}}
    else if(P.size===2){drag=true;const oid=[...P.keys()].find(k=>k!==e.pointerId),o=P.get(oid),d0=Math.hypot(pr.x-o.x,pr.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);
      if(d0>0){const[ux,uy]=toU((e.clientX+o.x)/2,(e.clientY+o.y)/2);pzZoom(s,d1/d0,ux,uy)}}
    P.set(e.pointerId,{x:e.clientX,y:e.clientY})});
  const end=e=>{P.delete(e.pointerId);if(!P.size)s.style.cursor='grab'};
  s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end);
  s.addEventListener('click',e=>{if(drag){e.preventDefault();e.stopPropagation();drag=false}},true);
  s.addEventListener('wheel',e=>{e.preventDefault();const[ux,uy]=toU(e.clientX,e.clientY);pzZoom(s,Math.exp(-e.deltaY*(e.deltaMode?.05:.0022)),ux,uy)},{passive:false});
  s.addEventListener('dblclick',e=>{e.preventDefault();const[ux,uy]=toU(e.clientX,e.clientY);pzZoom(s,2,ux,uy)});
  w.querySelectorAll('[data-zb]').forEach(b=>b.onclick=()=>{const v=s._v,h=v.w*g.H/g.W;if(b.dataset.zb==='2'){s._v={x:0,y:0,w:g.W};pzSet(s)}else pzZoom(s,b.dataset.zb==='0'?2:.5,v.x+v.w/2,v.y+h/2)});
  pzSet(s)}
const pzScan=()=>document.querySelectorAll('svg.geo:not([data-pz])').forEach(s=>{try{pzInit(s)}catch(err){}});
const pzObs=new MutationObserver(pzScan);pzObs.observe(document.body,{childList:true,subtree:true});pzScan();

/* ---------- image viewer with per-image human review ---------- */
let MV=null; // {fid, di, zi}
function openViewer(fid,di=0){MV={fid,di,zi:0,draw:false,pend:null};renderViewer();$('modal').hidden=false;document.body.style.overflow='hidden'}
function closeViewer(){$('modal').hidden=true;document.body.style.overflow='';MV=null;route()}
function renderViewer(){
  const f=Fid[MV.fid],d=f.dets[MV.di],views=[d.img,...d.zooms],cv=views[MV.zi]||d.img,dec=decOf(d),D=DTn[f.type];
  const log=STATE.fb.filter(x=>x.det===d.id).concat(dec?[]:[]);
  $('modal').innerHTML=`<div class="mbox" role="dialog" aria-label="Detection ${d.n} of ${f.dets.length}">
   <div class="mimg"><div class="stage"><div class="bwrap${MV.draw?' drawing':''}" id="bwrap"><img id="vimg" src="${img(cv)}" alt="${esc(f.label)}, detection ${d.n}" draggable="false">${boxesOn(cv).map(b=>boxDiv(b,'ubox')).join('')}${MV.pend?boxDiv(MV.pend,'ubox pend'):''}</div>${MV.draw&&!MV.pend?'<div class="drawhint">Drag on the image to draw the correct box</div>':''}</div>
    ${views.length>1?`<div class="zooms">${views.map((v,i)=>`<button data-z="${i}" class="${i===MV.zi?'on':''}" aria-label="${i?'Zoomed view '+i:'Full frame'}"><img src="${thm(v)}" alt=""></button>`).join('')}</div>`:''}</div>
   <div class="mside"><div class="mh"><div><div class="label">${f.id} · Detection ${d.n} of ${f.dets.length}</div><h3 style="margin-top:4px">${esc(f.label)}</h3><div class="small muted" style="margin-top:2px">Taxonomy: ${esc(D.name)}</div></div><button class="x" id="mx" aria-label="Close">×</button></div>
    <div class="mb">
     <div class="chips">${chipSev(sev(f))}${chipSt(f.status)}<span class="band ${f.band}">${d.conf?d.conf+'% on this frame':f.band+' · '+f.conf+'%'}</span>${f.auto?'<span class="tag auto">Auto-approved</span>':''}</div>
     <p class="small">${esc(f.remark)}</p>
     <div class="grid" style="gap:8px"><span class="label">Your decision on this image</span>
      ${dec?`<div class="callout" style="border-left-color:${dec.d==='confirmed'?'var(--ok)':'var(--crit)'}"><b>${dec.d==='confirmed'?'Confirmed':'Rejected'}</b> by ${esc(dec.by)} · ${fmtT(dec.at)}${dec.reason?`<br><span class="small">${esc(dec.kind)}: ${esc(dec.reason)}</span>`:''}</div><button class="btn sm" id="undo">Undo decision</button>`
      :`<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ok" id="cf">Confirm defect</button><button class="btn danger" id="rjOpen">Reject</button></div>
       <div class="form" id="rjForm" hidden><label class="field"><span class="label">What is wrong</span><select class="in" id="rjKind">${REJECT_KINDS.map(k=>`<option>${esc(k)}</option>`).join('')}</select></label>
        <label class="field"><span class="label">Reason (logged for retraining)</span><textarea class="in" id="rjWhy" placeholder="e.g. Ring is present; seen edge-on from this angle"></textarea></label>
        <div class="row"><button class="btn danger" id="rj">Reject with reason</button><button class="btn sm" id="rjCancel">Cancel</button></div></div>`}
     </div>
     <div class="grid" style="gap:8px"><span class="label">Bounding box</span>
      ${MV.pend?`<div class="form callout" style="border-left-color:var(--ok)"><b>New box drawn</b><span class="small mono">x ${(MV.pend.x*100).toFixed(1)}% · y ${(MV.pend.y*100).toFixed(1)}% · ${(MV.pend.w*100).toFixed(1)}% × ${(MV.pend.h*100).toFixed(1)}%</span>
        <label class="field"><span class="label">Defect in this box</span><select class="in" id="bxType">${DT.map(x=>`<option value="${x.n}" ${x.n===f.type?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="switch small"><input type="checkbox" id="bxWrong" checked><span>The model's box is wrong</span></label>
        <textarea class="in" id="bxNote" placeholder="Optional note, e.g. defect is on the lower clamp, not the yoke"></textarea>
        <div class="row" style="display:flex;gap:8px"><button class="btn ok sm" id="bxSave">Save box and send to RL loop</button><button class="btn sm" id="bxDiscard">Discard</button></div></div>`
      :`<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm${MV.draw?' primary':''}" id="bxDraw">${MV.draw?'Drawing… click to cancel':'Draw corrected box'}</button></div>
        ${boxesOn(cv).length?`<div class="log">${boxesOn(cv).map(b=>`<div class="c" style="display:flex;justify-content:space-between;gap:8px"><span><b>${esc(DTn[b.type].name)}</b><br><span class="small muted">${fmtT(b.at)}${b.note?' · '+esc(b.note):''}</span></span><button class="x" style="width:26px;height:26px;font-size:14px" data-bxdel="${b.id}" aria-label="Delete box">×</button></div>`).join('')}</div>`:`<span class="small muted">If the model's box is in the wrong place, draw the correct one. It is saved on this image and sent to the RL loop.</span>`}`}
     </div>
     <details><summary class="small" style="cursor:pointer">Report a defect the model missed on this image</summary>
      <div class="form" style="margin-top:10px"><select class="in" id="msType">${DT.map(x=>`<option value="${x.n}">${esc(x.name)}</option>`).join('')}</select>
      <textarea class="in" id="msWhy" placeholder="Where on the image, and what you see"></textarea><button class="btn sm" id="ms">Log missed defect</button></div></details>
     ${log.length?`<div class="grid" style="gap:6px"><span class="label">Feedback logged on this image</span><div class="log">${log.map(x=>`<div class="${x.kind==='Confirmed'?'c':'r'}"><b>${esc(x.kind)}</b> · ${fmtT(x.at)}<br>${esc(x.reason||'')}</div>`).join('')}</div></div>`:''}
    </div>
    <div class="mf"><button class="btn sm" id="pv" ${MV.di===0?'disabled':''}>← Previous</button><a class="btn sm" href="#ticket-${f.id}" id="tk">Open ticket</a><button class="btn sm" id="nx" ${MV.di===f.dets.length-1?'disabled':''}>Next →</button></div>
   </div></div>`;
  const m=$('modal');
  m.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{MV.zi=+b.dataset.z;MV.draw=false;MV.pend=null;renderViewer()});
  $('mx').onclick=closeViewer;
  $('pv').onclick=()=>{MV.di--;MV.zi=0;MV.draw=false;MV.pend=null;renderViewer()};$('nx').onclick=()=>{MV.di++;MV.zi=0;MV.draw=false;MV.pend=null;renderViewer()};
  $('tk').onclick=()=>{$('modal').hidden=true;document.body.style.overflow='';MV=null};
  if($('cf'))$('cf').onclick=()=>{STATE.dec[d.id]={d:'confirmed',by:'You (SME)',at:new Date().toISOString()};STATE.fb.push({at:new Date().toISOString(),det:d.id,img:d.img,fid:f.id,type:f.type,kind:'Confirmed',reason:''});save();applyRules();toast('Confirmed. Ticket open for crew assignment');renderViewer()};
  if($('rjOpen'))$('rjOpen').onclick=()=>{$('rjForm').hidden=false;$('rjWhy').focus()};
  if($('rjCancel'))$('rjCancel').onclick=()=>{$('rjForm').hidden=true};
  if($('rj'))$('rj').onclick=()=>{const why=$('rjWhy').value.trim(),kind=$('rjKind').value;if(!why){toast('Add a reason before rejecting');$('rjWhy').focus();return}
    STATE.dec[d.id]={d:'rejected',by:'You (SME)',at:new Date().toISOString(),reason:why,kind};STATE.fb.push({at:new Date().toISOString(),det:d.id,img:d.img,fid:f.id,type:f.type,kind,reason:why});save();applyRules();toast('Rejected and logged to the RL loop');renderViewer()};
  if($('undo'))$('undo').onclick=()=>{delete STATE.dec[d.id];STATE.fb=STATE.fb.filter(x=>!(x.det===d.id&&(x.kind==='Confirmed'||REJECT_KINDS.includes(x.kind))));save();applyRules();renderViewer()};
  bindBoxes(f,d,cv);
  $('ms').onclick=()=>{const t=+$('msType').value,why=$('msWhy').value.trim();if(!why){toast('Describe where the missed defect is');return}
    STATE.fb.push({at:new Date().toISOString(),det:d.id,img:d.img,fid:f.id,type:t,kind:'Missed defect',reason:why});save();toast('Missed defect logged to the RL loop');renderViewer()};
}
document.addEventListener('keydown',e=>{if(!MV)return;if(e.target.closest&&e.target.closest('textarea,input,select'))return;if(e.key==='Escape'){if(MV.draw||MV.pend){MV.draw=false;MV.pend=null;renderViewer();return}closeViewer();return}if(MV.draw)return;if(e.key==='ArrowRight'&&MV.di<Fid[MV.fid].dets.length-1){MV.di++;MV.zi=0;renderViewer()}if(e.key==='ArrowLeft'&&MV.di>0){MV.di--;MV.zi=0;renderViewer()}});
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeViewer()});

/* ---------- corrected bounding boxes (drawn by reviewers, sent to the RL loop) ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.bwrap{position:relative;display:inline-block;max-width:100%;line-height:0;user-select:none;touch-action:none}
.bwrap img{max-width:100%;max-height:calc(100vh - 150px);display:block}
.bwrap.drawing{cursor:crosshair}
.bwrap.drawing img{opacity:.92}
.ubox{position:absolute;border:2px dashed #4ADE80;background:rgba(74,222,128,.10);pointer-events:none;line-height:1.2}
.ubox span{position:absolute;left:-2px;bottom:100%;background:#15803D;color:#fff;font:600 11px/1.4 var(--font-body);padding:1px 6px;white-space:nowrap}
.ubox.pend{border-color:#FACC15;background:rgba(250,204,21,.12)}
.ubox.pend span{background:#A16207}
.drawhint{position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(2,6,23,.85);color:#fff;font-size:12.5px;padding:6px 12px;pointer-events:none}
.thumb .ubox span{display:none}
`;document.head.appendChild(st)})();
function boxesOn(v){return(STATE.boxes&&STATE.boxes[v])||[]}
function boxDiv(b,cls){return`<div class="${cls}" style="left:${b.x*100}%;top:${b.y*100}%;width:${b.w*100}%;height:${b.h*100}%"><span>${cls.includes('pend')?'New box':'Corrected · '+esc((DTn[b.type]?.name||'').split(' (')[0])}</span></div>`}
function bindBoxes(f,d,cv){
  const dr=$('bxDraw');if(dr)dr.onclick=()=>{MV.draw=!MV.draw;MV.pend=null;renderViewer()};
  document.querySelectorAll('[data-bxdel]').forEach(b=>b.onclick=()=>{STATE.boxes[cv]=boxesOn(cv).filter(x=>x.id!==b.dataset.bxdel);STATE.fb=STATE.fb.filter(x=>x.boxId!==b.dataset.bxdel);save();toast('Box removed');renderViewer()});
  if($('bxDiscard'))$('bxDiscard').onclick=()=>{MV.pend=null;MV.draw=true;renderViewer()};
  if($('bxSave'))$('bxSave').onclick=()=>{const t=+$('bxType').value,note=$('bxNote').value.trim(),wrong=$('bxWrong').checked,id='B'+Date.now().toString(36);
    STATE.boxes=STATE.boxes||{};STATE.boxes[cv]=boxesOn(cv).concat([{id,...MV.pend,type:t,note,wrong,at:new Date().toISOString(),by:'You (SME)'}]);
    const where=`box at x ${(MV.pend.x*100).toFixed(0)}%, y ${(MV.pend.y*100).toFixed(0)}%, ${(MV.pend.w*100).toFixed(0)}×${(MV.pend.h*100).toFixed(0)}%`;
    STATE.fb.push({at:new Date().toISOString(),det:d.id,img:d.img,view:cv,fid:f.id,type:t,kind:'Box corrected',boxId:id,box:{...MV.pend},reason:`${wrong?'Model box replaced':'Additional box'} · ${DTn[t].name} · ${where}${note?' · '+note:''}`});
    save();MV.pend=null;MV.draw=false;toast('Corrected box saved and sent to the RL loop');renderViewer()};
  const w=$('bwrap');if(!w||!MV.draw||MV.pend)return;
  let s0=null,el=null;const pt=e=>{const r=$('vimg').getBoundingClientRect();return{x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))}};
  w.onpointerdown=e=>{e.preventDefault();w.setPointerCapture(e.pointerId);s0=pt(e);el=document.createElement('div');el.className='ubox pend';el.innerHTML='<span>New box</span>';w.appendChild(el)};
  w.onpointermove=e=>{if(!s0)return;const p=pt(e),x=Math.min(s0.x,p.x),y=Math.min(s0.y,p.y);Object.assign(el.style,{left:x*100+'%',top:y*100+'%',width:Math.abs(p.x-s0.x)*100+'%',height:Math.abs(p.y-s0.y)*100+'%'})};
  w.onpointerup=e=>{if(!s0)return;const p=pt(e),b={x:Math.min(s0.x,p.x),y:Math.min(s0.y,p.y),w:Math.abs(p.x-s0.x),h:Math.abs(p.y-s0.y)};s0=null;
    if(b.w<.01||b.h<.01){el.remove();toast('Drag to draw a box');return}MV.pend=b;renderViewer()};
}

/* ---------- image quality (used by workflow quality check and drift) ---------- */
function qualityOf(source,w,h){
  const W=256,H=Math.max(1,Math.round(256*h/w)),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(source,0,0,W,H);const p=x.getImageData(0,0,W,H).data;
  const g=new Float32Array(W*H);let sum=0;for(let i=0;i<W*H;i++){g[i]=.299*p[i*4]+.587*p[i*4+1]+.114*p[i*4+2];sum+=g[i]}
  const mean=sum/(W*H);let v=0;for(let i=0;i<W*H;i++)v+=(g[i]-mean)**2;
  let ls=0,lq=0,n=0;for(let yy=1;yy<H-1;yy++)for(let xx=1;xx<W-1;xx++){const i=yy*W+xx,l=Math.abs(4*g[i]-g[i-1]-g[i+1]-g[i-W]-g[i+W]);ls+=l;lq+=l*l;n++}
  return{b:+mean.toFixed(1),c:+Math.sqrt(v/(W*H)).toFixed(1),s:+(lq/n-(ls/n)**2).toFixed(1)};
}
const pct=(arr,p)=>{const a=[...arr].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))]};
// reference = every L2-3/5 frame in the field run, measured the same way in the browser
const REF_IDS=REP.flatMap(r=>r.det.map(d=>d[0]));
let REFQ=null;
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function refQuality(){if(REFQ)return REFQ;const out=[];for(const id of REF_IDS){try{const i=await loadImg(thm(id));out.push(qualityOf(i,i.naturalWidth,i.naturalHeight))}catch(e){}}REFQ=out;return out}
const sharpMin=()=>REFQ?pct(REFQ.map(q=>q.s),.1)*.5:0;
