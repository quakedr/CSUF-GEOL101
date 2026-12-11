/* Level 4: the whole history. Static cross-sections only.
   Tabs: Fix the history (planted mistakes) -> Write the history (order + reason + era) -> Capstone (5 decision stories).
   Fossils here are the course's KEY fossils, shown with no range chart: students must know the era.
   ages[i] = true age of event i in millions of years (Ma). 0.0091 Ma = 9,100 years.
   fossils[i] = key-fossil kinds in layer i. org = layers holding charcoal (carbon-14).
   Run tests/run-tests.js after any change. */
(function(G){
const LV={id:4,name:'Level 4',static:true};
/* key fossils (the course's era cards). old/young = the window used for checking, in Ma */
LV.KEY={tri:{n:'trilobites',one:'trilobite',era:'Paleozoic',old:541,young:252},
 amm:{n:'ammonites',one:'ammonite',era:'Mesozoic',old:252,young:66},
 bone:{n:'dinosaur bones',one:'dinosaur bone',era:'Mesozoic',old:252,young:66},
 tooth:{n:'mammal teeth',one:'mammal tooth',era:'Cenozoic',old:66,young:0},
 tusk:{n:'mammoth tusks',one:'mammoth tusk',era:'Cenozoic',old:2.6,young:.004},
 /* the volunteer's "dinosaur" bone: drawn like a dinosaur bone, but no era is assumed */
 bigbone:{n:'large bones',one:'large bone',era:null,old:4600,young:0,k:'bone'}};
LV.ERAS=[['Precambrian',4600,541],['Paleozoic',541,252],['Mesozoic',252,66],['Cenozoic',66,0]];
LV.eraOf=a=>a>=541?'Precambrian':a>=252?'Paleozoic':a>=66?'Mesozoic':'Cenozoic';
const IGN=['base','plut','dike','sill','lava','ash'];
LV.IGN=IGN;

/* ---------- cases for Fix and Write ---------- */
LV.cases=[
 {name:'Trilobites under dinosaurs',
  spec:[{t:'base',r:6},{t:'dep',r:4,th:6},{t:'dep',r:3,th:16},{t:'tilt',a:8},{t:'erode',d:0},{t:'dep',r:2,th:6},{t:'ash'},{t:'dep',r:3,th:7},{t:'dike',rv:8,x0:112},{t:'erode',top:2}],
  ages:[1700,480,450,300,270,150,140,120,60,0],
  fossils:{1:['tri'],2:['tri'],5:['bone'],7:['amm']},org:[],
  dates:{0:'U',6:'U',8:'U'},
  errors:[{i:8,type:'verb'},{i:1,type:'era'},{i:4,type:'skip'},{i:7,type:'era'}]},
 {name:'A granite, a gap and a fault',
  spec:[{t:'base',r:11},{t:'plut',rv:7},{t:'erode'},{t:'dep',r:5},{t:'erode',d:2},{t:'dep',r:4},{t:'fault',kind:'n',dir:1,x0:96},{t:'erode'},{t:'dep',r:3},{t:'erode',top:3}],
  ages:[1500,410,380,360,250,180,100,50,30,0],
  fossils:{3:['tri'],5:['amm'],8:['tooth']},org:[],
  dates:{0:'U',1:'U'},
  errors:[{i:3,type:'incl'},{i:5,type:'era'},{i:1,type:'verb'},{i:7,type:'skip'}]},
 {name:'From ammonites to mammoths',
  spec:[{t:'base',r:6},{t:'dep',r:2},{t:'dep',r:3},{t:'fold',kind:'a'},{t:'erode'},{t:'lava',rv:16,xv:118},{t:'dep',r:5},{t:'erode',top:3},{t:'dep',r:3,th:6},{t:'erode',top:2}],
  ages:[1800,200,170,100,80,40,20,.03,.015,0],
  fossils:{1:['amm'],2:['bone'],6:['tooth'],8:['tusk']},org:[8],
  dates:{0:'U',5:'U',8:'C'},
  errors:[{i:2,type:'c14'},{i:6,type:'era'},{i:5,type:'verbLava'},{i:7,type:'skip'}]}];

/* ---------- capstone stories ---------- */
const yrs=a=>Math.round(a*1e6).toLocaleString('en-US');
LV.stories=[
 {key:'fault',name:'Is the fault active?',
  spec:[{t:'base',r:6},{t:'dep',r:2},{t:'erode'},{t:'dep',r:5,th:7},{t:'dep',r:2,th:6},{t:'fault',kind:'r',dir:1,x0:84},{t:'erode',top:2},{t:'dep',r:3,th:6},{t:'erode',top:2}],
  variants:[
   {ages:[1700,80,40,.032,.0091,.006,.005,.0024,0],answer:'active'},
   {ages:[1700,80,40,.032,.019,.016,.015,.013,0],answer:'quiet'}],
  fossils:{1:['bone'],3:['tusk']},org:[3,4,7],
  intro:(un)=>`A water district wants to build a dam across this valley in Southern California. Geologists dug a trench across a fault. California treats a fault as <b>active</b> if it broke the ground in the last <b>11,700 years</b> (the Holocene). Your job: is this fault active?`,
  ask:(un,v,ages)=>{const faulted=4,cover=7,a=v.answer==='active';
   return{prompt:'Is the fault active?',
    choices:[{t:'Active: it moved in the last 11,700 years. Move the dam.',ok:a,w:'Look at the youngest layer the fault breaks. How old is it?'},
     {t:'Not active in the last 11,700 years. Build, with the usual earthquake design.',ok:!a,w:`The fault breaks ${un(faulted)}, so it moved after that layer formed. How old is that layer?`},
     {t:'Can’t tell: faults can’t be dated.',ok:false,w:'A fault is younger than every layer it breaks and older than the first layer that covers it unbroken. Date those layers.'}],
    why:[{t:`The fault breaks ${un(faulted)}, which is ${yrs(ages[faulted])} years old.`,ok:a,w:a?'':`True, but ${yrs(ages[faulted])} years is older than 11,700. What covers the fault?`},
     {t:`${un(cover).replace(/^./,x=>x.toUpperCase())}, ${yrs(ages[cover])} years old, covers the fault without being broken.`,ok:!a,w:a?`True, but the fault also broke a younger layer. Which layer is the youngest one it breaks?`:''},
     {t:'The dinosaur bone shows the fault is about 80 million years old.',ok:false,w:'The fault breaks the dinosaur layer, so it is younger than it, not the same age. Look at the young layers.'},
     {t:'The fault cuts the gneiss, so it is very old.',ok:false,w:'Cutting old rock makes a fault younger than that rock, not old. The youngest layer it breaks matters.'}],
    need:a?[[faulted]]:[[cover]],needWhy:a?`Date the youngest layer the fault breaks (${un(faulted)}).`:`Date the layer that covers the fault unbroken (${un(cover)}).`,
    done:a?`The fault broke a ${yrs(ages[faulted])}-year-old layer, so it moved in the Holocene: it is active. The dam should go somewhere else.`:`The fault last moved between ${yrs(ages[4])} and ${yrs(ages[7])} years ago, before the Holocene began, so by California's rule it is not active. Builders still design for shaking from other faults.`}}},
 {key:'dino',name:'Is it worth digging for dinosaurs?',
  variants:[
   {spec:[{t:'base',r:11},{t:'dep',r:4},{t:'dep',r:3},{t:'erode',top:2},{t:'dep',r:2},{t:'ash'},{t:'dep',r:3},{t:'erode',top:3},{t:'dep',r:5,th:6},{t:'erode',top:2}],
    ages:[1500,460,430,300,75,72,50,20,.009,0],fossils:{1:['tri'],2:['tri'],4:['bone'],6:['tooth'],8:['bigbone']},org:[8],claim:8,answer:'dig',dig:4},
   {spec:[{t:'base',r:11},{t:'dep',r:4},{t:'dep',r:3},{t:'erode',top:2},{t:'dep',r:3},{t:'ash'},{t:'erode',top:3},{t:'dep',r:5,th:6},{t:'erode',top:2}],
    ages:[1500,460,430,200,30,25,1,.009,0],fossils:{1:['tri'],2:['tri'],4:['tooth'],7:['bigbone']},org:[7],claim:7,answer:'nodig'}],
  intro:(un,v)=>`A museum has money for one dinosaur dig this year. A volunteer found a big bone in the valley gravel (${un(v.claim)}) and says this site is full of dinosaurs. Should the museum dig here, and in which layer?`,
  ask:(un,v,ages,H)=>{const lay=H.map((e,i)=>i).filter(i=>H[i].t==='dep'),dig=v.answer==='dig';
   return{prompt:'Where should the museum dig?',
    choices:[...lay.map(i=>({t:`Dig in ${un(i)}.`,ok:dig&&i===v.dig,w:i===v.claim?`Was the volunteer right? What did the lab say about the bone in ${un(i)}?`:dig?'Which layer holds fossils from the Mesozoic era, the only era of (non-bird) dinosaurs?':'Is any layer here from the Mesozoic era?'})),
     {t:'Don’t dig here: there is no Mesozoic rock at this site.',ok:!dig,w:'Look again at the fossils: is one of the layers Mesozoic?'}],
    why:[{t:dig?`${un(v.dig).replace(/^./,x=>x.toUpperCase())} holds dinosaur bones (Mesozoic), and the valley bone is only ${yrs(ages[v.claim])} years old.`:`Trilobite layers (Paleozoic) sit right under mammal-tooth layers (Cenozoic), and the valley bone is only ${yrs(ages[v.claim])} years old.`,ok:true},
     {t:'The volunteer’s bone proves dinosaurs lived here recently.',ok:false,w:'Non-bird dinosaurs died out 66 million years ago. A bone that is thousands of years old belongs to a younger animal, like a bison.'},
     {t:'Trilobites are dinosaur fossils, so the trilobite layers are the place to dig.',ok:false,w:'Trilobites are Paleozoic sea animals, long before the dinosaurs.'},
     {t:'Carbon-14 shows the dinosaur layer is 75 million years old.',ok:false,w:'Carbon-14 only works back to about 50,000 years. Fossils and dated ash place older layers.'}],
    need:[[v.claim]],needWhy:`First test the volunteer's claim: send the bone in ${un(v.claim)} to the lab.`,
    done:dig?`Dig in ${un(v.dig)}: its dinosaur bones and the ${ages[5]}-million-year-old ash just above it put it in the Cretaceous. The volunteer's bone is only ${yrs(ages[v.claim])} years old, probably a bison.`:`There is no Mesozoic rock here: erosion removed it, or none was deposited, so the wavy surface hides more than 150 million years. The volunteer's bone is only ${yrs(ages[v.claim])} years old. The museum should look elsewhere.`}}},
 {key:'dozer',name:'Stop the bulldozers?',
  spec:[{t:'base',r:6},{t:'dep',r:2,th:9},{t:'dep',r:3,th:9},{t:'tilt',a:-12},{t:'erode',top:12},{t:'dep',r:5,th:6},{t:'dep',r:3,th:7},{t:'erode',top:1}],
  variants:[
   {ages:[1700,90,75,30,10,.021,.006,0],fossils:{1:['amm'],2:['bone'],5:['tusk']},org:[5,6],bones:5,answer:'stop'},
   {ages:[1700,90,75,30,10,.021,.00015,0],fossils:{1:['amm'],2:['bone'],6:['tooth']},org:[5,6],bones:6,answer:'go'}],
  intro:(un,v)=>`Excavators digging the foundation of a new subway station hit bones in ${un(v.bones)}. This really happens in Southern California: digging for Diamond Valley Lake and for the LA Metro D Line turned up mammoths and mastodons. Should the crew stop and call the museum?`,
  ask:(un,v,ages)=>{const ice=v.answer==='stop';
   return{prompt:'What should the crew do?',
    choices:[{t:'Stop and call the museum: these are Ice Age fossils.',ok:ice,w:`How old is ${un(v.bones)}? The last Ice Age ended 11,700 years ago.`},
     {t:'Keep digging: the bones are recent.',ok:!ice,w:`What did carbon-14 say about ${un(v.bones)}?`},
     {t:'Keep digging: bones this shallow are always recent.',ok:false,w:'Depth alone doesn’t give an age. Date the layer that holds the bones.'}],
    why:[{t:`Charcoal with the bones is ${yrs(ages[v.bones])} years old.`,ok:true},
     {t:'The dinosaur bones in the tilted layers show these bones are Mesozoic.',ok:false,w:'The tilted layers were eroded long before the gravel and mud on top were laid down. Date the layer the bones are in.'},
     {t:'Ammonites show the bones are Mesozoic.',ok:false,w:'The ammonites are in an older, tilted layer, not with the bones.'}],
    need:[[v.bones]],needWhy:`Date the layer that holds the bones (${un(v.bones)}).`,
    done:ice?`The bones lie with ${yrs(ages[v.bones])}-year-old charcoal and a mammoth tusk: an Ice Age find (Quaternary period, before the Holocene). Call the museum; paleontologists can usually work alongside the crew.`:`The bones lie with charcoal only about ${yrs(ages[v.bones])} years old: a ranch animal, not an Ice Age fossil. The crew can keep digging.`}}},
 {key:'volcano',name:'Is this volcano still dangerous?',
  spec:[{t:'base',r:11},{t:'dep',r:2},{t:'erode'},{t:'lava',rv:14,xv:46},{t:'dep',r:3,th:6},{t:'lava',rv:8,xv:118},{t:'erode',top:2}],
  variants:[
   {ages:[1400,85,40,1.2,.6,.0045,0],answer:'active'},
   {ages:[1400,85,40,1.2,.6,.4,0],answer:'quiet'}],
  fossils:{1:['bone'],4:['tooth']},org:[4],burned:{4:5},
  intro:(un)=>`A ski resort wants to build lodges on these lava flows. Geologists call a volcano <b>potentially active</b> if it erupted in the last 10,000 years or so. Lava can't be dated with carbon-14, but trees it buried and burned can. Is this volcano still a hazard?`,
  ask:(un,v,ages)=>{const a=v.answer==='active';
   return{prompt:'Should the resort plan for future eruptions?',
    choices:[{t:'Yes: the youngest flow erupted within the last 10,000 years.',ok:a,w:`When did ${un(5)} erupt? Check what the lab found under it.`},
     {t:'Lower concern: no eruption in at least the last 50,000 years.',ok:!a,w:`When did ${un(5)} erupt? Check what the lab found under it.`},
     {t:'No: lava flows on top of dinosaur rocks are always very old.',ok:false,w:'The dinosaur layer is only the oldest rock under the flows. The youngest flow matters.'}],
    why:[{t:a?`Trees burned under ${un(5)} are ${yrs(ages[5])} years old.`:`Charcoal under ${un(5)} has no carbon-14 left, so the eruption was more than 50,000 years ago.`,ok:true},
     {t:`${un(3).replace(/^./,x=>x.toUpperCase())} is about ${ages[3]} million years old.`,ok:false,w:'True, but that is the older flow. The youngest eruption decides the hazard.'},
     {t:'The mammal teeth show the volcano is Cenozoic.',ok:false,w:'Cenozoic covers 66 million years. You need the age of the youngest eruption.'}],
    need:[[4]],needWhy:`Lava can't be carbon-dated: test the burned trees under ${un(5)} (in ${un(4)}).`,
    done:a?`The youngest flow buried trees ${yrs(ages[5])} years ago, in the Holocene. The volcano is potentially active, so the resort needs an eruption plan.`:`The youngest flow erupted more than 50,000 years ago, and the older one about ${ages[3]} million years ago. The hazard is lower, though geologists would still check for younger vents nearby.`}}},
 {key:'flood',name:'How often does this canyon flood?',
  spec:[{t:'base',r:6},{t:'dep',r:2},{t:'erode'},{t:'dep',r:5,th:5},{t:'dep',r:3,th:4},{t:'dep',r:5,th:5},{t:'dep',r:3,th:4},{t:'dep',r:5,th:5},{t:'dep',r:3,th:4},{t:'dep',r:5,th:5},{t:'dep',r:3,th:4},{t:'dep',r:5,th:4},{t:'erode',top:1}],
  variants:[{ages:[1700,15,5,.0092,.0085,.0074,.0066,.0056,.0047,.0038,.003,.0021,0],answer:'protect'}],
  fossils:{1:['tooth']},org:[3,5,7,9,11],floods:[3,5,7,9,11],
  intro:()=>`A developer wants to build homes where this canyon opens onto flat land. The gravel layers are flood deposits; the mud between them settled in quiet times. The developer says big floods ended with the Ice Age, 11,700 years ago. You can afford only 3 lab tests.`,
  ask:(un,v,ages)=>({prompt:'Should the homes need flood protection?',numeric:true,
    choices:[{t:'Yes: big floods kept coming after the Ice Age, the last one about 2,100 years ago.',ok:true},
     {t:'No: the floods ended with the Ice Age.',ok:false,w:'Date the youngest flood gravel. Is it older than 11,700 years?'},
     {t:'No: there have been only five floods, so they are rare.',ok:false,w:'Five floods in about 7,000 years is one every couple of thousand years, and they haven’t stopped.'}],
    why:[{t:'The oldest and youngest flood gravels show floods all through the Holocene.',ok:true},
     {t:'The mammal tooth shows the floods are Cenozoic.',ok:false,w:'True but too broad: Cenozoic covers 66 million years. The flood gravels need their own dates.'},
     {t:'Gravel is coarse, so the floods must be very old.',ok:false,w:'Grain size tells how strong the water was, not when it flowed.'}],
    need:[[3],[11]],needWhy:'Date the oldest and the youngest flood gravel. Then count the floods.',
    every:{ans:(ages[3]-ages[11])*1e6/4,lo:1500,hi:2100,fence:(ages[3]-ages[11])*1e6/5},
    done:`Five floods between ${yrs(ages[3])} and ${yrs(ages[11])} years ago: four gaps, so about one big flood every ${Math.round((ages[3]-ages[11])*1e6/4/100)*100} years, and nothing says they have stopped. The homes need flood protection.`})}];
/* the story spec can live on the story or on each variant */
LV.storySpec=(s,v)=>v.spec||s.spec;
LV.storyFossils=(s,v)=>v.fossils||s.fossils;
LV.storyOrg=(s,v)=>v.org||s.org||[];

/* allowed age window of every event (Ma) from key fossils, dates and the order of events */
LV.windows=(spec,ages,fossils,dated)=>{const n=spec.length,K=[];for(let i=0;i<n;i++){let k={old:Infinity,young:0};
  for(const f of fossils[i]||[]){const F=LV.KEY[f];k={old:Math.min(k.old,F.old),young:Math.max(k.young,F.young)}}
  if(dated[i]){const a=ages[i],tol=dated[i]==='U'?Math.max(6,a*.06):Math.max(.0004,a*.08);k={old:a+tol,young:Math.max(0,a-tol)}}
  if(spec[i].t==='erode'&&i===n-1)k={old:.03,young:0};K.push(k)}
 for(let i=1;i<n;i++)K[i].old=Math.min(K[i].old,K[i-1].old);for(let i=n-2;i>=0;i--)K[i].young=Math.max(K[i].young,K[i+1].young);return K};
/* what the lab can say about unit i. c = {ages, fossils, org, burned, claim} */
LV.labData=(c,H,i)=>{const t=H[i].t;
 if((c.org||[]).includes(i)){const of=(c.burned||{})[i],a=c.ages[of!=null?of:i];return{m:'C',age:a,over:a>.05,of,bone:c.claim===i}}
 if(IGN.includes(t))return c.ages[i]>=1?{m:'U',age:c.ages[i]}:{m:'young',age:c.ages[i]};
 if(((c.fossils||{})[i]||[]).includes('bone'))return{m:'bone'};
 return{m:'none'}};
LV.erasFor=w=>LV.ERAS.filter(([n,o,y])=>Math.min(o,w.old)-Math.max(y,w.young)>1e-9).map(x=>x[0]);
G.LEVELS[4]=LV;
})(GH);
