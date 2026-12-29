const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=['src/catalog.js','src/expansion.js','src/atlas.js','src/metals.js','src/metal-extra.js','src/organic.js','src/assays.js','src/free.js','src/compare.js','src/rules.js','src/relay.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const old=vm.runInNewContext(fs.readFileSync('src/catalog.js','utf8')+';({ids:items.map(m=>m.id),reactions,dual:[...preparable]})');
const test=()=>{
 const g=fresh();
 const dist=(u,v)=>Math.hypot(...u.map((x,i)=>x-v[i]));
 const degrees=m=>m.a.map((_,i)=>m.bonds.filter(([u,v])=>u===i||v===i).length);
 assert.equal(chapterOne.list.length,200);assert.equal(chapterOne.rx,100);assert.equal(chapterOne.dual.size,66);
 assert.equal(items.length,346);assert.equal(items.filter(m=>new Set(m.a).size===1).length,15);
 assert.equal(isomerGroups.length,21);assert.equal(reactions.length,412);
 assert.equal(preparable.size,233);assert.equal(achievements.length,25);
 for(const id of ['NH3','NH2Cl','NHCl2','NCl3']){
  const m=DB[id];
  assert.deepEqual(degrees(m),[3,1,1,1]);
  assert(m.bonds.every(([u,v,k])=>m.a[u]==='N'&&['Cl','H'].includes(m.a[v])&&k===1));
  const [n,...outer]=m.space;
  const [a,b,c]=outer.map(v=>v.map((x,i)=>x-n[i]));
  const volume=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
  assert(Math.abs(volume)>.1,id+' 应为非平面三角锥');
 }
 assert(!matches(['N','Cl','Cl','Cl'],[[0,1,1],[1,2,1],[2,3,1]],DB.NCl3));
 assert(!matches(['N','Cl','Cl','Cl'],[[0,1,4],[0,2,1],[0,3,1]],DB.NCl3));
 const ammoniumIds=['NH4Cl','NH4HCO3','(NH4)2CO3','NH4HSO4','(NH4)2SO4','NH4H2PO4','(NH4)2HPO4','CH3COONH4'];
 for(const id of ammoniumIds){
  const m=DB[id],n=m.a.filter(s=>s==='N').length;
  assert.equal(n,id.includes('(NH4)2')?2:1);
  assert.equal(m.bonds.filter(([,,k])=>k===4).length,n);
  for(const [i,s] of m.a.entries())if(s==='N'){
   const near=m.bonds.filter(([u,v])=>u===i||v===i);
   assert.equal(near.filter(([u,v,k])=>k===1&&m.a[u+v-i]==='H').length,4);
   assert.equal(near.filter(([u,v,k])=>k===4&&['O','Cl'].includes(m.a[u+v-i])).length,1);
  }
 }
 assert.deepEqual(degrees(DB.P4),[3,3,3,3]);
 assert.equal(DB.P4.bonds.length,6);
 for(const [u,v] of DB.P4.bonds)assert(Math.abs(dist(DB.P4.space[u],DB.P4.space[v])-.9*Math.SQRT2)<1e-6);
 assert(degrees(DB.S8).every(n=>n===2));
 assert(DB.S8.bonds.every(([i,j])=>DB.S8.space[i][2]*DB.S8.space[j][2]<0));
 assert(maxAtoms(g)<8&&caps[1]>=8);
 assert(DB.N2O3.bonds.some(([i,j])=>DB.N2O3.a[i]==='N'&&DB.N2O3.a[j]==='N'));
 assert.equal(DB.N2O5.a.filter((s,i)=>s==='O'&&degrees(DB.N2O5)[i]===2).length,1);
 for(const id of ['HNO2','HClO','HClO2','HClO3','HClO4']){
  const m=DB[id];const i=m.a.indexOf('H');
  assert(m.bonds.some(([x,y,k])=>k===1&&(x===i||y===i)&&m.a[x+y-i]==='O'));
 }
 assert.equal(matchReaction(['N2O3','H2O'],[]),28-1);
 assert.equal(matchReaction(['N2O5','H2O'],[]),28);
 assert.equal(signature(legacy.ids),signature(items.slice(0,43).map(m=>m.id)));
 assert.equal(JSON.stringify(legacy.reactions),JSON.stringify(reactions.slice(0,26)));
 const prior=fresh();prior.open=chapterOne.symbols.slice();
 prior.rx=Array.from({length:26},(_,i)=>i);prior.medals=Array.from({length:13},(_,i)=>i);
 record(prior,'made',legacy.ids,true);record(prior,'prepared',legacy.dual);
 assert(validSave(prior));assert.equal(stars(prior).length,43);assert(!known(prior,'P4'));
 assert.deepEqual(medals(prior),[]);
 assert(validSave(g));assert(!unlock(g,'Cl'));assert(!upgrade(g,'rate',1));
 const expand=f=>f.split('·').flatMap(part=>{
  const count=Number(part.match(/^\d+/)?.[0]||1);
  return [...part.replace(/^\d+/,'').repeat(count).replace(/\(([A-Za-z0-9]+)\)(\d+)/g,(_,unit,n)=>unit.repeat(+n)).matchAll(/([A-Z][a-z]?)(\d*)/g)].flatMap(m=>Array(Number(m[2]||1)).fill(m[1]));
 });
 for(const m of items){
  assert.equal(signature(expand(m.id)),m.sig,m.id);
  assert.equal(signature(expand(m.formula)),m.sig,m.id);
  for(const [points,n] of [[m.flat,2],[m.space,3]]){assert.equal(points.length,m.a.length,m.id);assert(points.every(p=>p.length===n&&p.every(Number.isFinite)),m.id)}
  assert(m.bonds.every(([i,j,k])=>m.a[i]&&m.a[j]&&i!==j&&k>=1&&k<=4),m.id);
  const pairs=m.bonds.map(([i,j])=>Math.min(i,j)+':'+Math.max(i,j));
  assert.equal(new Set(pairs).size,m.bonds.length,m.id);
  const seen=new Set([0]);
  for(const v of seen)for(const [i,j] of m.bonds)if(i===v||j===v)seen.add(i+j-v);
  assert.equal(seen.size,m.a.length,m.id);
  for(const [i,s] of m.a.entries()){
   const order=m.bonds.reduce((n,[u,v,k])=>n+((u===i||v===i)?(k===4?1:k):0),0);
   if(s==='H'||s==='Na')assert.equal(order,1,m.id);
   if(s==='C'&&m.id!=='CO')assert.equal(order,4,m.id);
  }
  assert(matches(m.a,m.bonds,m),m.id);
  const l=m.a.length-1;
  assert(matches([...m.a].reverse(),m.bonds.map(([i,j,k])=>[l-i,l-j,k]),m),m.id);
  if(m.bonds.length)assert(!matches(m.a,m.bonds.slice(1),m));else assert(isMetal(m.id));
  for(const other of items)if(m.id!==other.id)assert(!matches(m.a,m.bonds,other));
 }
 for(const [i,r] of reactions.entries()){
  const balance=x=>signature(x.flatMap(k=>DB[k].a));
  assert.equal(balance(r.inputs),balance(r.outputs),equation(r));
  assert(r.conditions.every(c=>gear[conditions[c]]));
  assert.equal(matchReaction(r.inputs.slice().reverse(),r.conditions.slice().reverse()),i);
 }
 assert.equal(Math.max(...items.map(m=>m.a.length),...reactions.map(r=>countAtoms(r.inputs))),96);
 // 先前版本的研究记录和成就原样保留，新增图鉴需要继续探索。
 const previous=fresh();previous.open=chapterOne.symbols.slice();previous.rx=Array.from({length:82},(_,i)=>i);
 previous.medals=Array.from({length:17},(_,i)=>i);
 record(previous,'made',items.slice(0,140).map(m=>m.id));
 record(previous,'prepared',reactions.slice(0,82).flatMap(r=>r.outputs));
 // 旧版 140 物质存档没有记录后来追加的环氧乙烷开环反应，因此会有一张仍为银色。
 assert(validSave(previous));assert.equal(stars(previous).length,139);
 assert(!known(previous,'NCl3'));assert.deepEqual(medals(previous),[]);
 assert(!achievements[12][2](previous));assert.equal(previous.medals.length,17);
 assert.deepEqual(record(g,'made',['H2','O2','H2O']),['H2','O2','H2O']);
 assert.equal(g.energy,30);assert.deepEqual(record(g,'made',['H2']),[]);assert.equal(g.energy,30);
 assert.equal(completeReaction(g,0),null);
 assert(upgrade(g,'heat',1));assert(completeReaction(g,0).first);assert(mastered(g,'H2O'));const e=g.energy;assert(!completeReaction(g,0).first);assert.equal(g.energy,e);
 // 只用容量 6 的结构奖励，不计成就、反应以及可全额退回的设备。
 let paths=0,margin=Infinity;
 function walk(open,spent){
  const available=items.filter(m=>m.a.length<=6&&m.a.every(s=>open.includes(s)));
  const money=available.length*10-spent;
  if(open.length===8){paths++;return}
  const choices=Object.keys(elements).filter(s=>eligible({open},s)&&cost(s)<=money);
  assert(choices.length,open+' only '+money);
  margin=Math.min(margin,money-Math.min(...choices.map(cost)));
  for(const s of choices)walk([...open,s],spent+cost(s));
 }
 walk(['H','O'],0);
 const p=fresh();
 function build(){const available=items.filter(m=>m.a.length<=maxAtoms(p)&&m.a.every(s=>p.open.includes(s)));record(p,'made',available.map(m=>m.id),true);medals(p)}
 build();
 for(const s of ['Cl','C','P','Na','N','S']){assert(unlock(p,s),s);build()}
 for(const key of ['cap','cap','cap','cap','heat','electro','cat','press','light','cold']){assert(upgrade(p,key,1),key);build()}
 for(let i=0;i<chapterOne.rx;i++){assert(completeReaction(p,i),equation(reactions[i]));medals(p)}
 assert.equal(stars(p).length,200);assert.equal(p.medals.length,18);assert(achievements[12][2](p));
 assert(validSave(p));assert(!unlock(p,'Mg'));
 beginMetals(p);beginMetals(p);
 assert.equal(p.open.length,10);assert(achievements[12][2](p));assert(validSave(p));
 for(const s of metalKeys)if(!p.open.includes(s))assert(unlock(p,s),s);
 build();
 for(let i=chapterOne.rx;i<metalExtra.start;i++)assert(completeReaction(p,i),equation(reactions[i]));
 assert(!completeReaction(p,matchReaction(['K2SO4','Al2(SO4)3',...Array(24).fill('H2O')],[])));
 while(maxAtoms(p)<96)assert(upgrade(p,'cap',1));
 build();
 for(let i=metalExtra.start;i<reactions.length;i++)assert(completeReaction(p,i),equation(reactions[i]));
 assert.equal(new Set(trials.map(t=>t.id)).size,39);
 assert.equal(trials.filter(t=>t.kind==='swap').length,20);
 assert.equal(trials.filter(t=>t.kind==='cloud').length,19);
 assert.equal(activityEvidence([]).known,0);
 assert.deepEqual(activityEvidence(['Fe-Cu','Zn-Fe','Cu-Zn']).ranks,[null,null,null,null,null]);
 assert.equal(activityEvidence(['Fe-Cu','Zn-Fe','Cu-Zn']).known,3);
 assert.deepEqual(activityEvidence(['Mg-Zn','Fe-Zn','Fe-Cu','Ag-Cu']).ranks,series);
 const inferred=[];
 for(let r=activityEvidence(inferred);r.next;r=activityEvidence(inferred)){
  assert(trials.some(t=>t.id===r.next));inferred.push(r.next);
  assert(activityEvidence(inferred).known>r.known);
 }
 assert.deepEqual(activityEvidence(inferred).ranks,series);
 const early=fresh();
 beginMetals(early);early.energy=500;
 assert(!unlock(early,'C'));assert(!unlock(early,'Na'));
 assert(unlock(early,'Cl'));assert(unlock(early,'C'));assert(validSave(early));
 assert(!achievements[23][2](p));assert(!organicComplete(p));
 for(const t of trials){
  const e=p.energy;
  assert(!gradeTrial(p,t,!t.positive));assert(gradeTrial(p,t,t.positive));assert(!gradeTrial(p,t,t.positive));
  assert.equal(p.energy,e+5);
  assert.equal(reactions.some(r=>r.trial===t),t.positive);
 }
 medals(p);assert.equal(chapterStats(p,true).gold,51);assert.equal(chapterStats(p,true).rx,54);
 assert(!validSave({...p,observations:['test']}));assert(!validSave({...p,observations:[trials[0].id,trials[0].id]}));
 assert.equal(stars(p).length,items.length);assert.equal(p.medals.length,24);assert(validSave(p));
 // 旧版通关的玩家不应因新增路线失去金卡，也不能用新反应抵扣原章节要求。
 assert.equal(metalExtra.start,154);assert.equal(metalExtra.list.length,72);assert.equal(metalExtra.rx,183);
 assert.equal(metalFamilies.length,8);
 assert.equal(chapterTwo.list.filter(m=>needsPreparation(m.id)).length,39);
 assert.equal(formula('CuSO4·5H2O'),'CuSO₄·5H₂O');
 assert.equal(formula('KAl(SO4)2·12H2O'),'KAl(SO₄)₂·12H₂O');
 assert.equal(DB['Fe3O4'].labels.filter(v=>v==='Fe³⁺').length,2);
 assert.equal(DB['Fe3O4'].labels.filter(v=>v==='Fe²⁺').length,1);
 for(const m of metalExtra.list){
  assert(metalFamilies.some(([name])=>name===m.family));
  assert(needsPreparation(m.id)&&m.a.some(isMetal),m.id);
  assert(reactions.some(r=>r.inputs.includes(m.id)),m.id);
  assert.equal(m.labels.length,m.a.length);
  for(const pos of [m.flat,m.space])for(let i=0;i<pos.length;i++)for(let j=0;j<i;j++)
   assert(dist(pos[i],pos[j])>.62,m.id+' 两原子重叠');
 }
 const classic=fresh();beginMetals(classic);
 classic.open=Object.keys(elements);classic.observations=trials.map(t=>t.id);
 classic.levels=Object.fromEntries(Object.entries(gear).map(([key,v])=>[key,v[1].length]));
 classic.rx=Array.from({length:154},(_,i)=>i);
 classic.assayBest={pair:1};
 record(classic,'made',items.slice(0,251).map(m=>m.id));
 record(classic,'prepared',reactions.slice(0,154).flatMap(r=>r.outputs));
 assert(validSave(classic));assert.equal(stars(classic).length,251);assert(achievements[23][2](classic));
 const swapped={...classic,rx:[...classic.rx.slice(0,-1),metalExtra.start]};
 assert.equal(chapterStats(swapped,true).rx,53);assert(!achievements[23][2](swapped));
 medals(classic);const oldEnergy=classic.energy;
 assert.deepEqual(medals(classic),[]);assert.equal(classic.energy,oldEnergy);
 // 不直接构建任何新物质，只依靠已有物质和实验输出走完新反应。
 const pending=new Set(reactions.slice(metalExtra.start,chapterThree.start).map((_,i)=>i+metalExtra.start));
 while(pending.size){
  const before=pending.size;
  for(const i of pending){
   const r=reactions[i];
   assert(r.inputs.some(id=>DB[id].a.some(isMetal)),equation(r));
   if(!r.inputs.every(id=>known(classic,id)))continue;
   assert(completeReaction(classic,i).first,equation(r));pending.delete(i);
   const value=classic.energy;assert(!completeReaction(classic,i).first);assert.equal(classic.energy,value);
  }
  assert(pending.size<before,'存在无法从旧物质制备的反应 '+[...pending].join(','));
 }
 assert(metalExtra.list.every(m=>classic.prepared[m.id]&&!classic.made[m.id]));
 assert.equal(stars(classic).length,251);
 assert.deepEqual(chapterStats(classic,true),{found:51,gold:51,rx:54,total:51,required:54});
 assert(achievements[23][2](classic));assert.deepEqual(medals(classic),[]);assert(validSave(JSON.parse(JSON.stringify(classic))));
 console.log('金属拓展 · 从旧版 251 种物质制备 72 种新物质，183 条新增反应、金卡与通关兼容通过');
 // 323 种物质版本不包含第三章字段。保留全部旧金卡，只用旧物质反应制得新物质。
 assert.equal(chapterThree.offset,323);assert.equal(chapterThree.start,337);
 assert.equal(chapterThree.list.length,23);assert.equal(chapterThree.rx,75);
 assert.equal(items.filter(m=>needsPreparation(m.id)).length,200);
 assert.deepEqual([availableItems(fresh()).length,availableReactions(fresh())],[200,100]);
 const carbon=fresh();carbon.open.push('N','C');
 assert.deepEqual([availableItems(carbon).length,availableReactions(carbon)],[223,175]);
 assert(availableItems(carbon).every(m=>!m.a.some(isMetal)));
 const justMetal=fresh();beginMetals(justMetal);
 assert.deepEqual([availableItems(justMetal).length,availableReactions(justMetal)],[323,337]);
 assert.deepEqual([availableItems(p).length,availableReactions(p)],[346,412]);
 record(classic,'made',metalExtra.list.map(m=>m.id));
 assert.equal(stars(classic).length,323);assert(validSave(classic));
 assert(!classic.synthesis&&!classic.isomers);
 const organicOnly=JSON.parse(JSON.stringify(classic));
 const todo=new Set(reactions.slice(chapterThree.start).map((_,i)=>i+chapterThree.start));
 while(todo.size){
  const n=todo.size;
  for(const i of todo){
   const r=reactions[i];
   assert(organicSteps.some(s=>s.rx===i));
   if(!r.inputs.every(id=>known(organicOnly,id)))continue;
   assert(completeReaction(organicOnly,i).first);
   const energy=organicOnly.energy;
   assert(!completeReaction(organicOnly,i).first);assert.equal(organicOnly.energy,energy);
   todo.delete(i);
  }
  assert(todo.size<n,'无法制备的有机反应 '+[...todo].join(','));
 }
 assert.deepEqual(organicStats(organicOnly),{found:23,gold:0,rx:75,routes:0,identified:0});
 assert.equal(stars(organicOnly).length,323);
 assert(validSave(organicOnly));assert(achievements[12][2](organicOnly)&&achievements[23][2](organicOnly));
 for(const m of chapterThree.list){
  assert(needsPreparation(m.id)&&organicOnly.prepared[m.id]);
  assert(organicSteps.some(s=>s.from===m.id),m.id);
  assert(!describeStructure(m).error);
  for(const points of [m.flat,m.space])for(const [i,u] of points.entries())for(const v of points.slice(0,i))
   assert(dist(u,v)>.62,m.id+' 原子重叠');
 }
 const reachableFrom=new Set(),actionKeys=new Set();
 for(const step of organicSteps){
  const {op,from,to,rx,partner}=step,r=reactions[rx];
  assert(r.inputs.includes(from)&&r.outputs.includes(to)&&organicOps[op]);
  if(op==='ester')assert(r.inputs.includes(partner));
  if(op==='split')assert.equal(describeStructure(DB[to]).tags[0],partner==='酸'?'羧基':'羟基');
  const key=[from,op,partner].join('/');
  assert(!actionKeys.has(key),key);actionKeys.add(key);
  const run=organicRun(null,from);
  assert(organicTurn(carbon,run,step));assert.equal(run.current,to);
  organicUndo(run);assert.equal(run.current,from);
  reachableFrom.add(from);
 }
 assert.equal(reachableFrom.size,56);
 assert.equal(synthesisCases.length,12);assert.equal(isomerCases.length,10);
 const trialOnly=fresh();
 for(const [i,stage] of synthesisCases.entries()){
  const best=organicPath(stage);
  assert.equal(best.length,[2,2,3,3,3,2,3,2,2,4,4,5][i]);
  const run=organicRun(stage);
  assert(!organicTurn(trialOnly,run,organicSteps.find(s=>s.from!==stage.start)));
  if(i===0){
   const detour=organicSteps.find(s=>s.from===stage.start&&s.op==='dry');
   assert(organicTurn(trialOnly,run,detour));
   const wrong=organicChoices(run.current,stage).find(s=>s.op==='add');
   assert(organicTurn(trialOnly,run,wrong));assert.equal(organicPath(stage,run.current),null);
   organicUndo(run);assert.equal(organicPath(stage,run.current).length,3);
   organicUndo(run);assert(!organicTurn(trialOnly,run,organicSteps.find(s=>s.from===stage.start&&s.op==='ester')));
  }
  for(const step of best)assert(organicTurn(trialOnly,run,step));
  assert(run.won&&run.current===stage.goal);
  assert.equal(trialOnly.synthesis[stage.id],stage.par);
  if(!i){
   const again=organicRun(stage);
   for(const op of ['ox','red','ox','ox'])assert(organicTurn(trialOnly,again,organicChoices(again.current,stage).find(s=>s.op===op)));
   assert(again.won);assert.equal(trialOnly.synthesis.vinegar,2);
  }
 }
 for(const stage of isomerCases){
  assert.equal(new Set(stage.options.map(id=>DB[id].sig)).size,1);
  assert.equal(new Set(stage.options).size,stage.options.length);
  const run=isomerRun(stage);
  assert.equal(signature(run.cards),signature(stage.options));
  for(const id of run.cards.filter(id=>id!==stage.answer)){
   chooseSample(trialOnly,run,id);chooseSample(trialOnly,run,id);assert(!run.won);
  }
  assert.equal(run.misses.length,run.cards.length-1);
  chooseSample(trialOnly,run,stage.answer);assert(run.won);
  chooseSample(trialOnly,isomerRun(stage),stage.answer);
 }
 const {synthesis,isomers,...unchanged}=trialOnly;
 assert.deepEqual(unchanged,fresh());assert(validSave(trialOnly));assert(!organicComplete(trialOnly));
 for(const bad of [{synthesis:null},{synthesis:[]},{synthesis:{vinegar:1}},{synthesis:{bad:9}},{synthesis:{vinegar:2.1}},
  {isomers:['bad']},{isomers:null},{isomers:['ether','ether']},{rx:[chapterThree.start]}])assert(!validSave({...trialOnly,...bad}));
 Object.assign(p,{synthesis,isomers});
 assert(!organicComplete({...p,rx:p.rx.slice(0,-1)}));assert(!organicComplete({...p,isomers:isomers.slice(1)}));
 assert(organicComplete(p));assert(validSave(JSON.parse(JSON.stringify(p))));
 const beforeThird=p.energy;
 assert.deepEqual(medals(p),['第三章完成']);assert.deepEqual(medals(p),[]);assert.equal(p.energy,beforeThird+60);
 assert.equal(p.medals.length,achievements.length);
 console.log('有机世界 · 旧档可制备全部 23 种新物质，75 条新增反应、12 条路线、10 组异构体与独立试样通过');
 // 对每种排列，只根据已经显示的现象推荐下一次检验，不能读取真实顺序。
 const mystery=fresh();beginMetals(mystery);
 const signatures={
  K:['无沉淀','无沉淀','无沉淀','无析出','紫色'],
  Ca:['无沉淀','白色沉淀',null,'无析出','砖红色'],
  Ag:['白色沉淀','淡黄沉淀','棕褐沉淀','金属析出','无特征色'],
  Zn:['无沉淀',null,'白色沉淀','金属析出','无特征色'],
  Mg:['无沉淀',null,'白色沉淀','无析出','无特征色'],
  Na:['无沉淀',null,null,'无析出','黄色']
 };
 let orders=0;
 for(const stage of assayCases){
  const choices=assayOrders(stage.ions);
  assert.equal(new Set(choices.map(arr=>arr.join())).size,choices.length);
  for(const ion of stage.ions)for(const tool of stage.tests){
   const expected=signatures[ion][['Cl','CO3','OH','Mg','flame'].indexOf(tool)];
   assert(expected);assert.equal(assayResult(tool,ion),expected);
   assert(assayColors[expected]||expected.startsWith('无'));
  }
  let min=Infinity,max=0;
  for(const order of choices){
   const run=newAssay(stage,order);orders++;
   toggleAssayMark(run,0,stage.ions[0]);assert(assayMark(run,0,stage.ions[0]));
   assert.equal(run.possible.length,choices.length);toggleAssayMark(run,0,stage.ions[0]);
   assert(!assayMark(run,0,stage.ions[0]));assert.equal(run.notes.length,0);
   assert(!sampleAssay(run,-1,'Cl'));assert(!sampleAssay(run,0,'invalid'));
   order.forEach((ion,i)=>markAssay(run,i,ion));
   assert(!solveAssay(mystery,run),'不能凭猜测过关');
   while(run.possible.length>1){
    const before=run.possible.length;
    const hint=assayHint({stage,notes:run.notes,possible:run.possible});
    assert(hint,stage.name+' 超出次数上限');
    const {row,tool}=hint;
    const note=sampleAssay(run,row,tool);
    assert(note&&run.possible.length<before&&run.possible.length<=hint.worst);
    assert.equal(note.before,before);assert.equal(note.after,run.possible.length);
    assert.equal(sampleAssay(run,row,tool),note);
    assert.equal(run.notes.length,new Set(run.notes.map(n=>n.row+n.tool)).size);
   }
   assert.deepEqual(run.possible,[order]);assert.equal(assayHint(run),null);
   markAssay(run,0,order[1]);assert.equal(run.labels[1],order[0]);assert(!solveAssay(mystery,run));
   markAssay(run,0,'');assert(!solveAssay(mystery,run));
   markAssay(run,0,order[0]);markAssay(run,1,order[1]);
   assert(solveAssay(mystery,run));assert(!solveAssay(mystery,run));
   min=Math.min(min,run.notes.length);max=Math.max(max,run.notes.length);
   assert.equal(mystery.assayBest[stage.id],min);assert(validSave(mystery));
  }
  assert.equal(max,stage.limit);
  const shuffled=newAssay(stage,null,choices[0]);
  assert.notDeepEqual(shuffled.order,choices[0]);assert.equal(shuffled.possible.length,choices.length);
 }
 assert.equal(orders,782);
 const stuck=newAssay(assayCases[1],['Ca','K','Ag']);
 sampleAssay(stuck,0,'Cl');sampleAssay(stuck,1,'Cl');
 assert.equal(stuck.possible.length,2);assert(!sampleAssay(stuck,0,'CO3'));assert(!assayHint(stuck));
 assert(!solveAssay(mystery,stuck));
 const redundant=newAssay(assayCases[1],['Ag','Ca','K']);
 sampleAssay(redundant,0,'Cl');const same=sampleAssay(redundant,0,'CO3');
 assert.equal(same.before,same.after);assert.equal(same.after,2);
 assert(!validSave({...fresh(),assayBest:{pair:1}}));
 for(const bad of [null,[],true,{extra:1},{pair:2},{final:0},{final:7.5},{final:9}]){
  assert(!validSave({...mystery,assayBest:bad}));
 }
 assert(validSave(JSON.parse(JSON.stringify(mystery))));
 const {assayBest,...withoutScores}=mystery;
 const blank=fresh();beginMetals(blank);assert.deepEqual(withoutScores,blank);
 console.log('未知溶液 · 6 关共 '+orders+' 种排列均能在限次内唯一确定，证据、重试与存档校验通过');
 // 只为回归测试生长碳树，不把这些结构预先写进游戏。
 let trees=[{a:['C'],bonds:[]}];
 for(const expected of [1,1,2,3,5,9,18,35,75]){
  const next=[];
  for(const tree of trees){
   const n=tree.a.length;
   inspectSkeleton(tree).need.forEach((need,i)=>{
    if(!need)return;
    const child={a:tree.a.concat('C'),bonds:tree.bonds.concat([[i,n,1]])};
    if(freeIndex(next,child)===-1)next.push(child);
   });
  }
  assert.equal(next.length,expected);
  for(const tree of next){
   const n=tree.a.length,m=saturate(tree,100),info=describeStructure(m);
   assert.equal(info.formula,subs('C'+n+'H'+(2*n+2)));
   assert.equal(info.rings,0);assert.equal(m.missing,2*n+2);
   const end=m.a.length-1;
   assert.equal(freeIndex([m],{a:m.a.slice().reverse(),bonds:m.bonds.map(([u,v,k])=>[end-v,end-u,k]).reverse()}),0);
  }
  trees=next;
 }
 const threeC={a:['C','C','C'],bonds:[[0,1,2],[1,2,2]]};
 const allene=saturate(threeC,7),propyne=saturate({...threeC,bonds:[[0,1,3],[1,2,1]]},7);
 assert(matches(propyne.a,propyne.bonds,DB.C3H4));
 assert(!matches(allene.a,allene.bonds,DB.C3H4));
 assert.equal(freeIndex([allene],propyne),-1);
 assert.deepEqual(describeStructure(allene),{formula:'C₃H₄',mass:'40.07',rings:0,tags:['碳碳双键 ×2']});
 assert.equal(relativeMass(allene.a.slice().reverse()),DB.C3H4.mass);
 assert(saturate(threeC,6).error);assert(describeStructure(threeC).error);
 for(const bonds of [[],[[0,1,3],[1,2,2]],[[0,1,1],[1,2,4]],[[1,0,1],[0,1,1]],[[0,0,1]],[[1,3,1]],[[0,1,0]]]){
  assert(saturate({...threeC,bonds},100).error);
 }
 assert(saturate(DB.NaCl,100).error);
 for(const [id,tag] of Object.entries({CH3COOH:'羧基',CH3COOC2H5:'酯基',CH3OH:'羟基',CH3CONH2:'酰胺基',CH3CN:'氰基',CH3CHO:'醛基',CH3COCH3:'酮羰基',C2H6O2:'羟基 ×2',CH3OCH3:'醚键',CH3Cl:'碳氯键'})){
  assert.deepEqual(describeStructure(DB[id]).tags,[tag]);
 }
 assert.equal(describeStructure(DB['(CH2)6']).rings,1);
 const sample={a:allene.a,bonds:allene.bonds,flat:line(7)};
 // 同分异构对照只使用已发现的结构。原子输入顺序、平面坐标与旧档重复记录均不应新增异构体。
 const pairGame=fresh();pairGame.open.push('C');pairGame.free=[sample];
 assert.deepEqual(comparisonGroups(pairGame),[]);
 record(pairGame,'made',['C3H4']);
 const beforeCompare=JSON.stringify(pairGame);
 const firstPair=comparisonGroups(pairGame);
 assert.equal(firstPair.length,1);assert.equal(firstPair[0].length,2);
 assert.equal(firstPair[0][0].id,'C3H4');assert.equal(firstPair[0][1].index,0);
 const rows=structureDiff(sample,DB.C3H4);
 assert.deepEqual(rows.find(r=>r.label==='C＝C').hits.map(h=>h.length),[2,0]);
 assert.deepEqual(rows.find(r=>r.label==='C≡C').hits.map(h=>h.length),[0,1]);
 assert.equal(JSON.stringify(pairGame),beforeCompare);
 const reversed={a:sample.a.slice().reverse(),bonds:sample.bonds.map(([u,v,k])=>[6-v,6-u,k]),flat:line(7)};
 assert.deepEqual(structureDiff(sample,reversed),[]);
 pairGame.free.push(reversed,{...propyne,flat:line(7)});
 assert.equal(comparisonGroups(pairGame)[0].length,2);
 const own={...pairGame,made:{}};
 assert.equal(comparisonGroups(own)[0].length,2);assert(validSave(own));
 assert(comparisonGroups(own)[0].every(t=>!t.id));
 const cmpGroups=comparisonGroups(p);
 assert.equal(cmpGroups.length,28);
 let comparisons=0;
 for(const group of cmpGroups)for(const [j,{m:a}] of group.entries())for(const {m:b} of group.slice(j+1)){
  assert.equal(a.sig,b.sig);assert(!sameGraph(a.a,a.bonds,b.a,b.bonds));
  const differences=structureDiff(a,b);
  assert(differences.length,a.name+' vs '+b.name);
  for(const {label,hits:[x,y]} of differences){
   assert.notEqual(x.length,y.length,label);
   assert(x.flat().every(k=>a.a[k])&&y.flat().every(k=>b.a[k]));
  }
  comparisons++;
 }
 assert.equal(comparisons,116);
 for(const stage of isomerCases)for(const alt of stage.options.slice(1))assert(structureDiff(DB[stage.answer],DB[alt]).length);
 assert.deepEqual(structureDiff(DB['C6H4(CH3)2'],DB['(CH3)2C6H4']).map(r=>r.label),['甲基碳与甲基碳相隔 3 个键','甲基碳与甲基碳相隔 5 个键']);
 console.log('同分异构对照 · '+cmpGroups.length+' 组、'+comparisons+' 对正式物质、个人记录去重和未发现条目隔离通过');
 const stripped=stripHydrogens(sample,sample.flat);
 assert.deepEqual(stripped.a,threeC.a);assert.deepEqual(stripped.bonds,threeC.bonds);
 assert.equal(freeIndex([sample],saturate(stripped,7)),0);
 assert.equal(stripHydrogens(threeC,line(3)),null);
 assert.equal(stripHydrogens(DB.H2O,DB.H2O.flat),null);
 assert(validSave({...p,free:[sample]}));
 assert(!validSave({...fresh(),free:[sample]}));
 for(const bad of [null,{...sample,a:['X']},{...sample,bonds:[]},{...sample,flat:line(6)},{...sample,flat:[...line(6),[0,Infinity]]}]){
  assert(!validSave({...p,free:[bad]}));
 }
 console.log('自由发现通过 C₂–C₁₀ 烷烃逐级生成及去重，癸烷共 '+trees.length+' 种，价键、官能团及存档校验通过');
 const full=Object.entries(gear).flatMap(([k,v])=>v[1].slice(p.levels[k])).reduce((x,y)=>x+y);
 console.log({items:items.length,reactions:reactions.length,dual:preparable.size,paths,minimumMargin:margin,allMedals:p.medals.length,energy:p.energy,remainingUpgradeCost:full});
 assert(p.energy>=full);
 for(const key of Object.keys(gear))while(upgrade(p,key,1)){}
 assert.equal(maxAtoms(p),100);assert.equal(p.levels.rate,4);assert.equal(p.levels.batch,4);
 for(const key of Object.keys(gear))while(upgrade(p,key,-1)){}
 assert.equal(maxAtoms(p),6);assert(validSave(p));
 // 叠氮基的主要共振画法均可通过，离子配对不能用共价键代替。
 for(const id of ['HN3','NaN3']){
  const m=DB[id];
  assert.equal(m.labels.length,m.a.length);
  assert(!preparable.has(id));
  for(const edges of m.alternates)assert(matches(m.a,edges,m));
  assert(!matches(m.a,[[0,1,id==='HN3'?4:1],[1,2,2],[2,3,2]],m));
  assert(!matches(m.a,[[0,1,m.bonds[0][2]],[1,2,1],[2,3,1]],m));
 }
 const legacy150=fresh();delete legacy150.quests;delete legacy150.relay;
 legacy150.open=chapterOne.symbols.slice();legacy150.levels.cap=3;
 record(legacy150,'made',items.slice(0,150).map(m=>m.id),true);
 legacy150.rx=Array.from({length:89},(_,i)=>i);
 legacy150.medals=Array.from({length:18},(_,i)=>i);
 record(legacy150,'prepared',reactions.slice(0,89).flatMap(r=>r.outputs));
 assert(validSave(legacy150));
 assert.deepEqual(discovered(legacy150).filter(m=>!mastered(legacy150,m.id)).map(m=>m.id),['C2H6O2']);
 const money=legacy150.energy;
 const earned=claimMissions(legacy150);
 assert.equal(earned.length,missions.length);
 assert.equal(legacy150.energy-money,missions.reduce((n,m)=>n+m.bonus,0));
 const after=legacy150.energy;assert(upgrade(legacy150,'cap',-1));assert(upgrade(legacy150,'cap',1));
 assert.deepEqual(claimMissions(legacy150),[]);assert.equal(legacy150.energy,after);
 assert(validSave(legacy150));assert(!validSave({...legacy150,quests:['bogus']}));
 assert(!validSave({...legacy150,quests:['gold-10','gold-10']}));
 assert(!validSave({...legacy150,relay:{spark:{steps:2,stars:3}}}));
 assert(!validSave({...legacy150,settings:{...legacy150.settings,sky:1}}));
 // 从库存出发，按步数穷举可做的反应，验证每一关可达且目标步数最短。
 function shortest(stage,game){
  const seen=new Set([signature(stage.start)]),queue=[[stage.start,[]]];
  const usable=reactions.filter(r=>countAtoms(r.inputs)<=maxAtoms(game)&&r.conditions.every(c=>game.levels[conditions[c]]));
  for(const [stock,path] of queue){
   if(takeStock(stock,stage.goal))return path;
   if(path.length>=stage.par)continue;
   for(const r of usable){
    const rest=takeStock(stock,r.inputs);
    if(!rest)continue;
    const result=rest.concat(r.outputs),key=signature(result);
    if(seen.has(key))continue;
    seen.add(key);queue.push([result,path.concat(r)]);
   }
  }
  assert.fail(stage.name+' 没有可行路线');
 }
 const player=fresh();player.open=chapterOne.symbols.slice();
 const allGear=Object.fromEntries(Object.entries(gear).map(([k,v])=>[k,v[1].length]));
 for(const stage of stages){
  assert(relayRequirements(fresh(),stage).length);
  const testGame=fresh();beginMetals(testGame);testGame.open=Object.keys(elements);
  record(testGame,'made',[...stage.start,...stage.goal]);
  testGame.levels.cap=caps.indexOf(stage.capacity);
  stage.tools.forEach(key=>testGame.levels[key]=1);
  assert.deepEqual(relayRequirements(testGame,stage),[]);
  const route=shortest(stage,testGame);
  assert.equal(route.length,stage.par,stage.name);
  assert.equal(shortest(stage,{levels:allGear}).length,stage.par,stage.name);
  const run=newRun(stage);
  assert(!playTurn(testGame,run,stage.start.concat(stage.start),[]));
  assert.deepEqual(run.stock,stage.start);
  for(const r of route){
   assert(playTurn(testGame,run,r.inputs,r.conditions),stage.name);
   assert.equal(countAtoms(run.stock),countAtoms(stage.start));
  }
  assert.equal(run.won,3);assert(validSave(testGame));
  assert(!playTurn(testGame,run,route[0].inputs,route[0].conditions));
  const money=testGame.energy,again=newRun(stage);
  assert(!playTurn(testGame,again,[stage.start[0]],['点燃','冷却']));
  assert(!again.clean);assert.deepEqual(again.stock,stage.start);
  if(route.length>1){
   assert(playTurn(testGame,again,route[0].inputs,route[0].conditions));undoTurn(again);
   assert.deepEqual(again.stock,stage.start);assert.equal(again.steps.length,0);
  }
  for(const r of route)assert(playTurn(testGame,again,r.inputs,r.conditions));
  assert.equal(again.won,2);assert.equal(rating(testGame,stage),3);assert.equal(testGame.energy,money);
  player.relay[stage.id]=testGame.relay[stage.id];
 }
 player.settings.sky=skies.length-1;
 assert.equal(totalRating(player),45);assert(validSave(player));
 const longRoute=stages.find(s=>s.id==='balance'),slow=newRun(longRoute);
 player.levels=allGear;record(player,'made',[...longRoute.start,...longRoute.goal]);

 for(const i of [67,67,53,53,69])assert(playTurn(player,slow,reactions[i].inputs,reactions[i].conditions));
 assert.equal(slow.won,1);assert.equal(rating(player,longRoute),3);
 console.log('委托奖励去重、旧档、共振式及 '+stages.length+' 关最短路线验证通过');
};
vm.runInNewContext(code+'\n('+test.toString()+')()', {assert,console,legacy:old});

