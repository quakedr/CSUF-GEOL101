/* Run with: node history-builder/tests/run-tests.js
   Loads the engine and every level file the way the browser does, then checks for each level:
   1. every built-in case follows the rules and the clarity rule,
   2. "Make this" cases have exactly one correct order; "Put it in order" cases can swap only the pairs
      they declare as "can't tell" (amb),
   3. each Build-the-term check accepts a build that shows the term and rejects one that doesn't,
   4. 300 random legal builds run without errors. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..'),ctx={console,Math};vm.createContext(ctx);
for(const f of ['engine.js','level1.js','level2.js','level3.js','level4.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
const G=vm.runInContext('GH',ctx),L='ABCDEFGHIJ'.split('');let fail=0,count=0;
const bad=(...m)=>{console.log('FAIL',...m);fail++};
const anyStep=(t,H)=>H.some((_,k)=>k>0&&t.chk(H.slice(0,k+1),G.analyze(H,k+1)));
function mk(specs,cap,name,check=true){if(specs[0].t!=='base')specs=[{t:'base'},...specs];const H=[];let li=0;
 for(const sp of specs){if(check&&sp.t!=='base'){const r=G.rules(H,cap)[G.keyOf(sp)];if(!r.ok)bad(name,'rule blocks',sp.t,r.why)}
  G.commit(H,sp,G.ROCKEV.includes(sp.t)?L[li++]:undefined)}return H}
function swaps(c,H){const g=G.grid(H),out=[];for(let a=1;a<c.length;a++)for(let z=a+1;z<c.length;z++){const o=c.map((_,k)=>k);[o[a],o[z]]=[o[z],o[a]];
 if(G.same(G.grid(G.build(o.map(k=>c[k]),o.filter(k=>G.ROCKEV.includes(c[k].t)).map(k=>H[k].L))),g)>=.998)out.push(a+'-'+z)}return out}
const TESTS={1:[
 ['ang',[{t:'dep',r:2},{t:'dep',r:3},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:4}],true],['ang',[{t:'dep',r:2},{t:'dep',r:3},{t:'erode'},{t:'dep',r:4}],false],
 ['non',[{t:'dep',r:2}],true],['non',[{t:'lava',xv:80}],false],
 ['dis',[{t:'dep',r:2},{t:'erode'},{t:'dep',r:3}],true],['dis',[{t:'dep',r:2},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:3}],false],
 ['dike2',[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'}],true],['dike2',[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'},{t:'erode',d:15}],true],['dike2',[{t:'dep',r:2},{t:'dike'}],false],
 ['incl',[{t:'plut'},{t:'erode'},{t:'dep',r:2}],true],['incl',[{t:'plut'},{t:'erode'},{t:'dep',r:3}],false],
 ['fault',[{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'n',dir:1,x0:80},{t:'erode'},{t:'dep',r:4}],true],['fault',[{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'r',dir:-1,x0:80}],false],
 ['lava',[{t:'dep',r:2},{t:'lava',xv:80},{t:'dep',r:3}],true],['lava',[{t:'dep',r:2},{t:'lava',xv:80}],false]],
 2:[
 ['nf',[{t:'dep',r:2},{t:'fault',kind:'n',dir:1,x0:80}],true],['nf',[{t:'dep',r:2},{t:'fault',kind:'r',dir:1,x0:80}],false],
 ['rf',[{t:'dep',r:2},{t:'fault',kind:'r',dir:1,x0:80}],true],
 ['anti',[{t:'dep',r:4},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'a'},{t:'erode',d:0}],true],['anti',[{t:'dep',r:4},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'erode',d:0}],false],
 ['syn',[{t:'dep',r:4},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'erode',d:0}],true],['syn',[{t:'dep',r:4},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'s'}],false],
 ['sill',[{t:'dep',r:4},{t:'dep',r:2},{t:'sill',rv:14}],true],['sill',[{t:'dep',r:4},{t:'dike'}],false],
 ['lavasill',[{t:'dep',r:4},{t:'dep',r:2},{t:'sill'},{t:'lava',xv:60}],true],['lavasill',[{t:'dep',r:4},{t:'lava',xv:60}],false],
 ['marble',[{t:'dep',r:4},{t:'dep',r:2},{t:'dike'}],true],['marble',[{t:'dep',r:2},{t:'dike'}],false],
 ['ffold',[{t:'dep',r:4},{t:'dep',r:2},{t:'fold',kind:'a'},{t:'fault',kind:'n',dir:1,x0:90},{t:'erode'}],true],['ffold',[{t:'dep',r:4},{t:'dep',r:2},{t:'fault',kind:'n',dir:1,x0:90},{t:'erode'}],false],
 ['ffoldi',[{t:'dep',r:4},{t:'dep',r:2},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike'},{t:'erode',d:0}],true],['ffoldi',[{t:'dep',r:4},{t:'dep',r:2},{t:'fold',kind:'s'},{t:'dike'},{t:'fault',kind:'r',dir:1,x0:50},{t:'erode',d:0}],false],
 ['ashfd',[{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike',rv:14},{t:'erode',d:0}],true],['ashfd',[{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'dike',rv:14},{t:'fault',kind:'r',dir:1,x0:50},{t:'erode',d:0}],false]]};
/* a shortest build for every term: must pass and must use exactly the term's min events */
const MINS={1:{ang:[{t:'dep',r:2},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:3}],non:[{t:'dep',r:2}],dis:[{t:'dep',r:2},{t:'erode'},{t:'dep',r:3}],
  dike2:[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'}],incl:[{t:'plut'},{t:'erode'},{t:'dep',r:2}],fault:[{t:'fault',kind:'n',dir:1,x0:80},{t:'erode'},{t:'dep',r:2}],lava:[{t:'lava',xv:80},{t:'dep',r:2}]},
 2:{nf:[{t:'dep',r:2},{t:'fault',kind:'n',dir:1,x0:80}],rf:[{t:'dep',r:2},{t:'fault',kind:'r',dir:1,x0:80}],
  anti:[{t:'dep',r:2},{t:'fold',kind:'a'},{t:'erode',top:12}],syn:[{t:'dep',r:2},{t:'fold',kind:'s'},{t:'erode',top:15}],
  sill:[{t:'dep',r:2},{t:'sill'}],lavasill:[{t:'dep',r:2},{t:'sill'},{t:'lava',xv:60}],marble:[{t:'dep',r:4},{t:'dike'}],
  ffold:[{t:'dep',r:2},{t:'fold',kind:'a'},{t:'fault',kind:'n',dir:1,x0:90}],ffoldi:[{t:'dep',r:2},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike'}],
  ashfd:[{t:'ash'},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike'}]}};
const OPTS=lv=>{const v=a=>a[Math.floor(Math.random()*a.length)],o=[{t:'plut',h:2+Math.floor(Math.random()*6),xp:45+Math.random()*70,rv:v([7,12,13])},{t:'dep',r:2+Math.floor(Math.random()*4)},{t:'lava',xv:40+Math.random()*80,rv:v([9,16,17])},{t:'ash'},{t:'dike',rv:v([8,14,15])},{t:'tilt',a:18},{t:'tilt',a:-18},{t:'fold',kind:v(['a','s'])},{t:'fault',kind:v(['n','r']),dir:v([1,-1]),x0:60+Math.random()*40},{t:'erode',d:Math.random()*12},{t:'erode',top:Math.random()*20},{t:'erode'}];
 if(lv>1)o.push({t:'sill',rv:v([8,14,15])});return o};
/* Level 3: static dated cases */
function checkL3(V){G.opts.l2=true;V.cases.forEach((c,ci)=>{const name=`L3 case ${ci}`,H=mk(c.spec,V.cap,name);count++;const A=G.analyze(H,H.length),n=c.spec.length;
 if(n-1>V.cap)bad(name,'too many events');if(c.ages.length!==n)bad(name,'ages length');
 for(let i=1;i<n;i++)if(!(c.ages[i]<c.ages[i-1]))bad(name,'ages not decreasing at',i);
 for(const i in c.fossils){const o=V.overlap(c,+i);if(!(o.old>o.young))bad(name,'empty fossil overlap',i);if(!(c.ages[i]<=o.old&&c.ages[i]>=o.young))bad(name,'age outside fossil overlap',i);if(!A.vis.has(+i))bad(name,'fossil layer not visible',i)}
 for(const i in c.dates){const L=V.lab(c,+i);if(!A.vis.has(+i))bad(name,'dated unit not visible',i);if(c.dates[i].m==='U'&&!['base','ash','dike','sill','plut','lava'].includes(H[i].t))bad(name,'U-Pb on a non-igneous unit',i);
  if(c.dates[i].m==='C'&&!(c.ages[i]<.05&&c.spec[i].org))bad(name,'C-14 must be young organic material',i);
  if(!L.suspect&&Math.abs(L.age-(L.m==='U'?c.ages[i]:c.ages[i]*1e6))>1e-6*Math.max(1,c.ages[i]))bad(name,'lab age mismatch',i)}
 const W=V.windows(c);W.forEach((w,i)=>{if(i&&!(w.old>=w.young))bad(name,'empty window for event',i,JSON.stringify(w));if(i&&!(c.ages[i]<=w.old+1e-9&&c.ages[i]>=w.young-1e-9)&&!(c.dates[i]&&c.dates[i].suspect))bad(name,'true age outside its window',i)});
 const f=c.fq;if(f){for(const i of f.layers)if(!c.fossils[i])bad(name,'fossil question layer has no fossils',i);if(!(f.below<f.event&&f.event<f.above&&c.fossils[f.below]&&c.fossils[f.above]))bad(name,'bad fossil event bracket')}
 const q=c.cq;if(q&&q.bracket){const b=q.bracket;if(!(b.below<b.i&&b.i<b.above&&c.dates[b.below]&&c.dates[b.above]))bad(name,'bad clock bracket')}
 if(q&&q.check&&q.check.type==='suspect'){const i=q.check.i,L=V.lab(c,i);if(!c.ages.slice(1,i).some(a=>L.age>a))bad(name,'suspect date does not contradict the order')}
 if(G.clarity(H).some(m=>/pipe/.test(m)))bad(name,'lava feeder pipe not connected to its flow');
 const e=c.hunt.e,good=Object.keys(c.dates).map(Number);if(!good.some(i=>i<e&&i>0)||!good.some(i=>i>e))bad(name,'sample hunt needs dated rocks on both sides of the event')})}
function checkL4(V){G.opts.l2=true;const un=H=>i=>G.un(H,i);
 const base=(name,spec,ages,fossils,org,dated)=>{const H=mk(spec,14,name,false);count++;const A=G.analyze(H,H.length),n=spec.length;
  if(ages.length!==n)bad(name,'ages length');for(let i=1;i<n;i++)if(!(ages[i]<ages[i-1]))bad(name,'ages not decreasing at',i);
  for(const i in fossils){if(!A.vis.has(+i))bad(name,'fossil layer not visible',i);for(const f of fossils[i]){const F=V.KEY[f];if(!F)bad(name,'unknown fossil',f);else if(!(ages[i]<=F.old&&ages[i]>=F.young))bad(name,'age outside key-fossil era',i,f)}}
  for(const i of org){if(!A.vis.has(i))bad(name,'charcoal layer not visible',i);if(H[i].t!=='dep')bad(name,'charcoal must be in a layer',i)}
  for(const m of G.clarity(H))bad(name,'clarity:',m);
  const W=V.windows(spec,ages,fossils,dated);W.forEach((w,i)=>{if(!(w.old>=w.young))bad(name,'empty window',i);if(!(ages[i]<=w.old+1e-9&&ages[i]>=w.young-1e-9))bad(name,'true age outside window',i);if(!V.erasFor(w).includes(V.eraOf(ages[i])))bad(name,'true era not allowed',i)});
  return{H,A}};
 V.cases.forEach((c,ci)=>{const name=`L4 case ${ci}`,{H,A}=base(name,c.spec,c.ages,c.fossils,c.org,c.dates);
  for(const i in c.dates){if(!A.vis.has(+i))bad(name,'dated unit not visible',i);const d=V.labData(c,H,+i);if(d.m!==c.dates[i])bad(name,'date type disagrees with lab rule',i,d.m,c.dates[i])}
  const sk=c.errors.find(e=>e.type==='skip');if(sk&&c.errors.some(e=>e.i===sk.i+1))bad(name,'the event after a skipped erosion cannot hold another mistake');
  for(const er of c.errors){const e=H[er.i],ok={verb:['dike','plut','sill'].includes(e.t),verbLava:e.t==='lava',era:!!c.fossils[er.i],skip:e.t==='erode'&&er.i<H.length-1,c14:(c.fossils[er.i]||[]).includes('bone'),incl:e.t==='dep'&&(e.pebEv||[]).some(v=>A.vis.has(v))}[er.type];if(!ok)bad(name,'planted mistake does not fit',er.type,er.i)}});
 V.stories.forEach(s=>s.variants.forEach((v,vi)=>{const name=`L4 story ${s.key}/${vi}`,spec=V.storySpec(s,v),fossils=V.storyFossils(s,v),org=V.storyOrg(s,v),c={ages:v.ages,fossils,org,burned:s.burned,claim:v.claim};
  const dated={};spec.forEach((sp,i)=>{const d=null});const {H}=base(name,spec,v.ages,fossils,org,{});
  const q=s.ask(un(H),v,v.ages,H);if(q.choices.filter(x=>x.ok).length!==1)bad(name,'needs exactly one right decision');if(!q.why.some(x=>x.ok))bad(name,'no right reason');
  for(const g of q.need)for(const i of g){const d=V.labData(c,H,i);if(!(d.m==='C'||d.m==='U'))bad(name,'needed sample cannot be dated',i)}
  if(q.every&&!(q.every.ans>=q.every.lo&&q.every.ans<=q.every.hi&&!(q.every.fence>=q.every.lo&&q.every.fence<=q.every.hi)))bad(name,'flood interval check');
  if(s.key==='fault'){const a=v.answer==='active';if(a!==(v.ages[4]<.0117))bad(name,'fault answer disagrees with ages');if(!a&&!(v.ages[7]>.0117))bad(name,'cover layer must predate the Holocene')}
  if(s.key==='volcano'){const d=V.labData(c,H,4);if((v.answer==='active')!==(!d.over&&d.age<.01))bad(name,'volcano answer disagrees with ages')}
  if(s.key==='dozer'){const d=V.labData(c,H,v.bones);if((v.answer==='stop')!==(d.age>.0117&&d.age<.05))bad(name,'bulldozer answer disagrees')}
  if(s.key==='dino'){const mz=Object.entries(fossils).some(([i,f])=>+i!==v.claim&&f.includes('bone'));if((v.answer==='dig')!==mz)bad(name,'dig answer disagrees');if(V.labData(c,H,v.claim).age>.05)bad(name,'claim bone must be C-14 datable')}}))}
for(const lv of Object.keys(G.LEVELS).map(Number)){const V=G.LEVELS[lv],cap=V.cap;G.opts.l2=lv>1;if(V.static){lv===4?checkL4(V):checkL3(V);continue}
 V.chal.forEach((c,i)=>{const name=`L${lv} Make this ${i}`,H=mk(c,cap,name);count++;if(c.length-1>cap)bad(name,'too many events');
  const cl=G.clarity(H);if(cl.length)bad(name,'clarity',cl);const s=swaps(c,H);if(s.length)bad(name,'swaps give the same picture',s)});
 V.order.forEach((o,i)=>{const c=o.spec,name=`L${lv} Put it in order ${i}`,H=mk(c,cap,name);count++;if(c.length-1>cap)bad(name,'too many events');
  const ambIdx=new Set(o.amb.flat()),cl=G.clarity(H).filter(m=>!ambIdx.has(+m.split(':')[0]));if(cl.length)bad(name,'clarity',cl);
  const s=swaps(c,H).sort().join(),want=o.amb.map(p=>p.join('-')).sort().join();if(s!==want)bad(name,'swappable pairs',s||'none','declared',want||'none');
  const A=G.analyze(H,H.length);H.forEach((e,j)=>{if(!j)return;const t=G.card(H,j,A)+G.reasons(H,j,A).map(r=>r.t).join('');if(/undefined|NaN/.test(t))bad(name,'text',t)})});
 const T=Object.fromEntries(V.tasks.map(t=>[t.id,t]));
 for(const[id,sp,exp]of TESTS[lv]||[]){if(!T[id]){bad('L'+lv,'no term',id);continue}const H=mk(sp,cap,`L${lv} term ${id}`);if(anyStep(T[id],H)!==exp)bad(`L${lv} term`,id,JSON.stringify(sp),'expected',exp)}
 for(const t of V.tasks)if(!(TESTS[lv]||[]).some(x=>x[0]===t.id&&x[2]))bad(`L${lv} term ${t.id} has no passing test`);
 for(const t of V.tasks){const sp=t.ex||(MINS[lv]||{})[t.id];if(!sp){bad(`L${lv} term ${t.id} has no shortest build`);continue}if(sp.length!==t.min)bad(`L${lv} term ${t.id}: shortest build has ${sp.length} events, min says ${t.min}`);const H=mk(sp,cap,`L${lv} shortest ${t.id}`);if(!anyStep(t,H))bad(`L${lv} term ${t.id}: shortest build does not pass`)}
 for(let r=0;r<300;r++){const H=[];let li=0;G.commit(H,{t:'base',r:lv>1&&Math.random()<.5?11:6},'Z');
  for(let s=0;s<cap;s++){const rs=G.rules(H,cap),o=OPTS(lv).filter(x=>rs[G.keyOf(x)].ok);if(!o.length){bad(`L${lv} random build stuck`,JSON.stringify(H.map(h=>h.sp)));break}
   const x=o[Math.floor(Math.random()*o.length)];try{G.commit(H,x,G.ROCKEV.includes(x.t)?L[li++]:undefined);G.describe(H,H.length-1,G.analyze(H,H.length),null)}catch(e){bad('crash',e.message,JSON.stringify(H.map(h=>h.sp)));break}}
  const last=H[H.length-1];if(H.length===cap+1&&(last.t==='tilt'||last.t==='fold'))bad('build ends with',last.t);
  for(const t of V.tasks)t.chk(H,G.analyze(H,H.length))}}
G.opts.l2=false;
console.log(fail?`${fail} problem(s) found.`:`All checks passed: ${count} cases, ${Object.values(G.LEVELS).reduce((s,v)=>s+(v.tasks||[]).length,0)} terms, 300 random builds per building level.`);process.exit(fail?1:0);
