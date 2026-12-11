/* Rakshak inspection console — views and router */
'use strict';
const main=$('main');
let charts=[];
function killCharts(){charts.forEach(c=>c.destroy());charts=[]}
function crumbs(parts){$('crumbs').innerHTML=parts.map((p,i)=>i===parts.length-1?`<b>${esc(p[0])}</b>`:`<a href="#${p[1]}">${esc(p[0])}</a><span>/</span>`).join(' ')}
function setNav(v){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v))}
function bindRows(){main.querySelectorAll('tr[data-href]').forEach(tr=>tr.addEventListener('click',e=>{if(e.target.closest('a,button,select,input'))return;location.hash=tr.dataset.href}))}
function head(eyebrow,title,sub,right=''){return`<div class="head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub?`<p class="sub">${sub}</p>`:''}</div>${right}</div>`}
function kpiRow(items){return`<div class="kpis" style="--n:${items.length}">${items.map(([l,v,d,c])=>`<div class="kpi"><span class="label">${l}</span><span class="v tnum"${c?` style="color:${c}"`:''}>${v}</span><span class="d">${d||''}</span></div>`).join('')}</div>`}

/* ---------- charts ---------- */
function baseOpts(horiz,stacked){const fg=cssv('--muted-fg'),grid=cssv('--border-subtle');
  return{responsive:true,maintainAspectRatio:false,indexAxis:horiz?'y':'x',animation:false,
   plugins:{legend:{labels:{color:fg,boxWidth:10,boxHeight:10,font:{family:'Geist'}}},tooltip:{titleFont:{family:'Geist'},bodyFont:{family:'Geist'}}},
   scales:{x:{stacked,ticks:{color:fg,font:{family:'Geist',size:11}},grid:{color:grid}},y:{stacked,beginAtZero:true,ticks:{color:fg,font:{family:'Geist',size:11}},grid:{color:grid}}}}}
const kcol=k=>({crit:cssv('--crit'),ok:cssv('--ok'),muted:cssv('--border'),fg:cssv('--fg-subtle'),warn:cssv('--warn')}[k]||cssv('--primary'));
function chartBar(id,labels,sets,horiz=false,stacked=false,extra){if(!window.Chart||!$(id))return;const o=baseOpts(horiz,stacked);if(sets.length===1)o.plugins.legend.display=false;if(extra)extra(o);
  charts.push(new Chart($(id),{type:'bar',data:{labels,datasets:sets.map(s=>({label:s.label,data:s.data,backgroundColor:s.colors||kcol(s.k),borderWidth:0,barPercentage:.78}))},options:o}))}
function chartLine(id,labels,sets,extra){if(!window.Chart||!$(id))return;const pal=[cssv('--primary'),cssv('--crit'),cssv('--warn'),cssv('--fg-subtle'),cssv('--ok')];const o=baseOpts(false,false);if(extra)extra(o);
  charts.push(new Chart($(id),{type:'line',data:{labels,datasets:sets.map((s,i)=>({label:s.label,data:s.data,borderColor:s.color||pal[i],backgroundColor:s.color||pal[i],pointRadius:3,borderWidth:2,borderDash:s.dash||[],tension:0,fill:false}))},options:o}))}

/* ---------- shared table ---------- */
function ticketRows(list,{tower=true,visit=false}={}){
  if(!list.length)return`<div class="empty">Nothing matches these filters.</div>`;
  return`<div class="tblwrap"><table><thead><tr><th>Ticket</th>${tower?'<th>Tower</th>':''}${visit?'<th>Visit</th>':''}<th>Defect</th><th class="num">Positions</th><th>Confidence</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Due</th></tr></thead><tbody>`+
  list.map(f=>`<tr class="click" data-href="#ticket-${f.id}"><td class="mono"><a href="#ticket-${f.id}">${f.id}</a></td>${tower?`<td>${towerLink(f.tower)}</td>`:''}${visit?`<td>Visit ${f.visit}</td>`:''}<td>${esc(f.label)} ${f.repeat&&confirmed(f)?`<span class="tag rep" title="Also found on this tower in the previous visit">Repeat ×${f.streak}</span>`:''}</td><td class="num">${f.count}</td><td>${bandEl(f)}</td><td>${chipSev(sev(f))}</td><td>${chipSt(f.status)}</td><td class="small">${f.assignee?esc(f.assignee):'<span class="muted">Unassigned</span>'}</td><td class="small tnum" style="${overdue(f)?'color:var(--crit);font-weight:600':''}">${f.status==='Closed'?'Closed '+fmtS(f.closed):f.status==='Rejected'||pending(f)?'—':fmtS(dueOf(f))}</td></tr>`).join('')+`</tbody></table></div>`}

