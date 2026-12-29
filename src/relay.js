// 起始库存和目标按份数计。关卡只定义边界，不限定玩家必须使用哪条路线。
const stages=[
 ['spark','第一滴水','H2 H2 O2','H2O H2O',1,6,'heat'],
 ['haze','褪色的气体','NO NO O2','N2O4',2,6,'cold'],
 ['rain','一场酸雨','CH4 O2 O2','H2CO3',2,10,'heat'],
 ['orbit','多余的氧','H2O2 H2O2 H2 H2','H2O H2O H2O H2O',2,10,'cat heat'],
 ['soda','双份苏打','Na2O H2O CO2 CO2','NaHCO3 NaHCO3',3,10,''],
 ['cloud','白色烟云','N2 H2 H2 H2 HCl HCl','NH4Cl NH4Cl',3,10,'heat press cat'],
 ['balance','两条支路','SO2 SO2 O2 NaOH NaOH NaOH NaOH','Na2SO4 Na2SO4',3,16,''],
 ['aroma','果香来信','C2H4 H2O CH3COOH','CH3COOC2H5',2,24,'heat press cat'],
 ['bridge','架起氧桥','Na2O H2O H2SO4 H2SO4','Na2S2O7',4,16,'heat'],
 ['twins','一分为二','NO NO O2 H2O NaOH NaOH','NaNO2 NaNO3',4,10,'cold'],
 ['carbon','碳的归宿','C6H12O6 CH3COOH CH3COOH NaOH NaOH','CH3COOC2H5 CH3COOC2H5 NaHCO3 NaHCO3',5,24,'heat cat'],
 ['cross','交错的轨道','Na2O2 Na2O2 H2O H2O NO NO SO2','NaNO2 NaNO3 Na2SO3',6,16,'cold'],
 ['reuse','一滴水用两次','C2H4 CH3COOH CO2 H2O','CH3COOC2H5 H2CO3',3,24,'heat press cat'],
 ['patina','铜的归途','Fe CuSO4 NaOH NaOH','Cu Fe(OH)2',2,16,''],
 ['lime','石灰之旅','CaCO3 HCl HCl NaOH NaOH','CaCl2 Na2CO3',2,10,'']
].map(([id,name,start,end,par,capacity,tools])=>({
 id,name,start:start.split(' '),goal:end.split(' '),par,capacity,tools:tools?tools.split(' '):[]
}));
const skies=[
 {name:'深空',need:0,swatch:'#77baf4',filter:'none'},
 {name:'极光',need:3,swatch:'#67fbd6',filter:'hue-rotate(-54deg) saturate(1.25)'},
 {name:'紫星云',need:15,swatch:'#c7a5ff',filter:'hue-rotate(58deg) saturate(1.25)'},
 {name:'日冕',need:30,swatch:'#ffb66e',filter:'hue-rotate(172deg) saturate(1.3)'}
];
const rating=(g,s)=>g.relay?.[s.id]?.stars||0;
const totalRating=g=>stages.reduce((n,s)=>n+rating(g,s),0);
function validRelay(g){
 const saved=g.relay;
 if(saved!==undefined){
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return false;
  for(const [key,best] of Object.entries(saved)){
   const stage=stages.find(s=>s.id===key);
   if(!stage||!best||!Number.isSafeInteger(best.steps)||best.steps<1||![1,2,3].includes(best.stars))return false;
   if((best.steps>stage.par)!==(best.stars===1))return false;
  }
 }
 const k=g.settings.sky;
 return k===undefined||Number.isInteger(k)&&!!skies[k]&&totalRating(g)>=skies[k].need;
}
function relayRequirements(g,stage){
 const unseen=[...new Set([...stage.start,...stage.goal])].filter(id=>!known(g,id));
 const needs=stage.tools.filter(k=>!g.levels[k]).map(k=>gear[k][0]);
 if(maxAtoms(g)<stage.capacity)needs.unshift('容量 '+stage.capacity);
 if(unseen.length)needs.unshift('尚有 '+unseen.length+' 种物质未发现');
 return needs;
}
function newRun(stage){
 return {stage,stock:stage.start.slice(),steps:[],clean:true,won:0};
}
// 单次反应仅从本局库存取料。不能借用图鉴、实验台或之前某一步用完的物质。
function takeStock(stock,ids){
 const rest=stock.slice();
 for(const id of ids){
  const i=rest.indexOf(id);
  if(i<0)return null;
  rest.splice(i,1);
 }
 return rest;
}
function playTurn(g,run,ids,conditions){
 const {stage,stock,steps}=run;
 if(run.won||relayRequirements(g,stage).length)return null;
 const rest=takeStock(stock,ids);
 if(!rest||countAtoms(ids)>maxAtoms(g))return null;
 const i=matchReaction(ids,conditions);
 if(i<0){run.clean=false;return null}
 const result=completeReaction(g,i);
 if(!result)return null;
 steps.push({i,stock});
 run.stock=rest.concat(reactions[i].outputs);
 if(takeStock(run.stock,stage.goal)){
  run.won=steps.length>stage.par?1:run.clean?3:2;
  g.relay??={};
  const old=g.relay[stage.id];
  g.relay[stage.id]={stars:Math.max(old?.stars||0,run.won),steps:Math.min(old?.steps||Infinity,steps.length)};
 }
 return result;
}
function undoTurn(run){
 if(run.won||!run.steps.length)return;
 run.stock=run.steps.pop().stock;
 run.clean=false;
}
