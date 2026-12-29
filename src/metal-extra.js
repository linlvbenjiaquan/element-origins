// 金属拓展在原有两章之后追加。先固定旧图鉴的制备要求，再添加新反应。
const metalFamilies=[
 ['变价与氧化物','同一种金属遇到不同份数的氧，产物的颜色和价态会怎样变化？'],
 ['硫化物','比较几种金属离子遇到硫离子时沉淀的颜色。'],
 ['碳酸盐','试着向白色沉淀继续投入水和二氧化碳，再加热。'],
 ['硫的含氧酸盐','对比一份和两份碱中和同一种二元酸的结果。'],
 ['磷酸盐','磷酸有三个可电离的氢。逐份加入碱，留意酸根的变化。'],
 ['有机酸盐','把第一章的有机酸和金属氧化物放在一起，观察酸碱中和。'],
 ['结晶水','有些盐失水后会变色。留意晶体中水的份数。'],
 ['两性氢氧化物','试试让白色胶状沉淀遇到酸，再试试过量的碱。']
];
{
 const phases=metalFamilies.map(([name])=>name);
 const label=k=>k==='Cu1'?'Cu⁺':ionData[k][0];
 const name=k=>k==='Cu1'?'亚铜':ionData[k][1];
 const symbol=k=>k==='Cu1'?'Cu':metalSymbol(k);
 // 图中的虚线表示化学式单位各部分的配对，不把它们当作独立分子的共价键。
 function unit(family,id,title,note,alias=''){
  const atoms=[],labels=[],xy=[],xyz=[],edges=[];
  function atom(s,x,y,text=s,z=0){
   atoms.push(s);labels.push(text);xy.push([x,y]);xyz.push([x,y,z]);return atoms.length;
  }
  function link(i,j,k=1){edges.push(i+'-'+j+(k===1?'':k===4?':i':':'+k))}
  function metal(k,x,y){return atom(symbol(k),x,y,label(k))}
  function finish(){
   const m=molecule(id,title,atoms.join(''),edges.join(' '),xy,note,xyz);
   m.family=phases[family];m.labels=labels;m.alias=alias;
  }
  return {atom,link,metal,finish};
 }
 // 复用第一章已验证过的阴离子和三维坐标，保留全部共价键。
 function potassium(family,parent,title,note,alias){
  const m=DB[parent],id=parent.replaceAll('Na','K');
  const u=unit(family,id,title,note,alias);
  for(const [i,s] of m.a.entries()){
   const text=s==='Na'?'K⁺':parent==='Na2O'?'O²⁻':parent==='Na2S'?'S²⁻':
    m.bonds.some(([a,b,t])=>t===4&&(a===i||b===i))?s+'⁻':s;
   u.atom(s==='Na'?'K':s,...m.flat[i],text);
  }
  m.bonds.forEach(([i,j,t])=>u.link(i+1,j+1,t));u.finish();
  DB[id].space=m.space.map(p=>p.slice());
 }
 for(const args of [
  [0,'Na2O','氧化钾','氧离子的氧化数为 −2，遇水可生成强碱。'],
  [0,'Na2O2','过氧化钾','过氧根保留氧氧单键，每个氧的氧化数为 −1。'],
  [1,'NaHS','硫氢化钾','硫氢根保留一个可电离的氢。','硫化氢钾'],
  [1,'Na2S','硫化钾','水中硫离子会发生水解。游戏用化学式单位记录总组成。'],
  [2,'NaHCO3','碳酸氢钾','受热放出气体，与碳酸氢钠有相似的性质。','重碳酸钾'],
  [3,'NaHSO4','硫酸氢钾','水中的硫酸氢根还能继续电离，溶液呈酸性。'],
  [3,'NaHSO3','亚硫酸氢钾','含有四价硫。图中表示水溶液中的一种简化结构。'],
  [3,'Na2SO3','亚硫酸钾','亚硫酸根可以被氧化为硫酸根。'],
  [3,'Na2S2O7','焦硫酸钾','两个硫氧四面体共用一个氧，形成桥氧。','二硫酸钾'],
  [4,'NaH2PO4','磷酸二氢钾','钾与磷的原子数之比为 1∶1。磷酸二氢根具有两性。'],
  [4,'Na2HPO4','磷酸氢二钾','磷酸氢根带两个单位负电荷，仍保留一个可电离的氢。','磷酸氢钾'],
  [4,'Na3PO4','磷酸钾','磷酸根与钾离子的个数之比为 1∶3。','磷酸三钾'],
  [5,'CH3COONa','乙酸钾','乙酸根中的两个碳氧键等价，图中只显示一种共振式。','醋酸钾 KC2H3O2']
 ])potassium(...args);
 {
  const u=unit(0,'Fe3O4','四氧化三铁','黑色的磁铁矿。一个化学式单位含一个二价铁和两个三价铁。虚线只表示组成，不还原尖晶石晶格。','磁铁矿 磁性氧化铁 FeO·Fe2O3');
  const fe=[u.metal('Fe3',-2,0),u.metal('Fe',0,0),u.metal('Fe3',2,0)];
  for(const [i,x] of [-3.25,-1,1,3.25].entries()){
   const o=u.atom('O',x,i%2?.58:-.58,'O²⁻',i%2?.4:-.4);
   if(i>0)u.link(fe[i-1],o,4);
   if(i<3)u.link(fe[i],o,4);
  }
  u.finish();
 }
 for(const [f,key,n,anion,title,note,alias] of [
  [0,'Cu1',2,'O','氧化亚铜','红色固体，铜为 +1 价。与黑色的氧化铜对比。','赤铜矿'],
  [0,'Cu1',1,'Cl','氯化亚铜','白色固体。铜处于 +1 价，见光或接触空气时容易变色。'],
  [1,'Fe',1,'S','硫化亚铁','黑色固体，铁的氧化态为 +2。'],
  [1,'Cu',1,'S','硫化铜','黑色难溶固体。这里只表示总组成，不描述晶体中的实际成键。','铜蓝'],
  [1,'Cu1',2,'S','硫化亚铜','深色固体，铜与硫的原子数之比为 2∶1。','辉铜矿'],
  [1,'Zn',1,'S','硫化锌','纯净的硫化锌呈白色，天然矿石常因杂质带色。','闪锌矿'],
  [1,'Ag',2,'S','硫化银','黑色难溶固体，银器表面变黑常与它有关。','辉银矿']
 ]){
  const u=unit(f,symbol(key)+(n===2?'2':'')+anion,title,note,alias);
  const neg=u.atom(anion,0,0,anion+(anion==='Cl'?'⁻':'²⁻'));
  for(const x of n===2?[-1.25,1.25]:[-1.25])u.link(u.metal(key,x,0),neg,4);
  u.finish();
 }
 // 单个多原子阴离子。带电氧与一个或多个阳离子配对。
 function oxo(f,id,title,key,count,group,note,alias,basic=false){
  const u=unit(f,id,title,note,alias),center=group==='CO3'?'C':group.endsWith('PO4')?'P':'S';
  const c=u.atom(center,0,0),tetrahedral=group.endsWith('4'),po=center==='P';
  const dy=tetrahedral?0:.54,dx=tetrahedral?1.12:.96;
  const left=u.atom('O',-dx,dy,'O⁻'),right=u.atom('O',dx,dy,'O⁻');
  u.link(c,left);u.link(c,right);
  u.link(c,u.atom('O',0,-1.08,'O',tetrahedral?.6:group==='SO3'?.68:0),2);
  const ports=[left,right];
  if(tetrahedral){
   const bottom=u.atom('O',0,1.1,group==='PO4'?'O⁻':'O',-.71);
   u.link(c,bottom,po?1:2);
   if(group==='HPO4')u.link(bottom,u.atom('H',.64,1.63,'H',-.88));
   if(group==='PO4')ports.push(bottom);
  }
  for(let i=0;i<count;i++){
   const x=[-2.42,2.42,0][i],m=u.metal(key,x,i===2?2.45:dy);
   u.link(m,ports[i],4);
   if(basic){
    const o=u.atom('O',x,dy+1.2,'O⁻');
    u.link(m,o,4);u.link(o,u.atom('H',x+Math.sign(x)*.61,dy+1.74));
   }
  }
  u.finish();
 }
 for(const [key,mineral,note] of [
  ['Mg','菱镁矿','白色固体。这里表示无水碳酸镁，实际沉淀也可能是碱式盐。'],
  ['Fe','菱铁矿','亚铁盐的沉淀易被空气氧化。游戏按隔绝空气的情况计算。'],
  ['Zn','菱锌矿','白色固体。游戏按正盐计算，实际析出的也可能是碱式碳酸锌。']
 ])oxo(2,key+'CO3','碳酸'+name(key),key,1,'CO3',note,mineral);
 oxo(2,'Cu2(OH)2CO3','碱式碳酸铜','Cu',2,'CO3','孔雀石的主要成分，呈绿色。图中列出碳酸根和两个氢氧根，铜锈的实际组成随环境而变。','孔雀石 铜绿 铜锈 CuCO3·Cu(OH)2 Cu2CO3(OH)2',true);
 oxo(3,'Ag2SO4','硫酸银','Ag',2,'SO4','白色微溶盐。只有离子浓度足够高时才会析出。');
 for(const k of ['Mg','Ca'])oxo(3,k+'SO3','亚硫酸'+name(k),k,1,'SO3','白色固体，亚硫酸根可被氧化成硫酸根。');
 for(const k of ['Mg','Ca','Zn'])oxo(4,k+'HPO4','磷酸氢'+name(k),k,1,'HPO4','磷酸氢根与二价金属离子按 1∶1 配对。图中略去晶体可能含有的结晶水。');
 for(const k of ['Al','Fe3','Ag'])oxo(4,metalSymbol(k)+(k==='Ag'?'3':'')+'PO4','磷酸'+name(k),k,k==='Ag'?3:1,'PO4',
  k==='Ag'?'黄色难溶固体，具有光敏性。':k==='Fe3'?'含三价铁的难溶盐。与含二价铁的磷酸亚铁不同。':'白色难溶固体。这里表示铝与磷酸根的计量比。');
 // 两组单价酸根围绕二价阳离子排布。复用钠盐中的酸根，移除 Na 后分别转向中心。
 function pair(f,key,parent,id,title,note,alias){
  const u=unit(f,id,title,note,alias),m=u.metal(key,0,0),p=DB[parent];
  const na=p.a.indexOf('Na'),anchor=p.bonds.find(([i,j,k])=>k===4&&[i,j].includes(na));
  const o=anchor[0]+anchor[1]-na,dir=Math.sign(p.flat[o][0]-p.flat[na][0]);
  for(const sign of [-1,1]){
   const ids=p.a.map((s,i)=>{
    if(i===na)return m;
    const x=1.26+dir*(p.flat[i][0]-p.flat[o][0]),y=p.flat[i][1]-p.flat[o][1];
    return u.atom(s,sign*x,sign*y,i===o?'O⁻':s,sign*(p.space[i][2]-p.space[o][2]));
   });
   p.bonds.forEach(([a,b,t])=>u.link(ids[a],ids[b],t));
  }
  u.finish();
 }
 for(const k of ['Mg','Ca','Fe'])pair(2,k,'NaHCO3',k+'(HCO3)2','碳酸氢'+name(k),
  '表示水溶液中离子的总组成，不假定存在可单独分离的常温无水晶体。'+(k==='Ca'?'暂时硬度和石灰岩溶洞都与这组平衡有关。':''));
 for(const k of ['Mg','Ca']){
  pair(3,k,'NaHSO3',k+'(HSO3)2','亚硫酸氢'+name(k),'表示水溶液中的计量关系，实际形态随酸碱度而变。');
  pair(4,k,'NaH2PO4',k+'(H2PO4)2','磷酸二氢'+name(k),'每个磷酸二氢根保留两个羟基。与磷酸氢盐比较一下氢的数量。');
 }
 for(const k of ['Mg','Ca','Fe','Cu','Zn'])pair(5,k,'CH3COONa',k+'(CH3COO)2','乙酸'+name(k),
  '两个乙酸根与一个二价阳离子配对。乙酸根中的两条碳氧键等价，省略水合及配位环境。',
  '醋酸'+name(k)+' (CH3COO)2'+k+' '+k+'(C2H3O2)2');
 // M₂(SO₄)₃ 与 M₃(PO₄)₂ 的配对均为 6 个正电荷与 6 个负电荷。
 for(const k of ['Al','Fe3']){
  const u=unit(3,symbol(k)+'2(SO4)3','硫酸'+name(k),'每个三价阳离子与三个不同硫酸根的配对用虚线表示。图中只展示最简比例。');
  const l=u.metal(k,-3,0),r=u.metal(k,3,0);
  for(const y of [-2.92,0,2.92]){
   const s=u.atom('S',0,y);
   for(const d of [-1,1]){
    const o=u.atom('O',1.14*d,y,'O⁻',-.48);u.link(s,o);u.link(o,d<0?l:r,4);
    u.link(s,u.atom('O',0,y+1.07*d,'O',.58),2);
   }
  }
  u.finish();
 }
 for(const k of ['Mg','Ca','Fe','Cu','Zn']){
  const u=unit(4,k+'3(PO4)2','磷酸'+name(k),'三个二价阳离子与两个磷酸根配对。游戏按正盐记录，忽略水合及酸碱平衡。',k==='Ca'?'磷酸三钙':'');
  const ms=[-2,0,2].map(y=>u.metal(k,0,y));
  for(const d of [-1,1]){
   const p=u.atom('P',2.36*d,0);u.link(p,u.atom('O',3.44*d,0,'O',.56),2);
   for(const [i,y] of [-1.08,0,1.08].entries()){
    const o=u.atom('O',(y?2.36:1.24)*d,y,'O⁻',y?-.55:.56);
    u.link(p,o);u.link(o,ms[i],4);
   }
  }
  u.finish();
 }
 for(const k of ['K','Ca','Mg','Fe','Cu','Zn']){
  const u=unit(5,k+(k==='K'?'2':'')+'C2O4','草酸'+name(k),
   k==='Ca'?'白色难溶固体。草酸钙是常见的泌尿系统结石成分之一。':'草酸根有两个相连的羧酸根。图中只显示一种共振式。','乙二酸'+name(k));
  const cation=u.metal(k,-2.55,.77),carbons=[];
  for(const d of [-1,1]){
   const c=u.atom('C',.6*d,0);
   carbons.push(c);if(d>0)u.link(carbons[0],c);
   u.link(c,u.atom('O',1.18*d,.96*d),2);
   const o=u.atom('O',1.18*d,-.96*d,'O⁻');u.link(c,o);
   if(d<0)u.link(cation,o,4);
   else if(k==='K')u.link(u.metal(k,2.55,-.77),o,4);
  }
  u.finish();
 }
 const crystals=[
  ['Cu',5,'五水硫酸铜','胆矾 蓝矾 五水合硫酸铜','蓝色晶体，失水后可变成近白色的无水盐。'],
  ['Fe',7,'七水硫酸亚铁','绿矾 七水合硫酸亚铁','浅绿色晶体，二价铁易被空气氧化。'],
  ['Mg',7,'七水硫酸镁','泻盐 硫苦 七水合硫酸镁','无色晶体，俗称泻盐。'],
  ['Zn',7,'七水硫酸锌','皓矾 七水合硫酸锌','无色晶体，又称皓矾。'],
  ['Ca',2,'二水硫酸钙','石膏 生石膏 二水合硫酸钙','石膏的主要成分。失水经过半水盐等中间状态。']
 ];
 for(const [k,n,title,alias,detail] of crystals){
  const salt=k+'SO4',id=salt+'·'+n+'H2O',p=DB[salt];
  const u=unit(6,id,title,detail+' 虚线表示水的归属，不表示每个水分子都直接配位在金属上。',alias);
  p.a.forEach((s,i)=>u.atom(s,...p.flat[i],p.labels[i],p.space[i][2]-p.space[0][2]));
  p.bonds.forEach(([i,j,t])=>u.link(i+1,j+1,t));
  for(let i=1;i<=n;i++){
   const t=2*Math.PI*i/(n+1),r=n===7?2.95:2.25,x=r*Math.cos(t),y=r*Math.sin(t),z=.63*(i%2?1:-1);
   const o=u.atom('O',x,y,'O',z);u.link(1,o,4);
   for(const d of [-1,1])u.link(o,u.atom('H',x+.81*Math.cos(t+.91*d),y+.81*Math.sin(t+.91*d),'H',z));
  }
  u.finish();
  metalReaction(salt+' '+copies('H2O',n),id,detail+' 按晶体结合水的总量表示水合结晶，忽略溶解度和温度范围。');
  metalReaction(id,salt+' '+copies('H2O',n),'按完全脱去结晶水的总变化记录，忽略分步脱水与进一步分解。',null,'加热');
 }
 for(const k of ['Al','Zn']){
  const zinc=k==='Zn',id=zinc?'Na2[Zn(OH)4]':'Na[Al(OH)4]';
  const u=unit(7,id,zinc?'四羟基合锌酸钠':'四羟基合铝酸钠',
   '在强碱性水溶液中形成四面体形配离子。实线示意配位连接，钠离子仅用于平衡整体电荷。',id.replace(/[\[\]]/g,''));
  const m=u.atom(k,0,0);
  for(const [i,[x,y]] of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
   const z=i%2?.68:-.68;
   const o=u.atom('O',1.18*x,1.18*y,'O',z);u.link(m,o);
   u.link(o,u.atom('H',1.76*x-.59*y,1.76*y+.59*x,'H',z));
   if(i===0||i===2&&zinc)u.link(o,u.atom('Na',2.65*x,-.42*x,'Na⁺',z),4);
  }
  u.finish();
 }
 {
  const u=unit(1,'FeS2','二硫化亚铁','黄铁矿呈黄铜色。二价铁与二硫根配对，两个硫之间有一条共价键，每个硫为 −1 价。','黄铁矿 愚人金 二硫化铁');
  const first=u.atom('S',0,0,'S⁻');
  u.link(u.metal('Fe',-1.35,0),first,4);u.link(first,u.atom('S',1.18,0,'S⁻'));u.finish();
 }
 {
  const u=unit(0,'KO2','超氧化钾','超氧根具有一个未成对电子。两个氧的平均氧化数是 −½，示意图只标连接，实际氧氧键级约为 1.5。');
  const o=u.atom('O',0,0,'O⁻');u.link(u.metal('K',-1.35,0),o,4);
  u.link(o,u.atom('O',1.18,0,'O·'));u.finish();
 }
 for(const k of ['Al','Zn']){
  const zinc=k==='Zn',id=zinc?'Na2ZnO2':'NaAlO2';
  const u=unit(7,id,zinc?'锌酸钠':'偏铝酸钠','按无水固体的最简组成表示，图中省略晶格。与强碱性水溶液中的羟基配离子区分。',zinc?'偏锌酸钠':'铝酸钠');
  const m=u.metal(k,0,0);
  for(const d of [-1,1]){
   const o=u.atom('O',d*1.22,0,'O²⁻');u.link(m,o,4);
   if(d<0||zinc)u.link(o,u.atom('Na',d*2.45,0,'Na⁺'),4);
  }
  u.finish();
 }
 // 明矾的最简组成。水分子分列两侧，虚线表示归属，省略真实晶格。
 const alum='KAl(SO4)2',hydrated=alum+'·12H2O';
 for(const wet of [false,true]){
  const u=unit(wet?6:3,wet?hydrated:alum,wet?'十二水硫酸铝钾':'硫酸铝钾',
   wet?'明矾是含十二份结晶水的复盐。图中水分子的排布只为展示计量，不代表真实配位数。':'一个钾离子和一个铝离子的正电荷之和与两个硫酸根平衡。这里表示无水复盐。',
   wet?'明矾 白矾 钾明矾 十二水合硫酸铝钾':'无水硫酸铝钾');
  const metals=[u.metal('K',-2.85,0),u.metal('Al',2.85,0)];
  for(const y of [-1.62,1.62]){
   const s=u.atom('S',0,y);
   for(const d of [-1,1]){
    const o=u.atom('O',d*1.12,y,'O⁻',-.55);u.link(s,o);u.link(o,metals[d<0?0:1],4);
    u.link(s,u.atom('O',0,y+1.1*d,'O',.55),2);
   }
  }
  if(wet)for(const d of [-1,1])for(let j=0;j<6;j++){
   const t=(j-2.5)*.73,x=d*(2.85+2.42*Math.cos(t)),y=2.42*Math.sin(t),z=j%2?.75:-.75;
   const o=u.atom('O',x,y,'O',z);u.link(metals[d<0?0:1],o,4);
   for(const h of [-1,1])u.link(o,u.atom('H',x+d*.81*Math.cos(t+.91*h),y+.81*Math.sin(t+.91*h),'H',z));
  }
  u.finish();
 }
 // 归中、氧化和还原。每组都有实际可辨的组成或颜色变化。
 const heat=(a,b,note)=>metalReaction(a,b,note,null,'加热');
 const mix=(a,b,note)=>metalReaction(a,b,note);
 metalReaction('Fe Fe Fe O2 O2','Fe3O4','铁在氧气中燃烧，按黑色四氧化三铁记录。',null,'点燃');
 heat('Fe Fe Fe H2O H2O H2O H2O','Fe3O4 H2 H2 H2 H2','高温下铁与水蒸气反应，生成黑色固体。');
 mix('Fe3O4 '+copies('HCl',8),'FeCl2 FeCl3 FeCl3 H2O H2O H2O H2O','同一份黑色固体溶解后，同时出现二价铁和三价铁。');
 heat('Fe3O4 Fe3O4 Fe3O4 Fe3O4 O2',copies('Fe2O3',6),'四氧化三铁进一步氧化为红棕色的氧化铁。');
 heat('Fe2O3 CO CO CO','Fe Fe CO2 CO2 CO2','按氧化铁完全还原的总反应记录。');
 heat('Fe3O4 '+copies('CO',4),'Fe Fe Fe '+copies('CO2',4),'一氧化碳夺取氧，铁被还原。');
 heat('Cu Cu Cu Cu O2','Cu2O Cu2O','按氧气有限、形成红色氧化亚铜的理想情况计算。');
 heat('Cu2O Cu2O O2','CuO CuO CuO CuO','砖红色固体继续氧化，生成黑色氧化铜。');
 heat('CuO Cu','Cu2O','铜与氧化铜归中形成一价铜的氧化物。');
 heat('CuO H2','Cu H2O','黑色固体变为红色的铜。');
 mix('Cu2O H2SO4','Cu CuSO4 H2O','在稀硫酸中一价铜歧化，生成铜和蓝色铜盐溶液。');
 mix('Cu2O HCl HCl','CuCl CuCl H2O','氯离子不过量时，得到白色氯化亚铜。');
 mix('Cu CuCl2','CuCl CuCl','按氯化亚铜析出的情况计算，一价铜由归中形成。');
 mix('CuCl FeCl3','CuCl2 FeCl2','一价铜被三价铁氧化，两种金属最终都是二价。');
 mix('CuO H2SO4','CuSO4 H2O','黑色氧化物溶解，得到蓝色溶液。');
 mix('K2O H2O','KOH KOH','碱性氧化物与水生成氢氧化钾。');
 mix('K2O2 K2O2 H2O H2O','KOH KOH KOH KOH O2','按过氧化物和水反应、过氧化氢分解后的总式记录。');
 heat('K K K2O2','K2O K2O','在缺氧的理想模型中，过氧化物被还原为氧化物。');
 metalReaction('K K O2','K2O2','限定供氧并按过氧化物记录。氧气充足时钾更容易形成超氧化钾。',null,'点燃');
 mix('KOH H2S','KHS H2O','一份碱与二元弱酸形成酸式盐。');
 mix('KOH KHS','K2S H2O','增加碱的份数，按硫化物的总组成记录。');
 mix('KOH KOH H2S','K2S H2O H2O','按两个当量的碱计算，省略硫离子水解。');
 for(const [s,color] of [['Fe','黑色'],['Cu','黑色'],['Zn','白色']]){
  for(const alkali of ['Na','K'])mix(s+'SO4 '+alkali+'2S',s+'S '+alkali+'2SO4','出现'+color+'的硫化'+name(s)+'沉淀。');
 }
 mix('AgNO3 AgNO3 Na2S','Ag2S NaNO3 NaNO3','出现黑色硫化银沉淀。');
 mix('CuCl CuCl Na2S','Cu2S NaCl NaCl','白色氯化亚铜转化为更难溶的深色硫化亚铜。');
 heat('FeS FeS FeS FeS '+copies('O2',7),'Fe2O3 Fe2O3 '+copies('SO2',4),'按硫化亚铁充分氧化的总反应记录。');
 heat('ZnS ZnS O2 O2 O2','ZnO ZnO SO2 SO2','硫化锌氧化为氧化锌。');
 heat('Cu2S O2','Cu Cu SO2','按炼铜过程的总反应记录，省略中间步骤。');
 heat('CuS CuS O2 O2 O2','CuO CuO SO2 SO2','按充分氧化为氧化铜的简化总式记录。');
 heat('Ag2S O2','Ag Ag SO2','按高温氧化后得到银的总变化记录。');
 // 铁矿石、复盐和常见金属的氧化。
 heat('FeS FeS FeS FeS FeS FeS FeS FeS S8',copies('FeS2',8),'在富硫的简化模型中，硫化亚铁转化为含二硫根的黄铁矿。');
 heat(copies('FeS2',4)+' '+copies('O2',11),'Fe2O3 Fe2O3 '+copies('SO2',8),'黄铁矿氧化后形成氧化铁和二氧化硫。');
 heat(copies('Fe',8)+' S8',copies('FeS',8),'铁与硫化合，按黑色硫化亚铁记录。');
 metalReaction('K O2','KO2','氧气充足时钾可形成超氧化钾。',null,'点燃');
 mix('KO2 KO2 KO2 KO2 CO2 CO2','K2CO3 K2CO3 O2 O2 O2','吸收二氧化碳，同时释放氧气。');
 mix('KO2 KO2 KO2 KO2 H2O H2O','KOH KOH KOH KOH O2 O2 O2','按过氧化氢进一步分解后的总反应记录。');
 heat('Al2O3 NaOH NaOH','NaAlO2 NaAlO2 H2O','按与熔融碱反应的无水形式计算。');
 heat('ZnO NaOH NaOH','Na2ZnO2 H2O','氧化锌与熔融碱形成锌酸盐。');
 for(const [salt,complex] of [['NaAlO2','Na[Al(OH)4]'],['Na2ZnO2','Na2[Zn(OH)4]']]){
  mix(salt+' H2O H2O',complex,'在强碱性水溶液中按羟基配离子表示。');
  heat(complex,salt+' H2O H2O','按完全脱水的总组成表示，不模拟中间步骤。');
 }
 mix('K2SO4 Al2(SO4)3 '+copies('H2O',24),hydrated+' '+hydrated,'硫酸钾与硫酸铝从水溶液中共同结晶。只列出晶体结合的水量。');
 mix(alum+' '+copies('H2O',12),hydrated,'按结晶水的计量比重新形成明矾晶体。');
 heat(hydrated,alum+' '+copies('H2O',12),'按十二份结晶水全部失去的总变化记录。');
 mix(copies(alum,2)+' '+copies('NaOH',6),'Al(OH)3 Al(OH)3 K2SO4 Na2SO4 Na2SO4 Na2SO4','氢氧化钠不过量时形成白色胶状氢氧化铝。');
 metalReaction('Mg Mg O2','MgO MgO','发出耀眼白光，生成白色氧化镁。',null,'点燃');
 metalReaction('Al Al Al Al O2 O2 O2','Al2O3 Al2O3','铝与氧气形成氧化铝。实际反应会受表面氧化膜影响。',null,'点燃');
 heat('Zn Zn O2','ZnO ZnO','氧化锌受热时偏黄，冷却后呈白色。');
 heat('MgO H2O','Mg(OH)2','氧化镁水化较慢，加热可加快变化。');
 for(const k of ['Mg','Zn','Fe']){
  mix(k+' H2SO4',k+'SO4 H2','按稀硫酸处理，生成二价金属盐并放出气体。');
  mix(k+'O H2SO4',k+'SO4 H2O','碱性或两性氧化物与稀硫酸中和。');
 }
 mix('Al Al '+copies('HCl',6),'AlCl3 AlCl3 H2 H2 H2','按氧化膜溶解后铝与稀酸的总变化记录。');
 mix('Al Al H2SO4 H2SO4 H2SO4','Al2(SO4)3 H2 H2 H2','按稀硫酸处理，忽略表面氧化膜。');
 mix('FeCl2 FeCl2 Cl2','FeCl3 FeCl3','氯气将二价铁氧化成三价铁。');
 // 碳酸盐、碳酸氢盐与水垢。
 mix('KOH CO2','KHCO3','按等物质的量生成碳酸氢钾。');
 mix('K2CO3 CO2 H2O','KHCO3 KHCO3','碳酸根进一步结合二氧化碳和水。');
 heat('KHCO3 KHCO3','K2CO3 CO2 H2O','碳酸氢钾分解，放出二氧化碳。');
 mix('KHCO3 KOH','K2CO3 H2O','碳酸氢根失去一个质子。');
 for(const k of ['Mg','Zn','Fe','Ca']){
  const salt=k+'CO3',bi=k+'(HCO3)2';
  if(k!=='Ca'){
   mix(k+'SO4 Na2CO3',salt+' Na2SO4','按'+DB[salt].name+'析出的情况计算。'+DB[salt].note);
   mix(salt+' HCl HCl',k+'Cl2 CO2 H2O','碳酸盐遇酸逐渐溶解，放出二氧化碳。');
  }
  if(k!=='Zn'){
   mix(salt+' CO2 H2O',bi,'通入更多二氧化碳，沉淀转为可溶的碳酸氢盐。');
   heat(bi,salt+' CO2 H2O','二氧化碳逸出，'+DB[salt].name+'重新析出。'+(k==='Fe'?'忽略空气氧化。':''));
  }
  if(['Mg','Zn'].includes(k))heat(salt,k+'O CO2','碳酸盐分解为氧化物和二氧化碳。');
 }
 mix('CuSO4 CuSO4 Na2CO3 Na2CO3 H2O','Cu2(OH)2CO3 Na2SO4 Na2SO4 CO2','形成蓝绿色沉淀。按孔雀石的组成记录，实际碱式盐比例可变。');
 heat('Cu2(OH)2CO3','CuO CuO CO2 H2O','绿色固体变黑，同时放出二氧化碳和水蒸气。');
 mix('Cu2(OH)2CO3 H2SO4 H2SO4','CuSO4 CuSO4 CO2 H2O H2O H2O','沉淀溶解，出现气泡，得到蓝色溶液。');
 // 硫酸盐和亚硫酸盐。
 for(const k of ['Al','Fe']){
  const salt=k+'2(SO4)3';
  mix(k+'2O3 H2SO4 H2SO4 H2SO4',salt+' H2O H2O H2O','氧化物与酸生成三价金属的硫酸盐。');
  mix(salt+' '+copies('NaOH',6),copies(k+'(OH)3',2)+' Na2SO4 Na2SO4 Na2SO4',
   k==='Al'?'碱未过量，出现白色胶状沉淀。':'析出红褐色氢氧化铁。');
 }
 mix('Fe Fe2(SO4)3','FeSO4 FeSO4 FeSO4','三价铁被铁还原为二价铁，溶液颜色变浅。');
 mix('AgNO3 AgNO3 Na2SO4','Ag2SO4 NaNO3 NaNO3','浓度足够高时，白色硫酸银析出。');
 mix('Ag2SO4 NaCl NaCl','AgCl AgCl Na2SO4','微溶的硫酸银转化为更难溶的氯化银。');
 mix('KOH H2SO4','KHSO4 H2O','只中和一个当量，得到酸式盐。');
 mix('KOH KHSO4','K2SO4 H2O','第二步中和，得到硫酸钾。');
 heat('KHSO4 KHSO4','K2S2O7 H2O','两个硫酸氢根脱水，产生桥氧。');
 mix('K2S2O7 H2O','KHSO4 KHSO4','焦硫酸根水解，桥氧连接断开。');
 mix('KOH SO2','KHSO3','二氧化硫和碱按等份反应。');
 mix('KOH KHSO3','K2SO3 H2O','继续中和，生成亚硫酸钾。');
 mix('KOH KOH SO2','K2SO3 H2O','碱充足，按亚硫酸盐计算。');
 for(const k of ['K2','Mg','Ca']){
  const salt=k+'SO3';
  mix(salt+' '+salt+' O2',copies(k+'SO4',2),'四价硫被氧化为六价硫。');
  if(k==='K2')continue;
  mix(k+'(OH)2 SO2',salt+' H2O','二氧化硫不过量，形成白色亚硫酸盐。');
  mix(salt+' SO2 H2O',k+'(HSO3)2','继续吸收二氧化硫，白色固体逐渐溶解。');
  mix(k+'(HSO3)2 '+k+'(OH)2',salt+' '+salt+' H2O H2O','碱使亚硫酸氢盐转回亚硫酸盐。');
 }
 // 同一酸根、不同的质子数和金属价态。
 const steps=['H3PO4','KH2PO4','K2HPO4','K3PO4'];
 for(let i=0;i<3;i++)for(let j=i+1;j<=3;j++)
  mix(steps[i]+' '+copies('KOH',j-i),steps[j]+' '+copies('H2O',j-i),'按中和比例得到'+DB[steps[j]].name+'。水溶液中不同形态的磷酸根存在平衡。');
 for(const k of ['Mg','Ca','Fe','Cu','Zn']){
  const product=k+'3(PO4)2';
  mix(copies(k+'Cl2',3)+' Na3PO4 Na3PO4',product+' '+copies('NaCl',6),
   '形成'+DB[product].name+'沉淀。按正盐计算，忽略水解、氧化与碱式盐。');
  mix(product+' '+copies('HCl',6),copies(k+'Cl2',3)+' H3PO4 H3PO4','足量酸使磷酸根逐步质子化，沉淀溶解。');
  if(['Ca','Mg'].includes(k)){
   mix(k+'(OH)2 H3PO4 H3PO4',k+'(H2PO4)2 H2O H2O','按磷酸充足形成酸式盐记录。');
   mix(k+'(OH)2 H3PO4',k+'HPO4 H2O H2O','按磷酸氢盐析出记录。');
   mix(k+'(H2PO4)2 '+k+'(OH)2',copies(k+'HPO4',2)+' H2O H2O','继续中和，析出磷酸氢盐。');
   mix(copies(k+'(OH)2',3)+' H3PO4 H3PO4',product+' '+copies('H2O',6),'按完全中和形成正盐的总式记录。');
  }
 }
 for(const k of ['Fe','Al'])mix(k+'Cl3 Na3PO4',k+'PO4 NaCl NaCl NaCl','按'+DB[k+'PO4'].name+'的沉淀反应记录，不计竞争水解。');
 mix('AgNO3 AgNO3 AgNO3 Na3PO4','Ag3PO4 NaNO3 NaNO3 NaNO3','出现黄色磷酸银沉淀。');
 mix('Ag3PO4 NaCl NaCl NaCl','AgCl AgCl AgCl Na3PO4','黄色沉淀转化为更难溶的白色氯化银。');
 mix('K3PO4 K3PO4 CaCl2 CaCl2 CaCl2','Ca3(PO4)2 '+copies('KCl',6),'钙离子与磷酸根形成白色沉淀。');
 mix('ZnCl2 Na2HPO4','ZnHPO4 NaCl NaCl','在磷酸氢根占优势的条件下，按磷酸氢锌析出记录。');
 for(const k of ['Mg','Ca','Zn'])mix(k+'HPO4 HCl HCl',k+'Cl2 H3PO4','磷酸氢盐在足量酸中溶解。');
 for(const k of ['Fe','Al'])mix(k+'PO4 HCl HCl HCl',k+'Cl3 H3PO4','在足量强酸中，磷酸根结合氢离子，平衡向溶解方向移动。');
 // 有机酸与金属盐的交叉反应。
 mix('KOH CH3COOH','CH3COOK H2O','乙酸与氢氧化钾发生中和。');
 mix('CH3COOK HCl','CH3COOH KCl','乙酸根结合氢离子，形成弱酸。');
 mix('KOH KOH HOOCCOOH','K2C2O4 H2O H2O','二元羧酸完全中和，生成草酸钾。');
 for(const k of ['Mg','Ca','Fe','Cu','Zn']){
  const acetate=k+'(CH3COO)2',oxalate=k+'C2O4';
  mix(k+'O CH3COOH CH3COOH',acetate+' H2O','金属氧化物与乙酸反应，形成'+DB[acetate].name+'。');
  mix(acetate+' K2C2O4',oxalate+' CH3COOK CH3COOK','在适当浓度下析出'+DB[oxalate].name+'，不计过量草酸根的配位作用。');
  mix(k+'Cl2 K2C2O4',oxalate+' KCl KCl','按难溶草酸盐析出的情况计算。');
  mix(oxalate+' HCl HCl',k+'Cl2 HOOCCOOH','按草酸盐在足量强酸中溶解的总变化记录。');
 }
 heat('CaC2O4','CaCO3 CO','草酸钙热分解，按形成碳酸钙的阶段记录。');
 for(const [k,n] of [['Al',1],['Zn',2]]){
  const id=k==='Al'?'Na[Al(OH)4]':'Na2[Zn(OH)4]',hydroxide=salts[k].OH;
  mix(hydroxide+' '+copies('NaOH',n),id,'白色沉淀在过量强碱中溶解，形成可溶的羟基配合物。');
  mix(id+' '+copies('HCl',n),hydroxide+' '+copies('NaCl',n)+' '+copies('H2O',n),'逐步中和至沉淀重新出现。继续加酸又能使沉淀溶解。');
  mix(salts[k].Cl+' '+copies('NaOH',4),id+' '+copies('NaCl',4-n),'强碱足量，氢氧化物先沉淀再溶解。这里记录总反应。');
 }
}
const metalExtra={list:items.slice(chapterOne.list.length+chapterTwo.list.length),start:chapterOne.rx+chapterTwo.rx};
metalExtra.rx=reactions.length-metalExtra.start;