/* ---------- Overview: line summary → tower → defect drilldowns ---------- */
function vOverview(){
  crumbs([['Overview']]);
  const c=cur(),open=c.filter(openish),crit=open.filter(f=>sev(f)==='Critical');
  const byLine=LINES.map(L=>{const l=c.filter(f=>f.line===L.id);return{L,open:l.filter(openish).length,crit:l.filter(f=>openish(f)&&sev(f)==='Critical').length,rev:l.filter(pending).length}});
  const agg={};c.filter(confirmed).forEach(f=>{agg[f.type]=agg[f.type]||{n:0,towers:new Set(),open:0};agg[f.type].n+=f.count;agg[f.type].towers.add(f.tower);if(openish(f))agg[f.type].open++});
  const top=Object.entries(agg).sort((a,b)=>(sevOrder[sevOf(+a[0])]-sevOrder[sevOf(+b[0])])||b[1].towers.size-a[1].towers.size).slice(0,10);
  const real=c.filter(f=>f.tower===REAL);
  main.innerHTML=head(`Latest · ${CV.label} · ${fmt(CV.date)}`,'Transmission tower inspection','Drone surveys come in, the model finds defects on every frame, people confirm what the model is unsure of, and crews close each defect with photo evidence.',`<div class="chips"><a class="btn" href="#workflow">Run inspection</a><a class="btn primary" href="#tickets">Ticket queue</a></div>`)+
  kpiRow([['Network','23,000','towers in O&amp;M scope'],['Lines in cluster',LINES.length,`${TOWERS.length} towers`],['Open defects',open.length,`<a href="#review">${c.filter(pending).length} awaiting human review</a>`],['Critical open',crit.length,`${crit.filter(overdue).length} past SLA`,'var(--crit)'],['Tower L2-3/5',`${real.filter(confirmed).length}`,`defect types · ${real.filter(confirmed).reduce((a,f)=>a+f.count,0)} positions`],['Repeat defects',Math.round(c.filter(f=>f.repeat&&confirmed(f)).length/Math.max(1,c.filter(confirmed).length)*100)+'%','also found last visit']])+
  `<div class="grid g-73">
   <section class="panel"><div class="panel-h"><h2>Network map</h2>${legend}</div><div class="panel-b">${geoMap()}<p class="small muted" style="margin-top:8px">Western Gujarat. Click a tower to drill down.</p></div></section>
   <section class="panel"><div class="panel-h"><h2>Transmission lines</h2><span class="small muted">Latest visit</span></div><div class="panel-b grid" style="gap:14px">
    ${byLine.map(b=>`<a href="#line-${b.L.id}" style="color:inherit;text-decoration:none;display:grid;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(b.L.name)}</b><span class="small tnum muted">${b.open} open · <span style="color:var(--crit)">${b.crit} critical</span>${b.rev?` · ${b.rev} in review`:''}</span></div><div class="bar"><i style="width:${Math.round(b.open/Math.max(1,...byLine.map(x=>x.open))*100)}%"></i></div><span class="small muted">${b.L.stage} · 8 towers${b.L.id==='L2'?' · L2-3/5 onboarded':''}</span></a>`).join('')}
   </div></section></div>
  <div class="grid g2">
   <section class="panel"><div class="panel-h"><div><h2>Defects across the network</h2><p class="small muted">Critical first, then by towers affected. Click to drill down.</p></div></div>
    <div class="tblwrap"><table><thead><tr><th>Defect</th><th>Severity</th><th class="num">Towers</th><th class="num">Open</th></tr></thead><tbody>${top.map(([t,a])=>`<tr class="click" data-href="#defect-${t}"><td><a href="#defect-${t}">${esc(DTn[t].name)}</a></td><td>${chipSev(sevOf(+t))}</td><td class="num">${a.towers.size}</td><td class="num">${a.open}</td></tr>`).join('')}</tbody></table></div></section>
   <section class="panel"><div class="panel-h"><div><h2>Tower L2-3/5 · latest results</h2><p class="small muted">Run ${STATE.runs.at(-1).id} · ${fmtT(STATE.runs.at(-1).ended||STATE.runs.at(-1).started)}</p></div><a class="small" href="#results-L2-3-5">All results →</a></div>
    <div class="panel-b thumbs" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${real.filter(confirmed).slice(0,8).map(f=>`<button class="thumb" data-open="${f.id}"><img src="${thm(f.dets[0].img)}" alt="${esc(f.label)}" loading="lazy"><span class="cap"><span>${esc(DTn[f.type].name.split(' (')[0])}</span><span>${f.conf}%</span></span></button>`).join('')}</div></section>
  </div>`;
}

function vLine(id){
  const L=lineOf(id);if(!L)return vNotFound();
  crumbs([['Lines','lines'],[L.name]]);
  const ts=TOWERS.filter(t=>t.line===id),c=cur().filter(f=>f.line===id);
  main.innerHTML=head(L.stage,`Line ${esc(L.name)}`,`${ts.length} towers. ${c.filter(openish).length} open defects after the latest visit.`)+
  `<div class="grid g-73"><section class="panel"><div class="panel-h"><h2>Line map</h2>${legend}</div><div class="panel-b">${geoMap({hlLine:id})}</div></section>
  <section class="panel"><div class="panel-h"><h2>Defects by visit</h2></div><div class="panel-b"><div class="chartbox"><canvas id="c1"></canvas></div></div></section></div>
  <section class="panel"><div class="panel-h"><h2>Towers</h2></div>${towerTable(ts)}</section>`;
  chartBar('c1',VISITS.map(v=>v.label),[{label:'Critical',data:VISITS.map(V=>F.filter(f=>f.line===id&&f.visit===V.n&&confirmed(f)&&sev(f)==='Critical').length),k:'crit'},{label:'Non-critical',data:VISITS.map(V=>F.filter(f=>f.line===id&&f.visit===V.n&&confirmed(f)&&sev(f)!=='Critical').length),k:'muted'}],false,true);
}
function towerTable(ts,{line=false}={}){
  return`<div class="tblwrap"><table><thead><tr><th>Tower</th>${line?'<th>Line</th>':''}<th>Type</th><th>Stage</th><th>Imagery</th><th class="num">Open</th><th class="num">Critical</th><th class="num">In review</th><th class="num">Closed</th></tr></thead><tbody>`+
  ts.map(T=>{const c=cur().filter(f=>f.tower===T.id),o=c.filter(openish);return`<tr class="click" data-href="#tower-${T.slug}"><td><span style="display:inline-block;width:9px;height:9px;background:${towerColor(T.id)};margin-right:8px;transform:rotate(45deg)"></span><a href="#tower-${T.slug}">${T.id}</a></td>${line?`<td class="small"><a href="#line-${T.line}" style="color:inherit">${esc(lineOf(T.line).name)}</a></td>`:''}<td class="small">${T.type}</td><td class="small">${T.stage}</td><td class="small">${isOnb(T.id)?'<span class="tag auto">Onboarded</span>':'<span class="muted">Not onboarded</span>'}</td><td class="num">${o.length}</td><td class="num" style="${o.some(f=>sev(f)==='Critical')?'color:var(--crit);font-weight:600':''}">${o.filter(f=>sev(f)==='Critical').length}</td><td class="num">${c.filter(pending).length}</td><td class="num">${c.filter(f=>f.status==='Closed').length}</td></tr>`}).join('')+`</tbody></table></div>`}

let towerVisit={};
function vTower(slug){
  const T=Tslug[slug];if(!T)return vNotFound();
  const L=lineOf(T.line),v=towerVisit[T.id]||CUR,real=T.id===REAL;
  crumbs([['Towers','towers'],[L.name,'line-'+L.id],[T.id]]);
  const list=F.filter(f=>f.tower===T.id&&f.visit===v&&enabled(f)).sort((a,b)=>sevOrder[sev(a)]-sevOrder[sev(b)]||b.conf-a.conf);
  const types=[...new Set(F.filter(f=>f.tower===T.id).map(f=>f.type))].sort((a,b)=>sevOrder[sevOf(a)]-sevOrder[sevOf(b)]);
  const o=STATE.onb.find(x=>x.id===T.id);
  main.innerHTML=head(esc(L.name),`Tower ${T.id}`,real?'Results from the field run: 21 defect types and 395 positions, each on a drone frame with a box and a confidence score.':`Findings for this tower across ${VISITS.length} visits this year.`,
   `<div class="chips">${real?'<a class="btn primary" href="#results-L2-3-5">Defect results</a>':''}<label class="chips" for="tv"><span class="label">Showing</span><select class="in" id="tv">${[...VISITS].reverse().map(V=>`<option value="${V.n}" ${V.n===v?'selected':''}>${V.label} · ${fmt(V.date)}${V.n===CUR?' (latest)':''}</option>`).join('')}</select></label></div>`)+
  `<div class="meta"><div><span class="label">Tower</span><b class="mono">${T.id}</b></div><div><span class="label">Location</span><b class="tnum">${T.lat.toFixed(3)}°N, ${T.lng.toFixed(3)}°E</b></div><div><span class="label">Type</span><b>${T.type}</b></div><div><span class="label">Circuit</span><b>${T.circuit}, ${L.kv} kV</b></div><div><span class="label">Stage</span><b>${T.stage}</b></div><div><span class="label">Imagery</span><b>${o?esc(o.media):'Not onboarded'}</b></div></div>
  ${real?`<div class="callout"><b>Field visit insight.</b> Crews report missing nuts and bolts, undersize bolts and missing members as the most common defects. These need frames from inside the tower, which the orbit flight does not reach yet.</div>`:''}
  <section class="panel"><div class="panel-h"><div><h2>${VISITS[v-1].label} findings</h2><p class="small muted">${list.filter(confirmed).length} defect types · ${list.filter(confirmed).reduce((a,f)=>a+f.count,0)} positions · ${list.filter(openish).length} open · ${list.filter(pending).length} in review</p></div></div>${ticketRows(list,{tower:false})}</section>
  <div class="grid ${real?'g2':''}">
   <section class="panel"><div class="panel-h"><div><h2>Defect history</h2><p class="small muted">Was last visit's defect fixed, and did it come back?</p></div><div class="legend"><span><i style="background:var(--ok)"></i>Closed</span><span><i style="background:var(--warn)"></i>Being fixed</span><span><i style="background:var(--crit)"></i>Open</span><span><i style="background:var(--primary)"></i>In review</span></div></div>
    <div class="tblwrap"><table><thead><tr><th>Defect</th>${VISITS.map(V=>`<th style="text-align:center">${V.label}</th>`).join('')}</tr></thead><tbody>${types.map(t=>`<tr><td class="small"><a href="#defect-${t}" style="color:inherit">${esc(DTn[t].name)}</a></td>${VISITS.map(V=>{const f=F.find(g=>g.tower===T.id&&g.type===t&&g.visit===V.n);if(!f)return'<td style="text-align:center"><span class="muted">·</span></td>';const col=f.status==='Closed'?'var(--ok)':f.status==='Open'?'var(--crit)':f.status==='Rejected'?'transparent':pending(f)?'var(--primary)':'var(--warn)';return`<td style="text-align:center"><a href="#ticket-${f.id}" title="${f.id} · ${f.status}"><span style="display:inline-block;width:12px;height:12px;background:${col};border:1px ${f.status==='Rejected'?'dashed var(--muted-fg)':'solid '+col}"></span></a></td>`}).join('')}</tr>`).join('')}</tbody></table></div></section>
   ${real?`<section class="panel"><div class="panel-h"><div><h2>Survey frames</h2><p class="small muted">From the field run</p></div><a class="small" href="#results-L2-3-5">All →</a></div><div class="panel-b thumbs" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${[54,60,67,88,97,106,119,129,132].map(i=>{const f=F.find(x=>x.real&&x.dets.some(d=>d.img===i));return`<button class="thumb" ${f?`data-open="${f.id}" data-di="${f.dets.findIndex(d=>d.img===i)}"`:`data-big="${i}"`}><img src="${thm(i)}" alt="" loading="lazy"></button>`}).join('')}</div></section>`:''}
  </div>`;
  $('tv').onchange=e=>{towerVisit[T.id]=+e.target.value;vTower(slug)};
}

function vDefect(n){
  const D=DTn[n];if(!D)return vNotFound();
  crumbs([['Overview','overview'],[D.name]]);
  const all=F.filter(f=>f.type===n&&confirmed(f)),c=all.filter(f=>f.visit===CUR);
  const towers=[...new Set(c.map(f=>f.tower))];
  const realF=F.filter(f=>f.real&&f.type===n);
  main.innerHTML=head(`Defect · ${sevOf(n)}`,esc(D.name),`Found on ${towers.length} of ${TOWERS.length} towers on the latest visit, ${c.reduce((a,f)=>a+f.count,0)} positions in all.`,chipSev(sevOf(n)))+
  `<div class="grid g2"><section class="panel"><div class="panel-h"><h2>Towers affected by visit</h2></div><div class="panel-b"><div class="chartbox"><canvas id="d1"></canvas></div></div></section>
  <section class="panel"><div class="panel-h"><h2>By line · latest visit</h2></div><div class="panel-b"><div class="chartbox"><canvas id="d2"></canvas></div></div></section></div>
  ${realF.length?`<section class="panel"><div class="panel-h"><div><h2>On tower L2-3/5</h2><p class="small muted">${realF.map(f=>esc(f.label)).join(' · ')}</p></div></div><div class="panel-b thumbs">${realF.flatMap(f=>f.dets.map((d,i)=>`<button class="thumb" data-open="${f.id}" data-di="${i}"><img src="${thm(d.img)}" alt="" loading="lazy"><span class="cap"><span>Detection ${d.n}</span><span>${d.conf?d.conf+'%':f.band}</span></span></button>`)).join('')}</div></section>`:''}
  <section class="panel"><div class="panel-h"><h2>Tickets · latest visit</h2></div>${ticketRows(c.sort((a,b)=>b.conf-a.conf))}</section>`;
  chartBar('d1',VISITS.map(v=>v.label),[{label:'Towers',data:VISITS.map(V=>new Set(all.filter(f=>f.visit===V.n).map(f=>f.tower)).size)}]);
  chartBar('d2',LINES.map(l=>l.id),[{label:'Towers',data:LINES.map(L=>new Set(c.filter(f=>f.line===L.id).map(f=>f.tower)).size)}]);
}

/* ---------- Defect results (per onboarded tower) ---------- */
let resFilter='all';
function vResults(slug){
  const T=Tslug[slug||'L2-3-5'];if(!T)return vNotFound();
  crumbs([['Defect results','results'],[T.id]]);
  const run=[...STATE.runs].reverse().find(r=>r.tower===T.id);
  const list=F.filter(f=>f.tower===T.id&&f.visit===CUR&&enabled(f)).sort((a,b)=>sevOrder[sev(a)]-sevOrder[sev(b)]||b.conf-a.conf);
  const show=list.filter(f=>resFilter==='all'||(resFilter==='crit'?sev(f)==='Critical':resFilter==='review'?pending(f):resFilter==='open'?openish(f):resFilter==='closed'?f.status==='Closed':f.status==='Rejected'));
  const ok=list.filter(confirmed);
  main.innerHTML=head(run?`Run ${run.id} · ${fmtT(run.ended||run.started)}`:'Not yet inspected',`Defect results · ${T.id}`,run?esc(run.source):'Run an inspection from Workflow to see results here.',
   `<div class="chips"><select class="in" id="rt" aria-label="Tower">${STATE.onb.map(o=>`<option value="${Tid[o.id]?.slug||''}" ${o.id===T.id?'selected':''}>${esc(o.id)}</option>`).join('')}</select><a class="btn" href="#workflow">Re-run</a></div>`)+
  kpiRow([['Defect types',ok.length,`of ${Object.values(STATE.enabled).filter(Boolean).length} configured`],['Positions',ok.reduce((a,f)=>a+f.count,0),'detected on frames'],['Critical',ok.filter(f=>sev(f)==='Critical').length,'defect types','var(--crit)'],['Auto-approved',list.filter(f=>f.auto).length,`confidence ≥ ${STATE.threshold}%`],['In human review',list.filter(pending).length,'below the threshold','var(--primary)'],['Rejected',list.filter(f=>f.status==='Rejected').length,'logged to RL loop']])+
  `<div class="head"><div class="seg" role="group" aria-label="Filter">${[['all','All'],['crit','Critical'],['review','In review'],['open','Open'],['closed','Closed'],['rej','Rejected']].map(([k,l])=>`<button data-rf="${k}" class="${resFilter===k?'on':''}">${l}</button>`).join('')}</div><span class="small muted">Click a card to review each detection.</span></div>
  ${show.length?`<div class="fcards">${show.map(f=>{const ds=f.dets;return`<article class="fcard">${ds.length?`<div class="strip" data-open="${f.id}" role="button" tabindex="0" aria-label="Open ${esc(f.label)}">${ds.slice(0,ds.length>=3?2:ds.length).map(d=>`<img src="${thm(d.img)}" alt="" loading="lazy">`).join('')}${ds.length===1?`<div class="more" style="grid-row:1/3">1 frame</div>`:ds.length===2?`<div class="more">2 frames</div>`:`<div class="more">+${ds.length-2} frames</div>`}</div>`:`<div class="noimg">Imagery not onboarded for this tower</div>`}
    <div class="body"><div class="label">${f.id}${f.cat?' · '+f.cat:''}</div><h3>${esc(f.label)}</h3><div class="chips">${chipSev(sev(f))}${chipSt(f.status)}${bandEl(f)}${f.auto?'<span class="tag auto">Auto</span>':f.human?'<span class="tag human">Human</span>':''}</div>
     <p class="small muted">${f.count} position${f.count>1?'s':''} · ${ds.length} frame${ds.length!==1?'s':''}${f.dets.some(decOf)?` · ${f.dets.filter(d=>decOf(d)?.d==='confirmed').length} confirmed, ${f.dets.filter(d=>decOf(d)?.d==='rejected').length} rejected`:''}</p>
     <div class="chips"><a class="btn sm" href="#ticket-${f.id}">Ticket</a>${ds.length?`<button class="btn sm${pending(f)?' primary':''}" data-open="${f.id}">${pending(f)?'Review':'View frames'}</button>`:''}</div></div></article>`}).join('')}</div>`:`<div class="panel empty">Nothing matches this filter.</div>`}`;
  main.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{resFilter=b.dataset.rf;vResults(slug)});
  $('rt').onchange=e=>{if(e.target.value)location.hash='results-'+e.target.value};
}

/* ---------- Human review queue ---------- */
let rvTower='all';
function vReview(){
  crumbs([['Human review']]);
  const all=cur().filter(pending),towers=[...new Set(all.map(f=>f.tower))].sort((a,b)=>(b===REAL)-(a===REAL)||a.localeCompare(b,undefined,{numeric:true}));
  if(rvTower!=='all'&&!towers.includes(rvTower))rvTower='all';
  const q=all.filter(f=>rvTower==='all'||f.tower===rvTower).sort((a,b)=>(b.real-a.real)||sevOrder[sev(a)]-sevOrder[sev(b)]||a.conf-b.conf);
  const today=STATE.fb.filter(x=>x.kind!=='Missed defect');
  main.innerHTML=head('Human in the loop','Human review',`Findings scoring below ${STATE.threshold}% wait here. Confirm them into tickets or reject them with a reason; every decision is logged for retraining.`,`<div class="chips"><select class="in" id="rvT" aria-label="Tower"><option value="all">All towers · ${all.length}</option>${towers.map(t=>`<option value="${esc(t)}" ${t===rvTower?'selected':''}>${esc(t)} · ${all.filter(f=>f.tower===t).length}</option>`).join('')}</select><a class="btn" href="#config">Auto-approve rule: ≥ ${STATE.threshold}% ${STATE.autoOn?'on':'off'}</a></div>`)+
  kpiRow([['Awaiting review',q.length,'latest visit','var(--primary)'],['On L2-3/5',q.filter(f=>f.real).length,'with frames to check'],['Decisions logged',today.length,'by you in this console'],['Rejected',STATE.fb.filter(x=>REJECT_KINDS.includes(x.kind)).length,'sent to the RL loop']])+
  `<section class="panel"><div class="panel-h"><div><h2>Queue${rvTower==='all'?'':' · '+esc(rvTower)}</h2><p class="small muted">${rvTower==='all'?'Tower L2-3/5 first, then critical, then lowest confidence':'Critical first, then lowest confidence'}</p></div></div>
  ${q.length?`<div class="tblwrap"><table><thead><tr><th></th><th>Finding</th><th>Tower</th><th>Confidence</th><th>Severity</th><th>Frames</th><th></th></tr></thead><tbody>${q.map(f=>`<tr><td style="width:84px">${f.dets.length?`<button class="thumb" style="width:72px" data-open="${f.id}"><img src="${thm(f.dets[0].img)}" alt=""></button>`:''}</td><td><a href="#ticket-${f.id}">${esc(f.label)}</a><div class="small muted mono">${f.id}</div></td><td>${towerLink(f.tower)}</td><td>${bandEl(f)}</td><td>${chipSev(sev(f))}</td><td class="small">${f.dets.length?`${f.dets.filter(decOf).length} of ${f.dets.length} reviewed`:'No frames'}</td>
   <td><div class="chips">${f.dets.length?`<button class="btn sm primary" data-open="${f.id}">Review frames</button>`:`<button class="btn sm ok" data-qa="ok" data-id="${f.id}">Confirm</button><button class="btn sm danger" data-qa="no" data-id="${f.id}">Reject</button>`}</div></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">Queue clear. Every finding on the latest visit is decided.</div>`}</section>`;
  $('rvT').onchange=e=>{rvTower=e.target.value;vReview();main.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();openViewer(b.dataset.open,+(b.dataset.di||0))}))};
  main.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{const f=Fid[b.dataset.id];if(b.dataset.qa==='ok'){f.status='Open';f.review={decision:'Confirmed',by:'You (SME)',at:new Date()};toast(f.id+' confirmed')}else{f.status='Rejected';f.review={decision:'Rejected',by:'You (SME)',reason:'Rejected from queue',at:new Date()};STATE.fb.push({at:new Date().toISOString(),det:null,img:null,fid:f.id,type:f.type,kind:REJECT_KINDS[0],reason:'Rejected from queue without frames'});save();toast(f.id+' rejected')}route()});
}

