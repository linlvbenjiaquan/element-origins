// 只追加图鉴和反应。旧版存档使用化学式编号和原有的反应序号。
const sodiumSalt=(()=>{
 const pflat=[[0,-1.68],[-1.46,.84],[1.46,.84],[0,0]];
 const pspace=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>p.map(t=>t*.45));
 const edges4=[[1,2],[2,3],[3,1],[1,4],[2,4],[3,4]];
 const cycle=(n,r)=>Array.from({length:n},(_,i)=>[Math.sin(2*Math.PI*i/n)*r,-Math.cos(2*Math.PI*i/n)*r]);
 const cycleBonds=n=>Array.from({length:n},(_,i)=>(i+1)+'-'+(i===n-1?1:i+2)).join(' ');
 molecule('P4','白磷','PPPP',edges4.map(pair=>pair.join('-')).join(' '),pflat,
  '四个磷原子占据正四面体的四个顶点。每个磷连接另外三个磷，一共有六条 P—P 单键。',pspace);
 const oct=cycle(8,1.28);
 molecule('S8','环八硫','SSSSSSSS',cycleBonds(8),oct,
  '常温下常见的硫单质由八元环分子组成。相邻硫原子交替位于环的平均平面上下，形成冠状结构。',
  oct.map(([x,y],i)=>[x,y,i%2?.269:-.269]));
 molecule('N2O3','三氧化二氮','NNOOO','1-2 1-3:2 2-4:2 2-5',
  '-.79,0 .79,0 -1.16,-.91 1.28,-.86 1.28,.86',
  '这里采用气相不对称结构 ON—NO₂。两个氮之间有一条较长的弱键，图中省略形式电荷。');
 molecule('N2O5','五氧化二氮','ONNOOOO','1-2 1-3 2-4:2 2-5 3-6:2 3-7',
  '0,-.54 -1,0 1,0 -1.85,-.48 -1,1 1.85,-.48 1,1',
  '气相中两个 NO₂ 基团由一个桥氧连接。固态通常由硝酰阳离子和硝酸根离子组成。',
  '0,-.54,0 -1,0,0 1,0,0 -1.82,-.42,.36 -1.04,.95,-.36 1.82,-.42,-.36 1.04,.95,.36');
 molecule('HNO2','亚硝酸','NOOH','1-2:2 1-3 3-4','0,0 -.84,.56 .84,.56 1.47,.09',
  '一元弱酸。氮为 +3 价，氢连接在氧上。图中展示一种平面构象。');
 molecule('HClO2','亚氯酸','ClOOH','1-2:2 1-3 3-4','0,0 -.78,.62 .78,.62 1.44,.21',
  '氯为 +3 价。两个氧中有一个与氢相连。');
 molecule('HClO3','氯酸','ClOOOH','1-2:2 1-3:2 1-4 4-5',tri+' 1.47,-.03',
  '氯为 +5 价。中心氯周围三个氧呈三角锥形排列。',pyramid+' .68,.15,1.21');
 molecule('HClO4','高氯酸','ClOOOOH','1-2:2 1-3:2 1-4:2 1-5 5-6',tetra+' .62,1.42',
  '又名过氯酸。氯为 +7 价，四个氧围绕氯近似呈四面体排列。',tetra3+' .61,.12,1.29');
 molecule('Cl2O','一氧化二氯','OClCl',oh,angle,'氧位于两个氯原子之间，是次氯酸的酸酐。');
 molecule('ClO2','二氧化氯','ClOO','1-2:2 1-3:2',angle,'弯曲的自由基分子，图中仅示意连接关系，两个氯氧键等价。');
 molecule('NH2OH','羟胺','NOHHH','1-2 1-3 1-4 2-5','-.5,0 .5,0 -1,-.63 -1,.63 .91,-.6',
  '氨分子中的一个氢被羟基取代。','-.5,0,0 .5,0,0 -.8,-.65,.36 -.8,.65,.36 .83,-.2,-.64');
 molecule('N2H4','肼','NNHHHH','1-2 1-3 1-4 2-5 2-6','-.5,0 .5,0 -1,-.65 -1,.65 1,-.65 1,.65',
  '又称联氨。氮氮单键两侧的氨基在空间中呈扭转构型。','-.5,0,0 .5,0,0 -.8,-.63,.34 -.8,.63,.34 .8,.34,-.63 .8,.34,.63');
 molecule('H2CO3','碳酸','COOOHH','1-2:2 1-3 1-4 3-5 4-6',tri+' -1.49,-.04 1.49,-.04',
  '二元弱酸。溶于水的二氧化碳只有一小部分水合为碳酸。');
 molecule('H2SO3','亚硫酸','SOOOHH','1-2:2 1-3 1-4 3-5 4-6',tri+' -1.49,-.04 1.49,-.04',
  '中学化学中常用这个化学式表示二氧化硫与水形成的酸性体系。水溶液中的微粒种类更复杂。',pyramid+' 1.35,-.15,-.53 .65,.15,1.25');
 molecule('H3PO3','亚磷酸','PHOOOHH','1-2 1-3:2 1-4 1-5 4-6 5-7',tetra+' 1.45,-.56 .61,1.4',
  '含一个 P—H 键和两个羟基，在水中表现为二元酸。',tetra3+' 1.31,-.19,-.65 .57,.06,1.3');
 molecule('H3PO2','次磷酸','PHHOOH','1-2 1-3 1-4:2 1-5 5-6',tetra+' .61,1.4',
  '仅一个氢与氧相连，是一元酸。另两个氢直接连接磷。',tetra3+' .57,.06,1.3');
 // 磷氧笼：六条 P—P 边分别替换成 P—O—P，再按需增加四个端氧。
 for(const ten of [false,true]){
  const a=pspace.map(p=>p.map(x=>x*1.36)),b=pflat.map(p=>p.map(x=>x*1.84)),links=[];
  edges4.forEach(([u,v],i)=>{
   const mid=(p,t)=>p[u-1].map((x,k)=>(x+p[v-1][k])*t/2);
   b.push(mid(b,1));a.push(mid(a,1.51));links.push(u+'-'+(i+5),v+'-'+(i+5));
  });
  if(ten)for(let i=0;i<4;i++){
   links.push((i+1)+'-'+(11+i)+':2');a.push(a[i].map(x=>x*1.84));
   b.push(i===3?[0,.79]:b[i].map(x=>x*1.34));
  }
  molecule(ten?'P4O10':'P4O6',ten?'十氧化四磷':'六氧化四磷','PPPP'+'O'.repeat(ten?10:6),links.join(' '),b,
   ten?'常称五氧化二磷，P₂O₅ 是最简式。笼状分子含六个桥氧和四个端氧。':'常称三氧化二磷。六个氧分别桥连四面体的六对磷原子。',a);
 }
 molecule('Na2O2','过氧化钠','NaOONa','1-2:i 2-3 3-4:i',line(4),'含过氧根，两个氧的平均氧化数均为 −1。');
 molecule('Na2S','硫化钠','NaSNa','1-2:i 2-3:i',line(3),'两个钠离子和一个硫离子构成一个化学式单位。');
 molecule('NaHS','硫氢化钠','NaSH','1-2:i 2-3',line(3),'由钠离子和硫氢根离子组成。');
 molecule('NH4Cl','氯化铵','NHHHHCl',four+' 1-6:i',tetra+' 1.21,-1.21',
  '铵根为四面体。虚线表示整个铵根和氯离子的配对，氮上没有第五条共价键。',tetra3+' 1.62,-.53,.55');
 // 从已经定义的酸构造钠盐，保留酸根的共价骨架和三维构象。
 function sodium(id,name,acid,n,note){
  const src=DB[acid],a=src.a.slice(),flat=src.flat.map(p=>[...p]),xyz=src.space.map(p=>[...p]);
  const bonds=src.bonds.map(([u,v,k])=>{
   if(n&&a[u]==='O'&&a[v]==='H'){
    n--;a[v]='Na';k=4;
    for(const coords of [flat,xyz])coords[v]=coords[v].map((x,j)=>coords[u][j]+(x-coords[u][j])*1.39);
   }
   return (u+1)+'-'+(v+1)+(k===1?'':k===4?':i':':'+k);
  });
  if(n)throw Error('缺少羟基 '+id);
  molecule(id,name,a.join(''),bonds.join(' '),flat,note||'由钠离子与相应的酸根离子组成。虚线仅表示离子配对。',xyz);
 }
 // 次氯酸在原库里按 O、H、Cl 的次序记载。
 for(const [id,name,acid,n=1] of [
  ['NaNO2','亚硝酸钠','HNO2'],['NaNO3','硝酸钠','HNO3'],
  ['NaClO','次氯酸钠','HClO'],['NaClO2','亚氯酸钠','HClO2'],['NaClO3','氯酸钠','HClO3'],['NaClO4','高氯酸钠','HClO4'],
  ['NaHSO3','亚硫酸氢钠','H2SO3'],['Na2SO3','亚硫酸钠','H2SO3',2],
  ['NaHSO4','硫酸氢钠','H2SO4'],['Na2SO4','硫酸钠','H2SO4',2],
  ['NaH2PO4','磷酸二氢钠','H3PO4'],['Na2HPO4','磷酸氢二钠','H3PO4',2],['Na3PO4','磷酸钠','H3PO4',3],
  ['CH3COONa','乙酸钠','CH3COOH']
 ])sodium(id,name,acid,n);
 return sodium;
})();
// 仅对指定的有机物骨架补全氢原子，避免把任意配比误记为发现。
// skeleton 使用一基下标。未指定骨架键时按直链连接。所有单键取代基显式列出。
const organicTools=(()=>{
 const tau=2*Math.PI, valence={C:4,O:2,N:3,Cl:1,S:2};
 const pathBonds=(n,first=1)=>Array.from({length:n-1},(_,i)=>[i+1,i+2,i===0?first:1]);
 const zig=n=>Array.from({length:n},(_,i)=>[i*1.23,i%2?.74:0]);
 function skeleton(id,name,seq,note,positions,links,formula=id,short){
  const a=parseAtoms(seq),n=a.length;
  const flat=positions||zig(n),space=flat.map(([x,y])=>[x,y,0]);
  const b=links||pathBonds(n),edges=b.map(([i,j,k=1])=>i+'-'+j+(k===1?'':':'+k));
  for(let i=0;i<n;i++){
   const near=b.filter(([u,v])=>u===i+1||v===i+1);
   const h=valence[a[i]]-near.reduce((s,[,,k=1])=>s+k,0);
   if(!Number.isInteger(h)||h<0)throw Error('化合价错误 '+id);
   if(!h)continue;
   const [x,y]=flat[i];
   const angles=near.map(([u,v])=>{const pt=flat[u+v-i-2];return Math.atan2(pt[1]-y,pt[0]-x)}).sort((u,v)=>u-v);
   const gaps=angles.map((a,j)=>(j===angles.length-1?angles[0]+tau:angles[j+1])-a);
   const j=gaps.indexOf(Math.max(...gaps)),mid=angles[j]+gaps[j]/2;
   let dirs=Array.from({length:h},(_,k)=>angles[j]+gaps[j]*(k+1)/(h+1));
   if(h===1&&near.length===1&&['O','S'].includes(a[i])){
    const score=t=>Math.min(...flat.map(([px,py],j)=>i===j?Infinity:Math.hypot(x+.83*Math.cos(t)-px,y+.83*Math.sin(t)-py)));
    dirs=[score(mid-1.22)>score(mid+1.22)?mid-1.22:mid+1.22];
   }
   for(const [k,angle] of dirs.entries()){
    const l=a[i]==='O'?.79:.86;
    const pos=[x+l*Math.cos(angle),y+l*Math.sin(angle)];
    flat.push(pos);a.push('H');edges.push((i+1)+'-'+a.length);
    let point=[...pos,0];
    if(h===3){
     const t=k*tau/3+.25,perp=Math.sqrt(8/9)*Math.cos(t);
     point=[x+l*(Math.cos(mid)/3-Math.sin(mid)*perp),y+l*(Math.sin(mid)/3+Math.cos(mid)*perp),l*Math.sqrt(8/9)*Math.sin(t)];
    }else if(h===2&&near.length===2){
     point=[x+l*Math.cos(mid)/Math.sqrt(3),y+l*Math.sin(mid)/Math.sqrt(3),(k?1:-1)*l*Math.sqrt(2/3)];
    }else if(h===1&&near.length===3&&a[i]==='C'){
     point=[x+.23*Math.cos(mid),y+.23*Math.sin(mid),.85*(i%2?1:-1)];
    }
    space.push(point);
   }
  }
  const m=molecule(id,name,a.join(''),edges.join(' '),flat,note,space,formula);
  if(short)m.short=short;
  return m;
 }
 const stems='〇甲乙丙丁戊己庚辛壬癸';
 for(let n=3;n<=10;n++){
  const cs='C'.repeat(n),label=stems[n];
  skeleton('C'+n+'H'+(2*n+2),(n===3?'':'正')+label+'烷',cs,'含 '+n+' 个碳原子的直链烷烃，碳链在空间中呈锯齿形。');
  if(n>6)continue;
  const stem=n===3?label:'1-'+label;
  skeleton('C'+n+'H'+(2*n),stem+'烯',cs,'双键位于碳链端部。双键两端的碳及其直接连接的原子共面。',zig(n),pathBonds(n,2));
  const linear=zig(n);linear[0]=[0,0];linear[1]=[1.23,0];
  skeleton('C'+n+'H'+(2*n-2),stem+'炔',cs,'末端含有一个碳碳三键，三键两端的碳采用 sp 杂化。',linear,pathBonds(n,3));
  skeleton('C'+n+'H'+(2*n+1)+'OH','1-'+label+'醇','O'+cs,'羟基位于未支化碳链的末端，属于伯醇。',null,null,'C'+n+'H'+(2*n+2)+'O');
  skeleton('C'+(n-1)+'H'+(2*n-1)+'CHO',label+'醛','O'+cs,'含末端醛基，醛基中的碳直接连接一个氢。',zig(n+1),pathBonds(n+1,2),'C'+n+'H'+(2*n)+'O');
  const acid=zig(n+1);acid.push([1.23,2]);
  skeleton('C'+(n-1)+'H'+(2*n-1)+'COOH',label+'酸','O'+cs+'O','含有一个羧基，是饱和一元羧酸。',acid,[...pathBonds(n+1,2),[2,n+2]],'C'+n+'H'+(2*n)+'O2');
 }
 skeleton('CH3CHCH3CH3','异丁烷','CCCC','又名 2-甲基丙烷。中心碳连接三个甲基。',[[0,0],[1.28,.74],[2.56,0],[1.28,2.2]],[[1,2],[2,3],[2,4]],'C4H10','(CH3)3CH');
 skeleton('CH3CHCH3CH2CH3','异戊烷','CCCCC','又名 2-甲基丁烷，碳链上有一个甲基支链。',[...zig(4),[1.23,2.22]],[...pathBonds(4),[2,5]],'C5H12','(CH3)2CHCH2CH3');
 const neo=skeleton('CCH3CH3CH3CH3','新戊烷','CCCCC','中心碳与四个甲基相连，分子具有高度对称性。',[[0,0],[1.58,0],[-1.58,0],[0,1.58],[0,-1.58]],[[1,2],[1,3],[1,4],[1,5]],'C5H12','C(CH3)4');
 // 四面体中心向四个顶点延伸四个甲基。
 neo.space=[[0,0,0],...[1,2,3,4].map(i=>points(tetra3)[i].map(t=>t*1.55))];
 for(let i=1;i<=4;i++){
  const axis=neo.space[i].map(t=>t/1.55);
  for(let j=1;j<=4;j++)if(j!==i)neo.space.push(axis.map((t,k)=>t*1.55-neo.space[j][k]*.55));
 }
 skeleton('CH3CHCHCH3','2-丁烯','CCCC','双键位于碳链中部。本章按连接方式收录，顺反异构不另计。',zig(4),[[1,2],[2,3,2],[3,4]],'C4H8','CH3CH=CHCH3');
 skeleton('CH3CCCH3','2-丁炔','CCCC','碳碳三键位于中间，四个碳共线。',line(4,1.36),[[1,2],[2,3,3],[3,4]],'C4H6','CH3C≡CCH3');
 skeleton('CH3CHO','乙醛','OCC','最简单的带有甲基的醛。',zig(3),pathBonds(3,2),'C2H4O');
 skeleton('HCOOH','甲酸','OCO','又称蚁酸，是最简单的羧酸。',zig(3),pathBonds(3,2),'CH2O2');
 skeleton('CH3COCH3','丙酮','CCCO','最简单的酮。羰基碳连接两个甲基。',[...zig(3),[1.23,2]],[[1,2],[2,3],[2,4,2]],'C3H6O');
 skeleton('CH3CHOHCH3','2-丙醇','CCCO','又称异丙醇，羟基位于中间的碳原子上。',[...zig(3),[1.23,2.16]],[[1,2],[2,3],[2,4]],'C3H8O','(CH3)2CHOH');
 skeleton('CH3OC2H5','甲乙醚','COCC','氧两端分别连接甲基和乙基。',null,null,'C3H8O');
 skeleton('C2H5OC2H5','乙醚','CCOCC','氧两端分别连接一个乙基。',null,null,'C4H10O');
 skeleton('HCOOCH3','甲酸甲酯','OCOC','与乙酸互为官能团异构体。',zig(4),pathBonds(4,2),'C2H4O2');
 skeleton('CH3COOCH3','乙酸甲酯','CCOCO','酯基两侧各连一个甲基。',[...zig(4),[1.23,2.05]],[...pathBonds(4),[2,5,2]],'C3H6O2');
 skeleton('CH3COOC2H5','乙酸乙酯','CCOCCO','乙酸和乙醇对应的酯，含有酯基。',[...zig(5),[1.23,2.05]],[...pathBonds(5),[2,6,2]],'C4H8O2');
 skeleton('C2H6O2','乙二醇','OCCO','两个相邻的碳原子各连接一个羟基。');
 skeleton('C3H8O3','甘油','OCCCOO','又称丙三醇，三个碳原子各连接一个羟基。',[...zig(5),[2.46,-1.38]],[...pathBonds(5),[3,6]]);
 skeleton('CH3Cl','氯甲烷','CCl','甲烷中的一个氢被氯替代。');
 skeleton('CH2Cl2','二氯甲烷','ClCCl','含两条碳氯键，碳周围为四面体排列。');
 molecule('CHCl3','三氯甲烷','CHClClCl',four,tetra,'又称氯仿。三个氯和一个氢连接中心碳。',tetra3);
 skeleton('C2H5Cl','氯乙烷','CCCl','乙烷的一氯取代物。');
 skeleton('CH3NH2','甲胺','CN','氨分子中的一个氢由甲基取代。');
 skeleton('C2H5NH2','乙胺','CCN','含一个氨基的伯胺。',null,null,'C2H7N');
 skeleton('CH3NHCH3','二甲胺','CNC','氮上连接两个甲基和一个氢。',null,null,'C2H7N');
 skeleton('CH3CN','乙腈','CCN','末端含碳氮三键，两个碳和氮共线。',line(3,1.36),[[1,2],[2,3,3]],'C2H3N');
 skeleton('CON2H4','尿素','NCNO','又称碳酰二胺，羰基碳连接两个氨基。',[...zig(3),[1.23,2]],[[1,2],[2,3],[2,4,2]],'CH4N2O','CO(NH2)2');
 skeleton('NH2CH2COOH','甘氨酸','NCCOO','最简单的 α-氨基酸。图中画出中性结构，固态通常以两性离子存在。',[...zig(4),[2.46,-1.29]],[...pathBonds(4),[3,5,2]],'C2H5NO2');
 // 开链六碳糖，羟基位置在图中只表示连接顺序。
 for(const ketone of [false,true]){
  const xy=Array.from({length:6},(_,i)=>[1.58*i,i%2?.46:0]);
  const joins=pathBonds(6);
  for(let i=0;i<6;i++){
   xy.push([i*1.58,i%2?1.94:-1.48]);joins.push([i+1,i+7,i===(ketone?1:0)?2:1]);
  }
  const id=ketone?'CH2OHCOC4H9O4':'C6H12O6';
  const sugar=skeleton(id,ketone?'果糖':'葡萄糖','CCCCCCOOOOOO',
    (ketone?'酮己糖，开链式的羰基在第二个碳上。':'醛己糖，开链式具有末端醛基。')+'这里用开链骨架表示，水溶液中以环状结构为主，本章不区分立体异构。',xy,joins,'C6H12O6');
  sugar.short=ketone?'果糖':'葡萄糖';
 }
 // 苯环衍生物使用统一的凯库勒式。
 for(const [id,name,tail,extra,desc,formula] of [
  ['C6H5CH3','甲苯','C',[],'苯环连接一个甲基。','C7H8'],
  ['C6H5OH','苯酚','O',[],'羟基直接连在芳香环上。','C6H6O'],
  ['C6H5Cl','氯苯','Cl',[],'苯环上的一个氢被氯替代。','C6H5Cl'],
  ['C6H5NH2','苯胺','N',[],'苯环直接连接一个氨基。','C6H7N'],
  ['C6H5COOH','苯甲酸','COO',[[7,8,2],[7,9]],'苯环与羧基相连。','C7H6O2']
 ]){
  const xy=ring.slice(0,6).map(p=>p.map(t=>t*1.41));xy.push([2.96,0]);
  if(extra.length)xy.push([3.64,-1.09],[3.64,1.09]);
  skeleton(id,name,'CCCCCC'+tail,desc,xy,[[1,2,2],[2,3],[3,4,2],[4,5],[5,6,2],[6,1],[1,7],...extra],formula);
 }
 return {skeleton,pathBonds,zig};
})();
// 新实验从旧存档中的第 27 条开始。可逆体系只记录指定方向。
reaction('NO NO2','冷却','N2O3','低温平衡有利于形成三氧化二氮。');
reaction('N2O3 H2O','','HNO2 HNO2','三氧化二氮是亚硝酸的酸酐。');
reaction('N2O5 H2O','','HNO3 HNO3','五氧化二氮是硝酸的酸酐。');
reaction('NO2 NO2 H2O','冷却','HNO2 HNO3','记录二氧化氮与水反应的初始产物，不继续计算亚硝酸的分解。');
reaction('N2O3','加热','NO NO2','三氧化二氮解离为两种氮氧化物。');
reaction('Cl2O H2O','','HClO HClO','一氧化二氯与水对应生成次氯酸。');
reaction('P4O6 H2O H2O H2O H2O H2O H2O','','H3PO3 H3PO3 H3PO3 H3PO3','笼状氧化物完全水合，生成亚磷酸。');
reaction('P4O10 H2O H2O H2O H2O H2O H2O','','H3PO4 H3PO4 H3PO4 H3PO4','记录完全水合生成正磷酸的总反应。');
reaction('PCl3 H2O H2O H2O','','H3PO3 HCl HCl HCl','水解的总反应中，磷保持 +3 价。');
reaction('CO2 H2O','','H2CO3','少量二氧化碳水合形成碳酸，体系存在可逆平衡。');
reaction('H2CO3','加热','CO2 H2O','升温时二氧化碳从水中逸出。');
reaction('SO2 H2O','','H2SO3','按中学常用的简化式记录二氧化硫在水中的平衡。');
reaction('NH3 HCl','','NH4Cl','酸碱反应形成铵盐，铵根带一个单位正电荷。');
reaction('NH4Cl NaOH','加热','NH3 NaCl H2O','铵根和氢氧根反应，生成氨和水。');
reaction('Na2O2 Na2O2 H2O H2O','','NaOH NaOH NaOH NaOH O2','按总反应记录氧气的生成。');
reaction('Na2O2 Na2O2 CO2 CO2','','Na2CO3 Na2CO3 O2','吸收二氧化碳的同时释放氧气。');
reaction('NaHCO3 HCl','','NaCl CO2 H2O','碳酸氢根遇酸释放二氧化碳。');
reaction('Na2CO3 HCl HCl','','NaCl NaCl CO2 H2O','碳酸根与足量酸反应，产生气泡。');
reaction('Na2CO3 HCl','','NaHCO3 NaCl','按一比一计量，碳酸根接受一个质子。');
reaction('NaHCO3 NaOH','','Na2CO3 H2O','碳酸氢根与氢氧根反应形成碳酸根。');
for(const [acid,salt] of [
 ['HNO2','NaNO2'],['HNO3','NaNO3'],['HClO','NaClO'],['HClO2','NaClO2'],['HClO3','NaClO3'],['HClO4','NaClO4'],
 ['H2SO3','NaHSO3'],['NaHSO3','Na2SO3'],['H2SO4','NaHSO4'],['NaHSO4','Na2SO4'],
 ['H3PO4','NaH2PO4'],['NaH2PO4','Na2HPO4'],['Na2HPO4','Na3PO4'],
 ['H2S','NaHS'],['NaHS','Na2S'],['CH3COOH','CH3COONa']
])reaction(acid+' NaOH','',salt+' H2O','按一个当量的碱计算，形成'+DB[salt].name+'和水。');
for(const [acid,salt,n] of [['H2SO3','Na2SO3',2],['H2SO4','Na2SO4',2],['H3PO4','Na2HPO4',2],['H3PO4','Na3PO4',3],['H2S','Na2S',2]]){
 reaction(acid+' NaOH'.repeat(n),'',salt+' H2O'.repeat(n),'氢氧根与可电离的氢按配比反应，形成'+DB[salt].name+'。');
}
reaction('SO2 NaOH','','NaHSO3','一份二氧化硫与一份氢氧化钠对应形成酸式盐。');
reaction('SO2 NaOH NaOH','','Na2SO3 H2O','氢氧化钠充足时形成亚硫酸钠。');
reaction('Na2SO3 Na2SO3 O2','','Na2SO4 Na2SO4','亚硫酸根被氧化为硫酸根。');
reaction('CH3COOH NaHCO3','','CH3COONa CO2 H2O','乙酸和碳酸氢钠反应，释放二氧化碳。');
reaction('CH3COOH C2H5OH','加热 催化','CH3COOC2H5 H2O','酯化平衡的正向反应。');
reaction('CH3COOH CH3OH','加热 催化','CH3COOCH3 H2O','羧酸与醇生成酯和水，反应可逆。');
reaction('HCOOH CH3OH','加热 催化','HCOOCH3 H2O','甲酸与甲醇发生酯化。');
reaction('CH3COOC2H5 NaOH','加热','CH3COONa C2H5OH','酯在碱性条件下水解。');
reaction('C3H6 H2','加热 催化','C3H8','双键加氢形成饱和烃。');
reaction('C3H6 H2O','加热 加压 催化','CH3CHOHCH3','按酸催化水合的主要产物记录。');
reaction('C4H8 H2','加热 催化','C4H10','碳骨架保持不变，双键变为单键。');
reaction('CH3CHCHCH3 H2','加热 催化','C4H10','两种直链丁烯加氢，都能得到相同的直链烷烃。');
reaction('C6H12O6','催化','C2H5OH C2H5OH CO2 CO2','酒精发酵的简化总式。这里只记录物质转化。');
reaction('P4 O2 O2 O2','点燃','P4O6','氧不足时的理想化总反应，磷的氧化态升至 +3。');
reaction('P4 O2 O2 O2 O2 O2','点燃','P4O10','氧充足时的理想化总反应，磷的氧化态升至 +5。');
// 氯胺系列仅收录分子结构。氯原子与中心氮形成共价单键。
{
 const names=['一氯胺','二氯胺','三氯化氮'];
 const sequences=['NClHH','NClClH','NClClCl'];
 const notes=[
  '又名氯胺。氮连接两个氢和一个氯，三个键与氮上的一对孤电子决定了三角锥形构型。',
  '氮连接一个氢和两个氯。与一氯胺相比，少一条氮氢键，多一条氮氯键。',
  '又称三氯胺。氮位于三角锥的顶点，与三个氯各形成一条单键，并保留一对孤电子。'
 ];
 ['NH2Cl','NHCl2','NCl3'].forEach((id,i)=>{
  const seq=sequences[i],symbols=parseAtoms(seq);
  const xyz=points(pyramid).map((v,j)=>v.map(x=>x*(symbols[j]==='Cl'?1.25:.78)));
  molecule(id,names[i],seq,three,tri,notes[i],xyz);
 });
}
// 用相应钠盐的阴离子骨架生成化学式单位。虚线代表离子间作用，不计入氮的共价键数。
{
 const offsets=points(tetra3).slice(1);
 function ammonium(id,name,parent,acid,description){
  const template=DB[parent];
  const a=template.a.slice(),xy=template.flat.map(p=>p.slice()),xyz=template.space.map(p=>p.slice());
  const links=template.bonds.map(([i,j,k])=>(i+1)+'-'+(j+1)+(k===4?':i':k===1?'':':'+k));
  let count=0;
  for(const [i,symbol] of template.a.entries()){
   if(symbol!=='Na')continue;
   count++;a[i]='N';
   const [u,v]=template.bonds.find(([x,y,k])=>k===4&&(x===i||y===i));
   const o=u+v-i;
   for(const coords of [xy,xyz]){
    const dir=coords[i].map((x,j)=>x-coords[o][j]),len=Math.hypot(...dir);
    coords[i]=coords[o].map((x,j)=>x+1.78*dir[j]/len);
   }
   const angle=Math.atan2(xy[i][1]-xy[o][1],xy[i][0]-xy[o][0]);
   for(let h=0;h<4;h++){
    const theta=angle+Math.PI*(h+.5)/2;
    xy.push([xy[i][0]+.82*Math.cos(theta),xy[i][1]+.82*Math.sin(theta)]);
    xyz.push(xyz[i].map((x,j)=>x+.82*offsets[h][j]));
    a.push('H');links.push((i+1)+'-'+a.length);
   }
  }
  molecule(id,name,a.join(''),links.join(' '),xy,description+' 每个铵根均为正四面体，虚线表示离子配对。',xyz);
  reaction(acid+' NH3'.repeat(count),'',id,'按酸碱中和的总式记录，'+(count===1?'一个':'两个')+'氨分子接受质子，形成'+name+'。');
 }
 ammonium('NH4HCO3','碳酸氢铵','NaHCO3','H2CO3','一个铵根与一个碳酸氢根配对，阴离子保留一个可电离的氢。');
 ammonium('(NH4)2CO3','碳酸铵','Na2CO3','H2CO3','两个铵根与一个碳酸根组成一个化学式单位。');
 ammonium('NH4HSO4','硫酸氢铵','NaHSO4','H2SO4','硫酸氢根带一个单位负电荷，与铵根按一比一配对。');
 ammonium('(NH4)2SO4','硫酸铵','Na2SO4','H2SO4','硫酸根带两个单位负电荷，对应两个铵根。');
 ammonium('NH4H2PO4','磷酸二氢铵','NaH2PO4','H3PO4','磷酸二氢根保留两个羟基，带一个单位负电荷。');
 ammonium('(NH4)2HPO4','磷酸氢二铵','Na2HPO4','H3PO4','磷酸氢根保留一个羟基，带两个单位负电荷。');
 ammonium('CH3COONH4','乙酸铵','CH3COONa','CH3COOH','乙酸根与铵根按一比一配对，乙酸根中的两个碳氧键等价。');
}
