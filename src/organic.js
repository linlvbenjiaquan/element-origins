// 第三章只在旧反应和图鉴末尾追加。试样路线与实验台共用同一组配平反应。
const chapterThree={start:reactions.length,offset:items.length};
const organicSteps=[];
const organicOps={ox:'氧化',red:'还原',wet:'水合',dry:'脱水',ester:'酯化',split:'水解',add:'加氢',ket:'酮化'};
{
 const {skeleton:make,pathBonds:path,zig}=organicTools;
 // 支链醇的氧化产物。
 make('(CH3)2CHCHO','2-甲基丙醛','CCCOC','异丁醛，末端有醛基，氧化时保留支链。',
  [...zig(4),[1.23,2.2]],[[1,2],[2,3],[3,4,2],[2,5]],'C4H8O').alias='异丁醛';
 make('(CH3)2CHCOOH','2-甲基丙酸','CCCOCO','异丁酸和丁酸的分子式相同，但碳骨架不同。',
  [...zig(4),[1.23,2.2],[2.46,-1.42]],[[1,2],[2,3],[3,4],[2,5],[3,6,2]],'C4H8O2').alias='异丁酸';
 for(const [n,alcohol,ketone] of [[2,'CH3CH(OH)C3H7','CH3COC3H7'],[3,'C2H5CH(OH)C2H5','C2H5COC2H5']]){
  for(const [id,k] of [[alcohol,1],[ketone,2]]){
   make(id,n+'-戊'+(k===1?'醇':'酮'),'CCCCCO',k===1?'仲醇，羟基所在的碳上还有一个氢。':'羰基碳连接两个烷基。观察羰基位于链中的哪个位置。',
    [...zig(5),[(n-1)*1.23,n===2?2.21:-1.47]],[...path(5),[n,6,k]],k===1?'C5H12O':'C5H10O');
  }
 }
 // 环上氢的空间位置由骨架生成，模型只表示连接关系。
 for(const [id,title,k,formula,desc] of [
  ['CHCH(CH2)4','环己烯',0,'C6H10','一个六元环和一条碳碳双键。加氢不会打开碳环。'],
  ['C6H11OH','环己醇',1,'C6H12O','羟基所在的碳连接两个环上的碳，是仲醇。'],
  ['(CH2)5CO','环己酮',2,'C6H10O','羰基碳也在六元环中。还原羰基时六元环仍然保留。']
 ]){
  const coords=DB['(CH2)6'].flat.slice(0,6).map(p=>p.slice()),links=[...path(6,k===0?2:1),[6,1]];
  if(k){coords.push([2.98,0]);links.push([1,7,k])}
  make(id,title,k?'CCCCCCO':'CCCCCC',desc,coords,links,formula,'环-'+formula);
 }
 // 羧酸端与醇端分别计碳，酯基的氧不占碳链位置。
 const esters=[
  ['HCOOC2H5','甲酸乙酯',1,2,'HCOOH','C2H5OH'],
  ['CH3COOC3H7','乙酸正丙酯',2,3,'CH3COOH','C3H7OH'],
  ['CH3COOC4H9','乙酸正丁酯',2,4,'CH3COOH','C4H9OH'],
  ['CH3COOC5H11','乙酸正戊酯',2,5,'CH3COOH','C5H11OH'],
  ['C2H5COOCH3','丙酸甲酯',3,1,'C2H5COOH','CH3OH'],
  ['C2H5COOC2H5','丙酸乙酯',3,2,'C2H5COOH','C2H5OH'],
  ['C3H7COOCH3','丁酸甲酯',4,1,'C3H7COOH','CH3OH'],
  ['C3H7COOC2H5','丁酸乙酯',4,2,'C3H7COOH','C2H5OH'],
  ['C4H9COOCH3','戊酸甲酯',5,1,'C4H9COOH','CH3OH'],
  ['C4H9COOC2H5','戊酸乙酯',5,2,'C4H9COOH','C2H5OH'],
  ['C5H11COOCH3','己酸甲酯',6,1,'C5H11COOH','CH3OH'],
  ['C5H11COOC2H5','己酸乙酯',6,2,'C5H11COOH','C2H5OH']
 ];
 for(const [id,title,left,right,acid,alcohol] of esters){
  const n=left+right,p=zig(n+1);
  p.push([(left-1)*1.23,left%2?-1.44:2.18]);
  const note=DB[acid].name+'与'+DB[alcohol].name+'形成的酯。羰基一侧含 '+left+' 个碳，醇提供的另一侧含 '+right+' 个碳。';
  const m=make(id,title,'C'.repeat(left)+'O'+'C'.repeat(right)+'O',note,p,[...path(n+1),[left,n+2,2]],'C'+n+'H'+n*2+'O2');
  if(title.includes('正'))m.alias=[title.replace('正',''),title.replace('乙酸','醋酸'),title.replace('正','').replace('乙酸','醋酸')].join(' ');
 }
 make('CH3COOCH(CH3)2','乙酸异丙酯','CCOCCOC','醇一侧有支链。水解得到的醇与乙酸正丙酯水解得到的醇互为异构体。',
  [...zig(5),[1.23,2.18],[3.69,2.18]],[...path(5),[2,6,2],[4,7]],'C5H10O2').alias='醋酸异丙酯';
 make('(CH3)2CHCOOCH3','2-甲基丙酸甲酯','CCCOCOC','又名异丁酸甲酯，支链在羧酸一侧。',
  [...zig(5),[2.46,-1.44],[1.23,2.18]],[...path(5),[3,6,2],[2,7]],'C5H10O2').alias='异丁酸甲酯';

 // 已有的水合、加氢和酯化沿用原反应编号。箭头追踪一份主产物，完整方程式保留计量。
 function route(from,op,to,rx,partner=''){
  organicSteps.push({from,op,to,rx,partner});
 }
 function transform(from,op,to,inputs,conditions,outputs,note){
  reaction(inputs,conditions,outputs,note);
  route(from,op,to,reactions.length-1);
 }
 const hot='加热 催化',press='加热 加压 催化';
 for(const [alcohol,carbonyl,acid] of [
  ['C2H5OH','CH3CHO','CH3COOH'],['C3H7OH','C2H5CHO','C2H5COOH'],['C4H9OH','C3H7CHO','C3H7COOH'],
  ['C5H11OH','C4H9CHO','C4H9COOH'],['C6H13OH','C5H11CHO','C5H11COOH'],
  ['(CH3)2CHCH2OH','(CH3)2CHCHO','(CH3)2CHCOOH'],
  ['CH3CHOHCH3','CH3COCH3'],['CH3CH(OH)CH2CH3','CH3COC2H5'],
  ['CH3CH(OH)C3H7','CH3COC3H7'],['C2H5CH(OH)C2H5','C2H5COC2H5'],['C6H11OH','(CH2)5CO']
 ]){
  transform(alcohol,'ox',carbonyl,alcohol+' '+alcohol+' O2',hot,carbonyl+' '+carbonyl+' H2O H2O',
   acid?'伯醇末端的羟甲基转变为醛基。这里按选择性氧化的第一步计算。':'仲醇的羟基所在碳失去一个氢，形成酮羰基。');
  transform(carbonyl,'red',alcohol,carbonyl+' H2',hot,alcohol,'羰基加氢变为醇，原来的碳骨架保持不变。');
  if(acid)transform(carbonyl,'ox',acid,carbonyl+' '+carbonyl+' O2','催化',acid+' '+acid,'醛基进一步氧化为羧基。');
 }
 for(const [alkene,alcohol,alkane,wet,add] of [
  ['C2H4','C2H5OH','C2H6',14,13],['C3H6','CH3CHOHCH3','C3H8',76,75],
  ['CH3CHCHCH3','CH3CH(OH)CH2CH3','C4H10',98,78],
  ['C4H8',null,'C4H10',null,77],['CHCH(CH2)4','C6H11OH','(CH2)6'],
  ['CH2C(CH3)2','(CH3)3COH','CH3CHCH3CH3']
 ]){
  if(alkane){
   if(add!==undefined)route(alkene,'add',alkane,add);
   else transform(alkene,'add',alkane,alkene+' H2',hot,alkane,'双键加氢变为单键，原来的碳骨架保留。');
  }
  if(!alcohol)continue;
  if(wet!==undefined)route(alkene,'wet',alcohol,wet);
  else transform(alkene,'wet',alcohol,alkene+' H2O',press,alcohol,'双键两端分别结合氢和羟基，按水合主要产物记录。');
  transform(alcohol,'dry',alkene,alcohol,hot,alkene+' H2O','羟基与邻位碳上的氢脱去一份水，按主要烯烃产物记录。');
 }
 for(const [a,b] of [['C3H7OH','C3H6'],['C4H9OH','C4H8'],['(CH3)2CHCH2OH','CH2C(CH3)2']])
  transform(a,'dry',b,a,hot,b+' H2O','醇脱水得到烯烃，这里只记录直接消去的产物。');
 transform('C4H8','wet','CH3CH(OH)CH2CH3','C4H8 H2O',press,'CH3CH(OH)CH2CH3','按酸催化水合的主要产物计算，羟基落在第二个碳上。');
 for(const [id,acid,alcohol,existing] of [
  ...esters.map(([id,,,,a,b])=>[id,a,b]),
  ['CH3COOCH(CH3)2','CH3COOH','CH3CHOHCH3'],['(CH3)2CHCOOCH3','(CH3)2CHCOOH','CH3OH'],
  ['CH3COOC2H5','CH3COOH','C2H5OH',71],['CH3COOCH3','CH3COOH','CH3OH',72],['HCOOCH3','HCOOH','CH3OH',73]
 ]){
  if(existing===undefined)reaction(acid+' '+alcohol,hot,id+' H2O','羧酸与醇形成酯和水。这里只记录可逆反应的酯化方向。');
  const rx=existing??reactions.length-1;
  route(acid,'ester',id,rx,alcohol);route(alcohol,'ester',id,rx,acid);
  reaction(id+' H2O',hot,acid+' '+alcohol,'酯水解为羧酸和醇。模型显示可逆反应的水解方向。');
  route(id,'split',acid,reactions.length-1,'酸');route(id,'split',alcohol,reactions.length-1,'醇');
 }
 // 补齐三个独立分支的入口，让旧图鉴也能制得所有新物质。
 transform('C5H10','wet','CH3CH(OH)C3H7','C5H10 H2O',press,'CH3CH(OH)C3H7','1-戊烯水合，这里只取羟基位于第二个碳的产物，忽略异构化。');
 transform('C2H5COOH','ket','C2H5COC2H5','C2H5COOH C2H5COOH',hot,'C2H5COC2H5 CO2 H2O','两份丙酸发生酮化脱羧。六个碳中有一个进入二氧化碳，剩下五个构成对称的酮。');
 transform('(CH2)6','ox','C6H11OH','(CH2)6 (CH2)6 O2',press,'C6H11OH C6H11OH','环己烷部分氧化。实际可得到醇和酮的混合物，这里单独追踪生成醇的支路。');
}
chapterThree.list=items.slice(chapterThree.offset);
chapterThree.rx=reactions.length-chapterThree.start;
const organicOpen=g=>g.open.includes('C');
const availableItems=g=>(isSecond(g)?items.slice(0,chapterThree.offset):chapterOne.list).concat(organicOpen(g)?chapterThree.list:[]);
const availableReactions=g=>(isSecond(g)?chapterThree.start:chapterOne.rx)+(organicOpen(g)?chapterThree.rx:0);