/* ---------- Tickets ---------- */
let tf={status:'open',sev:'all',line:'all'};
function vTickets(){
  crumbs([['Tickets']]);
  let list=cur().filter(f=>(tf.status==='all'||(tf.status==='open'?openish(f):tf.status==='overdue'?overdue(f):tf.status==='review'?pending(f):tf.status==='rejected'?f.status==='Rejected':f.status==='Closed'))&&(tf.sev==='all'||sev(f)===tf.sev)&&(tf.line==='all'||f.line===tf.line));
  list.sort((a,b)=>(b.tower===REAL)-(a.tower===REAL)||sevOrder[sev(a)]-sevOrder[sev(b)]||dueOf(a)-dueOf(b));
  const sel=(id,opts,val)=>`<select class="in" id="${id}" aria-label="${id}">${opts.map(([v,l])=>`<option value="${v}" ${v===val?'selected':''}>${l}</option>`).join('')}</select>`;
  main.innerHTML=head('Assign · fix · close','Tickets','Every confirmed defect is a ticket. Crews close it with a photo of the fix.',`<div class="chips">${sel('fs',[['open','Open'],['overdue','Past SLA'],['review','In review'],['closed','Closed'],['rejected','Rejected'],['all','Any status']],tf.status)}${sel('fsev',[['all','Any severity'],['Critical','Critical'],['Non-critical','Non-critical']],tf.sev)}${sel('fl',[['all','All lines'],...LINES.map(L=>[L.id,L.name])],tf.line)}</div>`)+
  `<section class="panel"><div class="panel-h"><span class="small muted tnum">${list.length} tickets · latest visit</span></div>${ticketRows(list.slice(0,120))}</section>`;
  [['fs','status'],['fsev','sev'],['fl','line']].forEach(([id,k])=>$(id).onchange=e=>{tf[k]=e.target.value;vTickets()});
}
function vTicket(id){
  const f=Fid[id];if(!f)return vNotFound();
  const T=Tid[f.tower],L=lineOf(f.line);
  crumbs([['Tickets','tickets'],[T.id,'tower-'+T.slug],[f.id]]);
  const steps=['Open','Assigned','In progress','Closed'],si=steps.indexOf(f.status);
  const hist=F.filter(g=>g.tower===f.tower&&g.type===f.type).sort((a,b)=>a.visit-b.visit);
  const fix=STATE.fix[f.id];
  main.innerHTML=head(`${f.id} · ${VISITS[f.visit-1].label}${f.cat?' · '+f.cat:''}`,esc(f.label),`Tower ${towerLink(T.id)} on ${esc(L.name)}. Taxonomy: ${esc(DTn[f.type].name)}. ${f.count} position${f.count>1?'s':''}.`,`<div class="chips">${chipSev(sev(f))}${chipSt(f.status)}${bandEl(f)}${f.auto?'<span class="tag auto">Auto-approved</span>':''}${f.repeat&&confirmed(f)?`<span class="tag rep">Repeat ×${f.streak}</span>`:''}</div>`)+
  (pending(f)?`<div class="callout">Awaiting human review: the model scored ${f.conf}%, below the ${STATE.threshold}% auto-approve threshold. ${f.dets.length?'Review each frame to confirm or reject.':''}</div>`:f.status==='Rejected'?`<div class="callout" style="border-left-color:var(--muted-fg)">Rejected by ${esc(f.review?.by||'expert review')}. No ticket raised; the decision is logged as a training example.</div>`:
  `<div class="steps" style="--n:4">${steps.map((s,i)=>`<div class="step ${i<si||f.status==='Closed'?'done':i===si?'cur':''}"><b>${s}</b><span class="tnum">${i===0?fmt(f.opened):i===1?(f.assignee?esc(f.assignee):'—'):i===2?(f.started?fmt(f.started):'—'):(f.closed?fmt(f.closed):'Due '+fmt(dueOf(f)))}</span></div>`).join('')}</div>`)+
  `<div class="grid g-73"><section class="panel"><div class="panel-h"><h2>${f.dets.length?'Detections':'Finding'}</h2><span class="small muted">${f.dets.length} frame${f.dets.length!==1?'s':''}</span></div><div class="panel-b">
    ${f.dets.length?`<div class="thumbs">${f.dets.map((d,i)=>{const dc=decOf(d);return`<button class="thumb" data-open="${f.id}" data-di="${i}"><img src="${thm(d.img)}" alt="Detection ${d.n}" loading="lazy">${dc?`<span class="mark ${dc.d==='confirmed'?'ok':'no'}">${dc.d}</span>`:''}<span class="cap"><span>Detection ${d.n}${d.zooms.length?` · +${d.zooms.length} zoom`:''}</span><span>${d.conf?d.conf+'%':''}</span></span></button>`}).join('')}</div>`:`<div class="noimg">Imagery for ${T.id} is not onboarded to Rakshak.</div>`}
    ${f.remark?`<p class="small" style="margin-top:12px"><span class="label">Field report remark</span><br>${esc(f.remark)}</p>`:''}
    ${f.status==='Closed'&&fix?`<div style="margin-top:14px"><span class="label">Fix evidence</span><img src="${fix}" alt="Fix photo" style="display:block;margin-top:6px;max-height:320px;border:1px solid var(--border-subtle)"></div>`:''}</div></section>
   <section class="panel"><div class="panel-h"><h2>Ticket</h2><span class="small muted tnum">SLA ${SLA[sev(f)]} days</span></div><div class="panel-b form">${ticketForm(f)}</div></section></div>
  <section class="panel"><div class="panel-h"><div><h2>This defect on ${T.id} across visits</h2><p class="small muted">${hist.length>1?`Found in ${hist.length} of ${VISITS.length} visits.`:'First time found on this tower.'}</p></div></div>${ticketRows(hist,{tower:false,visit:true})}</section>`;
  bindTicket(f);
}
function ticketForm(f){
  const o=CREWS.map(c=>`<option ${c===f.assignee?'selected':''}>${esc(c)}</option>`).join('');
  if(pending(f))return f.dets.length?`<button class="btn primary" data-open="${f.id}">Review frames</button>`:`<div class="row"><button class="btn ok" id="qok">Confirm defect</button><button class="btn danger" id="qno">Reject</button></div>`;
  if(f.status==='Rejected')return`<p class="small muted">No action needed.</p>`;
  if(f.status==='Closed')return`<p>Closed on <b>${fmt(f.closed)}</b> by <b>${esc(f.assignee||'crew')}</b>, ${Math.max(0,Math.round((f.closed-f.opened)/day))} days after it was raised.</p>${f.note?`<p class="small"><span class="label">Fix note</span><br>${esc(f.note)}</p>`:''}<div class="row"><button class="btn sm" id="reopen">Reopen</button></div>`;
  if(f.status==='Open')return`<label class="field"><span class="label">Assign to</span><select class="in" id="as"><option value="">Choose crew or engineer</option>${o}</select></label><div class="row"><button class="btn primary" id="doAssign">Assign</button></div>`;
  if(f.status==='Assigned')return`<p>Assigned to <b>${esc(f.assignee)}</b>.</p><div class="row"><button class="btn primary" id="doStart">Mark in progress</button></div>`;
  return`<p><b>${esc(f.assignee)}</b> started on ${fmt(f.started)}.</p><label class="field"><span class="label">Fix note</span><textarea class="in" id="note" placeholder="What was done on site"></textarea></label>
   <label class="drop" for="photo"><b>Attach fix photo</b><span class="small muted" id="photoSt">Photo taken on site after the repair</span></label><input type="file" id="photo" accept="image/*" hidden>
   <div class="row"><button class="btn primary" id="doClose" disabled>Close with evidence</button></div>`;
}
function bindTicket(f){
  const save2=()=>{if(f.real)persistReal(f)};
  if($('qok'))$('qok').onclick=()=>{f.status='Open';f.review={decision:'Confirmed',by:'You (SME)',at:new Date()};toast('Confirmed');route()};
  if($('qno'))$('qno').onclick=()=>{f.status='Rejected';f.review={decision:'Rejected',by:'You (SME)',at:new Date()};STATE.fb.push({at:new Date().toISOString(),det:null,img:null,fid:f.id,type:f.type,kind:REJECT_KINDS[0],reason:'Rejected on ticket page'});save();toast('Rejected');route()};
  if($('doAssign'))$('doAssign').onclick=()=>{const v=$('as').value;if(!v){toast('Choose who to assign it to');return}f.assignee=v;f.status='Assigned';save2();toast('Assigned to '+v);route()};
  if($('doStart'))$('doStart').onclick=()=>{f.status='In progress';f.started=new Date(TODAY);save2();route()};
  if($('photo'))$('photo').onchange=e=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{STATE.fix[f.id]=r.result;$('photoSt').textContent=file.name+' attached';$('doClose').disabled=false};r.readAsDataURL(file)};
  if($('doClose'))$('doClose').onclick=()=>{f.status='Closed';f.closed=new Date(TODAY);f.note=$('note').value.trim()||'Fixed on site.';save2();toast(f.id+' closed with evidence');route()};
  if($('reopen'))$('reopen').onclick=()=>{f.status='In progress';f.closed=null;f.started=f.started||new Date(TODAY);save2();route()};
}

