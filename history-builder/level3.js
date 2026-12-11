/* Level 3: ages. Static cross-sections (up to 9 events plus the basement) that students read, then date.
   ages[i] = true age of event i in millions of years (Ma); erosion and deformation have ages too.
   fossils[i] = fossil ids in sedimentary layer i (the layer's age must sit inside the overlap of their ranges).
   dates[i] = lab data: {m:'U'} U-Pb on zircon (percent U-235 left comes from the true age unless p is given),
              {m:'C'} C-14 on charcoal (years from the true age). suspect:true = a bad lab result that contradicts the picture.
   Fossil ranges are simplified for practice. Run tests/run-tests.js after any change. */
(function(G){
const LV={id:3,name:'Level 3',cap:9,static:true};
const HL={U:704,C:5730};                        /* half-lives: U-235 in millions of years, C-14 in years */
LV.HL=HL;
LV.pctLeft=(m,t)=>100*Math.pow(.5,t/(m==='U'?HL.U:HL.C));
LV.FOSSILS={
 T1:{n:'Trilobite A',k:'tri',old:510,young:480},T0:{n:'Trilobite B',k:'tri',old:500,young:488},T2:{n:'Trilobite C',k:'tri',old:475,young:455},
 B1:{n:'Brachiopod A',k:'bra',old:470,young:440},B2:{n:'Brachiopod B',k:'bra',old:360,young:320},C1:{n:'Crinoid',k:'cri',old:340,young:300},
 A1:{n:'Ammonite A',k:'amm',old:200,young:180},A2:{n:'Ammonite B',k:'amm',old:190,young:170},A6:{n:'Ammonite F',k:'amm',old:165,young:155},
 A3:{n:'Ammonite C',k:'amm',old:150,young:135},A4:{n:'Ammonite D',k:'amm',old:140,young:100},A5:{n:'Ammonite E',k:'amm',old:95,young:70},
 V1:{n:'Clam',k:'bra',old:100,young:80},D1:{n:'Dinosaur bone (sauropod)',k:'bone',old:170,young:150},D2:{n:'Dinosaur bone (duck-billed)',k:'bone',old:85,young:66},
 F1:{n:'Foram A',k:'for',old:60,young:40},F2:{n:'Foram B',k:'for',old:50,young:30},M1:{n:'Horse tooth',k:'tooth',old:40,young:5},M2:{n:'Camel tooth',k:'tooth',old:20,young:2}};
/* periods from the course time-scale table (Ma) */
LV.PERIODS=[['Cambrian',541,485,'Paleozoic'],['Ordovician',485,444,'Paleozoic'],['Silurian',444,419,'Paleozoic'],['Devonian',419,359,'Paleozoic'],['Carboniferous',359,299,'Paleozoic'],['Permian',299,252,'Paleozoic'],
 ['Triassic',252,201,'Mesozoic'],['Jurassic',201,145,'Mesozoic'],['Cretaceous',145,66,'Mesozoic'],['Paleogene',66,23,'Cenozoic'],['Neogene',23,2.6,'Cenozoic'],['Quaternary',2.6,0,'Cenozoic']];
LV.periodOf=ma=>{if(ma>541)return{p:'Precambrian',e:'Precambrian time'};if(ma<.0117)return{p:'Quaternary (Holocene epoch)',e:'Cenozoic'};const r=LV.PERIODS.find(x=>ma<=x[1]&&ma>x[2])||LV.PERIODS[LV.PERIODS.length-1];return{p:r[0],e:r[3]}};
LV.periodText=(old,young)=>{const a=LV.periodOf(old),b=LV.periodOf(young??old);if(a.p===b.p)return`${a.p} period, ${a.e} era`.replace('Quaternary (Holocene epoch) period','Holocene epoch of the Quaternary period').replace('Precambrian period, Precambrian time era','Precambrian time');return`${a.p} to ${b.p}${a.e===b.e?`, ${a.e} era`:` (${a.e} to ${b.e})`}`};
LV.cases=[
 {name:'A fault in the Mesozoic',
  spec:[{t:'base',r:6},{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'fault',kind:'n',dir:1,x0:84},{t:'erode'},{t:'dep',r:4},{t:'dike',rv:8},{t:'erode'}],
  ages:[1700,185,165,137,125,110,88,75,0],
  fossils:{1:['A1','A2'],3:['A3','A4'],6:['A5','V1']},
  dates:{0:{m:'U'},2:{m:'U'},7:{m:'U',p:80,suspect:true}},
  fq:{layers:[1,3,6],event:4,below:3,above:6},
  cq:{bracket:null,check:{type:'suspect',i:7}},
  hunt:{e:4}},
 {name:'Tilted layers and a young valley',
  spec:[{t:'base',r:11},{t:'dep',r:4},{t:'ash'},{t:'dep',r:2},{t:'tilt',a:18},{t:'erode'},{t:'lava',rv:16,xv:100},{t:'dep',r:5},{t:'erode',top:3},{t:'dep',r:3,org:1}],
  ages:[1400,45,40,35,30,26,22,12,.02,.0086],
  fossils:{1:['F1','F2'],3:['F2','M1'],7:['M1','M2']},
  dates:{0:{m:'U'},2:{m:'U'},6:{m:'U'},9:{m:'C'}},
  fq:{layers:[1,3,7],event:4,below:3,above:7},
  cq:{bracket:{i:7,below:6,above:9},check:null},
  hunt:{e:4}},
 {name:'A Paleozoic fold',
  spec:[{t:'base',r:6},{t:'plut',rv:7},{t:'erode'},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'s'},{t:'erode'},{t:'dep',r:4},{t:'dike',rv:14}],
  ages:[1800,530,515,495,465,420,400,330,280],
  fossils:{3:['T1','T0'],4:['T2','B1'],7:['C1','B2']},
  dates:{0:{m:'U'},1:{m:'U'},8:{m:'U'}},
  fq:{layers:[3,4,7],event:5,below:4,above:7},
  cq:{bracket:{i:4,below:1,above:8},check:null},
  hunt:{e:5}},
 {name:'A sill that ages can place',
  spec:[{t:'base',r:11},{t:'dep',r:4},{t:'dep',r:2},{t:'sill',rv:15},{t:'dep',r:3},{t:'fold',kind:'a'},{t:'erode'},{t:'ash'},{t:'dep',r:5},{t:'erode'}],
  ages:[1600,184,160,150,138,120,105,90,75,0],
  fossils:{1:['A1','A2'],2:['D1','A6'],4:['A3','A4'],8:['D2','A5']},
  dates:{0:{m:'U'},3:{m:'U'},7:{m:'U'}},
  fq:{layers:[2,4,8],event:5,below:4,above:8},
  cq:{bracket:{i:4,below:3,above:7},check:{type:'order',a:3,b:4}},
  hunt:{e:5}}];
/* what each lab sample reports (percent of parent left, and the age that percent gives) */
LV.lab=(c,i)=>{const d=c.dates[i];if(!d)return null;const t=d.m==='U'?c.ages[i]:c.ages[i]*1e6,p=d.p!=null?d.p:LV.pctLeft(d.m,t);
 const hl=Math.log2(100/p),age=hl*(d.m==='U'?HL.U:HL.C);return{m:d.m,p,hl,age,unit:d.m==='U'?'million years':'years',suspect:!!d.suspect}};
/* the overlap of a layer's fossil ranges */
LV.overlap=(c,i)=>{const f=(c.fossils[i]||[]).map(id=>LV.FOSSILS[id]);return f.length?{old:Math.min(...f.map(x=>x.old)),young:Math.max(...f.map(x=>x.young))}:null};
/* allowed age window for every event, from fossils, good lab dates and the order of events */
LV.windows=c=>{const n=c.spec.length,K=[];for(let i=0;i<n;i++){const o=LV.overlap(c,i),d=c.dates[i];let k={old:Infinity,young:0};
  if(o)k={old:o.old,young:o.young};
  if(d&&!d.suspect){const a=c.ages[i],tol=d.m==='U'?Math.max(6,a*.06):Math.max(.0004,a*.08);k={old:a+tol,young:Math.max(0,a-tol)}}
  if(c.spec[i].t==='erode'&&i===n-1)k={old:.03,young:0};K.push(k)}
 for(let i=1;i<n;i++)K[i].old=Math.min(K[i].old,K[i-1].old);for(let i=n-2;i>=0;i--)K[i].young=Math.max(K[i].young,K[i+1].young);return K};
G.LEVELS[3]=LV;
})(GH);
