/* Level 1 warm-up: 5 events on a gneiss basement (step 0).
   Every case must pass GH.clarity() and have exactly one correct order: run tests/run-tests.js after any change. */
(function(G){
const {older,adjTo,between,isLay}=G;
const LV={id:1,name:'Level 1 warm-up',cap:5,wordsToUnlock:4};
LV.chal=[
 [{t:'base'},{t:'dep',r:2},{t:'dep',r:3},{t:'dike'},{t:'erode'},{t:'dep',r:4}],
 [{t:'base'},{t:'dep',r:4},{t:'dep',r:2},{t:'tilt',a:-18},{t:'erode'},{t:'dep',r:5}],
 [{t:'base'},{t:'dep',r:3},{t:'dep',r:2},{t:'plut',h:3,xp:60},{t:'erode'},{t:'dep',r:4}],
 [{t:'base'},{t:'plut'},{t:'erode'},{t:'dep',r:2},{t:'lava',xv:104},{t:'dep',r:3}],
 [{t:'base'},{t:'dep',r:2},{t:'dep',r:3},{t:'fault',kind:'n',dir:1,x0:84},{t:'erode'},{t:'dep',r:4}],
 [{t:'base'},{t:'dep',r:4},{t:'dep',r:3},{t:'fold',kind:'a'},{t:'erode'},{t:'dep',r:2}],
 [{t:'base'},{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'dike'},{t:'erode'}]];
LV.order=[
 [{t:'base'},{t:'dep',r:3},{t:'dep',r:2},{t:'fault',kind:'r',dir:-1,x0:76},{t:'erode'},{t:'dep',r:5}],
 [{t:'base'},{t:'plut'},{t:'dike'},{t:'erode'},{t:'dep',r:2},{t:'dep',r:3}],
 [{t:'base'},{t:'dep',r:4},{t:'dep',r:2},{t:'fold',kind:'s'},{t:'erode'},{t:'lava',xv:60}],
 [{t:'base'},{t:'dep',r:2},{t:'lava',xv:30},{t:'dep',r:3},{t:'tilt',a:18},{t:'erode'}],
 [{t:'base'},{t:'dep',r:3},{t:'dike'},{t:'erode'},{t:'ash'},{t:'dep',r:2}]];
LV.tasks=[
 {id:'ang',min:4,ex:[{t:'dep',r:2},{t:'tilt',a:18},{t:'erode'},{t:'dep',r:3}],term:'an angular unconformity',chk(H,A){for(let l=0;l<H.length;l++){if(H[l].t!=='dep')continue;for(let i=0;i<l;i++)if(H[i].t==='dep'&&adjTo(A,i,l)&&between(H,i,l,['tilt','fold'])&&between(H,i,l,['erode']))return true}return false},
  miss:'An angular unconformity needs layers that were tilted or folded, then eroded, with a new layer deposited on top of them.'},
 {id:'non',min:1,ex:[{t:'dep',r:2}],term:'a nonconformity',chk(H,A){for(let l=0;l<H.length;l++){if(H[l].t!=='dep')continue;if(older(A,l).some(u=>u>=0&&(H[u].rock===6||H[u].rock===7)&&(H[u].pre||between(H,u,l,['erode']))))return true}return false},
  miss:'A nonconformity is sedimentary rock deposited on eroded igneous or metamorphic rock (granite or gneiss). Did erosion uncover it before the sediment was deposited?'},
 {id:'dis',min:3,ex:[{t:'dep',r:2},{t:'erode'},{t:'dep',r:3}],term:'a disconformity',chk(H,A){for(let l=0;l<H.length;l++){if(H[l].t!=='dep')continue;for(let i=0;i<l;i++)if(H[i].t==='dep'&&adjTo(A,i,l)&&between(H,i,l,['erode'])&&!between(H,i,l,['tilt','fold','fault','dike','plut']))return true}return false},
  miss:'A disconformity is an erosion surface between two sedimentary layers that are still parallel: deposit, erode, deposit, with no tilting, folding or faulting in between.'},
 {id:'dike2',min:3,ex:[{t:'dep',r:2},{t:'dep',r:3},{t:'dike'}],term:'a dike that is younger than two layers',chk(H,A){return H.some((e,i)=>e.t==='dike'&&older(A,i).filter(u=>u>=0&&H[u].t==='dep').length>=2)},
  miss:'Deposit at least two layers, then intrude a dike that cuts across both of them.'},
 {id:'incl',min:3,ex:[{t:'plut'},{t:'erode'},{t:'dep',r:2}],term:'inclusions that prove granite is older than the sandstone above it',chk(H,A){return H.some((e,i)=>e.t==='dep'&&e.rock===2&&(e.pebEv||[]).some(u=>H[u].rock===7&&A.vis.has(u)))},
  miss:'You need sandstone with pebbles of granite at its base. Granite has to be eroded at the surface before the sand is deposited on it.'},
 {id:'fault',min:3,ex:[{t:'fault',kind:'n',dir:1,x0:80},{t:'erode'},{t:'dep',r:2}],term:'a fault that is older than the top layer',chk(H,A){return H.some((e,f)=>e.t==='fault'&&(A.fcut.get(f)||new Set()).size>0&&H.some((d,l)=>l>f&&isLay(H,l)&&between(H,f,l,['erode'])&&!(A.fcut.get(f)||new Set()).has(l)))},
  miss:'Make a fault, then erode the land and lay a new layer on top. The fault should stop at the erosion surface, so the top layer is not offset.'},
 {id:'lava',min:2,ex:[{t:'lava',xv:80},{t:'dep',r:2}],term:'a lava flow with a sedimentary layer deposited on it',chk(H,A){return H.some((e,v)=>e.t==='lava'&&H.some((d,l)=>l>v&&d.t==='dep'&&adjTo(A,v,l)))},
  miss:'Erupt a lava flow, then deposit sediment directly on top of it.'}];
LV.order=LV.order.map(spec=>({spec,amb:[]}));
G.LEVELS[1]=LV;G.LEVEL=LV;G.CHAL=LV.chal;G.ORDER=LV.order.map(o=>o.spec);G.TASKS=LV.tasks;
})(GH);