/* ---------- Defect configuration ---------- */
let cfgQ='';
function vConfig(){
  crumbs([['Defect configuration']]);
  const on=DT.filter(d=>STATE.enabled[d.n]!==false).length;
  const cand=cur().filter(f=>!f.human&&!f.review&&(f.status==='Open'||f.status==='Pending review')&&!f.assignee);
  const autoN=cand.filter(f=>f.conf>=STATE.threshold).length;
  const realCount=t=>F.filter(f=>f.real&&f.type===t).reduce((a,f)=>a+f.count,0);
  main.innerHTML=head('Configure','Defect configuration','Choose which of the 63 defects each run looks for, set their severity, and set the confidence rule for human review.')+
  `<section class="panel"><div class="panel-h"><div><h2>Confidence rule</h2><p class="small muted">Findings at or above the threshold open a ticket automatically. The rest wait in human review. This is the default for every new run; each run can override it in Workflow → Run.</p></div></div>
   <div class="panel-b grid g2" style="align-items:center"><div class="form"><label class="switch"><input type="checkbox" id="autoOn" ${STATE.autoOn?'checked':''}><span><b>Auto-approve</b> high-confidence findings</span></label>
    <label class="field"><span class="label">Threshold · <b class="tnum" id="thv">${STATE.threshold}%</b></span><input type="range" id="th" min="50" max="99" value="${STATE.threshold}" ${STATE.autoOn?'':'disabled'}></label></div>
    <div class="kpis" style="--n:2"><div class="kpi"><span class="label">Auto-approved</span><span class="v tnum" id="cA">${STATE.autoOn?autoN:0}</span><span class="d">at this threshold, latest visit</span></div><div class="kpi"><span class="label">To human review</span><span class="v tnum" id="cR" style="color:var(--primary)">${STATE.autoOn?cand.length-autoN:cand.length}</span><span class="d">undecided findings</span></div></div></div></section>
  <section class="panel"><div class="panel-h"><div><h2>Defects · ${on} of 63 selected</h2><p class="small muted">Defaults: all selected. The first 21 are critical.</p></div>
   <div class="chips"><input class="in" id="cq" placeholder="Search defects" value="${esc(cfgQ)}" style="width:200px"><button class="btn sm" data-bulk="all">Select all</button><button class="btn sm" data-bulk="crit">Critical only</button><button class="btn sm" data-bulk="none">Clear</button></div></div>
   <div class="tblwrap"><table><thead><tr><th style="width:40px"></th><th class="num">#</th><th>Defect</th><th>Severity</th><th class="num">On L2-3/5</th></tr></thead><tbody>${DT.filter(d=>!cfgQ||d.name.toLowerCase().includes(cfgQ.toLowerCase())).map(d=>{const en=STATE.enabled[d.n]!==false;return`<tr class="cfgrow ${en?'':'off'}"><td><input type="checkbox" class="cbx" data-en="${d.n}" ${en?'checked':''} aria-label="Run ${esc(d.name)}"></td><td class="num tnum">${d.n}</td><td>${esc(d.name)}</td><td><select class="in" data-sv="${d.n}" style="padding:4px 8px">${['Critical','Non-critical'].map(s=>`<option ${sevOf(d.n)===s?'selected':''}>${s}</option>`).join('')}</select></td><td class="num">${realCount(d.n)||'<span class="muted">—</span>'}</td></tr>`}).join('')}</tbody></table></div></section>`;
  $('autoOn').onchange=e=>{STATE.autoOn=e.target.checked;save();applyRules();vConfig()};
  $('th').oninput=e=>{$('thv').textContent=e.target.value+'%';const t=+e.target.value;const a=cand.filter(f=>f.conf>=t).length;$('cA').textContent=a;$('cR').textContent=cand.length-a};
  $('th').onchange=e=>{STATE.threshold=+e.target.value;save();applyRules();toast(`Threshold set to ${STATE.threshold}%`);vConfig()};
  $('cq').oninput=e=>{cfgQ=e.target.value;const p=e.target.selectionStart;vConfig();$('cq').focus();$('cq').setSelectionRange(p,p)};
  main.querySelectorAll('[data-en]').forEach(c=>c.onchange=()=>{STATE.enabled[c.dataset.en]=c.checked;save();vConfig()});
  main.querySelectorAll('[data-sv]').forEach(s=>s.onchange=()=>{STATE.sev[s.dataset.sv]=s.value;save();toast('Severity updated')});
  main.querySelectorAll('[data-bulk]').forEach(b=>b.onclick=()=>{DT.forEach(d=>STATE.enabled[d.n]=b.dataset.bulk==='all'||(b.dataset.bulk==='crit'&&sevOf(d.n)==='Critical'));save();vConfig()});
}