// 题目只给起点、终点和可外加的酯化试剂。水解时可以任选一侧继续追踪。
const synthesisCases=[
 ['vinegar','从酒到醋','C2H5OH','CH3COOH','观察末端碳上的氢，试着让它逐步增加与氧的连接。'],
 ['middle','中间的氧','C3H6','CH3COCH3','先让双键接住一分子水，再观察羟基在什么位置。'],
 ['shift','移动羟基','C4H9OH','CH3COC2H5','直接氧化会得到醛。先想办法把羟基从末端移到链内。'],
 ['ring','保留六元环','(CH2)5CO','(CH2)6','先还原羰基，再让氧随水离开。最后处理双键。'],
 ['branch','支链上的岔路','(CH3)2CHCHO','(CH3)3COH','目标的羟基连在支化的碳上，借助烯烃可以改变羟基的位置。'],
 ['pentene','五碳定位','C5H10','CH3COC3H7','羰基一侧只有一个碳。留意水合后羟基的位置。'],
 ['aroma','支链果香','(CH3)2CHCH2OH','(CH3)2CHCOOCH3','保持支链，把伯醇变成酸。数一数酯中醇提供了几个碳。','CH3OH C2H5OH'],
 ['exchange','换掉酸端','C3H7COOC2H5','C5H11COOC2H5','对比两个酯，哪一侧可以原样保留？','CH3COOH C3H7COOH C5H11COOH'],
 ['symmetry','对称的羰基','C2H5CHO','C2H5COC2H5','目标的羰基两侧都是乙基。试试让两份羧酸脱去一个碳。','CH3OH C2H5OH'],
 ['twins','相同的分子式','CH3COOC3H7','CH3COOCH(CH3)2','保留醇端的三个碳，改变羟基所在的位置，再与乙酸结合。','CH3COOH'],
 ['rebuild','醇端变酸端','C3H7COOC2H5','CH3COOC5H11','原料中有一段连着氧的二碳链，它可以变成目标的酸端。','C3H7OH C4H9OH C5H11OH'],
 ['finish','五碳归途','CH3COOC3H7','C2H5CH(OH)C2H5','取出三个碳的片段。先让两份三碳酸合成对称的酮，再把它变成醇。','CH3COOH CH3OH C2H5OH']
].map(([id,name,start,goal,clue,partners])=>({id,name,start,goal,clue,partners:partners?partners.split(' '):[]}));
function organicChoices(id,stage){
 return organicSteps.filter(s=>s.from===id&&(!stage||s.op!=='ester'||stage.partners.includes(s.partner)));
}
// 广度优先搜索只看本关的试样和试剂。走偏后可以从当前结构重新给提示。
function organicPath(stage,start=stage.start){
 const queue=[[start,[]]],seen=new Set([start]);
 for(const [id,path] of queue){
  if(id===stage.goal)return path;
  for(const step of organicChoices(id,stage)){
   if(seen.has(step.to))continue;
   seen.add(step.to);queue.push([step.to,path.concat(step)]);
  }
 }
 return null;
}
for(const stage of synthesisCases)stage.par=organicPath(stage).length;
function organicRun(stage,start=stage?.start){
 return {stage,start,current:start,steps:[],won:false};
}
function organicTurn(g,run,step){
 if(run.won||!organicChoices(run.current,run.stage).includes(step))return false;
 run.steps.push(step);run.current=step.to;
 if(run.current===run.stage?.goal){
  run.won=true;
  const best=g.synthesis??={},id=run.stage.id;
  best[id]=Math.min(best[id]??Infinity,run.steps.length);
 }
 return true;
}
function organicUndo(run){
 if(run.steps.length&&!run.won)run.current=run.steps.pop().from;
}

