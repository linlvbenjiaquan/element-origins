// 图匹配以连接顺序和键级为准，忽略同种原子的输入顺序和画面坐标。
function matches(symbols,bonds,m){
 if(signature(symbols)!==m.sig||bonds.length!==m.bonds.length)return false;
 return sameGraph(symbols,bonds,m.a,m.bonds)||!!m.alternates?.some(edges=>sameGraph(symbols,bonds,m.a,edges));
}
function sameGraph(symbols,bonds,reference,edges){
 const n=symbols.length;
 if(n!==reference.length||bonds.length!==edges.length)return false;
 function graph(a,edges){
  const g=a.map(()=>Array(n).fill(0)),near=a.map(()=>[]);
  for(const [u,v,k] of edges){g[u][v]=g[v][u]=k;near[u].push(v);near[v].push(u)}
  return {g,near,colors:a};
 }
 const a=graph(symbols,bonds),b=graph(reference,edges);
 // 同时细分两张图的顶点类别。未能区分的对称位置仍须检查完整连接关系。
 let groups=new Set(symbols).size;
 for(let pass=0;pass<n;pass++){
  const colors=new Map();
  for(const m of [a,b])m.colors=m.near.map((ns,i)=>{
   const key=m.colors[i]+':'+ns.map(j=>m.g[i][j]+'-'+m.colors[j]).sort().join(',');
   if(!colors.has(key))colors.set(key,colors.size);
   return colors.get(key);
  });
  if(signature(a.colors)!==signature(b.colors))return false;
  if(colors.size===groups)break;
  groups=colors.size;
 }
 const choices=a.colors.map(c=>b.colors.flatMap((v,j)=>c===v?[j]:[]));
 // 沿已匹配的骨架扩展，避免先穷举大量等价氢原子的排列。
 const order=[],left=new Set(symbols.keys()),touch=Array(n).fill(0);
 while(left.size){
  let best=-Infinity,next;
  for(const i of left){
   const score=touch[i]*(n+1)*5+a.near[i].length*(n+1)-choices[i].length;
   if(score>best){next=i;best=score}
  }
  left.delete(next);order.push(next);
  for(const v of a.near[next])touch[v]++;
 }
 const link=Array(n).fill(-1),used=new Set();
 function visit(k){
  if(k===n)return true;
  const i=order[k];
  for(const j of choices[i]){
   if(used.has(j)||link.some((v,u)=>v>=0&&a.g[i][u]!==b.g[j][v]))continue;
   link[i]=j;used.add(j);if(visit(k+1))return true;used.delete(j);link[i]=-1;
  }
  return false;
 }
 return visit(0);
}
function matchReaction(ids,cond){
 return reactions.findIndex(r=>signature(r.inputs)===signature(ids)&&signature(r.conditions)===signature(cond));
}
function fresh(){
 return {version:1,energy:0,open:['H','O'],made:{},prepared:{},rx:[],medals:[],manual:[],quests:[],relay:{},levels:Object.fromEntries(Object.keys(gear).map(k=>[k,0])),settings:{expanded:false,rate:1,mode:'auto',view:2}};
}
const known=(g,id)=>!!(g.made[id]||g.prepared[id]);
// 每章按照初次发布时的制备要求判定金卡，拓展的额外路线不改变旧档。
const needsPreparation=id=>(chapterOne.list.includes(DB[id])?chapterOne.dual:chapterTwo.list.includes(DB[id])?chapterTwo.dual:preparable).has(id);
const mastered=(g,id)=>!!g.made[id]&&(!needsPreparation(id)||!!g.prepared[id]);
const discovered=g=>items.filter(m=>known(g,m.id));
const stars=g=>items.filter(m=>mastered(g,m.id));
const maxAtoms=g=>caps[g.levels.cap];
const cost=s=>elements[s][6];
const needed=s=>elements[s][7];
const eligible=(g,s)=>!g.open.includes(s)&&(isMetal(s)?isSecond(g):baseCount(g)>=needed(s));
const allFirstGold=g=>chapterOne.list.every(m=>mastered(g,m.id));
const allFirstRx=g=>g.rx.filter(i=>i<chapterOne.rx).length===chapterOne.rx;
const achievements=[
 ['第一束光','发现第一种物质',g=>discovered(g).length>0,5],
 ['生命之源','发现水',g=>known(g,'H2O'),5],
 ['点亮恒星','生成第一种新元素',g=>baseCount(g)>2,10],
 ['亲手连接','首次完成手动构建',g=>g.manual.length>0,10],
 ['双重发现','同一种物质完成构建与制备',g=>stars(g).some(m=>g.prepared[m.id]),10],
 ['呼吸之间','发现氧气和二氧化碳',g=>known(g,'O2')&&known(g,'CO2'),10],
 ['同分异构','发现一对同分异构体',g=>isomerGroups.some(ids=>ids.filter(id=>known(g,id)).length>=2),15],
 ['星尘收藏家','点亮第一章八种元素',g=>baseCount(g)===8,20],
 ['从头搭起','手动完成 8 种结构',g=>g.manual.length>=8,15],
 ['初识万物','发现第一章全部物质',g=>chapterOne.list.every(m=>known(g,m.id)),20],
 ['实验记录员','记录第一章全部反应',allFirstRx,25],
 ['金色图鉴','第一章所有物质达到金色',allFirstGold,30],
 ['第一章完成','第一章全元素、金色图鉴和全反应',g=>baseCount(g)===8&&allFirstGold(g)&&allFirstRx(g),50],
 ['四面与八方','发现白磷和环八硫',g=>known(g,'P4')&&known(g,'S8'),15],
 ['氯的四季','集齐四种氯的含氧酸',g=>['HClO','HClO2','HClO3','HClO4'].every(id=>known(g,id)),15],
 ['氮的阶梯','集齐六种氮氧化物',g=>['N2O','NO','N2O3','NO2','N2O4','N2O5'].every(id=>known(g,id)),15],
 ['异构收藏家','集齐第一章全部同分异构体组',g=>isomerGroups.every(ids=>ids.every(id=>known(g,id))),25],
 ['氮的三角锥','集齐氨和三种氯胺',g=>['NH3','NH2Cl','NHCl2','NCl3'].every(id=>known(g,id)),15],
 ['铜色新衣','完成铁与硫酸铜的置换反应',g=>g.rx.some(i=>reactions[i].trial?.id==='Fe-Cu'),15],
 ['铁的两面','发现二价铁和三价铁的氢氧化物',g=>known(g,'Fe(OH)2')&&known(g,'Fe(OH)3'),15],
 ['看不见的变化','正确判断全部金属置换对照实验',g=>trials.every(t=>t.kind!=='swap'||g.observations?.includes(t.id)),20],
 ['沉淀调色板','正确判断全部离子沉淀对照实验',g=>trials.every(t=>t.kind!=='cloud'||g.observations?.includes(t.id)),20],
 ['金属时代','点亮第二章八种金属',g=>metalKeys.every(s=>g.open.includes(s)),25],
 ['第二章完成','第二章全金卡、全反应、全观察',g=>g.observations?.length===trials.length&&chapterTwo.list.every(m=>mastered(g,m.id))&&chapterStats(g,true).rx===chapterTwo.rx,60],
 ['第三章完成','第三章全金卡、全反应、合成路线和异构辨认',organicComplete,60]
];
// 研究委托把漫长的图鉴收集拆成可见的阶段目标。完成后自动领取一次能量奖励，旧存档会按当前进度补发。
const missions=[
 {id:'samples-10',name:'样本采集 I',desc:'发现 10 种物质',target:10,bonus:15,progress:g=>discovered(g).length},
 {id:'samples-35',name:'样本采集 II',desc:'发现 35 种物质',target:35,bonus:25,progress:g=>discovered(g).length},
 {id:'samples-75',name:'样本采集 III',desc:'发现 75 种物质',target:75,bonus:40,progress:g=>discovered(g).length},
 {id:'gold-10',name:'金色展柜 I',desc:'完成 10 张金色图鉴',target:10,bonus:20,progress:g=>stars(g).length},
 {id:'gold-40',name:'金色展柜 II',desc:'完成 40 张金色图鉴',target:40,bonus:35,progress:g=>stars(g).length},
 {id:'network-10',name:'反应网络 I',desc:'记录 10 条化学反应',target:10,bonus:20,progress:g=>g.rx.length},
 {id:'network-35',name:'反应网络 II',desc:'记录 35 条化学反应',target:35,bonus:35,progress:g=>g.rx.length},
 {id:'hands-5',name:'结构训练',desc:'亲手完成 5 种手动结构',target:5,bonus:20,progress:g=>g.manual.length},
 {id:'isomers-5',name:'异构探索',desc:'集齐 5 组同分异构体',target:5,bonus:30,progress:g=>isomerGroups.filter(ids=>ids.every(id=>known(g,id))).length},
 {id:'elements-5',name:'恒星工坊',desc:'点亮 5 种元素',target:5,bonus:25,progress:g=>g.open.length},
 {id:'capacity-24',name:'扩建实验台',desc:'把实验台扩容到 24 个位置',target:24,bonus:20,progress:g=>maxAtoms(g)},
 {id:'preview-end',name:'终章预演',desc:'完成 100 张金色图鉴并记录 60 条反应',target:160,bonus:80,progress:g=>Math.min(100,stars(g).length)+Math.min(60,g.rx.length)}
];
function claimMissions(g){
 if(!Array.isArray(g.quests))g.quests=[];
 const earned=[];
 missions.forEach(m=>{
  if(!g.quests.includes(m.id)&&m.progress(g)>=m.target){g.quests.push(m.id);g.energy+=m.bonus;earned.push(m.name)}
 });
 return earned;
}
function medals(g){
 const earned=[];
 achievements.forEach(([name,,ok,bonus],i)=>{
  if(!g.medals.includes(i)&&ok(g)){g.energy+=bonus;g.medals.push(i);earned.push(name)}
 });
 return earned;
}
function unlock(g,s){
 if(!elements[s]||!eligible(g,s)||g.energy<cost(s))return false;
 g.energy-=cost(s);g.open.push(s);return true;
}
function upgrade(g,key,direction){
 const prices=gear[key]?.[1],n=g.levels[key];if(!prices||![1,-1].includes(direction))return false;
 const price=prices[direction===1?n:n-1];if(price===undefined||direction===1&&g.energy<price)return false;
 g.energy-=price*direction;g.levels[key]+=direction;
 g.settings.rate=Math.min(g.settings.rate,g.levels.rate+1);return true;
}
function record(g,key,ids,manual=false){
 const added=[];
 for(const id of new Set(ids)){
  if(!g[key][id]){g[key][id]=Date.now();added.push(id);g.energy+=10}
  if(manual&&!g.manual.includes(id))g.manual.push(id);
 }
 return added;
}
function completeReaction(g,index){
 const r=reactions[index];if(!r||countAtoms(r.inputs)>maxAtoms(g)||!r.inputs.every(id=>known(g,id))||!r.conditions.every(c=>g.levels[conditions[c]]))return null;
 const first=!g.rx.includes(index);
 if(first){g.rx.push(index);g.energy+=5}
 return {first,added:record(g,'prepared',r.outputs)};
}
function validSave(g){
 if(!g||g.version!==1||!g.settings||!g.levels||!Number.isSafeInteger(g.energy)||g.energy<0)return false;
 const set=(a,ok)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(ok);
 if(!set(g.open,s=>typeof s==='string'&&Object.hasOwn(elements,s))||!['H','O'].every(s=>g.open.includes(s)))return false;
 if(g.observations!==undefined){
  if(!set(g.observations,id=>trials.some(t=>t.id===id))||!['Fe','Cu'].every(s=>g.open.includes(s)))return false;
 }else if(g.open.some(isMetal))return false;
 if(!Object.entries(gear).every(([k,v])=>Number.isInteger(g.levels[k])&&g.levels[k]>=0&&g.levels[k]<=v[1].length))return false;
 if(!['made','prepared'].every(k=>g[k]&&typeof g[k]==='object'&&!Array.isArray(g[k])&&Object.keys(g[k]).every(id=>Object.hasOwn(DB,id)&&DB[id].a.every(s=>g.open.includes(s))&&Number.isSafeInteger(g[k][id])&&g[k][id]>0&&g[k][id]<8640000000000000)))return false;
 if(!set(g.rx,i=>Number.isInteger(i)&&!!reactions[i])||!set(g.medals,i=>Number.isInteger(i)&&!!achievements[i])||!set(g.manual,id=>typeof id==='string'&&Object.hasOwn(DB,id)&&!!g.made[id]))return false;
 if(!validFreeSamples(g))return false;
 if(g.quests!==undefined&&!set(g.quests,id=>typeof id==='string'&&missions.some(m=>m.id===id)))return false;
 if(!validRelay(g)||!validAssays(g)||!validOrganic(g))return false;
 const o=g.settings;
 return ['auto','hand','react'].includes(o.mode)&&[2,3].includes(o.view)&&Number.isInteger(o.rate)&&o.rate>0&&o.rate<=g.levels.rate+1&&typeof o.expanded==='boolean';
}
