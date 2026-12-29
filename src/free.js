// 自由发现只检查一套中性、定价的共价结构。正式图鉴始终先按完整键图匹配。
const freeValence={C:4,H:1,O:2,N:3,Cl:1};
function inspectSkeleton({a,bonds}){
 if(!Array.isArray(a)||!a.length||a.length>caps.at(-1)||!Array.isArray(bonds)||bonds.length>a.length*2)
  return {error:'请检查原子和键的数量'};
 if(!a.includes('C')||a.some(s=>typeof s!=='string'||!Object.hasOwn(freeValence,s)))
  return {error:'未匹配图鉴。自由发现支持含碳的 C、H、O、N、Cl 共价结构'};
 const near=a.map(()=>[]),need=a.map(s=>freeValence[s]);
 for(const edge of bonds){
  if(!Array.isArray(edge)||edge.length!==3)return {error:'键的记录不完整'};
  const [i,j,k]=edge;
  if(!Number.isInteger(i)||!Number.isInteger(j)||!near[i]||!near[j]||i===j||near[i].some(e=>e.to===j))return {error:'请检查重复或无效的连接'};
  if(![1,2,3].includes(k))return {error:'自由发现暂不支持离子配对'};
  for(const [u,v] of [[i,j],[j,i]]){
   near[u].push({to:v,s:a[v],k});
   need[u]-=k;
   if(need[u]<0)return {error:elements[a[u]][1]+'原子的键级总和超过 '+freeValence[a[u]]+'，请断键或降低键级'};
  }
 }
 const seen=new Set([0]);
 for(const i of seen)for(const e of near[i])seen.add(e.to);
 if(seen.size!==a.length)return {error:'还有分开的原子或片段，请先连成一个结构'};
 return {near,need,missing:need.reduce((sum,n)=>sum+n,0)};
}
function saturate(graph,capacity){
 const check=inspectSkeleton(graph);
 if(check.error)return check;
 const {need,missing}=check;
 if(!missing)return {error:'价键已满足，可以直接验证结构'};
 if(graph.a.length+missing>capacity)return {error:'还需 '+missing+' 个氢，补齐后共 '+(graph.a.length+missing)+' 个原子，超出当前容量'};
 const a=graph.a.slice(),bonds=graph.bonds.map(e=>e.slice());
 need.forEach((n,i)=>{
  for(let h=0;h<n;h++){bonds.push([i,a.length,1]);a.push('H')}
 });
 return {a,bonds,missing};
}
// 去除末端氢，保留骨架的连接方式。只在已满足价键的含碳结构上启用。
function stripHydrogens(graph,points){
 const check=inspectSkeleton(graph);
 if(check.error||check.missing||!graph.a.includes('H'))return null;
 const a=[],flat=[],bonds=[];
 const map=graph.a.map((s,i)=>{
  if(s==='H')return -1;
  flat.push(points[i].slice());
  return a.push(s)-1;
 });
 for(const [u,v,k] of graph.bonds)if(map[u]>=0&&map[v]>=0)bonds.push([map[u],map[v],k]);
 return {a,bonds,flat};
}
function describeStructure({a,bonds}){
 const {error,near,missing}=inspectSkeleton({a,bonds});
 if(error)return {error};
 if(missing)return {error:'还有 '+missing+' 个价键空位，可继续连键或点「补氢」'};
 const formula=['C','H','Cl','N','O'].map(s=>{
  const n=a.filter(v=>v===s).length;
  return n?s+(n>1?subs(String(n)):''):'';
 }).join('');
 const mass=relativeMass(a);
 const tags=new Map(),mark=key=>tags.set(key,(tags.get(key)||0)+1);
 const has=(i,s,k=1)=>near[i].some(e=>e.s===s&&e.k===k);
 const carbonyl=i=>a[i]==='C'&&has(i,'O',2);
 const rings=bonds.length-a.length+1;
 const hydrocarbon=a.every(s=>s==='C'||s==='H');
 if(hydrocarbon&&bonds.every(e=>e[2]===1)){
  const branched=near.some(list=>list.filter(e=>e.s==='C').length>2);
  mark(rings?'饱和环烃':branched?'支链烷烃':'直链烷烃');
 }
 for(const [i,j,k] of bonds)if(a[i]==='C'&&a[j]==='C'&&k>1)mark(k===2?'碳碳双键':'碳碳三键');
 near.forEach((list,i)=>{
  const singleC=list.filter(e=>e.s==='C'&&e.k===1);
  if(carbonyl(i)){
   if(list.some(e=>e.s==='O'&&e.k===1&&has(e.to,'H')))mark('羧基');
   else if(list.some(e=>e.s==='O'&&e.k===1&&near[e.to].some(v=>v.s==='C'&&v.to!==i&&!carbonyl(v.to))))mark('酯基');
   else if(has(i,'N'))mark('酰胺基');
   else if(has(i,'H')&&singleC.length+list.filter(e=>e.s==='H').length===2)mark('醛基');
   else if(singleC.length===2)mark('酮羰基');
   else mark('羰基');
  }
  if(a[i]==='O'&&singleC.length&&!singleC.some(e=>carbonyl(e.to))){
   if(has(i,'H'))mark('羟基');
   if(singleC.length===2)mark('醚键');
  }
  if(a[i]==='N'){
   if(has(i,'C',3))mark('氰基');
   if(singleC.length&&!singleC.some(e=>carbonyl(e.to))&&list.every(e=>e.s==='H'||e.s==='C'&&e.k===1))mark('胺基');
  }
  if(a[i]==='Cl'&&has(i,'C'))mark('碳氯键');
 });
 return {formula,mass,rings,tags:[...tags].map(([name,n])=>name+(n>1?' ×'+n:''))};
}
function freeIndex(samples,m){
 const sig=signature(m.a);
 return samples.findIndex(f=>signature(f.a)===sig&&sameGraph(m.a,m.bonds,f.a,f.bonds));
}
// 自由结构不写入 DB、反应物库、奖励和成就。为旧版 1 MB 备份上限预留其他进度空间。
const freeBudget=850000;
function validFreeSamples(g){
 if(g.free===undefined)return true;
 return Array.isArray(g.free)&&JSON.stringify(g.free).length<=freeBudget&&g.free.every(m=>
  m&&Array.isArray(m.a)&&m.a.every(s=>g.open.includes(s))&&Array.isArray(m.flat)&&m.flat.length===m.a.length&&
  m.flat.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000))&&
  !describeStructure(m).error);
}
