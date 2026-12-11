/* Level 2: 7 events. New: sill; fault chosen as normal or reverse; fold chosen as anticline or syncline;
   rock variety (schist, diorite, gabbro, andesite, rhyolite) and contact-metamorphism names (marble, quartzite, hornfels).
   "Put it in order" cases may hold pairs whose order can't be told (amb: card indices that may swap).
   Run tests/run-tests.js after any change. */
(function(G){
const {older,adjTo,between}=G;
const LV={id:2,name:'Level 2',cap:7,wordsToUnlock:6};
/* min = fewest events that can show the term (any two rocks of different age, the basement included) */
LV.chal=[
 [{t:'base',r:6},{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'n',dir:1,x0:84},{t:'erode'},{t:'dep',r:4},{t:'sill',rv:14}],
 [{t:'base',r:11},{t:'dep',r:4},{t:'ash'},{t:'dep',r:2},{t:'fold',kind:'a'},{t:'erode'},{t:'dep',r:3},{t:'dike',rv:8}],
 [{t:'base',r:6},{t:'plut',rv:13},{t:'erode'},{t:'dep',r:2},{t:'lava',rv:16,xv:70},{t:'dep',r:3},{t:'fault',kind:'r',dir:1,x0:110}],
 [{t:'base',r:11},{t:'dep',r:3},{t:'dep',r:4},{t:'fold',kind:'s'},{t:'fault',kind:'n',dir:-1,x0:70},{t:'erode'},{t:'dep',r:5}],
 [{t:'base',r:11},{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike',rv:14},{t:'erode',d:0}],
 [{t:'base',r:6},{t:'dep',r:4},{t:'ash'},{t:'dep',r:2},{t:'fold',kind:'a'},{t:'fault',kind:'n',dir:-1,x0:130},{t:'dike',rv:15},{t:'erode',d:0}]];
LV.order=[
 {spec:[{t:'base',r:6},{t:'dep',r:2},{t:'dep',r:3},{t:'plut',rv:12,xp:40,h:3},{t:'dike',rv:8},{t:'erode',d:4},{t:'dep',r:4}],amb:[[3,4]]},
 {spec:[{t:'base',r:11},{t:'dep',r:4},{t:'dep',r:2},{t:'fault',kind:'n',dir:-1,x0:60},{t:'dike',rv:15},{t:'erode',d:2},{t:'dep',r:3}],amb:[[3,4]]},
 {spec:[{t:'base',r:6},{t:'dep',r:2},{t:'dep',r:4},{t:'sill',rv:14},{t:'fold',kind:'s'},{t:'erode'},{t:'lava',rv:9,xv:60}],amb:[]},
 {spec:[{t:'base',r:11},{t:'dep',r:3},{t:'dep',r:2},{t:'ash'},{t:'plut',rv:13,xp:50,h:1},{t:'fault',kind:'r',dir:1,x0:60},{t:'erode',d:1}],amb:[[4,5]]}];
/* helpers for the fold terms: which unit is at the land surface at column x */
function topAt(A,x){for(let j=0;j<90;j++){const e=A.E[j*160+x];if(e>-2)return e}return -2}
const folded=(H,f,u)=>u>=0&&u<f&&['dep','ash','base'].includes(H[u].t);
function core(H,A,kind){return H.some((e,f)=>{if(e.t!=='fold'||e.kind!==kind||!between(H,f,H.length,['erode']))return false;
  const c=topAt(A,80),l=topAt(A,12),r=topAt(A,148);if(!folded(H,f,c)||!folded(H,f,l)||!folded(H,f,r))return false;
  return kind==='a'?(c<l&&c<r):(c>l&&c>r)})}
const fc=(A,g)=>A.fcut.get(g)||new Set();
const intr=t=>t==='dike'||t==='sill'||t==='plut';
function faultedFold(H,A){const out=[];H.forEach((e,f)=>{if(e.t!=='fold')return;H.forEach((g,k)=>{if(k>f&&g.t==='fault'&&[...fc(A,k)].some(u=>folded(H,f,u)))out.push([f,k])})});return out}
LV.tasks=[
 {id:'nf',min:2,ex:[{t:'dep',r:2},{t:'fault',kind:'n',dir:1,x0:80}],term:'a normal fault',chk(H,A){return H.some((e,i)=>e.t==='fault'&&e.kind==='n'&&fc(A,i).size>1)},miss:'You need a fault that offsets at least two rocks of different age (the basement counts). Think about which forces make the hanging wall slide down.'},
 {id:'rf',min:2,ex:[{t:'dep',r:2},{t:'fault',kind:'r',dir:1,x0:80}],term:'a reverse fault',chk(H,A){return H.some((e,i)=>e.t==='fault'&&e.kind==='r'&&fc(A,i).size>1)},miss:'You need a fault that offsets at least two rocks of different age (the basement counts). Think about which forces push the hanging wall up.'},
 {id:'anti',min:3,ex:[{t:'dep',r:2},{t:'fold',kind:'a'},{t:'erode',top:12}],term:'an eroded anticline with the oldest rock in its core',chk(H,A){return core(H,A,'a')},miss:'Fold at least one layer on the basement into an arch, then erode deep enough that the middle shows older rock than the sides.'},
 {id:'syn',min:3,ex:[{t:'dep',r:2},{t:'fold',kind:'s'},{t:'erode',top:15}],term:'an eroded syncline with the youngest rock in its core',chk(H,A){return core(H,A,'s')},miss:'Fold at least one layer on the basement into a trough, then erode so the middle shows younger rock than the sides.'},
 {id:'sill',min:2,ex:[{t:'dep',r:2},{t:'sill'}],term:'a sill',chk(H,A){return H.some((e,i)=>e.t==='sill'&&A.vis.has(i))},miss:'Lay down a layer, then choose Sill: magma squeezes between two rocks and bakes the rock above and below.'},
 {id:'lavasill',min:3,ex:[{t:'dep',r:2},{t:'sill'},{t:'lava',xv:60}],term:'a lava flow and a sill in the same cross-section',chk(H,A){return H.some((e,i)=>e.t==='sill'&&A.vis.has(i))&&H.some((e,i)=>e.t==='lava'&&A.vis.has(i))},miss:'You need both: a lava flow (bakes only the rock beneath it) and a sill (bakes above and below).'},
 {id:'marble',min:2,ex:[{t:'dep',r:4},{t:'dike'}],term:'contact metamorphism: limestone baked into marble',chk(H,A){return H.some((e,i)=>intr(e.t)&&older(A,i).some(u=>u>=0&&H[u].rock===4))},miss:'Deposit limestone, then intrude magma (a dike, sill or pluton) that touches it. The heat bakes the limestone next to it into marble.'},
 {id:'ffold',min:3,ex:[{t:'dep',r:2},{t:'fold',kind:'a'},{t:'fault',kind:'n',dir:1,x0:90}],term:'a faulted fold',chk(H,A){return faultedFold(H,A).length>0},miss:'Fold at least one layer on the basement, then make a fault that offsets the folded rocks.'},
 {id:'ffoldi',min:4,ex:[{t:'dep',r:2},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike'}],term:'a faulted fold cut by an intrusion',chk(H,A){return faultedFold(H,A).some(([f,k])=>H.some((e,i)=>i>k&&intr(e.t)&&older(A,i).some(u=>folded(H,f,u))))},miss:'Fold layers, fault them, then intrude magma that cuts the folded layers. The intrusion has to come after the fault.'},
 {id:'ashfd',min:4,ex:[{t:'ash'},{t:'fold',kind:'s'},{t:'fault',kind:'r',dir:1,x0:50},{t:'dike'}],term:'a folded ash layer that is faulted and cut by a dike',chk(H,A){return H.some((a,ai)=>a.t==='ash'&&H.some((f,fi)=>fi>ai&&f.t==='fold'&&H.some((g,gi)=>gi>fi&&g.t==='fault'&&fc(A,gi).has(ai)&&H.some((d,di)=>di>gi&&d.t==='dike'&&adjTo(A,di,ai)))))},miss:'Order matters: ash fall, then fold, then a fault that offsets the ash, then a dike that cuts the ash.'}];
G.LEVELS[2]=LV;
})(GH);
