// 可选浏览器回归测试。将 PLAYWRIGHT_PATH 指向本机 Playwright 安装。
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.join(__dirname,'元素起源.html')).href;
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||undefined});
const err=[];
try{
const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});p.setDefaultTimeout(4300);
p.on('pageerror',e=>{err.push(e);console.log(e.message,e.stack?.slice(0,500))});
const click=s=>p.locator(s).first().click(),text=s=>p.locator(s).first().innerText();
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('origins.lab.chapter1.v1')));
const energy=async()=>(await state()).energy;
const capacity=()=>text('.ol-count'),panel=key=>click('[data-panel="'+key+'"]');
const clear=()=>click('.clear'),go=()=>click('.go'),close=()=>click('.ol-close');
const atom=async s=>click('.ol-quick button[aria-label$=" '+s+'"]');
const board=async(...list)=>{if(await p.locator('.clear').isEnabled())await clear();for(const s of list)await atom(s)};
const build=async(...list)=>{await board(...list);await go()};
const mode=key=>click('[data-mode="'+key+'"]');
const add=key=>click('[data-add="'+key+'"]');
const visible=async s=>p.locator(s).first().isVisible();
const open=async()=>{await p.goto(url,{waitUntil:'commit'});await p.waitForSelector('.ol-quick .live')};
const shot=async s=>{if(process.env.LAB_SHOTS)await p.screenshot({path:path.join(process.env.LAB_SHOTS,s+'.png')})};
const checkFit=async loc=>{
 const overflow=await p.evaluate(s=>[document.querySelector(s),...document.querySelectorAll(s+' *')].filter(el=>{
  // SVG text 的 scrollWidth 不随 viewBox 一起缩放，直接核对屏幕上的文字、底框和画布。
  if(el.matches('.org-diagram text')){
   const t=el.getBoundingClientRect(),r=el.previousElementSibling.getBoundingClientRect(),svg=el.ownerSVGElement.getBoundingClientRect();
   const fits=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
   return !fits(t,r)||!fits(r,svg);
  }
  return el.clientWidth>0&&el.scrollWidth>el.clientWidth+1;
 }).map(el=>[el.tagName,el.className,el.textContent.slice(0,20),el.clientWidth,el.scrollWidth]),loc);
 assert.deepEqual(overflow,[],loc+' '+JSON.stringify(overflow));
};
await open();console.log('home',await p.title(),await capacity(),await energy());await shot('start');
assert.equal(await capacity(),'1 / 6');assert.equal(await p.locator('#ol-elements .ol-el:not(.ol-fgroup)').count(),118);
// 初始档可用独立试样。检查失败和撤回、转化分支、保存与导入重置，不碰正式实验台。
const org=(cmd,v)=>click('[data-org="'+cmd+'"]'+(v===undefined?'':'[data-value="'+v+'"]'));
const orgPick=v=>p.selectOption('#org-pick',v);
const cleanOrganic=await state();
await panel('有机世界');await shot('organic');await org('op','wet');
assert((await text('.org-info')).includes('没有这条路线'));
await org('op','dry');await org('op','add');await org('hint');
assert((await text('.org-info')).includes('撤回'));await org('undo');await org('undo');
await org('op','ox');assert((await text('.org-name')).includes('乙醛'));await org('op','ox');
assert(await visible('.org-win'));assert.equal((await state()).synthesis.vinegar,2);
await org('load');assert((await text('.panelNote')).includes('点亮碳'));
await org('next');assert.equal(await p.inputValue('#org-pick'),'middle');
await org('tab','free');await orgPick('CH3COOC3H7');await org('op','split');
await org('step',await p.locator('[data-org=step]').filter({hasText:'保留醇'}).getAttribute('data-value'));
assert((await text('.org-pair')).includes('1-丙醇'));await org('op','dry');await org('undo');
await org('tab','iso');assert(!(await text('.org-cards')).includes('乙醇'));
const findHydroxyl=await p.locator('.org-cards button').evaluateAll(cards=>cards.findIndex(el=>el.querySelector('.org-O text').textContent.includes('H')));
assert(findHydroxyl>=0);await org('guess',1-findHydroxyl);
assert(await visible('.org-cards .missed'));assert(!(await state()).isomers);
await org('guess',findHydroxyl);assert(await visible('.org-win'));await shot('organic-cards');
// 从刚答对的题目进入，试样不泄露到图鉴。选择同一个结构时交换两侧。
await click('[data-compare=quiz]');await checkFit('.ol-panel');assert.equal(await p.locator('.cmp-side').count(),2);
assert((await text('.cmp-summary')).includes('O—H'));
const cmpSelect=async(side,n)=>p.locator('.cmp-side select').nth(side).selectOption(String(n));
const cmpValue=async side=>p.locator('.cmp-side select').nth(side).inputValue();
const leftBefore=await cmpValue(0),rightBefore=await cmpValue(1);await cmpSelect(1,leftBefore);
assert.equal(await cmpValue(0),rightBefore);assert.equal(await cmpValue(1),leftBefore);
await click('[data-cmp=hydrogen]');assert((await text('.cmp-summary')).includes('氢已隐藏'));
await click('[data-cmp=back]');assert(await visible('.org-win'));
const organicBackup=await state();
assert.deepEqual(organicBackup,{...cleanOrganic,synthesis:{vinegar:2},isomers:['ether']});
await close();assert.equal(await capacity(),'1 / 6');
await p.reload({waitUntil:'commit'});await p.waitForSelector('.ol-quick button');assert.deepEqual(await state(),organicBackup);
await panel('存档与规则');
const sampleDownload=p.waitForEvent('download');await click('[data-export]');const sampleFile=await sampleDownload;
await click('[data-restart]');await click('[data-confirm]');await panel('有机世界');
assert.equal(await p.inputValue('#org-pick'),'vinegar');await org('op','dry');await close();
await panel('存档与规则');await p.locator('#file-read').setInputFiles(await sampleFile.path());await click('[data-confirm]');
assert.deepEqual(await state(),organicBackup);await panel('有机世界');
assert.equal(await p.inputValue('#org-pick'),'middle');assert(!await visible('.org-trail'));await close();
await panel('存档与规则');await click('[data-restart]');await click('[data-confirm]');assert.deepEqual(await state(),cleanOrganic);
console.log('Chapter III isolated samples, hints, undo, wrong answers, backup, restart and import passed');
await click('.ol-fold');await shot('table');await click('.ol-fold');
await atom('H');await go();assert((await state()).made.H2);const first=await energy();await go();assert.equal(await energy(),first);
await build('O','O');await build('H','H','O');await shot('water');
assert((await state()).made.H2O);await click('[data-view="3"]');await p.mouse.move(640,350);await p.mouse.down();await p.mouse.move(735,390);await p.mouse.up();await click('[data-view="2"]');
await panel('设备');await click('[data-up="heat"]');await close();
await mode('react');await add('H2');await add('H2');await add('O2');assert.equal(await capacity(),'6 / 6');
await add('O2');assert.equal(await capacity(),'6 / 6');await click('[data-condition="点燃"]');await go();
assert.equal((await state()).rx.length,1);assert((await state()).prepared.H2O);await shot('reacted');await go();
await panel('恒星炉');await click('[data-star="N"]');assert((await state()).open.includes('N'));
await mode('hand');await board('H','H');const dim=await p.locator('.ol-mol').boundingBox();
const x=dim.x+dim.width/2,y=dim.y+(dim.height+18)/2;
await p.mouse.click(x-174,y);await p.mouse.click(x+174,y);await go();
assert((await state()).manual.includes('H2'),'manual H2');console.log('reaction + hand',await energy());
await mode('auto');await build('N','N');await build('N','H','H','H');
await panel('恒星炉');await click('[data-star="C"]');await build('C','O','O');await build('C','O');await build('C','H','H','H','H');
await panel('设备');await click('[data-up="cap"]');await click('[data-up="batch"]');await close();
await clear();await panel('批量投放');await click('[data-plus="N"]');await click('[data-plus="O"]');await click('[data-pour]');await go();assert((await state()).made.NO);
await build('C','C','O','H','H','H','H','H','H');await click('[data-structure="C2H5OH"]');await go();await click('[data-structure="CH3OCH3"]');assert((await state()).made.CH3OCH3);await shot('isomer');
await panel('图鉴');await click('[data-entry="H2O"]');assert((await text('.ol-details')).includes('100%'));await close();
const old=await state();await p.reload({waitUntil:'commit'});await p.waitForSelector('.ol-quick button');assert.deepEqual(await state(),old);await panel('存档与规则');
const dl=p.waitForEvent('download');await click('[data-export]');const file=await dl;
await click('[data-restart]');await click('[data-confirm]');assert.equal(await energy(),0);
await panel('存档与规则');await p.locator('#file-read').setInputFiles(await file.path());await click('[data-confirm]');assert.deepEqual(await state(),old);
console.log('progress, offline save, backup and restore passed');
const full={...old,open:['H','O','C','N','S','Na','P','Cl'],energy:340,levels:{...old.levels,cap:2,rate:4,batch:2}};
await p.evaluate(s=>localStorage.setItem('origins.lab.chapter1.v1',JSON.stringify(s)),full);
await open();await p.reload({waitUntil:'commit'});await p.waitForSelector('.ol-quick button');
await build('P','O','O','O','O','H','H','H');assert((await state()).made.H3PO4);
await shot('phosphate');
// 手动连线，区分四面体的 6 条边与三角锥中心的 3 条键。
await mode('hand');
const scale=Math.min(138,(dim.height-202)/3.12,dim.width*.91/3.48);
const hitAtom=i=>p.mouse.click(x+Math.cos(i*Math.PI/2)*1.26*scale,y+Math.sin(i*Math.PI/2)*1.08*scale);
for(const [id,a,bonds] of [
 ['P4',['P','P','P','P'],[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],
 ['HN3',['H','N','N','N'],[[0,1,1],[1,2,1],[2,3,3]]],
 ['NaN3',['Na','N','N','N'],[[0,1,4],[1,2,2],[2,3,2]]],
 ['NCl3',['N','Cl','Cl','Cl'],[[0,1],[0,2],[0,3]]]
]){
 await board(...a);
 for(const [i,j,k=1] of bonds){await click('[data-bond="'+k+'"]');await hitAtom(i);await hitAtom(j)}
 await go();assert((await state()).manual.includes(id),'hand '+id);
 await click('[data-view="3"]');await shot(id);await click('[data-view="2"]');
}
assert((await state()).quests.includes('hands-5'));
await mode('auto');await panel('图鉴');
for(const term of ['NCl3','NCl₃','三氯化氮','三氯胺']){
 await p.fill('#book-query',term);assert(await visible('[data-entry="NCl3"]'));
}
await p.fill('#book-query','N₂O₅');assert.equal(await p.locator('.collection button:visible').count(),0);
await close();await build('P','O','O','O','O','H','H','H');
for(const w of [1440,930,768,672,540,490,400,360,320]){
 await p.setViewportSize({width:w,height:830});await p.waitForTimeout(60);
 for(let i=0;i<2;i++){
  const report=await p.evaluate(()=>{
   const r=s=>document.querySelector(s).getBoundingClientRect();
   const intersect=(s,t)=>{const a=r(s),b=r(t);return a.right>b.left&&b.right>a.left&&a.bottom>b.top&&b.bottom>a.top};
   const overflow=Array.from(document.querySelectorAll('.ol-frame *')).filter(a=>a.clientWidth>1&&a.scrollWidth>a.clientWidth+1&&!a.closest('.ol-overlay')).map(a=>a.className);
   return {overflow,overlap:intersect('.actions','.ol-cap')||intersect('.modes','.ol-switch'),scene:r('.ol-scene').height}
  });
  assert(!report.overflow.length&&!report.overlap,'layout '+w+' '+i+' '+JSON.stringify(report));
  if(w===360)await shot('small'+i);
  await click('.ol-fold');
 }
}
await p.setViewportSize({width:1150,height:780});await clear();for(let i=0;i<4;i++)await click('.ol-mult');await atom('P');assert.equal(await capacity(),'5 / 16');await click('.ol-undo');assert.equal(await capacity(),'0 / 16');
// 对全图鉴逐项点击。使用独立浏览器上下文准备好设备，断言经过真实界面后的两个发现状态。
const content=vm.runInNewContext(['catalog','expansion','atlas','metals','metal-extra','organic'].map(name=>fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8')).join('\n')+';({items,reactions,gear,trials,metalKeys,chapterThree,organicSteps,synthesisCases,isomerCases,paths:synthesisCases.map(s=>organicPath(s))})');
const preset={...full,energy:0,levels:Object.fromEntries(Object.entries(content.gear).map(([k,v])=>[k,v[1].length])),made:{},prepared:{},manual:[],rx:[],medals:[],settings:{expanded:false,rate:1,mode:'auto',view:2}};
// 从只发现原料与目标的旧档开始，在接力里首次完成反应，再检查刷新与正式实验台。
const key='origins.lab.chapter1.v1';
const oldSave={...preset,made:{NO:1,O2:1,N2O4:1},prepared:{},rx:[]};
delete oldSave.quests;delete oldSave.relay;
await p.evaluate(({key,oldSave})=>localStorage.setItem(key,JSON.stringify(oldSave)),{key,oldSave});
const reload=async()=>{await p.reload({waitUntil:'commit'});await p.waitForSelector('[data-mode][aria-pressed=true]')};
await reload();
const researchButton=(cmd,id)=>'[data-research="'+cmd+'"]'+(id?'[data-id="'+id+'"]':'');
const rclick=(cmd,id)=>click(researchButton(cmd,id));
const turn=async i=>{
 const rx=content.reactions[i];
 for(const id of rx.inputs)await rclick('add',id);
 for(const c of rx.conditions)await rclick('condition',c);
 await rclick('turn');
};
await panel('研究');assert(await p.locator(researchButton('enter','spark')).isDisabled());
assert(!(await text('.stage-list')).includes('H₂O'));
await rclick('enter','haze');await rclick('add','NO');await rclick('turn');
assert(await visible('.run-notice.warn'));assert.equal((await state()).rx.length,0);
await rclick('remove','NO');await turn(5);
assert((await state()).prepared.NO2);const afterNO2=await energy();
await close();assert.equal(await capacity(),'1 / 100');
await panel('研究');await rclick('enter','haze');
await rclick('undo');await turn(5);assert.equal(await energy(),afterNO2);
await turn(6);assert.equal((await state()).relay.haze.stars,2);const afterWin=await energy();
await rclick('restart');await turn(5);await turn(6);assert.equal((await state()).relay.haze.stars,3);assert.equal(await energy(),afterWin);
await rclick('tab','skies');await click('[data-research="sky"][data-index="1"]');await close();
await reload();assert.equal((await state()).settings.sky,1);assert.equal((await state()).relay.haze.stars,3);
assert.equal(await energy(),afterWin);assert.equal(await capacity(),'1 / 100');
console.log('Relay discovery, mistakes, undo, session inventory, best scores and background passed');
// 从原来的第一章存档开启第二章，不预置金属或观察记录。
const lab=(cmd,k)=>click('[data-lab="'+cmd+'"]'+(k?'[data-key="'+k+'"]':''));
await mode('react');await panel('金属时代');await shot('welcome');
assert.equal((await state()).observations,undefined);
await lab('start');await shot('before');
const started=await state();
assert.deepEqual(started.open.slice(-2),['Fe','Cu']);assert.deepEqual(started.observations,[]);
assert.equal(started.energy,afterWin);assert.deepEqual(started.made,oldSave.made);
assert((await text('.shelf-title')).includes(String(content.items.length)));
await lab('no');assert((await text('.lab-answer')).includes('再想一想'));
assert.equal(await energy(),started.energy);
await lab('retry');await lab('yes');await shot('copper');
assert.deepEqual((await state()).observations,['Fe-Cu']);assert.equal(await energy(),started.energy+5);
await lab('replay');await lab('retry');await lab('yes');assert.equal(await energy(),started.energy+5);
await lab('tab','journal');assert((await text('.lab-order')).includes('1 / 10'));
await lab('review','Cu-Fe');await lab('no');assert((await text('.lab-answer')).includes('未发生金属置换'));
await lab('tab','cloud');await lab('yes');assert((await text('.lab-answer')).includes('红褐色'));await shot('iron');
await lab('agent','Cl');await lab('ion','Ag');await lab('yes');assert((await text('.lab-answer')).includes('AgCl↓'));
await lab('next');assert(!await visible('.lab-answer'));await close();
const observed=await state();assert.deepEqual(observed.rx,started.rx);assert.deepEqual(observed.prepared,started.prepared);
assert.deepEqual(observed.made,started.made);
await reload();assert.deepEqual(await state(),observed);
await panel('恒星炉');await click('[data-star="Mg"]');assert((await state()).open.includes('Mg'));
console.log('Chapter II start, independent samples, retry, observations and unlocks passed');
// 只读界面上的检验对照表与实际记录，独立推断所有标签。
{
const assayButton=cmd=>'[data-assay="'+cmd+'"]';
const assay=cmd=>click(assayButton(cmd));
const labelVial=(i,ion)=>p.selectOption('[data-label="'+i+'"]',ion);
const assayStage=i=>p.selectOption('.assay-stage',String(i));
const beforeAssay=await state();
await panel('金属时代');await lab('tab','assay');
assert.equal(await p.locator('.assay-stage option').count(),6);
await assayStage(1);
const noteMark='[data-assay="mark"][data-row="0"][data-ion="Ca"]';
assert.equal(await p.locator(noteMark).getAttribute('aria-pressed'),'false');await click(noteMark);
assert.equal(await p.locator(noteMark).getAttribute('aria-pressed'),'true');await click(noteMark);
assert.equal(await p.locator(noteMark).getAttribute('aria-pressed'),'false');
await click('[data-row="0"][data-tool="Cl"]');const firstNote=await text('.tested');
await click('.tested');assert.equal(await p.locator('.tested').count(),1);
await click('[data-row="1"][data-tool="Cl"]');assert(await visible(assayButton('retry')));
assert.equal(await p.locator('.assay-review li').count(),2);
assert(!(await text('.assay-review')).includes('⁺'));
assert(await p.locator('[data-row="0"][data-tool="CO3"]').isDisabled());
await assay('retry');assert.equal(await p.locator('.tested').count(),0);assert.equal(await p.locator(noteMark).getAttribute('aria-pressed'),'false');
await click('[data-row="0"][data-tool="Cl"]');assert.equal(await text('.tested'),firstNote);
await lab('tab','swap');await lab('tab','assay');assert.equal(await text('.tested'),firstNote);
await close();await panel('金属时代');assert.equal(await text('.tested'),firstNote);
await click('[data-row="1"][data-tool="Cl"]');await assay('retry');
await assayStage(0);
const permutations=a=>a.length?a.flatMap(x=>permutations(a.filter(y=>y!==x)).map(b=>[x,...b])):[[]];
for(let level=0;level<6;level++){
 assert.equal(await p.inputValue('.assay-stage'),String(level));
 if(level===5){
  for(const width of [1280,768,541,490,390,360,320]){
   await p.setViewportSize({width,height:760});await checkFit('.ol-panel');
  }
  await click('.assay-ref summary');await checkFit('.ol-panel');
  await shot('assay-mobile');await click('.assay-ref summary');
 }
 const reference=await p.evaluate(()=>{
  const ids=Array.from(document.querySelector('[data-label]').options).slice(1).map(o=>o.value);
  const tools=Array.from(document.querySelectorAll('.assay-grid tbody tr:first-child button'),el=>el.dataset.tool);
  const table=Array.from(document.querySelectorAll('.assay-ref tbody tr'),r=>Array.from(r.querySelectorAll('td'),td=>td.textContent));
  return {ids,tools,table};
 });
 const {ids,tools,table}=reference;let pool=permutations(ids);
 while(pool.length>1){
  assert(await p.locator(assayButton('solve')).isDisabled());
  await assay('hint');
  const {row,tool}=await p.locator('.suggested').evaluate(el=>({...el.dataset}));
  await click('.suggested');
  const result=await text('.tested.current');
  const rest=pool.filter(arr=>table[ids.indexOf(arr[row])][tools.indexOf(tool)]===result);
  assert(rest.length>0&&rest.length<pool.length);pool=rest;
  if(tool==='flame')assert(await visible('.assay-fire'));
  else assert(!(await p.locator('.vessel').getAttribute('aria-label')).includes('⁺'));
  if(level===5)await checkFit('.ol-panel');
 }
 const solution=pool[0];
 for(let i=0;i<ids.length;i++)await labelVial(i,solution[i]);
 if(level===0){
  await labelVial(0,solution[1]);await assay('solve');
  assert((await text('.assay-display')).includes('不符'));assert.deepEqual(await state(),beforeAssay);
  await labelVial(0,solution[0]);
 }
 const count=await p.locator('.tested').count();
 await assay('solve');assert((await text('.assay-display')).includes('全部鉴别正确'));
 assert.equal(await p.locator('.assay-review li').count(),count);
 assert((await text('.assay-review li:last-child')).includes('→ 1 种'));
 assert.equal(Object.keys((await state()).assayBest).length,level+1);
 assert.equal(Object.values((await state()).assayBest).at(-1),count);
 await checkFit('.ol-panel');
 if(level<5)await assay('next');
}
await p.setViewportSize({width:1150,height:780});await shot('assay-solved');await assay('shuffle');
assert(!await visible('.assay-review'));
assert.equal(await p.locator('.tested').count(),0);
const scored=await state(),{assayBest,...restAssay}=scored;
assert.deepEqual(restAssay,beforeAssay);
await close();await reload();assert.deepEqual(await state(),scored);
await panel('金属时代');await lab('tab','assay');assert((await text('.assay-top')).includes('6 / 6'));
await close();await panel('存档与规则');
const assayExport=p.waitForEvent('download');await click('[data-export]');const backup=await assayExport;
await click('[data-restart]');await click('[data-confirm]');assert.equal((await state()).assayBest,undefined);
await panel('存档与规则');await p.locator('#file-read').setInputFiles(await backup.path());await click('[data-confirm]');
assert.deepEqual(await state(),scored);
console.log('Unknown solutions: evidence-only play, all six cases, replay, retry, conflicts, narrow screens and backup passed');
}
// 同为 C3H4，累积双键进自由发现，三键的丙炔进正式图鉴。
const free=cmd=>click('[data-free="'+cmd+'"]');
const notebook=async()=>{await panel('图鉴');await click('[data-tab="自由发现"]')};
const demo=async()=>{
 await notebook();await free('demo');
 const box=await p.locator('.ol-mol').boundingBox();
 const scale=Math.min(138,box.width*.91/3.76,(box.height-202)/.96);
 return i=>p.mouse.click(box.x+box.width/2+(i-1)*1.4*scale,box.y+(box.height+18)/2);
};
const startFree=await state();
let tap=await demo();
await click('.add-h');assert((await text('.ol-toast')).includes('片段'));
await tap(0);await tap(1);await tap(1);await tap(2);
await go();assert((await text('.ol-toast')).includes('4 个价键空位'));await shot('skeleton');
await click('.add-h');assert.equal(await capacity(),'7 / 100');
await click('.ol-undo');assert.equal(await capacity(),'3 / 100');
await click('.add-h');await go();assert((await text('.free-art')).includes('未经验证'));
assert((await text('.free-art')).includes('C₃H₄'));assert((await text('.free-art')).includes('碳碳双键 ×2'));
assert(!await visible('[data-compare=personal]'));
const sampleSave=await state();assert.equal(sampleSave.free.length,1);assert.equal(sampleSave.energy,startFree.energy);
for(const key of ['made','prepared','rx','manual','medals','quests'])assert.deepEqual(sampleSave[key],startFree[key]);
await shot('free');await free('close');await go();
assert((await text('.free-art')).includes('已记录相同'));assert.equal((await state()).free.length,1);await close();
await reload();await mode('react');assert.equal(await p.locator('[data-add="C3H4"]').count(),0);
await notebook();await free('detail');await free('load');assert.equal(await capacity(),'7 / 100');
assert.equal(await text('.add-h'),'去氢');await click('.add-h');assert.equal(await capacity(),'3 / 100');
assert.equal(await text('.add-h'),'补氢');await click('.add-h');assert.equal(await capacity(),'7 / 100');
await click('[data-view="3"]');await go();await close();assert.equal((await state()).free.length,1);
await click('[data-view="2"]');
for(const width of [540,401,360,320]){
 await p.setViewportSize({width,height:740});await checkFit('.bonds');await checkFit('.ol-scene');
 await notebook();await checkFit('.ol-panel');await free('detail');await checkFit('.ol-panel');
 if(width===360)await shot('free-mobile');
 await close();
}
await p.setViewportSize({width:1150,height:780});
await panel('存档与规则');const backup=p.waitForEvent('download');await click('[data-export]');const archive=await backup;await close();
await notebook();await free('detail');await free('ask');await free('delete');
assert.equal((await state()).free.length,0);await close();
await panel('存档与规则');await p.locator('#file-read').setInputFiles(await archive.path());await click('[data-confirm]');
assert.deepEqual((await state()).free,sampleSave.free);
await notebook();await free('detail');await free('load');await click('.add-h');
await click('[data-bond="3"]');await tap(0);await tap(1);await click('[data-bond="1"]');await tap(1);await tap(2);
await click('.add-h');await go();const propyne=await state();
assert(propyne.made.C3H4);assert(propyne.manual.includes('C3H4'));assert.equal(propyne.free.length,1);
await notebook();await free('detail');await click('[data-compare=personal]');
assert((await text('.cmp')).includes('未经验证'));assert((await text('.cmp')).includes('丙炔'));
assert((await text('.cmp-summary')).includes('C＝C'));
await p.locator('.cmp-rows button').filter({hasText:'C≡C'}).click();
assert((await text('.cmp-summary')).includes('B 有 1 处'));
const art=()=>p.locator('.cmp-side canvas').first().evaluate(el=>el.toDataURL());
const beforeHide=await art();await click('[data-cmp=hydrogen]');assert.notEqual(await art(),beforeHide);
for(const width of [960,526,480,390,320]){
 await p.setViewportSize({width,height:670});await checkFit('.ol-panel');
}
await click('[data-cmp=back]');assert(await visible('.free-art'));await close();
await notebook();await click('[data-compare=library]');await checkFit('.ol-panel');await click('[data-cmp=back]');
assert(await visible('.free-list'));await close();assert.deepEqual(await state(),propyne);
await p.setViewportSize({width:1150,height:780});
console.log('Free structures, hydrogen placement, undo, recall, independent save, backup and classic isomer priority passed');
await p.evaluate(s=>localStorage.setItem('origins.lab.chapter1.v1',JSON.stringify(s)),{...preset,open:[...preset.open,...content.metalKeys],observations:[]});
await p.reload({waitUntil:'commit'});await p.waitForSelector('.ol-quick button');
// 从未知图鉴开始，实测两个价态、制备和分类筛选，不能搜索到未发现物质。
await panel('金属时代');await click('[data-metal-book]');
assert.equal(await p.inputValue('#book-filter'),'金属拓展');
assert.equal(await p.locator('#metal-family option').count(),9);
await p.selectOption('#metal-family','变价与氧化物');
assert((await text('.metal-guide b')).includes('0 / 6'));
await p.fill('#book-query','磁铁矿');assert.equal(await p.locator('[data-entry="Fe3O4"]').count(),0);
assert(!(await text('.ol-details')).includes('Fe₃O₄'));await close();
await mode('auto');await build('Cu','Cu','O');assert((await state()).made.Cu2O);
await build('Fe','Fe','Fe','O','O','O','O');assert((await state()).made.Fe3O4);
await build('Fe');await build('O','O');
await mode('react');for(const id of ['Fe','Fe','Fe','O2','O2'])await add(id);
await click('[data-condition="点燃"]');await go();
assert((await state()).prepared.Fe3O4);assert((await text('.reaction-result')).includes('Fe₃O₄'));
await panel('图鉴');await p.selectOption('#book-filter','金属拓展');await p.selectOption('#metal-family','变价与氧化物');
await p.fill('#book-query','磁铁矿');assert.equal(await p.locator('.collection button:visible').count(),1);
await click('[data-entry="Fe3O4"].gold');await click('.related summary');await click('.related [data-replay]');
const recorded=await energy();await go();assert.equal(await energy(),recorded);
await reload();assert((await state()).prepared.Fe3O4);
await p.evaluate(s=>localStorage.setItem('origins.lab.chapter1.v1',JSON.stringify(s)),{...preset,open:[...preset.open,...content.metalKeys],observations:[]});
await reload();
const allResult=await p.evaluate(({items,reactions})=>{
 const q=s=>document.querySelector(s),save=()=>JSON.parse(localStorage.getItem('origins.lab.chapter1.v1'));
 const hit=s=>{const el=q(s);if(!el||el.disabled)throw Error(s);el.click()};
 for(const m of items){
  hit('.clear');
  for(const a of m.a)hit('.ol-quick button[aria-label$=" '+a+'"]');
  hit('.go');if(!q('.ol-overlay').hidden)hit('[data-structure="'+m.id+'"]');
  if(!save().made[m.id])throw Error('Missing '+m.id);
  hit('[data-view="3"]');hit('[data-view="2"]');
 }
 hit('[data-mode="react"]');
 for(const [i,r] of reactions.entries()){
  for(const id of r.inputs)hit('[data-add="'+id+'"]');
  for(const name of r.conditions)hit('[data-condition="'+name+'"]');
  hit('.go');if(!save().rx.includes(i))throw Error('Missing reaction '+i);hit('.go');
 }
 hit('[data-panel="图鉴"]');
 return [document.querySelectorAll('.collection .gold').length,save().rx.length,save().medals.includes(12)];
},{items:content.items,reactions:content.reactions});
assert.deepEqual(allResult,[content.items.length,content.reactions.length,true]);console.log('Browser completion',allResult);
await p.fill('#book-query','乙醇');await click('[data-entry=C2H5OH]');await click('[data-compare=item]');
assert((await text('.cmp')).includes('甲醚'));await click('[data-cmp=back]');assert((await text('#ol-name')).includes('乙醇'));
await click('[data-back]');assert.equal(await p.inputValue('#book-query'),'乙醇');await p.fill('#book-query','');
await click('[data-tab="自由发现"]');await click('[data-compare=library]');
assert.equal(await p.locator('#cmp-formula option').count(),28);
await p.setViewportSize({width:320,height:640});
const cmpSnapshot=await state();
for(let i=0;i<28;i++){
 await p.selectOption('#cmp-formula',String(i));await checkFit('.ol-panel');
 assert(await visible('.cmp-rows button'));
 if(i===0)await shot('compare-mobile');
}
assert.deepEqual(await state(),cmpSnapshot);
await click('[data-cmp=back]');await click('[data-tab="物质"]');
await p.setViewportSize({width:1150,height:780});
console.log('All 28 comparison groups, highlighted differences, personal records, trial isolation and narrow screens passed');
for(const id of ['P4','S8','HNO2','N2O3','N2O5','HClO2','HClO3','HClO4','NCl3','(NH4)2SO4','HN3','NaN3','(CH2)6','Fe','Ag2O','Fe(OH)3','CuSO4','Al(NO3)3','Fe3O4','CuCl','Cu2(OH)2CO3','Ca3(PO4)2','MgSO4·7H2O','Zn(CH3COO)2','Na[Al(OH)4]','Na2[Zn(OH)4]','FeS2','NaAlO2','KAl(SO4)2·12H2O']){
 const m=content.items.find(t=>t.id===id);
 await p.fill('#book-query',id);
 const card='[data-entry="'+id+'"]';
 assert(await visible(card));await click(card);
 assert((await text('#ol-name')).includes(m.name),id);
 assert((await text('.ol-details')).includes('100%'),id);
 await click('[data-back]');
}
console.log('manual P4 / NCl3 / HN3 / NaN3, discovery filters and gold entries passed');
await p.selectOption('#book-filter','第二章');await p.fill('#book-query','');
assert.equal(await p.locator('.collection button:visible').count(),51);
await p.selectOption('#book-filter','金属拓展');assert.equal(await p.locator('.collection button:visible').count(),72);
await p.selectOption('#metal-family','结晶水');assert.equal(await p.locator('.collection button:visible').count(),6);
for(const term of ['CuSO₄·5H₂O','CuSO4.5H2O','胆矾']){
 await p.fill('#book-query',term);assert.equal(await p.locator('.collection button:visible').count(),1);
}
await p.setViewportSize({width:320,height:680});await checkFit('.ol-panel');
await click('[data-entry="CuSO4·5H2O"]');assert((await text('#ol-name')).includes('CuSO₄·5H₂O'));
await click('.related summary');await checkFit('.ol-panel');
await click('[data-back]');assert.equal(await p.inputValue('#metal-family'),'结晶水');
await p.fill('#book-query','明矾');await click('[data-entry="KAl(SO4)2·12H2O"]');
await click('.related summary');await checkFit('.ol-panel');await click('[data-back]');
await p.fill('#book-query','');await p.selectOption('#metal-family','磷酸盐');assert.equal(await p.locator('.collection button:visible').count(),16);
await checkFit('.ol-panel');await p.selectOption('#metal-family','');await checkFit('.ol-panel');
await p.setViewportSize({width:1150,height:780});
console.log('Metal expansion: discovery, clues, formulas, replay, gold, related experiments and narrow layout passed');
await p.selectOption('#book-filter','第一章');assert.equal(await p.locator('.collection button:visible').count(),200);
await click('[data-tab="反应"]');await click('[data-replay="107"]');await go();await click('[data-watch="Fe-Cu"]');
assert((await text('.lab-answer')).includes('实验回放'));assert.deepEqual((await state()).observations,[]);
assert(!(await state()).medals.includes(23));
const beforeTrials=await energy();
await p.evaluate(trials=>{
 const hit=(cmd,k)=>document.querySelector('[data-lab="'+cmd+'"]'+(k?'[data-key="'+k+'"]':'')).click();
 for(const t of trials){
  hit('tab','journal');hit('review',t.id);hit(t.positive?'yes':'no');
  if(!document.querySelector('.lab-answer').textContent.includes(t.eq))throw Error(t.id);
 }
},content.trials);
const completed=await state();assert.equal(completed.observations.length,39);
assert([12,20,21,23].every(i=>completed.medals.includes(i)));assert.equal(completed.energy,beforeTrials+39*5+20+20+60);
await lab('tab','journal');assert.equal(await p.locator('.lab-ranks b').count(),5);await shot('journal');
await close();
await mode('auto');await reload();assert.deepEqual((await state()).observations,completed.observations);
// 用刚才构建出的全部图鉴，逐条跑完第三章，只允许达成成就时得到一次额外能量。
await panel('有机世界');await org('book');assert.equal(await p.inputValue('#book-filter'),'第三章');
assert.equal(await p.locator('.collection button:visible').count(),23);
assert((await text('.intro')).includes('183/183'));assert((await text('.intro')).includes('75/75'));
await p.fill('#book-query','异丁酸甲酯');assert.equal(await p.locator('.collection button:visible').count(),1);
await click('[data-entry="(CH3)2CHCOOCH3"]');await org('sample');
assert.equal(await p.inputValue('#org-pick'),'(CH3)2CHCOOCH3');await orgPick('(CH3)2CHCHO');await org('op','ox');
await org('load');assert((await text('.mix')).includes('O₂'));await go();
assert((await text('.reaction-result')).includes('2-甲基丙酸'));assert.equal(await energy(),completed.energy);await go();
await mode('auto');await panel('有机世界');await org('tab','route');
for(const w of [1440,1051,901,766,661,660,541,481,400,390,360,320]){
 await p.setViewportSize({width:w,height:740});
 await checkFit('.ol-panel');await checkFit('.ol-header');await checkFit('.status');
}
await shot('organic-mobile');
for(const [i,stage] of content.synthesisCases.entries()){
 await orgPick(stage.id);
 for(const step of content.paths[i]){
  await org('op',step.op);
  if(step.partner)await org('step',content.organicSteps.findIndex(s=>s.from===step.from&&s.to===step.to&&s.rx===step.rx));
  assert((await text('.org-name')).includes(content.items.find(m=>m.id===step.to).name));
 }
 assert(await visible('.org-win'));await checkFit('.ol-panel');
 assert.equal((await state()).synthesis[stage.id],stage.par);
}
await org('next');
for(const stage of content.isomerCases){
 await orgPick(stage.id);await checkFit('.ol-panel');
 assert(!await visible('.org-win'));
 const cards=await p.locator('.org-cards button').count();
 assert.equal(cards,stage.options.length);
 for(let i=0;i<cards&&!await visible('.org-win');i++)await org('guess',i);
 assert(await visible('.org-win'));await checkFit('.ol-panel');
 assert((await text('.org-cards .correct')).includes(content.items.find(m=>m.id===stage.answer).name));
}
await org('next');await orgPick('C5H11COOC2H5');await org('op','split');await checkFit('.ol-panel');
await close();
const third=await state();
assert.equal(third.energy,completed.energy+60);assert(third.medals.includes(24));
assert.equal(Object.keys(third.synthesis).length,12);assert.equal(third.isomers.length,10);
assert.deepEqual(third.rx,completed.rx);assert.deepEqual(third.prepared,completed.prepared);
await reload();assert.deepEqual(await state(),third);
await p.setViewportSize({width:1280,height:800});
console.log('Chapter III formal replay, all 12 synthesis paths, 10 isomer groups, completion medal and narrow layouts passed');
// 本轮全部由自动合成完成。手动结构委托只应在上一轮达成。
assert.equal((await state()).quests.length,11);assert(!(await state()).quests.includes('hands-5'));
await panel('研究');await rclick('tab','goals');assert.equal(await p.locator('.research-card').count(),12);
assert.equal(await p.locator('.research-card.done').count(),11);
await rclick('tab','relay');await shot('relay');
await rclick('enter','cross');
await rclick('add','Na2O2');await rclick('add','Na2O2');await shot('relay-game');
await close();
for(const w of [1440,1280,1101,901,768,671,541,481,400,360,320]){
 await p.setViewportSize({width:w,height:760});
 await checkFit('.ol-header');await checkFit('.ol-drawer');await checkFit('.status');
 if(w===1280)await shot('metals');
 await panel('金属时代');await lab('tab','swap');await checkFit('.ol-panel');
 await lab('yes');await checkFit('.ol-panel');
 if(w===360)await shot('copper-mobile');
 await lab('tab','journal');await checkFit('.ol-panel');await close();
}
await panel('研究');await rclick('enter','cross');
for(const w of [1440,770,741,671,480,360,320]){
 await p.setViewportSize({width:w,height:720});await checkFit('.ol-panel');await checkFit('.ol-header');
 if(w===360)await shot('relay-small');
}
await rclick('clear');await rclick('tab','relay');await checkFit('.ol-panel');await rclick('tab','skies');await checkFit('.ol-panel');
await rclick('tab','relay');await rclick('enter','spark');await turn(0);assert.equal((await state()).relay.spark.stars,3);await checkFit('.ol-panel');
await p.setViewportSize({width:1280,height:800});
const routes={haze:[5,6],rain:[12,35],orbit:[2,0],soda:[17,20,20],cloud:[4,38,38],balance:[68,68,69],aroma:[14,71],bridge:[17,54,54,92],twins:[5,29,46,47],carbon:[79,18,19,71,71],cross:[40,5,68,29,46,47],reuse:[14,71,35],patina:[107,112],lime:[144,18]};
const relayEnergy=await energy();
await p.evaluate(({routes,reactions})=>{
 function hit(cmd,id){
  const button=document.querySelector('[data-research="'+cmd+'"]'+(id?'[data-id="'+id+'"]':''));
  if(!button||button.disabled)throw Error('missing '+cmd+' '+id);
  button.click();
 }
 for(const [stage,plan] of Object.entries(routes)){
  hit('tab','relay');hit('enter',stage);
  for(const i of plan){
   const r=reactions[i];
   for(const id of r.inputs)hit('add',id);
   for(const c of r.conditions)hit('condition',c);
   hit('turn');
  }
  if(!document.querySelector('.relay-finish'))throw Error('incomplete '+stage);
 }
},{routes,reactions:content.reactions});
const runSave=await state();
assert.equal(Object.keys(runSave.relay).length,15);assert(Object.values(runSave.relay).every(r=>r.stars===3));assert.equal(runSave.energy,relayEnergy);
await shot('win');await rclick('tab','skies');await click('[data-research="sky"][data-index="3"]');await close();await reload();
assert.equal((await state()).settings.sky,3);
await panel('研究');await rclick('enter','cross');await rclick('add','Na2O2');await close();
await panel('存档与规则');await click('[data-restart]');await click('[data-confirm]');await panel('研究');
assert(await p.locator(researchButton('enter','cross')).isDisabled());assert.deepEqual((await state()).relay,{});
console.log('All 15 relay stages, 45 stars, missions, sky unlocks, small viewports and reset passed');
// 实际动画在非减弱动态效果下仍须落在正确的最终状态。
await close();await p.emulateMedia({reducedMotion:'no-preference'});await panel('金属时代');await lab('start');
assert(await visible('.vessel .raised'));await lab('yes');
assert.equal(await p.locator('.vessel .plate').count(),115);
await lab('tab','cloud');await lab('yes');
assert.equal(await p.locator('.vessel .settle').count(),178);
await p.locator('.vessel').evaluate(async el=>{
 const animations=el.getAnimations({subtree:true});
 if(animations.length<178)throw Error('missing animations');
 await Promise.all(animations.map(a=>a.finished));
});
assert.equal(await p.locator('.fade-liquid').evaluate(el=>getComputedStyle(el).opacity),'0');
assert((await text('.lab-answer')).includes('Fe(OH)₃↓'));
console.log('Observation animations passed');
assert.equal(err.length,0);console.log('UI smoke tests passed');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
