// 第一章数据。坐标只用于球棍示意，图匹配不依赖原子的屏幕位置。
const elements={
  H:[1,'氢','Hydrogen',1.008,'1','+1、−1',0,0,'星际气体'],
  O:[8,'氧','Oxygen',15.999,'2, 6','−2、−1',0,0,'初始星尘'],
  N:[7,'氮','Nitrogen',14.007,'2, 5','−3、+3、+5',30,2,'氢燃烧 · 碳氮氧循环'],
  Cl:[17,'氯','Chlorine',35.45,'2, 8, 7','−1、+1、+5、+7',30,2,'大质量恒星 · 爆发性燃烧'],
  C:[6,'碳','Carbon',12.011,'2, 4','−4、+2、+4',30,3,'氦燃烧 · 三氦过程'],
  Na:[11,'钠','Sodium',22.990,'2, 8, 1','+1',30,3,'大质量恒星 · 碳燃烧'],
  S:[16,'硫','Sulfur',32.06,'2, 8, 6','−2、+4、+6',35,4,'大质量恒星 · 氧燃烧'],
  P:[15,'磷','Phosphorus',30.974,'2, 8, 5','−3、+3、+5',35,4,'大质量恒星 · 氖燃烧']
};
const caps=[6,10,16,24,36,48,64,100];
const batchSizes=[0,8,16,32,64];
const gear={
  rate:['原子发生器',[10,15,20,25],n=>'点击倍率 ×'+(n+1)],
  cap:['实验台扩容',[15,20,25,30,35,40,45],n=>caps[n]+' 个原子'],
  batch:['批量投放器',[15,15,20,25],n=>n?'单次 '+batchSizes[n]+' 个':'同时投放多种元素'],
  heat:['加热装置',[10],()=> '加热与点燃'],
  light:['光照装置',[10],()=> '光照'],
  electro:['电解装置',[15],()=> '通电'],
  cat:['催化装置',[15],()=> '催化剂'],
  press:['高压反应器',[20],()=> '加压'],
  cold:['冷却装置',[10],()=> '冷却']
};
const conditions={点燃:'heat',加热:'heat',光照:'light',通电:'electro',催化:'cat',加压:'press',冷却:'cold'};
const DB={},items=[],preparable=new Set();
const parseAtoms=s=>s.match(/[A-Z][a-z]?/g)||[];
const signature=a=>a.slice().sort().join('.');
// 原子量最多三位小数。先用整数累加，再保留两位，避免投放顺序影响末位。
function relativeMass(a){
 const milli=a.reduce((n,s)=>n+Math.round(elements[s][3]*1000),0);
 return (Math.round(milli/10)/100).toFixed(2);
}
const points=s=>s.split(' ').map(pair=>pair.split(',').map(Number));
const line=(n,step=1)=>Array.from({length:n},(_,i)=>[step*i,0]);
function molecule(id,name,seq,links,xy,note,xyz,formula=id){
  if(Object.hasOwn(DB,id))throw Error('重复的物质编号 '+id);
  const a=parseAtoms(seq);
  // 编号从 1 开始。冒号后是键级，i 表示离子配对而非共价键。
  const bonds=(links?links.split(' '):[]).map(e=>{
    const [ij,k='1']=e.split(':');const [i,j]=ij.split('-').map(Number);
    return [i-1,j-1,k==='i'?4:+k];
  });
  const flat=typeof xy==='string'?points(xy):xy;
  const space=xyz?(typeof xyz==='string'?points(xyz):xyz):flat.map(([x,y])=>[x,y,0]);
  const center=p=>p[0].map((_,i)=>(Math.min(...p.map(v=>v[i]))+Math.max(...p.map(v=>v[i])))/2);
  const mid=center(space);
  DB[id]={id,name,a,bonds,flat,space:space.map(v=>v.map((n,i)=>n-mid[i])),formula,note,sig:signature(a),
    mass:relativeMass(a),ionic:bonds.some(b=>b[2]===4)};
  items.push(DB[id]);
  return DB[id];
}
const v='0,0 -.79,.61 .79,.61';
const angle='0,0 -.87,.5 .87,.5';
const tri='0,0 0,-1 -.87,.5 .87,.5';
const tetra='0,0 0,-1 -1,0 1,0 0,1';
const tetra3='0,0,0 0,-1,0 -.817,.333,-.471 .817,.333,-.471 0,.333,.943';
const pyramid='0,0,0 -.81,.41,-.47 .81,.41,-.47 0,.41,.94';
const oh='1-2 1-3';
const four='1-2 1-3 1-4 1-5';
const three='1-2 1-3 1-4';
molecule('H2','氢气','HH','1-2',line(2),'最轻的气体分子，由两个氢原子共用一对电子。');
molecule('O2','氧气','OO','1-2:2',line(2),'空气中的氧气约占总体积的五分之一。');
molecule('O3','臭氧','OOO','1-2 1-3:2',angle,'氧的同素异形体。这里画出一个共振式，实际两条氧氧键等价。');
molecule('H2O','水','OHH',oh,v,'弯曲的极性分子，气相键角约为 104.5°。');
molecule('H2O2','过氧化氢','HOOH','1-2 2-3 3-4','-.85,-.7 -.5,0 .5,0 .85,.7','具有氧氧单键，两个羟基在空间中呈扭转构型。','-.65,-.76,0 -.5,0,0 .5,0,0 .65,.27,.71');
molecule('N2','氮气','NN','1-2:3',line(2),'氮氮三键很强，是空气中含量最高的气体。');
molecule('NH3','氨','NHHH',three,tri,'三角锥形的极性分子，是氮肥工业的重要原料。',pyramid);
molecule('NO','一氧化氮','NO','1-2:2',line(2),'含有未成对电子。图中只表示简化的连接关系。');
molecule('NO2','二氧化氮','NOO','1-2:2 1-3',angle,'红棕色的弯曲分子，图示为一种简化共振式。');
molecule('N2O','一氧化二氮','NNO','1-2:3 2-3',line(3),'线形分子，图示为常用共振式，省略形式电荷。');
molecule('N2O4','四氧化二氮','NNOOOO','1-2 1-3 1-4:2 2-5 2-6:2','-.55,0 .55,0 -1.05,-.87 -1.05,.87 1.05,.87 1.05,-.87','与二氧化氮存在可逆平衡，降温时平衡偏向二聚体。');
molecule('HNO3','硝酸','NOOOH','1-2:2 1-3 1-4 4-5',tri+' 1.49,-.04','常见强酸。非羟基氧之间存在电子离域，图示为一种共振式。');
molecule('Cl2','氯气','ClCl','1-2',line(2),'呈黄绿色，氯原子之间形成单键。');
molecule('HCl','氯化氢','HCl','1-2',line(2),'极性分子，其水溶液俗称盐酸。');
molecule('HClO','次氯酸','OHCl',oh,v,'弱酸，氢和氯分别连接在中心氧原子上。');
molecule('CO','一氧化碳','CO','1-2:3',line(2),'具有很强的碳氧键。无色、有毒，图中省略形式电荷。');
molecule('CO2','二氧化碳','OCO','1-2:2 2-3:2',line(3),'线形分子。两个碳氧键的偶极矩相互抵消。');
molecule('CH4','甲烷','CHHHH',four,tetra,'正四面体分子，四条碳氢键等价。',tetra3);
molecule('C2H2','乙炔','HCCH','1-2 2-3:3 3-4',line(4),'两个碳原子以三键连接，四个原子共线。');
molecule('C2H4','乙烯','CCHHHH','1-2:2 1-3 1-4 2-5 2-6','-.5,0 .5,0 -1,-.87 -1,.87 1,-.87 1,.87','含有碳碳双键，六个原子共面。');
const ethane='-.6,0 .6,0 -1.4,0 -.6,-.8 -.6,.8 .6,-.8 .6,.8 1.4,0';
const ethane3='-.6,0,0 .6,0,0 -.88,0,.78 -.88,-.68,-.39 -.88,.68,-.39 .88,-.68,.39 .88,.68,.39 .88,0,-.78';
molecule('C2H6','乙烷','CCHHHHHH','1-2 1-3 1-4 1-5 2-6 2-7 2-8',ethane,'每个碳都形成四条单键。碳碳单键可以旋转。',ethane3);
molecule('CH2O','甲醛','COHH','1-2:2 1-3 1-4',tri,'最简单的醛，具有平面结构。');
molecule('CH3OH','甲醇','COHHHH','1-2 1-3 1-4 1-5 2-6','0,0 1,0 -.8,0 0,-.8 0,.8 1.38,-.68','最简单的醇，含有一个羟基。','0,0,0 1,0,0 -.28,0,.77 -.28,-.67,-.39 -.28,.67,-.39 1.25,-.61,0');
molecule('C2H5OH','乙醇','CCHHHHHOH','1-2 1-3 1-4 1-5 2-6 2-7 2-8 8-9',ethane+' 1.83,-.65','与甲醚的分子式相同，原子的连接方式不同。',ethane3+' 1.46,-.07,-.96','C2H6O');
molecule('CH3OCH3','甲醚','COCHHHHHH','1-2 2-3 1-4 1-5 1-6 3-7 3-8 3-9','-1,0 0,-.45 1,0 -1.8,0 -1,-.8 -1,.8 1.8,0 1,-.8 1,.8','又称二甲醚，氧原子连接两个甲基。','-.9,.3,0 0,-.32,0 .9,.3,0 -1.52,-.2,0 -.9,.75,.69 -.9,.75,-.69 1.52,-.2,0 .9,.75,.69 .9,.75,-.69','C2H6O');
molecule('CH3COOH','乙酸','CCHHHOOH','1-2 1-3 1-4 1-5 2-6:2 2-7 7-8','-.6,0 .6,0 -1.4,0 -.6,-.8 -.6,.8 1.1,-.86 1.1,.86 1.86,.86','食醋的主要酸性成分，含有羧基。','-.6,0,0 .6,0,0 -.88,0,.78 -.88,-.68,-.39 -.88,.68,-.39 1.1,-.86,0 1.1,.86,0 1.86,.86,0');
const ring=[1,1.8].flatMap(r=>Array.from({length:6},(_,i)=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]));
molecule('C6H6','苯','CCCCCCHHHHHH','1-2:2 2-3 3-4:2 4-5 5-6:2 6-1 1-7 2-8 3-9 4-10 5-11 6-12',ring,'平面芳香环。单双键交替是一种画法，真实的六条碳碳键等价。');
molecule('CCl4','四氯化碳','CClClClCl',four,tetra,'四面体结构，分子的总偶极矩为零。',tetra3);
molecule('NaH','氢化钠','NaH','1-2:i',line(2),'离子晶体，氢以负一价的氢离子存在。');
molecule('Na2O','氧化钠','ONaNa','1-2:i 1-3:i','0,0 -1,0 1,0','由钠离子和氧离子组成，图示为一个化学式单位。');
molecule('NaOH','氢氧化钠','NaOH','1-2:i 2-3',line(3),'钠离子和氢氧根离子组成的强碱。');
molecule('NaCl','氯化钠','NaCl','1-2:i',line(2),'食盐的主要成分。晶体中每个离子有六个最近邻异号离子。');
molecule('Na2CO3','碳酸钠','COOONaNa','1-2:2 1-3 1-4 3-5:i 4-6:i',tri+' -1.85,.55 1.85,.55','俗称纯碱，含有平面三角形的碳酸根。');
molecule('NaHCO3','碳酸氢钠','COOONaH','1-2:2 1-3 1-4 3-5:i 4-6',tri+' -1.85,.55 1.5,-.05','俗称小苏打，碳酸氢根可与酸反应放出二氧化碳。');
molecule('H2S','硫化氢','SHH',oh,'0,0 -.72,.70 .72,.70','弯曲构型，键角比水小。');
molecule('SO2','二氧化硫','SOO','1-2:2 1-3:2',angle,'弯曲的极性分子，两条硫氧键等价。');
molecule('SO3','三氧化硫','SOOO','1-2:2 1-3:2 1-4:2',tri,'单体具有平面三角形结构。');
molecule('H2SO4','硫酸','SOOOOHH','1-2:2 1-3:2 1-4 1-5 4-6 5-7',tetra+' 1.45,-.6 .6,1.4','中心硫原子周围有四个氧原子，呈四面体排列。',tetra3+' 1.3,-.2,-.65 .57,.06,1.3');
molecule('CS2','二硫化碳','SCS','1-2:2 2-3:2',line(3),'线形分子，与二氧化碳具有相似的骨架。');
molecule('PH3','磷化氢','PHHH',three,tri,'三角锥形分子，磷原子带有一对孤电子。','0,0,0 -.73,.56,-.41 .73,.56,-.41 0,.56,.82');
molecule('PCl3','三氯化磷','PClClCl',three,tri,'三个氯原子和中心磷原子组成三角锥。',pyramid);
molecule('H3PO4','磷酸','POOOOHHH','1-2:2 1-3 1-4 1-5 3-6 4-7 5-8',tetra+' -1.48,-.56 1.48,-.56 .6,1.34','三元酸。四个氧原子围绕磷原子，三个羟基可以逐级解离。',tetra3+' -1.31,-.19,-.65 1.31,-.19,-.65 .57,.06,1.3');
molecule('PCl5','五氯化磷','PClClClClCl','1-2 1-3 1-4 1-5 1-6','0,0 0,-1 -.96,-.31 -.59,.81 .59,.81 .96,-.31','气相单体呈三角双锥形，二维只画连接关系。','0,0,0 0,-1,0 -.86,0,-.5 0,1,0 0,0,1 .86,0,-.5');
const reactions=[];
function reaction(inputs,conditions,outputs,observation){
 const parts=s=>s?s.split(' '):[];
 reactions.push({inputs:parts(inputs),conditions:parts(conditions),outputs:parts(outputs),observation});
 for(const id of parts(outputs))preparable.add(id);
}
// 使用最简整数系数。只记录反应条件类别，不模拟产率、速率或副反应。
reaction('H2 H2 O2','点燃','H2O H2O','释放能量，生成水蒸气。');
reaction('H2O H2O','通电','H2 H2 O2','产生两种气体，体积比约为 2∶1。');
reaction('H2O2 H2O2','催化','H2O H2O O2','出现气泡，生成氧气。');
reaction('O3 O3','加热','O2 O2 O2','臭氧分解，生成氧气。');
reaction('N2 H2 H2 H2','加热 加压 催化','NH3 NH3','合成氨是可逆反应，图中记录正向变化。');
reaction('NO NO O2','','NO2 NO2','无色气体转为红棕色。');
reaction('NO2 NO2','冷却','N2O4','二聚平衡向右移动，颜色变浅。');
reaction('N2O4','加热','NO2 NO2','颜色逐渐加深，可逆平衡向二氧化氮移动。');
reaction('NO2 NO2 NO2 H2O','','HNO3 HNO3 NO','二氧化氮和水反应生成硝酸和一氧化氮。');
reaction('H2 Cl2','光照','HCl HCl','生成氯化氢。');
reaction('Cl2 H2O','','HCl HClO','氯气与水发生可逆反应，图示为正向变化。');
reaction('CO CO O2','点燃','CO2 CO2','一氧化碳被氧化为二氧化碳。');
reaction('CH4 O2 O2','点燃','CO2 H2O H2O','完全燃烧，生成二氧化碳和水。');
reaction('C2H4 H2','加热 催化','C2H6','碳碳双键发生加成，生成乙烷。');
reaction('C2H4 H2O','加热 加压 催化','C2H5OH','水加成到双键上，生成乙醇。');
reaction('CH3OH CH3OH','加热 催化','CH3OCH3 H2O','两分子甲醇发生分子间脱水。');
reaction('NaOH HCl','','NaCl H2O','水溶液中发生酸碱中和。');
reaction('Na2O H2O','','NaOH NaOH','碱性氧化物与水反应形成碱。');
reaction('NaOH NaOH CO2','','Na2CO3 H2O','碱充足时，生成碳酸钠。');
reaction('Na2CO3 H2O CO2','','NaHCO3 NaHCO3','继续吸收二氧化碳，形成碳酸氢钠。');
reaction('NaOH CO2','','NaHCO3','按一比一的配比，得到碳酸氢钠。');
reaction('NaHCO3 NaHCO3','加热','Na2CO3 H2O CO2','碳酸氢钠受热分解并产生气体。');
reaction('SO2 SO2 O2','加热 催化','SO3 SO3','二氧化硫被进一步氧化，反应可逆。');
reaction('SO3 H2O','','H2SO4','模型中的形式化合反应，释放大量热。');
reaction('PCl3 Cl2','','PCl5','磷的氧化态由 +3 升至 +5。');
reaction('PCl5 H2O H2O H2O H2O','','H3PO4 HCl HCl HCl HCl HCl','完全水解的总反应。');
// 结晶水的份数是系数，保留在基线上，例如 CuSO₄·5H₂O。
const subs=s=>s.replace(/·\d+|\d/g,d=>d[0]==='·'?d:'₀₁₂₃₄₅₆₇₈₉'[+d]);
const formula=id=>subs(DB[id].formula);
const countAtoms=ids=>ids.reduce((n,id)=>n+DB[id].a.length,0);
const displayID=id=>subs(DB[id].short||id);
const composition=ids=>[...new Set(ids)].map(id=>{const n=ids.filter(k=>k===id).length;return(n===1?'':n)+displayID(id)}).join(' + ');
const equation=r=>composition(r.inputs)+' → '+composition(r.outputs);

