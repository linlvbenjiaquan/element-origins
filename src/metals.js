// 章节边界在追加新数据之前固定，旧反应下标、金卡与成就条件不随扩展改变。
const chapterOne={symbols:Object.keys(elements),list:items.slice(),rx:reactions.length,dual:new Set(preparable)};
const metals={
 Mg:[12,'镁','Magnesium',24.305,'2, 8, 2','+2',35,2,'大质量恒星 · 碳燃烧与氖燃烧'],
 Al:[13,'铝','Aluminium',26.982,'2, 8, 3','+3',45,2,'大质量恒星 · 碳燃烧与氖燃烧'],
 K:[19,'钾','Potassium',39.098,'2, 8, 8, 1','+1',45,2,'大质量恒星 · 爆发性氧燃烧'],
 Ca:[20,'钙','Calcium',40.078,'2, 8, 8, 2','+2',35,2,'大质量恒星 · 氧燃烧'],
 Fe:[26,'铁','Iron',55.845,'2, 8, 14, 2','+2、+3',0,0,'超新星 · 铁峰元素'],
 Cu:[29,'铜','Copper',63.546,'2, 8, 18, 1','+1、+2',0,0,'大质量恒星 · 中子俘获'],
 Zn:[30,'锌','Zinc',65.38,'2, 8, 18, 2','+2',40,2,'超新星 · 爆发性硅燃烧'],
 Ag:[47,'银','Silver',107.868,'2, 8, 18, 18, 1','+1',60,2,'中子俘获 · 重元素合成']
};
const metalKeys=Object.keys(metals);
Object.assign(elements,metals);
const isMetal=s=>Object.hasOwn(metals,s);
const ionData={
 Mg:['Mg²⁺','镁',2,'#a2d7f0','无色'],Zn:['Zn²⁺','锌',2,'#a2d7f0','无色'],
 Fe:['Fe²⁺','亚铁',2,'#82cd98','浅绿色'],Cu:['Cu²⁺','铜',2,'#2999ff','蓝色'],
 Ag:['Ag⁺','银',1,'#a2d7f0','无色'],Al:['Al³⁺','铝',3,'#a2d7f0','无色'],
 Fe3:['Fe³⁺','铁',3,'#e9aa40','黄褐色'],Ca:['Ca²⁺','钙',2,'#a2d7f0','无色'],
 K:['K⁺','钾',1,'#a2d7f0','无色']
};
const metalColors={Mg:'#9dbbbc',Al:'#acb5cb',K:'#9859e8',Ca:'#58af7a',Fe:'#999aa4',Cu:'#e47643',Zn:'#718eaf',Ag:'#dbe6f0'};
const metalSymbol=k=>k==='Fe3'?'Fe':k;
const salts={};
{
 const info={
  Mg:'银白色轻金属，是叶绿素中镁离子的元素来源。',Al:'轻而有延展性，表面容易形成致密的氧化膜。',
  K:'质软的碱金属，化合物中的钾通常为 +1 价。',Ca:'碱土金属，钙离子是骨骼和牙齿中矿物质的重要组成部分。',
  Fe:'铁在化合物中常有 +2 和 +3 两种氧化态。',Cu:'紫红色金属，导电性优良。水合铜离子通常呈蓝色。',
  Zn:'常用于保护钢铁的镀层，氧化后通常成为二价离子。',Ag:'具有银白色光泽，导电性很强。银离子遇氯离子可形成沉淀。'
 };
 for(const s of metalKeys){
  const m=molecule(s,metals[s][1],s,'',[[0,0]],info[s]+' 图中一颗原子代表一份金属单质。');
  m.metal=true;
 }
 // 化学式单位的共价骨架和虚线配对分开构造。单价酸根绕金属中心放置。
 function unit(key,group,description){
  const s=metalSymbol(key),[charge,name,n]=ionData[key],a=[s],labels=[charge],p=[[0,0]],links=[];
  const suffix={Cl:'氯化',OH:'氢氧化',NO3:'硝酸',SO4:'硫酸',CO3:'碳酸',O:'氧化'}[group];
  const single=['Cl','OH','NO3'].includes(group);
  const copies=single?n:1,extra=!single&&n===1;
  const id=s+(extra?'2':'')+(copies===1?group:(group==='Cl'?group:'('+group+')')+copies);
  function join(parent,symbol,k,x,y,label=symbol){
   a.push(symbol);labels.push(label);p.push([x,y]);
   links.push(parent+'-'+a.length+(k===1?'':k===4?':i':':'+k));return a.length;
  }
  for(let i=0;i<copies;i++){
   const angle=i*2*Math.PI/copies-Math.PI*(copies===3?.5:0);
   const add=(parent,symbol,k,x,y,label)=>join(parent,symbol,k,x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),label);
   if(group==='Cl')add(1,'Cl',4,1.45,0,'Cl⁻');
   if(group==='OH'){const j=add(1,'O',4,1.35,0,'O⁻');add(j,'H',1,1.99,.53)}
   if(group==='O'){const j=add(1,'O',4,1.32,0,'O²⁻');if(extra)add(j,s,4,2.64,0,charge)}
   if(group==='NO3'||group==='CO3'){
    const nitrate=group==='NO3',j=add(1,'O',4,1.4,0,'O⁻');
    const b=add(j,nitrate?'N':'C',1,2.5,0,nitrate?'N⁺':'C');
    add(b,'O',2,3.05,-.95);
    const o=add(b,'O',1,3.05,.95,'O⁻');
    if(extra)add(o,s,4,4.2,1.5,charge);
   }
   if(group==='SO4'){
    const j=add(1,'O',4,1.32,0,'O⁻'),b=add(j,'S',1,2.48,0);
    add(b,'O',2,2.48,-1.15);add(b,'O',2,2.48,1.15);
    const o=add(b,'O',1,3.64,0,'O⁻');if(extra)add(o,s,4,4.96,0,charge);
   }
  }
  const xyz=group==='SO4'?[[ -2.12,0,0],[-1,0,0],[0,0,0],[.33,-.94,0],[.33,.47,.82],[.33,.47,-.82],[.75,1.06,-1.84]].slice(0,a.length):null;
  const m=molecule(id,suffix+name,a.join(''),links.join(' '),p,description||('图中用虚线标出 '+charge+' 与阴离子的配对。只表示化学计量关系，省略水合和晶格环境。'),xyz);
  m.labels=labels;m.ion=key;
  (salts[key]??={})[group]=id;
 }
 for(const k of ['Mg','Ca','Fe','Cu','Zn']){
  for(const group of ['Cl','OH','SO4','NO3','O'])unit(k,group);
 }
 for(const k of ['Al','Fe3'])for(const group of ['Cl','OH','NO3'])unit(k,group);
 for(const group of ['Cl','OH','NO3','SO4','CO3'])unit('K',group);
 for(const group of ['Cl','NO3','O','CO3'])unit('Ag',group);
 unit('Ca','CO3','方解石、大理石和贝壳中都能找到碳酸钙。碳酸根中的三条碳氧键等价。');
 for(const k of ['Al','Fe3']){
  const s=metalSymbol(k),id=s+'2O3',m=molecule(id,'氧化'+ionData[k][1],s+s+'OOO','1-3:i 2-3:i 1-4:i 2-5:i',
   '-1.2,0 1.2,0 0,0 -2.3,-.55 2.3,.55','两个三价阳离子与三个氧离子构成一个化学式单位。配对线仅示意组成。');
  m.labels=[ionData[k][0],ionData[k][0],'O²⁻','O²⁻','O²⁻'];m.ion=k;salts[k].O=id;
 }
}
// 对照实验只覆盖指定水溶液。铁片置换按铁足量形成 Fe²⁺ 处理。
const series=['Mg','Zn','Fe','Cu','Ag'];
// 按原子序数展示，不把活动性顺序当作题目的备选项顺序。
const metalSamples=series.slice().sort((a,b)=>metals[a][0]-metals[b][0]);
const precipitates={
 OH:{Mg:['#eff6fc','白色'],Zn:['#f1f5ff','白色'],Fe:['#ccdec9','灰绿色'],Fe3:['#bc552a','红褐色'],Cu:['#3d9dff','蓝色'],Al:['#f6fcff','白色胶状'],Ag:['#50372b','棕褐色'],K:null},
 Cl:{Ag:['#ffffff','白色'],Mg:null,Zn:null,Fe:null,Cu:null,Al:null,Ca:null,K:null},
 CO3:{Ca:['#f3f7ff','白色'],Ag:['#ffedaa','淡黄色'],K:null}
};
const drops={OH:['OH⁻','氢氧根'],Cl:['Cl⁻','氯离子'],CO3:['CO₃²⁻','碳酸根']};
const trials=[];
function addTrial(kind,agent,ion,positive,solid,eq,explanation){
 const t={id:agent+'-'+ion,kind,agent,ion,positive,solid,eq,explanation};
 trials.push(t);return t;
}
function metalReaction(inputs,outputs,note,t,cond=''){
 reaction(inputs,cond,outputs,note);
 if(t)reactions.at(-1).trial=t;
}
const coeff=(n,formula)=>(n>1?n:'')+formula;
const copies=(id,n)=>Array(n).fill(id).join(' ');
for(const agent of series)for(const ion of series){
 if(ion===agent)continue;
 const positive=series.indexOf(agent)<series.indexOf(ion),a=ionData[agent],b=ionData[ion];
 const x=b[2]===1&&a[2]===2?2:1;
 const eq=positive?agent+' + '+coeff(x,b[0])+' → '+a[0]+' + '+coeff(x,ion):'未发生金属置换';
 const text=positive?'金属'+elements[ion][1]+'在表面析出，溶液呈'+a[4]+'。'+(agent==='Fe'?'按铁片足量、生成亚铁离子处理。':''):
  elements[agent][1]+'的活动性低于'+elements[ion][1]+'，不能从该溶液中置换出它。';
 const t=addTrial('swap',agent,ion,positive,positive?metalColors[ion]:null,eq,text);
 if(!positive)continue;
 const group=ion==='Ag'?'NO3':'SO4';
 metalReaction(agent+' '+copies(salts[ion][group],x),salts[agent][group]+' '+copies(ion,x),text,t);
}
for(const [agent,ions] of Object.entries(precipitates))for(const [ion,solid] of Object.entries(ions)){
 const [label,name,n]=ionData[ion],an=drops[agent][0],s=salts[ion];
 if(!solid){
  addTrial('cloud',agent,ion,false,null,'未出现沉淀','在本组稀溶液中，'+label+' 和 '+an+' 仍以溶解状态为主。');continue;
 }
 const silver=ion==='Ag',oxide=silver&&agent==='OH';
 const product=s[oxide?'O':agent],x=silver&&agent!=='Cl'?2:1,y=agent==='OH'?n*x:1;
 const eq=coeff(x,label)+' + '+coeff(y,an)+' → '+formula(product)+'↓'+(oxide?' + H₂O':'');
 const note='形成'+solid[1]+'的'+DB[product].name+'沉淀。'+(ion==='Fe'?'接触空气后逐渐氧化变为红褐色。':['Zn','Al'].includes(ion)?'这里的碱没有过量。':oxide?'银离子与氢氧根作用，得到氧化银和水。':'');
 const t=addTrial('cloud',agent,ion,true,solid[0],eq,note);
 const salt=silver?s.NO3:agent==='CO3'||n===3?s.Cl:s.SO4;
 const base=agent==='Cl'?'NaCl':agent==='CO3'?'Na2CO3':'NaOH';
 const other=silver?copies('NaNO3',x):salt===s.Cl?copies('NaCl',n):'Na2SO4';
 metalReaction(copies(salt,x)+' '+copies(base,y),product+' '+other+(oxide?' H2O':''),note,t);
}
for(const k of ['Mg','Ca','Fe','Cu','Zn','Al','Fe3']){
 const s=salts[k],n=ionData[k][2],z=n===3?2:1;
 metalReaction(s.O+' '+copies('HCl',n*z),copies(s.Cl,z)+' '+copies('H2O',n*z/2),'氧化物与酸反应，金属的氧化态不变。');
 metalReaction(s.OH+' '+copies('HCl',n),s.Cl+' '+copies('H2O',n),'氢氧化物与酸反应，得到盐和水。');
 if(['Mg','Cu','Zn','Fe3','Al'].includes(k))
  metalReaction(copies(s.OH,z),s.O+' '+copies('H2O',n*z/2),'氢氧化物受热脱水，生成氧化物。',null,'加热');
}
for(const k of ['Mg','Fe','Zn'])metalReaction(k+' HCl HCl',salts[k].Cl+' H2','金属逐渐溶解，有气泡产生。');
metalReaction('CaO H2O','Ca(OH)2','氧化钙与水化合，生成氢氧化钙。');
metalReaction('Ca(OH)2 CO2','CaCO3 H2O','澄清石灰水变浑浊，按二氧化碳不过量计算。');
metalReaction('CaCO3 HCl HCl','CaCl2 CO2 H2O','碳酸钙逐渐溶解，逸出二氧化碳。');
metalReaction('CaCO3','CaO CO2','高温分解，生成氧化钙和二氧化碳。',null,'加热');
metalReaction('Fe(OH)2 Fe(OH)2 Fe(OH)2 Fe(OH)2 O2 H2O H2O','Fe(OH)3 Fe(OH)3 Fe(OH)3 Fe(OH)3','空气中的氧使浅色沉淀逐渐转为红褐色。');
metalReaction('Fe FeCl3 FeCl3','FeCl2 FeCl2 FeCl2','铁和三价铁发生归中反应，生成二价铁。');
metalReaction('Cu FeCl3 FeCl3','CuCl2 FeCl2 FeCl2','铜被三价铁氧化，三价铁变成二价铁。');
metalReaction('Cu Cu O2','CuO CuO','铜表面出现黑色氧化物。',null,'加热');
metalReaction('KOH HCl','KCl H2O','氢氧根和氢离子结合成水。');
metalReaction('KOH KOH H2SO4','K2SO4 H2O H2O','完全中和后得到硫酸钾。');
metalReaction('KOH KOH CO2','K2CO3 H2O','按碱充足的比例生成碳酸钾。');
metalReaction('AgNO3 KCl','AgCl KNO3','出现白色氯化银沉淀。',trials.find(t=>t.id==='Cl-Ag'));
const chapterTwo={list:items.slice(chapterOne.list.length),rx:reactions.length-chapterOne.rx,dual:new Set(preparable)};
const isSecond=g=>!!g.observations;
const baseCount=g=>g.open.filter(s=>!isMetal(s)).length;
function beginMetals(g){
 if(isSecond(g))return;
 g.observations=[];
 for(const s of ['Fe','Cu'])if(!g.open.includes(s))g.open.push(s);
}
function gradeTrial(g,t,guess){
 if(!isSecond(g)||!trials.includes(t)||guess!==t.positive||g.observations.includes(t.id))return false;
 g.observations.push(t.id);g.energy+=5;return true;
}
// 只使用答对的对照实验。若 A 比 B 活泼、B 比 C 活泼，就可以推断 A 比 C 活泼。
function activityEvidence(observations){
 const below=Object.fromEntries(metalSamples.map(s=>[s,new Set()]));
 for(const t of trials){
  if(t.kind!=='swap'||!observations.includes(t.id))continue;
  const [a,b]=t.positive?[t.agent,t.ion]:[t.ion,t.agent];
  below[a].add(b);
 }
 for(const via of metalSamples)for(const a of metalSamples){
  if(below[a].has(via))for(const b of below[via])below[a].add(b);
 }
 const pairs=metalSamples.flatMap(a=>metalSamples.filter(b=>metals[b][0]>metals[a][0]).map(b=>[a,b]));
 const unknown=pairs.filter(([a,b])=>!below[a].has(b)&&!below[b].has(a));
 const ranks=metalSamples.map(()=>null);
 for(const s of metalSamples){
  if(!unknown.some(pair=>pair.includes(s)))ranks[ranks.length-1-below[s].size]=s;
 }
 // 下一组只考尚不能推断的关系，方向与结论无关。
 const next=unknown[0]?.join('-');
 return {ranks,total:pairs.length,known:pairs.length-unknown.length,next};
}
function chapterStats(g,second){
 const ch=second?chapterTwo:chapterOne,start=second?chapterOne.rx:0;
 return {found:ch.list.filter(m=>known(g,m.id)).length,gold:ch.list.filter(m=>mastered(g,m.id)).length,
  rx:g.rx.filter(i=>i>=start&&i<start+ch.rx).length,total:ch.list.length,required:ch.rx};
}
