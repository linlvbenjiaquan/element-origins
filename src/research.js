// 局内的库存、配料和撤回记录独立于自由实验台。只有成绩和研究收获写进存档。
const runs=new Map();
let currentRun=null;
function resetResearch(){runs.clear();currentRun=null}
const stageNumber=s=>String(stages.indexOf(s)+1).padStart(2,'0');
const starLine=n=>'<span class="relay-stars" aria-label="'+n+' 星">'+'★'.repeat(n)+'<i>'+'☆'.repeat(3-n)+'</i></span>';
function relayList(){
 const score=totalRating(g),next=skies.find(k=>k.need>score);
 const intro='<div class="relay-intro"><b>有限原料，连续反应</b><strong>★ '+score+' / '+stages.length*3+'</strong><small>上一步的产物会回到库存。'+(next?'再得 '+(next.need-score)+' 星解锁「'+next.name+'」背景。':'已解锁所有星空背景。')+'</small></div>';
 const cards=stages.map(s=>{
  const needs=relayRequirements(g,s),best=g.relay?.[s.id],run=runs.get(s.id);
  const hint=needs.length?needs.join(' · '):'目标 '+composition(s.goal);
  const progress=run&&!run.won?'继续 · '+run.steps.length+' 步':best?'最佳 '+best.steps+' 步':s.par+' 步';
  return '<button class="stage-card" data-research="enter" data-id="'+s.id+'" '+(needs.length?'disabled':'')+'>'+
   '<span class="stage-number">'+stageNumber(s)+'</span><span class="stage-name"><b>'+s.name+'</b><small>'+hint+'</small></span>'+
   '<span class="stage-result">'+starLine(rating(g,s))+'<small>'+(needs.length?'未开放':progress)+'</small></span></button>';
 });
 return intro+'<div class="stage-list">'+cards.join('')+'</div>'+hintLine('发现关卡原料和目标物质、备好设备即可进入。每步按最简整数比选择反应物。关闭面板可以继续自由实验，刷新页面会重置本局库存。');
}
function skyCards(){
 const score=totalRating(g);
 return hintLine('反应接力已获得 '+score+' 星。每关保留最高星级，换背景不消耗星星。')+
  '<div class="sky-cards">'+skies.map((k,i)=>{
   const selected=(g.settings.sky||0)===i,locked=k.need>score;
   return '<button data-research="sky" data-index="'+i+'" aria-pressed="'+selected+'" '+(locked?'disabled':'')+' style="--tone:'+k.swatch+'"><span class="sky-art"></span><b>'+k.name+'</b><small>'+(selected?'使用中':locked?'需 '+k.need+' 星':'切换')+'</small></button>';
  }).join('')+'</div>';
}
function research(tab='relay'){
 const tabs=[['relay','反应接力'],['goals','阶段委托'],['skies','星空背景']];
 const nav='<div class="chips book-tabs">'+tabs.map(([id,text])=>action(text,'data-research="tab" data-id="'+id+'" aria-pressed="'+(id===tab)+'"')).join('')+'</div>';
 setPanel('研究',nav+(tab==='goals'?missionCards():tab==='skies'?skyCards():relayList()));
}
function enterStage(s,restart=false){
 if(!s||relayRequirements(g,s).length)return;
 if(restart||!runs.has(s.id))runs.set(s.id,{...newRun(s),ids:[],cond:[],message:''});
 currentRun=runs.get(s.id);
 showRun();
}
function relayFinish(run){
 const s=run.stage,idx=stages.indexOf(s);
 const next=stages.slice(idx+1).concat(stages.slice(0,idx)).find(t=>!relayRequirements(g,t).length&&rating(g,t)<3);
 const marks=['达成目标',run.steps.length<=s.par?'用时 '+run.steps.length+' 步':'超过 '+s.par+' 步',run.clean?'无失误、无撤回':'重试可挑战无失误'];
 return '<div class="relay-finish">'+starLine(run.won)+'<h3>'+(run.won===3?'完美接力':'接力完成')+'</h3><div>'+marks.join(' · ')+'</div><small>本关最佳 '+g.relay[s.id].steps+' 步　累计 '+totalRating(g)+' 星</small></div>'+
  '<div class="panel-actions">'+action('再试一次','data-research="restart"')+action('星空背景','data-research="tab" data-id="skies"')+
  (next?action('下一关 · '+stageNumber(next),'data-research="enter" data-id="'+next.id+'"'):'')+'</div>';
}
function stockChips(run){
 const left=takeStock(run.stock,run.ids);
 return [...new Set(run.stock)].map(id=>{
  const n=left.filter(j=>j===id).length;
  return '<button class="stock" data-research="add" data-id="'+id+'" '+(!n||countAtoms(run.ids)+DB[id].a.length>maxAtoms(g)?'disabled':'')+'><b>'+displayID(id)+'</b><em>×'+n+'</em><small>'+DB[id].name+'</small></button>';
 }).join('');
}
function relayControls(run){
 const mix=[...new Set(run.ids)].map(id=>action(composition(run.ids.filter(j=>j===id))+' −','data-research="remove" data-id="'+id+'"')).join('');
 const devices=Object.keys(conditions).filter(c=>g.levels[conditions[c]]).map(c=>action(c,'data-research="condition" data-id="'+c+'" aria-pressed="'+run.cond.includes(c)+'"')).join('');
 const goals=[...new Set(run.stage.goal)].map(id=>{
  const n=run.stage.goal.filter(k=>k===id).length,have=run.stock.filter(k=>k===id).length;
  return '<span class="'+(have>=n?'complete':'')+'">'+displayID(id)+' <b>'+have+' / '+n+'</b></span>';
 }).join('');
 return '<div class="run-summary"><div><small>目标库存</small><div class="run-goals">'+goals+'</div></div><div><small>已用 / 目标步数</small><b>'+run.steps.length+' / '+run.stage.par+'</b></div></div>'+
  '<div class="run-label">库存 · 点击取一份</div><div class="chips run-stock">'+stockChips(run)+'</div>'+
  '<div class="run-label">本步投料 · 点击退回<span>'+countAtoms(run.ids)+' / '+maxAtoms(g)+' 个原子</span></div><div class="chips run-mix">'+(mix||'从库存选择反应物')+'</div>'+
  '<div class="run-label">条件 · 不选即为常规条件</div><div class="chips run-tools">'+(devices||'常规条件')+'</div>'+
  '<div class="panel-actions">'+action('撤回上一步','data-research="undo"',!run.steps.length)+action('清空投料','data-research="clear"',!run.ids.length&&!run.cond.length)+action('开始反应','data-research="turn"',!run.ids.length)+'</div>'+
  '<div class="run-tip">'+(run.clean?'达标得一星，步数达标再得一星，同时无失误、无撤回得三星。':'本局可获两星。重新开始可再次挑战三星。')+'</div>';
}
function showRun(keep=false){
 const run=currentRun,s=run.stage,top=details.scrollTop;
 const nav='<div class="run-nav">'+action('‹ 全部关卡','data-research="tab" data-id="relay"')+(run.won?'':action('重新开始','data-research="restart"'))+'</div>';
 const log=run.steps.map(({i},step)=>{
  const r=reactions[i];
  return '<div class="run-log"><b>'+String(step+1).padStart(2,'0')+'</b><span>'+equation(r)+'</span><small>'+(r.conditions.join(' · ')||'常规')+'</small></div>';
 }).reverse().join('');
 const note='<div class="run-notice '+(run.error?'warn':'')+'" role="status">'+run.message+'</div>';
 setPanel(stageNumber(s)+'　'+s.name,nav+note+(run.won?relayFinish(run):relayControls(run))+log);
 if(keep)details.scrollTop=top;
}
function researchClick(d){
 const cmd=d.research,run=currentRun;
 if(cmd==='tab'){research(d.id);return}
 if(cmd==='sky'){
  const k=Number(d.index);
  if(skies[k]&&skies[k].need<=totalRating(g)){opt().sky=k;save();refresh();research('skies')}
  return;
 }
 if(cmd==='enter'){enterStage(stages.find(s=>s.id===d.id));return}
 if(!run)return;
 if(cmd==='restart'){enterStage(run.stage,true);return}
 if(run.won)return;
 run.error=false;run.message='';
 if(cmd==='add')run.ids.push(d.id);
 if(cmd==='remove')run.ids.splice(run.ids.indexOf(d.id),1);
 if(cmd==='condition')run.cond=run.cond.includes(d.id)?run.cond.filter(c=>c!==d.id):[...run.cond,d.id];
 if(cmd==='undo')undoTurn(run);
 if(cmd==='turn'){
  const before=g.energy,score=totalRating(g);
  const result=playTurn(g,run,run.ids,run.cond);
  if(!result){
   run.error=true;run.message='未匹配到反应，库存未消耗。请检查份数和条件。';
   showRun();return;
  }
  const awards=[...medals(g),...claimMissions(g)];
  const unlocked=skies.filter(k=>score<k.need&&k.need<=totalRating(g));
  run.message=equation(reactions[run.steps.at(-1).i])+(result.first?' · 新记录':'')+
   (g.energy>before?'　+'+(g.energy-before)+' ⚡':'')+
   (awards.length?'<br>✦ '+awards.join(' · '):'')+unlocked.map(k=>'<br>已解锁「'+k.name+'」背景').join('');
  save();refresh();
 }
 if(['clear','undo','turn'].includes(cmd)){run.ids=[];run.cond=[]}
 showRun(!['turn','undo','clear'].includes(cmd));
}