/* ---------- Evals ---------- */
function reviewedSet(){
  // expert decisions on findings (all towers) plus per-image decisions made in this console on L2-3/5
  const rows=F.filter(f=>f.review).map(f=>({type:f.type,ok:f.review.decision==='Confirmed',conf:f.conf,visit:f.visit}));
  Object.entries(STATE.dec).forEach(([k,v])=>{const f=F.find(x=>x.real&&x.dets.some(d=>d.id===k));if(f)rows.push({type:f.type,ok:v.d==='confirmed',conf:f.dets.find(d=>d.id===k).conf||f.conf,visit:CUR,live:true})});
  return rows;
}
function vEvals(){
  crumbs([['Evals']]);
  const rows=reviewedSet(),okN=rows.filter(r=>r.ok).length,prec=rows.length?okN/rows.length:0;
  const missed=STATE.fb.filter(x=>x.kind==='Missed defect').length,liveOk=rows.filter(r=>r.live&&r.ok).length;
  const recall=liveOk+missed?liveOk/(liveOk+missed):null;
  const byT={};rows.forEach(r=>{byT[r.type]=byT[r.type]||{ok:0,n:0,c:0};byT[r.type].n++;byT[r.type].c+=r.conf;if(r.ok)byT[r.type].ok++});
  const tl=Object.entries(byT).filter(([,v])=>v.n>=3).map(([t,v])=>({t:+t,p:v.ok/v.n,n:v.n,c:v.c/v.n})).sort((a,b)=>a.p-b.p);
  const bands=['HIGH','MEDIUM','LOW'].map(b=>REP.filter(r=>r.band===b).length);
  main.innerHTML=head('Model ops','Evals','How often the model is right, measured against human review decisions. Target from the RFP: 90% precision and recall.')+
  kpiRow([['Precision',Math.round(prec*100)+'%',`${okN} of ${rows.length} reviewed detections confirmed`,prec>=.9?'var(--ok)':'var(--warn)'],['Recall',recall==null?'—':Math.round(recall*100)+'%',recall==null?'log missed defects in the image viewer':`${missed} missed defect${missed!==1?'s':''} reported`],['Classes below 90%',tl.filter(x=>x.p<.9).length,`of ${tl.length} with 3+ reviews`],['Processing time','≤ 2 s','per image on GPU, field run'],['Field run bands',`${bands[0]} · ${bands[1]} · ${bands[2]}`,'HIGH · MEDIUM · LOW, L2-3/5']])+
  `<div class="grid g2"><section class="panel"><div class="panel-h"><div><h3>Precision by defect type</h3><p class="small muted">Weakest classes first. Dashed line: 90% target.</p></div></div><div class="panel-b"><div class="chartbox" style="height:${Math.max(260,tl.length*22)}px"><canvas id="e1"></canvas></div></div></section>
  <section class="panel"><div class="panel-h"><div><h3>Precision by visit</h3><p class="small muted">Reviewed detections confirmed, per visit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="e2"></canvas></div></div></section>
  <section class="panel"><div class="panel-h"><div><h3>Confidence of confirmed vs rejected</h3><p class="small muted">Where the auto-approve threshold should sit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="e3"></canvas></div></div></section>
  <section class="panel"><div class="panel-h"><h3>Eval runs</h3></div><div class="tblwrap"><table><thead><tr><th>Run</th><th>Set</th><th class="num">Precision</th><th>Note</th></tr></thead><tbody>
   ${VISITS.map(V=>{const r=rows.filter(x=>x.visit===V.n&&!x.live);return`<tr><td class="mono">EV-${V.n}</td><td class="small">${V.label} reviews · ${r.length} findings</td><td class="num">${r.length?Math.round(r.filter(x=>x.ok).length/r.length*100)+'%':'—'}</td><td class="small muted">Expert review, all towers</td></tr>`}).join('')}
   <tr><td class="mono">EV-live</td><td class="small">This console · ${rows.filter(r=>r.live).length} image decisions</td><td class="num">${rows.filter(r=>r.live).length?Math.round(liveOk/rows.filter(r=>r.live).length*100)+'%':'—'}</td><td class="small muted">L2-3/5 frames reviewed here</td></tr></tbody></table></div></section></div>`;
  chartBar('e1',tl.map(x=>DTn[x.t].name.length>34?DTn[x.t].name.slice(0,32)+'…':DTn[x.t].name),[{label:'Precision %',data:tl.map(x=>Math.round(x.p*100)),colors:tl.map(x=>x.p<.9?cssv('--warn'):cssv('--ok'))}],true,false,o=>{o.scales.x.max=100;o.plugins.tooltip.callbacks={label:c=>`${c.raw}% · ${tl[c.dataIndex].n} reviews`}});
  chartLine('e2',VISITS.map(v=>v.label),[{label:'Precision %',data:VISITS.map(V=>{const r=rows.filter(x=>x.visit===V.n);return r.length?Math.round(r.filter(x=>x.ok).length/r.length*100):null})},{label:'Target',data:VISITS.map(()=>90),color:cssv('--muted-fg'),dash:[5,4]}],o=>{o.scales.y.min=50;o.scales.y.max=100});
  const bins=[65,70,75,80,85,90,95];chartBar('e3',bins.map(b=>`${b}–${b+4}%`),[{label:'Confirmed',data:bins.map(b=>rows.filter(r=>r.ok&&r.conf>=b&&r.conf<b+5).length),k:'ok'},{label:'Rejected',data:bins.map(b=>rows.filter(r=>!r.ok&&r.conf>=b&&r.conf<b+5).length),k:'crit'}],false,true);
}

