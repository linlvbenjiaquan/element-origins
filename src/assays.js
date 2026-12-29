// 每种候选离子恰好出现一次。只有屏幕能区分的现象才能作为证据。
const assayCases=[
 ['pair','脱落的标签','K Ag','Cl',1],
 ['clouds','两种沉淀','Ca K Ag','Cl CO3',2],
 ['coat','银灰色的镀层','Mg Zn Ag','Cl Mg',3],
 ['fog','白雾重重','K Mg Zn Ag','Cl OH Mg',4],
 ['flame','夜里的焰色','Na K Ca Ag','Cl flame',3],
 ['final','六瓶无色溶液','Na K Ca Mg Zn Ag','Cl Mg flame',8]
].map(([id,name,ions,tests,limit])=>({id,name,ions:ions.split(' '),tests:tests.split(' '),limit}));
const assayLabel=id=>id==='Na'?'Na⁺':ionData[id][0];
const assayTools={Cl:drops.Cl[0],CO3:drops.CO3[0],OH:drops.OH[0],Mg:'镁片',flame:'焰色'};
const assayColors={
 '白色沉淀':'#eff6fc','淡黄沉淀':'#ffedaa','棕褐沉淀':'#a67662','金属析出':'#bfcddd',
 '黄色':'#ffd253','紫色':'#c39bff','砖红色':'#ff7961'
};
function assayResult(tool,ion){
 // 只标出本关可辨的三种特征焰色。其余统归一类，不从色差猜出身份。
 if(tool==='flame')return {Na:'黄色',K:'紫色',Ca:'砖红色'}[ion]||'无特征色';
 if(tool==='Mg'){
  // 只看金属析出。镁片不能置换自身、钾、钙或钠，锌和银都记为银灰色。
  const t=trials.find(t=>t.id==='Mg-'+ion);
  return t?.positive?'金属析出':'无析出';
 }
 if(ion==='Na'&&tool==='Cl')return '无沉淀';
 const solid=precipitates[tool][ion];
 if(solid===null)return '无沉淀';
 return {'白色':'白色沉淀','淡黄色':'淡黄沉淀','棕褐色':'棕褐沉淀'}[solid[1]];
}
function assayOrders(ions){
 if(!ions.length)return [[]];
 return ions.flatMap(ion=>assayOrders(ions.filter(x=>x!==ion)).map(rest=>[ion,...rest]));
}
function newAssay(stage,order,previous){
 const possible=assayOrders(stage.ions);
 const choices=previous?possible.filter(p=>p.some((ion,i)=>ion!==previous[i])):possible;
 return {stage,order:order||choices[Math.floor(Math.random()*choices.length)],possible,
  notes:[],labels:stage.ions.map(()=>''),marks:[],won:false};
}
const assayNote=(run,row,tool)=>run.notes.find(n=>n.row===row&&n.tool===tool);
function assayMark(run,row,ion){
 return run.marks.includes(row+'\u0000'+ion);
}
function toggleAssayMark(run,row,ion){
 if(run.won||!Number.isInteger(row)||row<0||row>=run.labels.length||!run.stage.ions.includes(ion))return;
 const key=row+'\u0000'+ion,index=run.marks.indexOf(key);
 if(index===-1)run.marks.push(key);else run.marks.splice(index,1);
}
function sampleAssay(run,row,tool){
 const {stage,order,possible,notes}=run;
 if(!Number.isInteger(row)||row<0||row>=order.length||!stage.tests.includes(tool))return null;
 const old=assayNote(run,row,tool);
 if(old)return old;
 if(run.won||notes.length>=stage.limit||possible.length===1)return null;
 const result=assayResult(tool,order[row]);
 run.possible=possible.filter(p=>assayResult(tool,p[row])===result);
 const note={row,tool,result,before:possible.length,after:run.possible.length};
 notes.push(note);
 return note;
}
// 提示只使用尚未被排除的排列，优先让最坏情况下剩余的可能性最少。
function assayHint(run){
 if(run.notes.length>=run.stage.limit||run.possible.length<=1)return null;
 let best=null;
 for(const tool of run.stage.tests)for(let row=0;row<run.stage.ions.length;row++){
  const groups=new Map();
  for(const p of run.possible){
   const key=assayResult(tool,p[row]);
   groups.set(key,(groups.get(key)||0)+1);
  }
  if(groups.size===1)continue;
  const counts=[...groups.values()],worst=Math.max(...counts),sum=counts.reduce((s,n)=>s+n*n,0);
  if(!best||worst<best.worst||worst===best.worst&&sum<best.sum)best={row,tool,worst,sum};
 }
 return best;
}
function markAssay(run,row,ion){
 if(run.won||!Number.isInteger(row)||row<0||row>=run.labels.length||ion!==''&&!run.stage.ions.includes(ion))return;
 const other=ion?run.labels.indexOf(ion):-1;
 if(other!==-1)run.labels[other]=run.labels[row];
 run.labels[row]=ion;
}
const assayConflict=run=>run.notes.find(n=>assayResult(n.tool,run.labels[n.row])!==n.result);
function solveAssay(g,run){
 if(!isSecond(g)||run.won||run.possible.length!==1||!run.labels.every(Boolean))return false;
 // 用实验记录反驳错误的标签，不在证据不足时用谜底判分。
 if(assayConflict(run))return false;
 run.won=true;
 const best=(g.assayBest??={}),id=run.stage.id;
 best[id]=Math.min(best[id]??Infinity,run.notes.length);
 return true;
}
function validAssays(g){
 const best=g.assayBest;
 if(best===undefined)return true;
 if(!isSecond(g)||!best||typeof best!=='object'||Array.isArray(best))return false;
 return Object.entries(best).every(([id,n])=>{
  const stage=assayCases.find(s=>s.id===id);
  return stage&&Number.isInteger(n)&&n>=stage.ions.length-1&&n<=stage.limit;
 });
}
