/* Run with: node history-builder/tests/run-tests.js
   Loads the engine and every level file the way the browser does, then checks:
   1. every built-in case follows the rules and the clarity rule,
   2. every case has exactly one correct order (no swap of two events gives the same picture),
   3. each Build-the-term check accepts a build that shows the term and rejects one that doesn't,
   4. 300 random legal builds run without errors. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..'),ctx={console,Math};vm.createContext(ctx);
for(const f of ['engine.js','level1.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
const G=vm.runInContext('GH',ctx),CAP=G.LEVEL.cap,L='ABCDEFGHIJ'.split('');let fail=0;
const bad=(...m)=>{console.log('FAIL',...m);fail++};
function mk(specs,name){if(specs[0].t!=='base')specs=[{t:'base'},...specs];const H=[];let li=0;
 for(const sp of specs){if(sp.t!=='base'){const r=G.rules(H,CAP)[G.keyOf(sp)];if(!r.ok)bad(name,'rule blocks',sp.t,r.why)}
  G.commit(H,sp,G.ROCKEV.includes(sp.t)?L[li++]:undefined)}return H}
for(const[n,set]of[['Make this',G.CHAL],['Put it in order',G.ORDER]])set.forEach((c,i)=>{const name=`${n} case ${i}`,H=mk(c,name);
 if(c.length-1>CAP)bad(name,'has more than',CAP,'events');
 const cl=G.clarity(H);if(cl.length)bad(name,'clarity',cl);
 const g=G.grid(H);for(let a=1;a<c.length;a++)for(let z=a+1;z<c.length;z++){const o=c.map((_,k)=>k);[o[a],o[z]]=[o[z],o[a]];
  if(G.same(G.grid(G.build(o.map(k=>c[k]),o.filter(k=>G.ROCKEV.includes(c[k].t)).map(k=>H[k].L))),g)>=.998)bad(name,'swapping events',a,z,'gives the same picture')}
 if(n==='Put it in order'){const A=G.analyze(H,H.length);H.forEach((e,j)=>{if(!j)return;const t=G.card(H,j,A)+G.reasons(H,j,A).map(r=>r.t).join('');if(/undefined|NaN/.test(t))bad(name,'text',t)})}});
const T=Object.fromEntries(G.TASKS.map(t=>[t.id,t])),B={t:'base'};
const anyStep=(t,H)=>H.some((_,k)=>k>0&&t.chk(H.slice(0,k+1),G.analyze(H,k+1)));
[['ang',[{t:'dep',r:2},{t:'dep',r:3},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:4}],true],
 ['ang',[{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'a'},{t:'erode'},{t:'dep',r:4}],true],
 ['ang',[{t:'dep',r:2},{t:'dep',r:3},{t:'erode'},{t:'dep',r:4}],false],
 ['non',[{t:'dep',r:2}],true],['non',[{t:'plut'},{t:'erode'},{t:'dep',r:2}],true],['non',[{t:'lava',xv:80}],false],
 ['dis',[{t:'dep',r:2},{t:'erode'},{t:'dep',r:3}],true],['dis',[{t:'dep',r:2},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:3}],false],
 ['dike2',[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'}],true],['dike2',[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'},{t:'erode',d:15}],true],['dike2',[{t:'dep',r:2},{t:'dike'}],false],
 ['incl',[{t:'plut'},{t:'erode'},{t:'dep',r:2}],true],['incl',[{t:'plut'},{t:'erode'},{t:'dep',r:3}],false],
 ['fault',[{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'n',dir:1,x0:80},{t:'erode'},{t:'dep',r:4}],true],['fault',[{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'r',dir:-1,x0:80}],false],
 ['lava',[{t:'dep',r:2},{t:'lava',xv:80},{t:'dep',r:3}],true],['lava',[{t:'dep',r:2},{t:'lava',xv:80}],false]
].forEach(([id,sp,exp])=>{const H=mk(sp,'term '+id);if(anyStep(T[id],H)!==exp)bad('term',id,JSON.stringify(sp),'expected',exp)});
const OPTS=()=>[{t:'plut',h:2+Math.floor(Math.random()*6),xp:45+Math.random()*70},{t:'dep',r:2+Math.floor(Math.random()*4)},{t:'lava',xv:40+Math.random()*80},{t:'ash'},{t:'dike'},{t:'tilt',a:18},{t:'tilt',a:-18},{t:'fold',kind:'a'},{t:'fold',kind:'s'},{t:'fault',kind:Math.random()<.5?'n':'r',dir:Math.random()<.5?1:-1,x0:60+Math.random()*40},{t:'erode',d:Math.random()*12},{t:'erode'}];
for(let r=0;r<300;r++){const H=[];let li=0;G.commit(H,B,'Z');
 for(let s=0;s<CAP;s++){const rs=G.rules(H,CAP),o=OPTS().filter(x=>rs[G.keyOf(x)].ok);if(!o.length){bad('random build stuck',JSON.stringify(H.map(h=>h.sp)));break}
  const x=o[Math.floor(Math.random()*o.length)];try{G.commit(H,x,G.ROCKEV.includes(x.t)?L[li++]:undefined);G.describe(H,H.length-1,G.analyze(H,H.length),null)}catch(e){bad('crash',e.message,JSON.stringify(H.map(h=>h.sp)));break}}
 const last=H[H.length-1];if(H.length===CAP+1&&(last.t==='tilt'||last.t==='fold'))bad('build ends with',last.t);
 for(const t of G.TASKS)t.chk(H,G.analyze(H,H.length))}
console.log(fail?`${fail} problem(s) found.`:`All checks passed: ${G.CHAL.length+G.ORDER.length} cases, ${G.TASKS.length} terms, 300 random builds.`);process.exit(fail?1:0);
