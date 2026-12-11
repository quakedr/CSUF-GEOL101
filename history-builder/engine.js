/* Build a geological history: shared engine (all levels).
   The geology: how each event changes the cross-section, the rules, the wording, the checks.
   Level files (level1.js, ...) add their cases and terms to GH. */
var GH=(function(){
const VW=160,VH=90,X0=-120,DX=.5,NS=841,I0=240,I1=560,TH=9,BASE_TOP=44,OLD_TOP=34,D2R=Math.PI/180,T60=Math.tan(60*D2R),S60=Math.sin(60*D2R),C60=Math.cos(60*D2R);
const ROCK={1:{n:'unnamed base rock',fam:'',col:[150,150,150],pat:'hatch'},
 2:{n:'sandstone',fam:'sedimentary',from:'Sand',col:[236,208,140],pat:'dots'},
 3:{n:'shale',fam:'sedimentary',from:'Mud',col:[163,176,166],pat:'dash'},
 4:{n:'limestone',fam:'sedimentary',from:'Lime mud and shells',pl:1,col:[190,214,232],pat:'brick'},
 5:{n:'conglomerate',fam:'sedimentary',from:'Gravel',col:[198,164,118],pat:'circ'},
 6:{n:'gneiss',fam:'metamorphic',col:[180,152,192],pat:'band'},
 7:{n:'granite',fam:'igneous, intrusive',col:[244,182,172],pat:'cross'},
 8:{n:'basalt',fam:'igneous, intrusive',col:[70,76,88],pat:'speck'},
 9:{n:'basalt',fam:'igneous, extrusive',col:[104,72,74],pat:'vesic'},
 10:{n:'tuff',fam:'igneous, extrusive (volcanic ash)',col:[198,196,190],pat:'ash'},
 11:{n:'schist',fam:'metamorphic',col:[150,170,160],pat:'schist'},
 12:{n:'diorite',fam:'igneous, intrusive',col:[200,200,194],pat:'salt'},
 13:{n:'gabbro',fam:'igneous, intrusive',col:[78,94,84],pat:'crossL'},
 14:{n:'andesite',fam:'igneous, intrusive',col:[122,124,134],pat:'speck'},
 15:{n:'rhyolite',fam:'igneous, intrusive',col:[226,176,168],pat:'flow'},
 16:{n:'andesite',fam:'igneous, extrusive',col:[128,110,114],pat:'vesic'},
 17:{n:'rhyolite',fam:'igneous, extrusive',col:[220,164,152],pat:'vesic'}};
const IGMET=[6,7,8,9,11,12,13,14,15,16,17],BAKE={2:'quartzite',3:'hornfels',4:'marble',10:'hornfels'};
const LAVA={9:[7.5,19,3.2,72],16:[10,15,2.4,50],17:[12,12,1.6,34]};
const opts={l2:false};
const flat=v=>new Float32Array(NS).fill(v);
function S(a,x){let f=(x-X0)/DX;if(f<=0)return a[0];if(f>=NS-1)return a[NS-1];const i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)}
function vis(a,m){let r=m==='min'?1e9:m==='max'?-1e9:0;for(let i=I0;i<=I1;i++){const v=a[i];if(m==='min')r=Math.min(r,v);else if(m==='max')r=Math.max(r,v);else r+=v}return m==='mean'?r/(I1-I0+1):r}
const fr=v=>v-Math.floor(v);
function hash(a,b){const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
const foldF=x=>Math.cos((x-80)*2*Math.PI/150);
const ashTh=x=>3.2+2.2*Math.min(1,Math.max(0,x/160));
function lavaTh(e,x){const d=Math.abs(x-e.xv),L=LAVA[e.rock]||LAVA[9];return Math.max(0,L[0]*(1-d/L[1]),L[2]*(1-d/L[3]))}
let gR=0,gE=-2,gU=0,gV=0,gB=0,gF=-1,gP=0;
/* rock at (x,y) after events 0..k: trace the point back through time */
function q(H,k,x,y){gB=0;gF=-1;gP=0;
 for(let i=k;i>=0;i--){const e=H[i],t=e.tt;
  switch(e.t){
  case'tilt':{const a=-e.ang*t*D2R,c=Math.cos(a),s=Math.sin(a),dx=x-e.cx,dy=y-e.cy;x=e.cx+dx*c-dy*s;y=e.cy+dx*s+dy*c;break}
  case'fold':y-=e.A*t*foldF(x);break;
  case'fault':{const xp=e.x0+e.dir*(e.y0-y)/T60;if(gF<0&&Math.abs(x-xp)*S60<.32)gF=i;if((x-xp)*e.dir>0){x-=e.dx*t;y-=e.dy*t}break}
  case'erode':{const p=S(e.prev,x);let s=p-(p-S(e.surf,x))*t;if(y>s){gR=0;gE=-2;return}break}
  case'dep':{const s0=S(e.prev,x);if(y>s0){const lv=e.lo+(e.level-e.lo)*t;
    if(y<=lv){gR=e.rock;gE=i;gU=x;gV=y;
     if(e.peb){const rel=y-s0;if(rel<3.6){const ci=Math.floor(x/1.9),cj=Math.floor(rel/1.7),h1=hash(ci,cj+e.rock),h2=hash(ci+7,cj-3),cx=(ci+.3+.4*h1)*1.9,cy=(cj+.5)*1.7,rr=.55+.35*h2;
       const pk=o=>e.peb[Math.max(0,Math.min(NS-1,Math.round((cx+o-X0)/DX)))];let pr=0;for(let u=0;u<7&&!pr;u++){const o=(hash(ci+u*5,cj+11*u+3)-.5)*36;if(Math.abs(o)>=3)pr=pk(o)}
       if(pr&&(cj===0||h2>.55)&&(x-cx)*(x-cx)+(rel-cy)*(rel-cy)<rr*rr)gR=pr}}
     return}
    gR=0;gE=-2;return}break}
  case'ash':{const s0=S(e.prev,x);if(y>s0){if(y<=s0+ashTh(x)*t){gR=10;gE=i;gU=x;gV=y}else{gR=0;gE=-2}return}break}
  case'lava':{const s0=S(e.prev,x),th=lavaTh(e,x)*t;if(y>s0){if(y<=s0+th){gR=e.rock;gE=i;gU=x;gV=y}else{gR=0;gE=-2}return}
    const d=Math.abs(x-e.xv);if(t>0&&d<1.15){gR=e.rock;gE=i;gU=x;gV=y;gP=1;return}if(t>0&&d<3)gB=1;
    if(th>.05&&y>s0-2.2)gB=1;break}
  case'base':if(y<=S(e.after,x)-(1-t)*20){gR=e.rock;gE=i;gU=x;gV=y}else{gR=0;gE=-2}return;
  case'dike':{const top=e.top-(1-t)*(e.top+5);if(y<=top){let w=e.w*(.92+.08*Math.sin(y*.8));if(y>top-2.4)w*=Math.sqrt(Math.max(0,(top-y)/2.4));
    const d=Math.abs(x-(e.x0+e.sl*(y-e.top)));if(d<w/2){gR=e.rock;gE=i;gU=x;gV=y;return}if(d<w/2+1.4)gB=1}break}
  case'sill':{if(x>e.x1-6&&x<e.x2+6&&y<S(e.prev,x)-1){const yc=S(e.yc,x);let h=e.th/2*Math.min(1,(x-e.x1+6)/8,(e.x2+6-x)/8)*t;const d=Math.abs(y-yc);
    if(d<h){gR=e.rock;gE=i;gU=x;gV=y;return}if(h>0&&d<h+1.4)gB=1}break}
  case'plut':{const yt=e.yt-(1-t)*28,dy=yt-y;if(dy>0){const hw=e.wd*Math.sqrt(dy/e.hf)+.9*Math.sin(y*.3+x*.2),dx=Math.abs(x-e.xp);
    if(dx<hw){if(e.xen&&dy>3.5&&dx<hw-3.5){const ci=Math.floor(x/4.4),cj=Math.floor(y/4.4),h1=hash(ci+e.rock,cj),h2=hash(ci,cj+e.rock*3);
       if(h1<.045){const cx=(ci+.3+.4*h2)*4.4,cy=(cj+.5)*4.4;if((x-cx)*(x-cx)*.55+(y-cy)*(y-cy)<1.7)break}}
     gR=e.rock;gE=i;gU=x;gV=y;return}}
    {const dyb=yt+1.7-y;if(dyb>0){const hb=e.wd*Math.sqrt(dyb/e.hf)+.9*Math.sin(y*.3+x*.2)+1.5;if(Math.abs(x-e.xp)<hb)gB=1}}break}
  }}
 if(y<=OLD_TOP){gR=1;gE=-1;gU=x;gV=y}else{gR=0;gE=-2}}
function resample(rx,ry){const o=new Float32Array(NS).fill(-1e9);
 for(let i=0;i<NS-1;i++){let a=rx[i],b=rx[i+1],ya=ry[i],yb=ry[i+1];if(a>b){[a,b]=[b,a];[ya,yb]=[yb,ya]}
  const j0=Math.max(0,Math.ceil((a-X0)/DX)),j1=Math.min(NS-1,Math.floor((b-X0)/DX));
  for(let j=j0;j<=j1;j++){const x=X0+j*DX,y=b>a?ya+(yb-ya)*(x-a)/(b-a):Math.max(ya,yb);if(y>o[j])o[j]=y}}
 let l=-1e9;for(let j=0;j<NS;j++){if(o[j]>-1e8)l=o[j];else if(l>-1e8)o[j]=l}
 l=-1e9;for(let j=NS-1;j>=0;j--){if(o[j]>-1e8)l=o[j];else if(l>-1e8)o[j]=l}return o}
function sillHost(H){let ld=-1;H.forEach((h,i)=>{if(h.t==='tilt'||h.t==='fold'||h.t==='fault')ld=i});for(let j=H.length-1;j>ld;j--)if(H[j].t==='dep'||H[j].t==='ash')return j;return -1}
function lastErode(H){for(let i=H.length-1;i>=0;i--)if(H[i].t==='erode')return i;return -1}
function analyze(H,k){const W=160,HH=90,E=new Int16Array(W*HH),RK=new Uint8Array(W*HH),P=new Uint8Array(W*HH),fcut=new Map(),baked=new Set();
 for(let j=0;j<HH;j++)for(let i=0;i<W;i++){q(H,k-1,i+.5,VH-(j+.5));E[j*W+i]=gE;RK[j*W+i]=gR;P[j*W+i]=gP;if(gB&&BAKE[gR])baked.add(gR);if(gF>=0&&gR>0){if(!fcut.has(gF))fcut.set(gF,new Set());fcut.get(gF).add(gE)}}
 const adj=new Set(),vs=new Set(),top=new Set();
 for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const p=j*W+i,a=E[p];if(a>-2)vs.add(a);
  if(a>-2&&(j===0||E[p-W]===-2))top.add(a);
  for(const n of[i<W-1?p+1:-1,j<HH-1?p+W:-1]){if(n<0)continue;const b=E[n];if(a!==b&&a>-2&&b>-2)adj.add(Math.min(a,b)+','+Math.max(a,b))}}
 return{E,RK,P,adj,vis:vs,top,fcut,baked}}
const older=(A,i)=>[...A.adj].map(s=>s.split(',').map(Number)).filter(p=>p[1]===i).map(p=>p[0]).sort((a,b)=>a-b);
const adjTo=(A,a,b)=>A.adj.has(Math.min(a,b)+','+Math.max(a,b));
const ROCKEV=['base','dep','dike','plut','lava','ash','sill'];
function commit(H,sp,L){
 const k=H.length,prev=k?H[k-1].after:flat(OLD_TOP),e={t:sp.t,tt:1,prev,sp:Object.assign({},sp)};
 if(ROCKEV.includes(sp.t))e.L=L;
 if(sp.t==='base'){e.rock=sp.r||6;e.pre=1;const a=new Float32Array(NS);for(let i=0;i<NS;i++){const x=X0+i*DX;a[i]=OLD_TOP+1.4*Math.sin(x*.12+.4)+.8*Math.sin(x*.31+2.2)}e.after=a}
 else if(sp.t==='dep'){e.rock=sp.r;e.lo=vis(prev,'min');e.level=vis(prev,'max')+(sp.th??TH);e.after=prev.map(v=>Math.max(v,e.level));
  let js=-1;for(let j=k-1;j>=0;j--)if(H[j].t==='erode'||H[j].t==='base'){js=j;break}
  if(js>=0&&!H.slice(js+1,k).some(h=>['dep','ash','lava','tilt','fold','fault'].includes(h.t))){const pb=new Uint8Array(NS);let any=0;e.pebEv=[];
   for(let i=0;i<NS;i++){const x=X0+i*DX;q(H,k-1,x,prev[i]-.5);if(IGMET.includes(gR)){pb[i]=gR;any=1;if(x>=2&&x<=158&&gE>=0&&H[gE].rock===gR&&!e.pebEv.includes(gE))e.pebEv.push(gE)}}
   if(any)e.peb=pb}}
 else if(sp.t==='ash'){e.rock=10;e.after=prev.map((v,i)=>v+ashTh(X0+i*DX))}
 else if(sp.t==='lava'){e.rock=sp.rv||9;e.xv=sp.xv??104;const a=new Float32Array(NS);for(let i=0;i<NS;i++)a[i]=prev[i]+lavaTh(e,X0+i*DX);e.after=a}
 else if(sp.t==='erode'){const nE=H.filter(h=>h.t==='erode').length,le=lastErode(H),since=H.slice(le+1);
  const set=sp.d!=null||sp.top!=null;let L0=sp.top!=null?vis(prev,'max')-sp.top:sp.d!=null?vis(prev,'min')-sp.d:since.some(h=>h.t==='tilt'||h.t==='fold'||h.t==='fault')?vis(prev,'min')-3:vis(prev,'min')-5;
  const intr=H.map((h,i)=>i>le&&(h.t==='dike'||h.t==='plut'||h.t==='sill')?i:-1).filter(i=>i>=0);
  if(intr.length&&!set){const A=analyze(H,k);let top=-1e9;for(let j=0;j<90;j++)for(let i=0;i<160;i++)if(intr.includes(A.E[j*160+i]))top=Math.max(top,VH-(j+.5));if(top>-1e9)L0=Math.min(L0,top-2.5)}
  L0=Math.max(L0,5);const ph=1.1+nE*2.3;e.surf=new Float32Array(NS);
  const vx=[132,46,92,118][nE%4];e.vx=vx;
  for(let i=0;i<NS;i++){const x=X0+i*DX,u=(x-vx)/13;e.surf[i]=Math.min(prev[i],L0+1.4*Math.sin(x*.12+ph)+.8*Math.sin(x*.31+ph*1.7))-(u>-1&&u<1?6.5*(1-u*u):0)}e.after=e.surf}
 else if(sp.t==='tilt'){e.ang=sp.a;e.cx=sp.a>0?0:160;e.cy=S(prev,e.cx);const r=e.ang*D2R,c=Math.cos(r),s=Math.sin(r),rx=new Float32Array(NS),ry=new Float32Array(NS);
  for(let i=0;i<NS;i++){const dx=X0+i*DX-e.cx,dy=prev[i]-e.cy;rx[i]=e.cx+dx*c-dy*s;ry[i]=e.cy+dx*s+dy*c}e.after=resample(rx,ry)}
 else if(sp.t==='fold'){e.kind=sp.kind||'a';e.A=e.kind==='a'?9:-9;e.after=prev.map((v,i)=>v+e.A*foldF(X0+i*DX))}
 else if(sp.t==='fault'){e.kind=sp.kind||'n';e.dir=sp.dir||1;e.x0=sp.x0??84;e.y0=S(prev,e.x0);const sl=e.kind==='n'?8:-8;e.dx=sl*e.dir*C60;e.dy=-sl*S60;
  const rx=new Float32Array(NS),ry=new Float32Array(NS);for(let i=0;i<NS;i++){const x=X0+i*DX,y=prev[i],xp=e.x0+e.dir*(e.y0-y)/T60;if((x-xp)*e.dir>0){rx[i]=x+e.dx;ry[i]=y+e.dy}else{rx[i]=x;ry[i]=y}}e.after=resample(rx,ry)}
 else if(sp.t==='dike'){const n=H.filter(h=>h.t==='dike').length;e.x0=n?44:112;e.sl=n?-.1:.12;e.w=3.4;e.top=S(prev,e.x0)-2;e.after=prev;e.rock=sp.rv||8}
 else if(sp.t==='sill'){e.rock=sp.rv||8;e.after=prev;e.th=2.6;e.x1=sp.x1??20;e.x2=sp.x2??140;const j=sillHost(H);e.host=j;e.yc=j>=0?new Float32Array(H[j].prev):prev.map(v=>v-6)}
 else if(sp.t==='plut'){e.rock=sp.rv||7;e.after=prev;if(k===1&&H[0].t==='base'){e.first=1;e.xp=80;e.wd=58;e.hf=9;e.yt=OLD_TOP-7;e.xen=1}else{e.xp=sp.xp??58;e.wd=13;e.hf=14;e.yt=vis(prev,'min')-(sp.h??4);e.xen=1}}
 H.push(e);return e}
const NEED={base:'The granite is still deep underground, beneath the gneiss. Next, erosion can uncover it, a dike can intrude, or a volcano can erupt. Choose Erode, Dike, Lava flow or Ash fall.',
 deform:'The land was just tilted, folded or faulted, so it is uneven. Erosion wears it down before anything new is laid on top. Choose Erode first.'};
function rules(H,cap){
 const n0=H.length,n=n0&&H[0].t==='base'?n0-1:n0,prev=n0?H[n0-1].after:flat(OLD_TOP),since=H.slice(lastErode(H)+1),Y={ok:true},no=why=>({ok:false,why});
 const deep=false;
 const need=deep?'base':since.some(h=>h.t==='tilt'||h.t==='fold'||h.t==='fault')?'deform':'';
 const full=n>=cap?no(`That's all ${cap} events. Use Undo or Start over to change it.`):null;
 const tot=H.reduce((s,h)=>s+(h.t==='tilt'?h.ang:0),0),layered=H.some(h=>h.t==='dep'||h.t==='ash'||h.t==='lava');
 const DEEP=no(NEED.base),room=vis(prev,'max')+TH>86?no('There is no room for another layer. Erode first.'):null;
 const surf=x=>full||(need?no(NEED[need]):x),volc=x=>full||(need&&need!=='base'?no(NEED[need]):x);
 const tilt=a=>full||(deep?DEEP:!layered?no('Nothing layered to tilt yet. Deposit some sediment first.'):Math.abs(tot+a)>36?no('That is as steep as this level goes. Try tilting the other way, or erode.'):Y);
 const lastEv=n===cap-1,tf=since.some(h=>h.t==='tilt'||h.t==='fold');
 const out={base:n===0?Y:no('A starting rock can only be the first event.'),
  dep:surf(room||Y),ash:volc(room||Y),
  lava:volc(H.some(h=>h.t==='lava')?no('One volcano per build.'):room||Y),
  erode:full||(n===0?no('The gneiss is already worn down at the surface. Add an event first.'):H[n0-1].t==='erode'?no('You just eroded. Add something new first.'):Y),
  tiltL:tilt(18),tiltR:tilt(-18),
  fold:full||(deep?DEEP:!layered?no('Nothing layered to fold yet. Deposit some sediment first.'):H.some(h=>h.t==='fold')?no('One fold per build.'):Y),
  fault:full||(deep?DEEP:H.some(h=>h.t==='fault')?no('One fault per build.'):Y),
  dike:full||(H.filter(h=>h.t==='dike').length>=2?no('Two dikes is the limit.'):Y),
  plut:full||(H.some(h=>h.t==='plut')?no('One pluton per build.'):Y),
  sill:full||(sillHost(H)<0?no('A sill squeezes between flat layers. Deposit a layer first (after any tilting, folding or faulting).'):H.some(h=>h.t==='sill')?no('One sill per build.'):Y)};
 if(lastEv&&!full){const L=no('Tilting or folding can\u2019t be the last event: the land would be left as a raw slope or arch. Use it earlier, and let erosion wear the land down afterward.');out.tiltL=out.tiltR=out.fold=L;
  if(tf)for(const k in out)if(k!=='erode'&&k!=='base')out[k]=no('The land was tilted or folded and nothing has worn it down yet. Your last event has to be Erode, so the land surface looks real.')}
 return out}
const keyOf=sp=>sp.t==='tilt'?(sp.a>0?'tiltL':'tiltR'):sp.t;
/* words */
const lst=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function un(H,ev){if(ev<0)return'the older rock';const e=H[ev],n=ROCK[e.rock].n;return(e.t==='dike'?n+' dike ':e.t==='sill'?n+' sill ':e.t==='lava'?n+' lava flow ':n+' ')+e.L}
const unl=(H,a)=>lst(a.map(v=>un(H,v)));
const kindName=e=>e.t==='fold'?(e.kind==='a'?'an anticline (an arch)':'a syncline (a trough)'):(e.kind==='n'?'a normal fault':'a reverse fault');
const stress=e=>e.kind==='n'?'The crust was pulled apart (tension), so the hanging wall slid down.':'The crust was squeezed (compression), so the hanging wall was pushed up.';
function bakedTxt(H,ol){if(!opts.l2)return'';const b=ol.filter(v=>v>=0&&BAKE[H[v].rock]);return b.length?` Contact metamorphism baked ${lst(b.map(v=>ROCK[H[v].rock].n+' '+H[v].L+' into '+BAKE[H[v].rock]))}.`:''}
function describe(H,i,A,B){const e=H[i],me=e.L?un(H,i):'',ol=older(A,i);
 if(e.t==='base')return{s:`Long before this story, heat and pressure deep underground changed older rock into <b>${me}</b>. It was later uplifted and <b>eroded</b>, so its top is an erosion surface.`,c:'Clue left: it lies beneath everything else; later rocks rest on it or cut into it.',p:['Oldest unit','Given (step 0)']};
 if(e.t==='plut'&&e.first)return{s:`Magma <b>intruded</b> ${unl(H,ol)} deep underground and cooled slowly into <b>${me}</b>.`,c:`Clue left: ${me} cuts across ${unl(H,ol)} and holds pieces of it.`,p:['Cross-cutting relationships','Inclusions']};
 if(e.t==='dep'){const R=ROCK[e.rock],o={s:`${R.from} <b>${R.pl?'were':'was'} deposited</b> on ${unl(H,ol)||'the land'}. Buried and hardened, it became <b>${me}</b>.`,c:`Clue left: ${me} lies on top of ${unl(H,ol)}.`,p:['Superposition']};
  const pe=(e.pebEv||[]).filter(v=>A.vis.has(v));if(pe.length){o.c+=` Pebbles of ${unl(H,pe)} sit at its base.`;o.p.push('Inclusions')}return o}
 if(e.t==='ash')return{s:`A volcano <b>erupted</b> ash that settled over ${unl(H,ol)}. It hardened into <b>tuff ${e.L}</b>.`,c:`Clue left: tuff ${e.L} lies on top of ${unl(H,ol)}.`,p:['Superposition']};
 if(e.t==='lava'){const on=B?[...B.top].filter(v=>v<i).sort((a,b)=>a-b):ol;return{s:`Lava <b>erupted</b> from a volcano, flowed over ${unl(H,on)} and cooled into <b>${me}</b>.`,c:`Clue left: the lava flow lies on ${unl(H,on)} and baked the rock just beneath it. Its feeder pipe cuts ${unl(H,ol)}.`+bakedTxt(H,ol),p:['Superposition','Cross-cutting relationships']}}
 if(e.t==='dike')return{s:`Magma <b>intruded</b> ${unl(H,ol)} through a crack and cooled into ${/^[aeiou]/i.test(me)?'an':'a'} <b>${me}</b>.`,c:`Clue left: dike ${e.L} cuts across ${unl(H,ol)} and baked the rock along its sides.`+bakedTxt(H,ol),p:['Cross-cutting relationships']};
 if(e.t==='sill')return{s:`Magma <b>intruded</b> between layers as a thin sheet and cooled into ${/^[aeiou]/i.test(me)?'an':'a'} <b>${me}</b>.`,c:`Clue left: sill ${e.L} lies within ${unl(H,ol)} and baked the rock both above and below it, so it is younger than both.`+bakedTxt(H,ol),p:['Cross-cutting relationships','Baked zones']};
 if(e.t==='plut')return{s:`Magma <b>intruded</b> ${unl(H,ol)} and cooled slowly underground into a body of <b>${me}</b>.`,c:`Clue left: ${me} cuts across ${unl(H,ol)} and holds pieces of the rock it pushed through.`+bakedTxt(H,ol),p:['Cross-cutting relationships','Inclusions']};
 const ex=[...A.vis].filter(v=>v<i).sort((a,b)=>a-b);
 if(e.t==='tilt')return{s:`${cap1(unl(H,ex))} <b>were tilted</b>.`,c:'Clue left: the layers are no longer flat.',p:['Original horizontality']};
 if(e.t==='fold')return{s:`${cap1(unl(H,ex))} <b>were folded</b> into ${kindName(e)}.`,c:'Clue left: the layers are bent.',p:['Original horizontality']};
 if(e.t==='fault'){const fc=[...(A.fcut.get(i)||[])].sort((a,b)=>a-b);return{s:`The rocks broke and moved along ${kindName(e)}. The fault <b>offset</b> ${unl(H,fc)}. ${stress(e)}`,c:`Clue left: the fault cuts and offsets ${unl(H,fc)}.`,p:['Cross-cutting relationships']}}
 const tp=[...A.top].filter(v=>v<i).sort((a,b)=>a-b);e.exposed=tp;
 return{s:`Erosion <b>removed</b> rock from the top of ${unl(H,tp)}, leaving an uneven surface.`,c:`Clue left: a wavy surface cuts across ${unl(H,tp)}. Once buried, it is an unconformity.`,p:['Unconformity']}}
/* compare two histories by the picture they make */
function grid(H){const g=new Uint8Array(96*54);for(let j=0;j<54;j++)for(let i=0;i<96;i++){q(H,H.length-1,(i+.5)/96*VW,VH-(j+.5)/54*VH);g[j*96+i]=gR}return g}
function same(A,B){let n=0,m=0;for(let i=0;i<A.length;i++){if(A[i]||B[i]){n++;if(A[i]===B[i])m++}}return n?m/n:1}
function build(specs,letters){const H=[];let li=0;for(const sp of specs){commit(H,sp,ROCKEV.includes(sp.t)?letters[li++]:undefined)}return H}
/* Level 1 clarity rule: every intrusion touches the unit formed just before it and the first layer laid on top after it */
function clarity(H){const A=analyze(H,H.length),bad=[];
 H.forEach((e,i)=>{if(e.t!=='dike'&&e.t!=='plut'&&e.t!=='sill')return;const nb=[...A.adj].map(s=>s.split(',').map(Number)).filter(p=>p.includes(i)).map(p=>p[0]===i?p[1]:p[0]);
  let pd=-1;for(let j=i-1;j>=0;j--)if(['dep','base','ash','lava','plut'].includes(H[j].t)){pd=j;break}
  let nd=-1;for(let j=i+1;j<H.length;j++)if(['dep','ash','lava'].includes(H[j].t)){nd=j;break}
  if(!nb.includes(pd))bad.push(i+': does not touch the unit formed just before it');if(nd>=0&&!nb.includes(nd))bad.push(i+': not in contact with the next layer laid on top')});
 H.forEach((e,i)=>{if(e.t!=='lava'||!A.vis.has(i))return;const seen=new Uint8Array(160*90);
  for(let p=0;p<160*90;p++){if(A.E[p]!==i||!A.P[p]||seen[p])continue;let flow=0;const st=[p];seen[p]=1;
   while(st.length){const c=st.pop(),x=c%160,y=(c/160)|0;if(!A.P[c])flow++;for(const n of[x>0?c-1:-1,x<159?c+1:-1,y>0?c-160:-1,y<89?c+160:-1])if(n>=0&&!seen[n]&&A.E[n]===i){seen[n]=1;st.push(n)}}
   if(!flow){bad.push(i+': the feeder pipe is no longer connected to its lava flow');break}}});
 H.forEach((e,i)=>{if(e.t!=='fault')return;const fc=A.fcut.get(i)||new Set();let pd=-1;for(let j=i-1;j>=0;j--)if(ROCKEV.includes(H[j].t)){pd=j;break}if(!fc.has(pd))bad.push(i+': fault does not cut the youngest unit before it')});
 return bad}
/* ordering round: card text and reasons (one or two correct, the rest common mistakes) */
function nextCover(H,i){for(let j=i+1;j<H.length;j++)if(['dep','ash','lava'].includes(H[j].t))return j;return -1}
function card(H,i,A){const e=H[i],R=e.rock?ROCK[e.rock]:null;
 if(e.t==='base')return`${cap1(un(H,i))} formed deep underground (metamorphic rock)`;
 if(e.t==='dep')return`${R.from} ${R.pl?'were':'was'} deposited (it became ${R.n} ${e.L})`;
 if(e.t==='ash')return`Volcanic ash erupted and settled (it became tuff ${e.L})`;
 if(e.t==='lava')return`Lava erupted from a volcano (it became ${un(H,i)})`;
 if(e.t==='dike')return`Magma intruded and cooled into ${un(H,i)}`;
 if(e.t==='sill')return`Magma squeezed between layers and cooled into ${un(H,i)}`;
 if(e.t==='plut')return`Magma intruded and cooled into ${un(H,i)}`;
 if(e.t==='tilt')return`The layers were tilted`;
 if(e.t==='fold')return opts.l2?`The layers were folded into ${kindName(e).replace(/ \(.*\)/,'')}`:`The layers were folded`;
 if(e.t==='fault')return opts.l2?`${cap1(kindName(e))} broke and offset the rocks`:`A fault broke and offset the rocks`;
 const ab=nextCover(H,i);return ab>=0?`Erosion made the wavy surface beneath ${un(H,ab)}`:'Erosion wore down today’s land surface'}
const sedOlder=(H,i,A)=>[...A.vis].filter(v=>v>=0&&v<i&&['dep','ash','lava'].includes(H[v].t)).sort((a,b)=>a-b);
function reasons(H,i,A){const e=H[i],me=e.L?un(H,i):'',ol=older(A,i),on=unl(H,ol);let ok=[],bad=[];
 if(e.t==='dep'||e.t==='ash'){ok=[{t:`${cap1(me)} lies on top of ${on}, so it is younger (superposition).`,s:`It lies on top of the rocks beneath it (superposition).`}];
  const pe=(e.pebEv||[]).filter(v=>A.vis.has(v));if(pe.length)ok.push({t:`${cap1(me)} holds pebbles of ${unl(H,pe)}, so those rocks are older (inclusions).`,s:`It holds pebbles of older rock (inclusions).`});
  bad=[{t:`${cap1(me)} cuts across ${on}, so it is younger (cross-cutting relationships).`,s:`It cuts across the rocks beneath it (cross-cutting).`,w:'A layer is laid down on top of what is there; it does not cut across rocks. Look at the contact: is it a layer resting on another?'},
   {t:`${cap1(me)} is thicker than ${on}, so it formed first.`,s:`It is thicker, so it formed first.`,w:'Thickness says nothing about age. Which rock rests on which?'}];
  if(!pe.length)bad.push(e.t==='ash'?{t:`${cap1(me)} is igneous rock, so it intruded between the layers.`,s:`It is igneous, so it intruded between the layers.`,w:'Tuff forms from ash that falls on the land surface, so it is a layer that follows superposition.'}:{t:`${cap1(me)} is a sedimentary rock, so it must be older than ${on}.`,s:`It is sedimentary, so it must be older.`,w:'Rock type alone does not give the order. A layer is younger than the rock beneath it (superposition).'})}
 else if(e.t==='lava'){ok=[{t:`${cap1(me)} lies on the rock it flowed over and baked it, and its feeder pipe cuts ${on}, so it is younger than them (superposition, cross-cutting relationships).`,s:`It rests on the rock it baked, and its pipe cuts older rock (superposition, cross-cutting).`}];
  bad=[{t:`${cap1(me)} intruded between the layers later, like a dike.`,s:`It intruded between the layers later, like a dike.`,w:'An intrusion bakes the rock on both sides. A lava flow bakes only the rock beneath it, because it cooled at the surface.'},
   {t:`Igneous rock comes from deep inside Earth, so ${me} is the oldest unit.`,s:`Igneous rock comes from deep inside Earth, so it is the oldest.`,w:'Where magma comes from does not tell you when it erupted. Look at what it rests on and what its pipe cuts.'},
   {t:`${cap1(me)} is darker than ${un(H,ol[0])}, so it is older.`,s:`It is darker, so it is older.`,w:'Color says nothing about age. Use a principle.'}]}
 else if(e.t==='sill'){ok=[{t:`${cap1(me)} baked the rock above and below it, so it intruded after ${on} were there (cross-cutting relationships).`,s:`It baked the rock above and below it, so it intruded later (cross-cutting).`}];
  bad=[{t:`${cap1(me)} lies between two layers, so it formed between them, like a layer (superposition).`,s:`It lies between two layers, so it formed like a layer (superposition).`,w:'A sill looks like a layer, but the rock above it is baked too. The magma squeezed in after the layer above was already there.'},
   {t:`${cap1(me)} is a lava flow that was buried by the next layer.`,s:`It is a lava flow that was buried later.`,w:'A lava flow bakes only the rock beneath it. This sheet baked the rock above and below, so it intruded underground.'},
   {t:`${cap1(me)} is igneous, so it is the oldest unit.`,s:`It is igneous, so it is the oldest.`,w:'Igneous rock can form at any time. An intrusion is younger than the rocks it intrudes.'}]}
 else if(e.t==='dike'||e.t==='plut'){const o0=un(H,ol[0]);ok=[{t:`${cap1(me)} cuts across ${on}, so it is younger than all of them (cross-cutting relationships).`,s:`It cuts across the rocks it touches (cross-cutting).`}];
  if(e.t==='plut')ok.push({t:`${cap1(me)} holds pieces of ${on}, so those rocks are older (inclusions).`,s:`It holds pieces of the rock around it (inclusions).`});
  bad=[{t:`${cap1(me)} reaches deeper than ${o0}, so it is older (superposition).`,s:`It reaches deeper, so it is older (superposition).`,w:'Superposition works only for layers laid one on top of another. Magma pushes into rock that is already there, so an intrusion is younger than everything it cuts, even the rocks above it.'},
   {t:`Magma comes from deep inside Earth, so ${me} is the oldest unit.`,s:`Magma comes from deep inside Earth, so it is the oldest.`,w:'Where magma comes from does not tell you when it intruded. Look at which rocks it cuts.'},
   {t:`${cap1(o0)} formed after ${me} because the two touch.`,s:`The rock it touches formed after it.`,w:'Touching only shows there is a contact. Ask which rock cuts across the other.'}]}
 else if(e.t==='base'){ok=[{t:`${cap1(me)} lies beneath all the other units, which rest on it or cut into it, so it is the oldest.`,s:`Everything else rests on it or cuts into it, so it is the oldest.`}];
  bad=[{t:`${cap1(me)} is the hardest rock, so it formed last.`,s:`It is the hardest rock, so it formed last.`,w:'Hardness does not give age. Look at what rests on it and what cuts into it.'},
   {t:`${cap1(me)} cuts across the rocks above it (cross-cutting relationships).`,s:`It cuts across the rocks above it (cross-cutting).`,w:'The contacts show the reverse: layers rest on it and intrusions cut into it.'},
   {t:`${cap1(me)} formed from the layers above it after they were buried deeply.`,s:`It formed from the layers above it.`,w:'An erosion surface separates it from the layers above, and they rest on it, so it came first.'}]}
 else if(e.t==='tilt'||e.t==='fold'){const tl=cap1(unl(H,sedOlder(H,i,A))),v=e.t==='tilt'?'tilted':'folded';ok=[{t:`${tl} are ${v}, but sediment settles in flat layers, so they were ${v} after they formed (original horizontality).`,s:`Sediment settles in flat layers, so they were ${v} later (original horizontality).`}];
  bad=[{t:`${tl} were deposited already ${e.t==='tilt'?'sloping':'bent'}, so nothing ${v} them.`,s:`The layers were deposited already ${e.t==='tilt'?'sloping':'bent'}.`,w:`Sediment settles in nearly flat layers (original horizontality). ${cap1(v)} layers mean something ${v} them later.`},
   {t:`The layers were ${v} before they were deposited.`,s:`The layers were ${v} before they were deposited.`,w:`Rocks have to exist before they can be ${v}.`},
   {t:`${cap1(v.replace('ed',''))}ing always happens last, after every other event.`,s:`${cap1(v.replace('ed',''))}ing always happens last.`,w:`It can happen at any time. It affects only the rocks that existed then; layers laid down later stay flat.`}]}
 else if(e.t==='fault'){const fc=[...(A.fcut.get(i)||[])].sort((a,b)=>a-b),fl=unl(H,fc);ok=[{t:`The fault cuts and offsets ${fl}, so it is younger than them (cross-cutting relationships).`,s:`It cuts and offsets the rocks (cross-cutting).`}];
  const nc=nextCover(H,i);
  bad=[{t:`The fault is older than ${fl} because it reaches deeper.`,s:`It is older than the rocks it breaks, because it reaches deeper.`,w:'A fault breaks rocks that already exist, so it is younger than every rock it cuts, however deep it goes.'},
   {t:`${fl} were deposited already broken.`,s:`The layers were deposited already broken.`,w:'Layers are laid down continuous (lateral continuity). An offset means they broke later.'},
   nc>=0?{t:`The fault also cuts ${un(H,nc)}, so it is the youngest event.`,s:`It also cuts the layer above the erosion surface, so it is the youngest event.`,w:`Look closely: the fault stops at the erosion surface. ${cap1(un(H,nc))} is not offset, so it came after the fault.`}:{t:'Faults always happen first, before any layers.',s:`Faults always happen first, before any layers.`,w:'A fault needs rock to break. It is younger than the rocks it cuts.'}]}
 else{const ab=nextCover(H,i),below=unl(H,(e.exposed||[]).filter(v=>A.vis.has(v)).length?(e.exposed||[]).filter(v=>A.vis.has(v)):[...A.top].filter(v=>v<i));
  ok=[ab>=0?{t:`The wavy surface cuts across ${below}, so rock was removed before ${un(H,ab)} was laid on top (unconformity).`,s:`The wavy surface cuts across the rocks beneath it (unconformity).`}:{t:`Today’s land surface cuts across ${below}, so erosion came after they formed.`,s:`Today’s land surface cuts across the rocks beneath it.`}];
  bad=[{t:'The wavy line is a thin layer of sediment (superposition).',s:`The wavy line is a thin layer of sediment (superposition).`,w:'A wavy contact is a surface, not a layer. It marks erosion and missing time: an unconformity.'},
   {t:`The wavy surface formed at the same time as ${below}.`,s:`The wavy surface formed at the same time as the rocks beneath it.`,w:'The surface cuts across those rocks, so it formed after them.'},
   {t:'Erosion only happens today, so this is the youngest event.',s:`Erosion only happens today, so this is the youngest event.`,w:'Erosion happens all through Earth’s history. A buried erosion surface happened before the layers on top of it.'}]}
 return ok.map(o=>Object.assign(o,{ok:true})).concat(bad)}
/* "can't tell" reasons for two events whose order the picture can't fix */
function pname(H,i){const e=H[i];return e.L?un(H,i):e.t==='fault'?`the ${kindName(e).replace(/^an? /,'')}`:e.t==='fold'?'the folding':e.t==='tilt'?'the tilting':'the erosion'}
function pairReasons(H,a,b){const A=pname(H,a),B=pname(H,b);
 return[{t:`${cap1(A)} and ${B} never touch or cut each other, so no principle tells which came first.`,ok:true},
  {t:`${cap1(A)} is deeper, so it is older (superposition).`,w:'Superposition works only for layers laid on top of one another, not for intrusions or faults.'},
  {t:`${cap1(A)} and ${B} happened at the same time.`,w:'Nothing shows they happened together. The picture just can’t tell us their order.'},
  {t:`${cap1(B)} is younger because it sits farther to the right.`,w:'Position across the section says nothing about age. Look for contacts and cross-cutting.'}]}
const isLay=(H,i)=>i>=0&&['dep','ash','lava'].includes(H[i].t);
const between=(H,a,b,ts)=>H.slice(a+1,b).some(h=>ts.includes(h.t));
return{pairReasons,pname,opts,BAKE,IGMET,LEVELS:{},sillHost,clarity,TASKS:[],CHAL:[],ORDER:[],LEVEL:null,older,adjTo,between,isLay,ROCK,VW,VH,q,commit,rules,keyOf,analyze,describe,grid,same,build,card,reasons,un,unl,lst,ROCKEV,get g(){return[gR,gE,gU,gV,gB,gF,gP]},fr,hash}
})();
if(typeof module!=='undefined')module.exports=GH;
