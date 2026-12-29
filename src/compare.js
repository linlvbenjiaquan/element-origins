// 对照范围只取玩家已经发现的卡片和个人记录。试题的试样另行传入。
function comparisonGroups(g,onlySig){
 const byFormula=new Map();
 function collect(m,id,index){
  const sig=signature(m.a);
  if(onlySig&&onlySig!==sig||!m.a.includes('C')||m.ionic)return;
  if(!byFormula.has(sig))byFormula.set(sig,[]);
  byFormula.get(sig).push({m,id,index});
 }
 for(const m of discovered(g))collect(m,m.id);
 g.free?.forEach(({a,bonds,flat},i)=>collect({a,bonds,flat},null,i));
 const groups=[];
 for(const entries of byFormula.values()){
  if(entries.length<2)continue;
  const distinct=[];
  for(const entry of entries){
   const {m,id}=entry;
   if(id&&describeStructure(m).error)continue;
   // 旧档中的个人结构可能已被新版本收录。合并展示，原记录仍可编辑。
   const same=!id&&distinct.find(t=>sameGraph(m.a,m.bonds,t.m.a,t.m.bonds));
   if(same)same.index??=entry.index;
   else distinct.push(entry);
  }
  if(distinct.length>=2)groups.push(distinct);
 }
 return groups;
}
// 先比较一种键的数量，再比较一个原子周围的完整连接。位置异构还需检查两处之间的最短键数。
function structureSites(m){
 const {near}=inspectSkeleton(m),sites=new Map(),types=[];
 const bond=['','—','＝','≡'];
 function add(label,ids){
  if(!sites.has(label))sites.set(label,[]);
  sites.get(label).push(ids);
 }
 for(const [i,j,k] of m.bonds){
  const [x,y]=[m.a[i],m.a[j]].sort((a,b)=>a===b?0:a==='H'?1:b==='H'?-1:a<b?-1:1);
  add(x+bond[k]+y,[i,j]);
 }
 for(const [i,s] of m.a.entries()){
  if(s==='H')continue;
  const ns=near[i].map(e=>bond[e.k]+e.s).sort();
  const type=s+' 的邻接键　'+ns.join(' ');
  add(type,[i]);
  // 仅在键图满足对应官能团时使用简称。
  if(s==='C'&&ns.filter(t=>t==='—H').length===3&&ns.includes('—C'))types[i]='甲基碳';
  else if(s==='C'&&ns.includes('＝O'))types[i]='羰基碳';
  else if(s==='O'&&ns.includes('—C')&&ns.includes('—H'))types[i]='羟基氧';
  else if(s==='C'&&ns.includes('＝C'))types[i]='双键碳';
  else if(s==='C'&&ns.includes('≡C'))types[i]='三键碳';
  else if(s==='C'&&ns.filter(t=>t==='—C').length>=3)types[i]='支链连接碳';
  else if(s!=='C')types[i]=s+' 原子';
 }
 return {sites,near,types};
}
function siteDistances({near,types}){
 const pairs=new Map();
 for(const [i,x] of types.entries()){
  if(!x)continue;
  const dist=new Map([[i,0]]);
  for(const [u,d] of dist){
   if(u>i&&types[u]){
    const label=[x,types[u]].sort().join('与')+'相隔 '+d+' 个键';
    if(!pairs.has(label))pairs.set(label,[]);
    pairs.get(label).push([i,u]);
   }
   for(const {to,s} of near[u])if(s!=='H'&&!dist.has(to))dist.set(to,d+1);
  }
 }
 return pairs;
}
function structureDiff(a,b){
 const left=structureSites(a),right=structureSites(b);
 function rows(x,y){
  const result=[];
  for(const label of new Set([...x.keys(),...y.keys()])){
   const hits=[x.get(label)||[],y.get(label)||[]];
   if(hits[0].length!==hits[1].length)result.push({label,hits});
  }
  return result;
 }
 const diff=rows(left.sites,right.sites);
 // 让不含氢的重键、含氧键优先显示，然后才是碳氢键和原子周围的键。
 const rank=s=>s==='O—H'?0:s.includes('＝')||s.includes('≡')?1:s==='C—O'?2:s==='C—C'?3:s==='C—H'?4:s.includes('邻接')?5:2;
 if(diff.length)return diff.sort((a,b)=>rank(a.label)-rank(b.label));
 return rows(siteDistances(left),siteDistances(right));
}