/* ---------- Drift detection ---------- */
function psi(ref,curv,edges){const h=a=>{const c=new Array(edges.length+1).fill(0);a.forEach(v=>{let i=edges.findIndex(e=>v<e);if(i<0)i=edges.length;c[i]++});return c.map(x=>Math.max(x/a.length,1e-4))};const r=h(ref),c=h(curv);return r.reduce((s,ri,i)=>s+(c[i]-ri)*Math.log(c[i]/ri),0)}
const psiTag=p=>p==null?'<span class="muted">—</span>':`<span class="psi ${p<.1?'ok':p<.25?'watch':'drift'}">PSI ${p.toFixed(2)} · ${p<.1?'Stable':p<.25?'Watch':'Drift'}</span>`;
async function vDrift(){
  crumbs([['Drift detection']]);
  main.innerHTML=head('Model ops','Drift detection','Watches whether new surveys still look like the data the model was proven on, and whether its predictions are shifting.')+`<div class="panel empty">Measuring the field-run reference frames…</div>`;
  const ref=await refQuality();if(!location.hash.startsWith('#drift'))return;
  const up=STATE.up,cq=up?.q||null;
  const feats=[['b','Brightness','mean grey level'],['c','Contrast','grey-level spread'],['s','Sharpness','edge energy; low means blur']];
  const edges=k=>{const v=ref.map(q=>q[k]);return[.1,.25,.5,.75,.9].map(p=>pct(v,p))};
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const confBy=V=>F.filter(f=>f.visit===V&&!f.real).map(f=>f.conf),cE=[70,75,80,85,90,95];
  const pP=VISITS.map(V=>psi(confBy(1),confBy(V.n),cE));
  const freq=V=>{const a=F.filter(f=>f.visit===V&&confirmed(f)),m={};a.forEach(f=>m[f.type]=(m[f.type]||0)+1);return{m,n:a.length}};
  const f1=freq(1),f4=freq(CUR),shift=DT.map(d=>({d,a:(f1.m[d.n]||0)/f1.n,b:(f4.m[d.n]||0)/f4.n})).map(x=>({...x,delta:x.b-x.a})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)).slice(0,6);
  main.innerHTML=head('Model ops','Drift detection','Watches whether new surveys still look like the data the model was proven on, and whether its predictions are shifting.')+
  `<section class="panel"><div class="panel-h"><div><h2>Input drift · image quality</h2><p class="small muted">Reference: ${ref.length} L2-3/5 field-run frames. Current: ${up?`${esc(up.name)} · ${up.q.length} ${up.kind==='video'?'frames':'images'} · ${fmtT(up.at)}`:'no upload yet'}</p></div>${up?'':'<a class="btn sm" href="#workflow">Upload a survey</a>'}</div>
   <div class="tblwrap"><table><thead><tr><th>Feature</th><th class="num">Reference mean</th><th class="num">Current mean</th><th>Status</th></tr></thead><tbody>${feats.map(([k,l,d])=>`<tr><td><b>${l}</b><div class="small muted">${d}</div></td><td class="num">${mean(ref.map(q=>q[k])).toFixed(1)}</td><td class="num">${cq?mean(cq.map(q=>q[k])).toFixed(1):'—'}</td><td>${psiTag(cq?psi(ref.map(q=>q[k]),cq.map(q=>q[k]),edges(k)):null)}</td></tr>`).join('')}</tbody></table></div>
   <div class="panel-b"><div class="chartbox"><canvas id="r1"></canvas></div></div></section>
  <div class="grid g2"><section class="panel"><div class="panel-h"><div><h3>Prediction drift · confidence</h3><p class="small muted">Model confidence each visit vs Visit 1</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="r2"></canvas></div></div>
   <div class="tblwrap"><table><tbody>${VISITS.map((V,i)=>`<tr><td>${V.label}</td><td class="num">${confBy(V.n).length} findings</td><td>${i?psiTag(pP[i]):'<span class="muted">Baseline</span>'}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="panel"><div class="panel-h"><div><h3>Class mix shift</h3><p class="small muted">Share of confirmed defects, Visit 1 → latest</p></div></div><div class="tblwrap"><table><thead><tr><th>Defect</th><th class="num">Visit 1</th><th class="num">Latest</th><th class="num">Change</th></tr></thead><tbody>${shift.map(x=>`<tr><td class="small">${esc(x.d.name)}</td><td class="num">${(x.a*100).toFixed(1)}%</td><td class="num">${(x.b*100).toFixed(1)}%</td><td class="num" style="color:${x.delta>0?'var(--crit)':'var(--ok)'}">${x.delta>0?'+':''}${(x.delta*100).toFixed(1)} pts</td></tr>`).join('')}</tbody></table></div>
   <div class="panel-b"><p class="small muted">PSI under 0.10 is stable, 0.10–0.25 worth watching, above 0.25 means the data has drifted enough to re-check accuracy before trusting auto-approval.</p></div></section></div>`;
  const bE=[40,60,80,100,120,140,160,180,200],lab=bE.map((b,i)=>i?`${bE[i-1]}–${b}`:`<${b}`);
  const hist=a=>bE.map((b,i)=>a.filter(v=>v<b&&(i?v>=bE[i-1]:true)).length/Math.max(1,a.length)*100);
  chartBar('r1',lab,[{label:'Reference brightness %',data:hist(ref.map(q=>q.b)),k:'muted'}].concat(cq?[{label:'Current brightness %',data:hist(cq.map(q=>q.b))}]:[]));
  chartLine('r2',VISITS.map(v=>v.label),[{label:'Mean confidence %',data:VISITS.map(V=>{const a=confBy(V.n);return a.length?+(mean(a)).toFixed(1):null})},{label:'Share below 80% (%)',data:VISITS.map(V=>{const a=confBy(V.n);return a.length?Math.round(a.filter(c=>c<80).length/a.length*100):null}),color:cssv('--warn')}]);
}

/* ---------- RL loop ---------- */
function vRL(){
  crumbs([['RL loop']]);
  const fb=[...STATE.fb].reverse(),wrong=STATE.fb.filter(x=>x.kind!=='Confirmed'),target=200,base=STATE.retrains.at(-1)?.labels||0;
  const byT={};wrong.forEach(x=>{byT[x.type]=(byT[x.type]||0)+1});
  main.innerHTML=head('Model ops','Reinforcement learning loop','Every rejection, corrected box, wrong label and missed defect from human review is logged here as feedback for the next retraining run.',`<button class="btn primary" id="rtq" ${wrong.length?'':'disabled'}>Queue retraining run</button>`)+
  kpiRow([['Feedback logged',STATE.fb.length,'decisions and reports'],['Corrections',wrong.length,'rejections, wrong labels, misses','var(--crit)'],['Confirmations',STATE.fb.length-wrong.length,'positive labels'],['Next retrain',`${Math.min(target,STATE.fb.length)}/${target}`,'labels collected for the batch']])+
  `<section class="panel"><div class="panel-b grid" style="gap:8px"><div style="display:flex;justify-content:space-between" class="small"><span>Retraining batch</span><span class="tnum">${STATE.fb.length} of ${target} labels</span></div><div class="bar"><i style="width:${Math.min(100,STATE.fb.length/target*100)}%"></i></div></div></section>
  <div class="grid g-73"><section class="panel"><div class="panel-h"><div><h2>Feedback log</h2><p class="small muted">Newest first. Logged per image from the human review viewer.</p></div></div>
   ${fb.length?`<div class="tblwrap"><table><thead><tr><th>When</th><th></th><th>Finding</th><th>Feedback</th><th>Reason</th></tr></thead><tbody>${fb.map(x=>`<tr><td class="small tnum">${fmtT(x.at)}</td><td style="width:64px">${x.img?`<button class="thumb" style="width:56px" data-open="${x.fid}" data-di="${Math.max(0,Fid[x.fid]?.dets.findIndex(d=>d.img===x.img))}"><img src="${thm(x.view||x.img)}" alt="">${x.box?boxDiv(x.box,'ubox'):''}</button>`:''}</td><td class="small"><a href="#ticket-${x.fid}">${x.fid}</a><br>${esc(DTn[x.type]?.name)}</td><td>${x.kind==='Confirmed'?'<span class="chip st-Closed">Confirmed</span>':x.kind==='Missed defect'?'<span class="chip st-Inprogress">Missed defect</span>':x.kind==='Box corrected'?'<span class="chip st-Assigned">Box corrected</span>':`<span class="chip st-Open">${esc(x.kind)}</span>`}</td><td class="small" style="max-width:280px">${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">No feedback yet. Open a finding in <a href="#results-L2-3-5">Defect results</a> and confirm or reject its frames.</div>`}</section>
  <section class="panel"><div class="panel-h"><h2>Retraining runs</h2></div>${STATE.retrains.length?'':'<div class="empty">No retraining runs queued yet.</div>'}<div class="tblwrap"><table><thead><tr><th>Run</th><th class="num">Labels</th><th>Status</th></tr></thead><tbody>${[...STATE.retrains].reverse().map(r=>`<tr><td><span class="mono">${r.id}</span><div class="small muted">${fmtT(r.at)} · ${esc(r.note)}</div></td><td class="num">${r.labels}</td><td>${r.status==='Completed'?'<span class="chip st-Closed">Completed</span>':'<span class="chip st-Assigned">Queued</span>'}</td></tr>`).join('')}</tbody></table></div>
   ${Object.keys(byT).length?`<div class="panel-b"><span class="label">Corrections by defect</span><div class="grid" style="gap:6px;margin-top:8px">${Object.entries(byT).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`<div style="display:flex;justify-content:space-between;gap:8px" class="small"><span>${esc(DTn[t].name)}</span><b class="tnum">${n}</b></div>`).join('')}</div></div>`:''}</section></div>`;
  $('rtq').onclick=()=>{STATE.retrains.push({id:'RT-'+String(1+STATE.retrains.length).padStart(3,'0'),at:new Date().toISOString(),labels:STATE.fb.length,status:'Queued',note:`${wrong.length} corrections from human review`});save();toast('Retraining run queued');vRL()};
}

/* ---------- Analytics ---------- */
let aLine='all',cType=null;
function vAnalytics(){
  crumbs([['Analytics']]);
  main.innerHTML=head('Insight','Defect analytics','Which defects are rising, where they cluster, and how fast crews close them.',`<label class="chips" for="al"><span class="label">Line</span><select class="in" id="al"><option value="all">All lines</option>${LINES.map(L=>`<option value="${L.id}" ${aLine===L.id?'selected':''}>${L.name}</option>`).join('')}</select></label>`)+
  `<div class="grid g2">
   <section class="panel"><div class="panel-h"><div><h3>Rising defect types</h3><p class="small muted">Towers affected per visit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="a1"></canvas></div></div></section>
   <section class="panel"><div class="panel-h"><div><h3>Top 5 contributors · ${CV.label}</h3><p class="small muted">Towers affected on the latest visit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="a2"></canvas></div></div></section>
   <section class="panel"><div class="panel-h"><div><h3>Critical vs non-critical</h3><p class="small muted">Confirmed defect types per visit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="a3"></canvas></div></div></section>
   <section class="panel"><div class="panel-h"><div><h3>Days to close vs SLA</h3><p class="small muted">Average across closed tickets</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="a4"></canvas></div></div></section>
   <section class="panel"><div class="panel-h"><div><h3>Open and closed by line · ${CV.label}</h3></div></div><div class="panel-b"><div class="chartbox"><canvas id="a5"></canvas></div></div></section>
   <section class="panel"><div class="panel-h"><div><h3>Repeat rate by defect type</h3><p class="small muted">Found again on the next visit</p></div></div><div class="panel-b"><div class="chartbox"><canvas id="a6"></canvas></div></div></section>
  </div>
  <section class="panel"><div class="panel-h"><div><h3>Where defects cluster · ${CV.label}</h3><p class="small muted">Share of each line's towers with the chosen defect, against the network average</p></div><label class="chips" for="cdt"><span class="label">Defect</span><select class="in" id="cdt"></select></label></div><div class="panel-b grid g2"><div class="chartbox"><canvas id="a9"></canvas></div><div id="clusters" class="grid" style="gap:8px;align-content:start"></div></div></section>`;
  $('al').onchange=e=>{aLine=e.target.value;route()};
  const AF=F.filter(f=>(aLine==='all'||f.line===aLine)&&confirmed(f)&&enabled(f)),labels=VISITS.map(v=>v.label),short=n=>{const s=DTn[n].name;return s.length>28?s.slice(0,26)+'…':s};
  const growth=DT.map(D=>{const s=VISITS.map(V=>new Set(AF.filter(f=>f.type===D.n&&f.visit===V.n).map(f=>f.tower)).size);return{D,s,g:s.at(-1)-s[0]}}).sort((a,b)=>b.g-a.g).slice(0,4);
  chartLine('a1',labels,growth.map(x=>({label:short(x.D.n),data:x.s})));
  const c4=AF.filter(f=>f.visit===CUR),agg={};c4.forEach(f=>agg[f.type]=(agg[f.type]||0)+1);
  const top=Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,5);
  chartBar('a2',top.map(([t])=>short(+t)),[{label:'Towers',data:top.map(x=>x[1])}],true);
  chartBar('a3',labels,[{label:'Critical',data:VISITS.map(V=>AF.filter(f=>f.visit===V.n&&sev(f)==='Critical').length),k:'crit'},{label:'Non-critical',data:VISITS.map(V=>AF.filter(f=>f.visit===V.n&&sev(f)!=='Critical').length),k:'muted'}],false,true);
  const sv=['Critical','Non-critical'];
  chartBar('a4',sv,[{label:'Avg days to close',data:sv.map(s=>{const c=AF.filter(f=>f.closed&&sev(f)===s);return c.length?Math.round(c.reduce((a,f)=>a+(f.closed-f.opened)/day,0)/c.length):0})},{label:'SLA days',data:sv.map(s=>SLA[s]),k:'muted'}]);
  const ls=LINES.filter(L=>aLine==='all'||L.id===aLine);
  chartBar('a5',ls.map(L=>L.name),[{label:'Open',data:ls.map(L=>c4.filter(f=>f.line===L.id&&openish(f)).length),k:'crit'},{label:'Closed',data:ls.map(L=>c4.filter(f=>f.line===L.id&&f.status==='Closed').length),k:'ok'}],true,true);
  const rr=DT.map(D=>{const fs=AF.filter(f=>f.type===D.n&&f.visit<CUR);const rep=fs.filter(f=>AF.some(g=>g.tower===f.tower&&g.type===f.type&&g.visit===f.visit+1)).length;return{D,r:fs.length?Math.round(rep/fs.length*100):0,n:fs.length}}).filter(x=>x.n>=4).sort((a,b)=>b.r-a.r).slice(0,8);
  chartBar('a6',rr.map(x=>short(x.D.n)),[{label:'Repeat rate %',data:rr.map(x=>x.r)}],true);
  const NF=F.filter(f=>f.visit===CUR&&confirmed(f)&&enabled(f)),nT=id=>TOWERS.filter(t=>t.line===id).length;
  const types=[...new Set(NF.map(f=>f.type))].sort((a,b)=>NF.filter(f=>f.type===b).length-NF.filter(f=>f.type===a).length);
  if(!types.includes(cType))cType=types[0];
  const cnt=(id,t)=>NF.filter(f=>f.line===id&&f.type===t).length,net=t=>Math.round(NF.filter(f=>f.type===t).length/TOWERS.length*100);
  $('cdt').innerHTML=types.map(t=>`<option value="${t}" ${t===cType?'selected':''}>${esc(DTn[t].name)}</option>`).join('');
  $('cdt').onchange=e=>{cType=+e.target.value;route()};
  const data=ls.map(L=>Math.round(cnt(L.id,cType)/nT(L.id)*100)).concat([net(cType)]);
  chartBar('a9',ls.map(L=>L.name).concat(['Network average']),[{label:'% of towers',data,colors:data.map((v,i)=>i===data.length-1?cssv('--border'):v>net(cType)?cssv('--primary'):cssv('--primary-muted'))}],true,false,o=>{o.scales.x.max=100;o.scales.x.ticks.callback=v=>v+'%'});
  const combos=[];ls.forEach(L=>types.forEach(t=>{const n=cnt(L.id,t);if(n>=2)combos.push({L,t,n,r:Math.round(n/nT(L.id)*100),nr:net(t)})}));combos.sort((a,b)=>(b.r-b.nr)-(a.r-a.nr));
  $('clusters').innerHTML=`<span class="label">Biggest clusters</span>`+combos.slice(0,5).map(c=>`<button class="clu" data-t="${c.t}"><b>${esc(c.L.name)} · ${esc(DTn[c.t].name)}</b><span class="small muted tnum">${c.n} of ${nT(c.L.id)} towers (${c.r}%) · network ${c.nr}%</span><span class="bar"><i style="width:${c.r}%"></i><s style="left:${c.nr}%"></s></span></button>`).join('')+`<p class="small muted">A cluster is a line where far more towers carry a defect than the network average, shown as the dark tick.</p>`;
  main.querySelectorAll('.clu').forEach(b=>b.onclick=()=>{cType=+b.dataset.t;route()});
}