// 每个选项引用正式键图。抽题时打乱摆放顺序，不在题图上标出名称或特征。
const isomerCases=[
 ['ether','醇与醚','哪种结构有一个可以直接找到的 O—H 键？','C2H5OH CH3OCH3','氧上写着 OH 时，它还连着一个氢。乙醇含羟基，甲醚的氧夹在两个碳之间。'],
 ['ketone','醛还是酮','哪种结构的羰基碳两边各连着一个碳？','CH3COCH3 C2H5CHO','丙酮的羰基在链中，丙醛的羰基碳还连着一个氢。'],
 ['primary','下一步是醛','哪种醇按本章规则氧化一步能得到醛？','C3H7OH CH3CHOHCH3 CH3OC2H5','1-丙醇末端是 CH₂OH，氧化后得到丙醛。2-丙醇生成丙酮，甲乙醚没有羟基。'],
 ['acid','酸的标记','哪种结构的同一个碳上既有双键氧，又连着 OH？','C2H5COOH HCOOC2H5 CH3COOCH3','羧基中的单键氧连接氢，酯基中的单键氧连接另一个碳。这三种里只有丙酸含羧基。'],
 ['double','藏起的双键','哪种结构加氢可以生成异丁烷？','CH2C(CH3)2 CH3CHCHCH3 C4H8 (CH2)4','找到有双键的支链碳架。异丁烯的中心碳已连接三个碳，加氢后仍保留支链。'],
 ['tertiary','少一个氢','哪种醇的羟基所在碳没有直接连接氢？','(CH3)3COH (CH3)2CHCH2OH CH3CH(OH)CH2CH3 C4H9OH','叔丁醇的中心碳连接三个甲基和一个氧，不能沿用本章伯醇或仲醇的氧化路线。'],
 ['central','镜像的两端','哪种结构的羰基两侧各有两个碳？','C2H5COC2H5 CH3COC3H7 C4H9CHO','3-戊酮在中间，羰基两侧各为一个乙基。2-戊酮两侧分别有一个和三个碳。'],
 ['ring','一个环或一个羰基','哪种结构既有六元碳环，又能通过脱水得到烯烃？','C6H11OH C5H11CHO','环己醇的六元环上连着羟基。己醛是开链结构，它的氧通过双键连接。'],
 ['hydrolysis','水解留下谁','哪种酯水解时可以得到甲醇和直链三碳酸？','C2H5COOCH3 CH3COOC2H5 (CH3)2CHCOOH C3H7COOH','丙酸甲酯的单键氧一端连着甲基，另一端连着羰基碳。羰基碳也要算进酸端的三个碳。'],
 ['side','支链在哪边','哪种酯水解得到的醇再氧化一步，会生成丙酮？','CH3COOCH(CH3)2 CH3COOC3H7 (CH3)2CHCOOCH3 C2H5COOC2H5','乙酸异丙酯的醇端是异丙基。水解得到 2-丙醇，氧化后羰基就在中间。']
].map(([id,name,question,ids,explain])=>{
 const options=ids.split(' ');
 return {id,name,question,options,answer:options[0],explain};
});
function isomerRun(stage){
 const cards=stage.options.slice();
 for(let i=cards.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [cards[i],cards[j]]=[cards[j],cards[i]];
 }
 return {stage,cards,misses:[],won:false};
}
function chooseSample(g,run,id){
 if(run.won||!run.cards.includes(id)||run.misses.includes(id))return;
 if(run.stage.answer!==id){run.misses.push(id);return}
 run.won=true;
 const cleared=g.isomers??=[];
 if(!cleared.includes(run.stage.id))cleared.push(run.stage.id);
}
function validOrganic(g){
 if(g.synthesis!==undefined){
  if(!g.synthesis||typeof g.synthesis!=='object'||Array.isArray(g.synthesis))return false;
  for(const [id,n] of Object.entries(g.synthesis)){
   const stage=synthesisCases.find(s=>s.id===id);
   if(!stage||!Number.isSafeInteger(n)||n<stage.par)return false;
  }
 }
 if(g.isomers!==undefined&&(!Array.isArray(g.isomers)||new Set(g.isomers).size!==g.isomers.length||!g.isomers.every(id=>isomerCases.some(s=>s.id===id))))return false;
 return organicOpen(g)||!g.rx.some(i=>i>=chapterThree.start);
}
function organicStats(g){
 return {found:chapterThree.list.filter(m=>known(g,m.id)).length,gold:chapterThree.list.filter(m=>mastered(g,m.id)).length,
  rx:g.rx.filter(i=>i>=chapterThree.start&&i<chapterThree.start+chapterThree.rx).length,
  routes:Object.keys(g.synthesis||{}).length,identified:g.isomers?.length||0};
}
function organicComplete(g){
 if(!organicOpen(g))return false;
 const p=organicStats(g);
 return p.gold===chapterThree.list.length&&p.rx===chapterThree.rx&&p.routes===synthesisCases.length&&p.identified===isomerCases.length;
}