/* ---------- Lines: open defects per line and the defect types driving them ---------- */
function vLines(){
  crumbs([['Lines']]);
  const c=cur();
  main.innerHTML=head(`Latest · ${CV.label}`,'Transmission lines','Open defects per line on the latest visit, and the defect types driving them. Open a line for its map, visit trend and towers.')+
  `<div class="grid g2">${LINES.map(L=>{const l=c.filter(f=>f.line===L.id&&confirmed(f)),o=l.filter(openish),agg={};l.forEach(f=>agg[f.type]=(agg[f.type]||0)+1);
    const top=Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top.length?top[0][1]:1;
    return`<section class="panel"><div class="panel-h"><div><h3><a href="#line-${L.id}">${esc(L.name)}</a></h3><p class="small muted">${TOWERS.filter(t=>t.line===L.id).length} towers · ${L.stage}</p></div><div class="chips"><span class="chip st-Open">${o.length} open</span><span class="chip sev-Critical">${o.filter(f=>sev(f)==='Critical').length} critical</span><span class="chip st-Pendingreview">${c.filter(f=>f.line===L.id&&pending(f)).length} in review</span><span class="chip st-Closed">${l.filter(f=>f.status==='Closed').length} closed</span></div></div>
    <div class="panel-b grid" style="gap:10px"><span class="label">Top 5 defect types</span>${top.length?top.map(([t,n])=>`<a href="#defect-${t}" style="color:inherit;text-decoration:none;display:grid;grid-template-columns:minmax(0,1fr) 56px;gap:10px;align-items:center"><div style="display:grid;gap:4px;min-width:0"><span class="small">${esc(DTn[t].name)}</span><div class="bar"><i style="width:${n/mx*100}%"></i></div></div><span class="tnum small" style="text-align:right">${n} twr</span></a>`).join(''):'<p class="small muted">No confirmed defects on the latest visit.</p>'}</div></section>`}).join('')}</div>`;
}

/* ---------- Towers: every tower in the cluster, filterable ---------- */
let towerFilter='all';
function vTowers(){
  crumbs([['Towers']]);
  const crit=T=>towerOpen(T.id).some(f=>sev(f)==='Critical'),rep=T=>cur().some(f=>f.tower===T.id&&f.repeat&&confirmed(f));
  const list=TOWERS.filter(T=>towerFilter==='all'||(towerFilter==='crit'?crit(T):towerFilter==='rep'?rep(T):isOnb(T.id)));
  main.innerHTML=head(`Latest · ${CV.label}`,'Towers','Open a tower to see its current defects next to every previous visit.',`<div class="seg" role="group" aria-label="Filter towers">${[['all',`All ${TOWERS.length}`],['crit','Critical open'],['rep','Has repeats'],['onb','Onboarded']].map(([k,l])=>`<button type="button" data-tf="${k}" class="${towerFilter===k?'on':''}">${l}</button>`).join('')}</div>`)+
  `<section class="panel"><div class="panel-h"><span class="small muted tnum">${list.length} tower${list.length===1?'':'s'}</span></div>${list.length?towerTable(list,{line:true}):'<div class="empty">No towers match this filter.</div>'}</section>`;
  main.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{towerFilter=b.dataset.tf;route()});
}

function vNotFound(){crumbs([['Not found']]);main.innerHTML=`<div class="empty"><h2>That page doesn't exist</h2><p style="margin-top:8px"><a href="#overview">Back to overview</a></p></div>`}

/* ---------- router ---------- */
function route(){
  killCharts();
  const pc=cur().filter(pending).length;$('rvct').textContent=pc||'';$('rvct').hidden=!pc;
  const rc=STATE.fb.filter(x=>x.kind!=='Confirmed').length;$('rlct').textContent=rc||'';$('rlct').hidden=!rc;
  $('footOnb').textContent=`${STATE.onb.length} tower${STATE.onb.length>1?'s':''} onboarded`;
  const h=(location.hash||'#overview').slice(1);
  const pre=[['tower-',vTower,'towers'],['ticket-',vTicket,'tickets'],['line-',vLine,'lines'],['defect-',x=>vDefect(+x),'overview'],['results-',vResults,'results']];
  const m=pre.find(([p])=>h.startsWith(p));
  if(m){setNav(m[2]);m[1](h.slice(m[0].length))}
  else{const map={overview:vOverview,lines:vLines,towers:vTowers,onboarding:vOnboarding,workflow:vWorkflow,results:()=>vResults('L2-3-5'),review:vReview,tickets:vTickets,config:vConfig,evals:vEvals,drift:vDrift,rl:vRL,analytics:vAnalytics};setNav(map[h]?h:'');(map[h]||vNotFound)()}
  bindRows();
  main.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openViewer(b.dataset.open,+(b.dataset.di||0))}));
  main.querySelectorAll('[data-big]').forEach(b=>b.onclick=()=>{$('modal').innerHTML=`<div class="mbox" style="grid-template-columns:1fr"><div class="mimg"><div class="stage"><img src="${img(+b.dataset.big)}" alt="Looking up from inside the tower base"></div><div class="zooms" style="justify-content:space-between;color:#CBD5E1;font-size:12.5px"><span>Looking up from inside the tower base at Halvad. Inner nut and bolt positions are not reachable from an orbit flown outside the structure.</span><button class="x" id="mx2">×</button></div></div></div>`;$('modal').hidden=false;$('mx2').onclick=()=>{$('modal').hidden=true}});
  window.scrollTo(0,0);renderRunbar();
}
window.addEventListener('hashchange',()=>{if(MV){$('modal').hidden=true;document.body.style.overflow='';MV=null}route()});
$('q').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const q=e.target.value.trim().toUpperCase().replace(/\s/g,'');const T=TOWERS.find(t=>t.id.toUpperCase()===q)||TOWERS.find(t=>t.id.toUpperCase().includes(q));if(T){location.hash='tower-'+T.slug;e.target.value=''}else toast('No tower matches '+e.target.value)});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!MV)route()})}catch(e){}
new MutationObserver(()=>{if(!MV)route()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
