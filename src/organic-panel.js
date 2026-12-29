// 第三章试样完全独立于实验台。只有明确选择复现，才按原有规则装入正式反应器。
const orgTabs={route:'合成路线',iso:'异构辨认',free:'自由转化'};
const orgTools={
 ox:['+ O₂','可尝试伯醇、仲醇、醛或环己烷。叔醇的羟基所在碳没有氢，不能沿用这里的醇氧化路线。'],
 red:['C＝O → 醇','这里用氢气把醛或酮的羰基还原成醇。烯烃请选「加氢」。'],
 wet:['+ H₂O','水合需要碳碳双键。对醇尝试相反的「脱水」。'],
 dry:['− H₂O','这里收录部分醇脱去羟基和邻位氢的路线。留意双键可能出现的位置。'],
 ester:['酸 + 醇','酯化需要羧酸和醇。关卡只提供指定的外加试剂，自由转化可用全部已收录的组合。'],
 split:['酯 + 水','这里水解的是酯，寻找同时连接双键氧和单键氧的碳，单键氧另一端还要连接碳。'],
 add:['C＝C + H₂','烯烃加氢会让碳碳双键变成单键。醛和酮请试「还原」。'],
 ket:['两份酸','这里收录两份丙酸的酮化脱羧。目标酮的羰基两侧各有两个碳。']
};
const organicSeeds=[...new Set(organicSteps.map(s=>s.from))];
const orgIndex=i=>String(i+1).padStart(2,'0');
let orgTab,orgRoute,orgFree,orgQuiz,orgMenu,orgFeedback;
function resetOrganic(){
 orgTab='route';orgRoute=orgFree=orgQuiz=null;orgMenu=orgFeedback='';
}
resetOrganic();
function orgStage(tab){
 const quiz=tab==='iso',stages=quiz?isomerCases:synthesisCases;
 const done=s=>quiz?g.isomers?.includes(s.id):g.synthesis?.[s.id];
 return {stages,done,first:stages.find(s=>!done(s))||stages[0]};
}
function orgStart(tab,sample){
 orgMenu=orgFeedback='';orgTab=tab;
 if(tab==='free')orgFree=organicRun(null,sample||'C2H5OH');
 else if(tab==='route')orgRoute=organicRun(sample||orgStage(tab).first);
 else orgQuiz=isomerRun(sample||orgStage(tab).first);
}
function orgRun(){return orgTab==='route'?orgRoute:orgTab==='free'?orgFree:orgQuiz}
function orgTag(id){
 const m=DB[id],tag=describeStructure(m).tags[0];
 if(tag!=='羟基'||id==='CH3OH')return tag;
 const {near}=inspectSkeleton(m);
 const c=near[m.a.indexOf('O')].find(e=>e.s==='C').to;
 return ['','伯醇','仲醇','叔醇'][near[c].filter(e=>e.s==='C').length]+' · 羟基';
}
// 用原物质的键图绘制缩写结构。保留每个非氢原子，氢合并在对应的碳或氧上。
function orgDiagram(id){
 const m=DB[id],{near}=inspectSkeleton(m);
 const atoms=m.a.map((s,i)=>({s,i,x:m.flat[i][0],y:m.flat[i][1]})).filter(a=>a.s!=='H');
 const bonds=m.bonds.filter(([a,b])=>m.a[a]!=='H'&&m.a[b]!=='H');
 const xs=atoms.map(a=>a.x),ys=atoms.map(a=>a.y);
 const minX=Math.min(...xs),minY=Math.min(...ys),spanX=Math.max(...xs)-minX,spanY=Math.max(...ys)-minY;
 const unit=64/Math.min(1.44,...bonds.map(([a,b])=>Math.hypot(m.flat[a][0]-m.flat[b][0],m.flat[a][1]-m.flat[b][1])));
 const w=Math.max(spanX*unit+64,216),h=Math.max(spanY*unit+42,102);
 const notes=[],ix=i=>atoms.findIndex(a=>a.i===i)+1;
 let circles='',links='';
 for(const dot of atoms){
  const {s,i}=dot,n=near[i].filter(e=>e.s==='H').length;
  const other=near[i].filter(e=>e.s!=='H');
  const reversed=other.length===1&&m.flat[other[0].to][0]>dot.x+.1;
  const hydrogen=n?'H'+(n>1?subs(String(n)):''):'';
  const label=reversed?hydrogen+s:s+hydrogen;
  notes.push(ix(i)+'号 '+label);
  dot.x=(dot.x-minX-spanX/2)*unit+w/2;dot.y=(dot.y-minY-spanY/2)*unit+h/2;
  const width=label.length*11+9;
  circles+='<g transform="translate('+dot.x+' '+dot.y+')" class="org-'+s+'"><rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="6"/><text text-anchor="middle" y="6">'+label+'</text></g>';
 }
 for(const [a,b,k] of bonds){
  const u=atoms[ix(a)-1],v=atoms[ix(b)-1],angle=Math.atan2(v.y-u.y,v.x-u.x);
  notes.push(ix(a)+'与'+ix(b)+(k===2?'双键':'单键'));
  for(const d of k===2?[-3,3]:[0]){
   const dx=Math.sin(angle)*d,dy=-Math.cos(angle)*d;
   links+='<line x1="'+(u.x+dx)+'" y1="'+(u.y+dy)+'" x2="'+(v.x+dx)+'" y2="'+(v.y+dy)+'" stroke="'+(k===2?'#ffd38a':'#8fb5d1')+'"/>';
  }
 }
 return '<svg class="org-diagram'+(w>270?' org-long':'')+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+notes.join('，')+'"><g stroke-width="2.7">'+links+'</g>'+circles+'</svg>';
}
function orgSample(id,label){
 const m=DB[id];
 return '<div class="org-sample"><div class="org-meta"><span>'+label+'</span><b>'+orgTag(id)+'</b></div>'+orgDiagram(id)+
  '<div class="org-name">'+m.name+' <span>'+describeStructure(m).formula+'</span></div></div>';
}
function orgButton(cmd,label,value='',disabled=false){
 return action(label,'data-org="'+cmd+'" data-value="'+value+'"',disabled);
}
function orgSelector(run){
 if(orgTab==='free'){
  const pending=id=>new Set(organicChoices(id).filter(s=>s.rx>=chapterThree.start&&!g.rx.includes(s.rx)).map(s=>s.rx)).size;
  return '<div class="org-choice"><label for="org-pick">起始试样</label><select id="org-pick" aria-label="选择起始试样">'+
   organicSeeds.map(id=>'<option value="'+id+'" '+(run.start===id?'selected':'')+'>'+DB[id].name+' · '+orgTag(id)+(pending(id)?' · 待记录 '+pending(id):'')+'</option>').join('')+'</select>'+
   orgButton('restart','重新开始')+'</div>';
 }
 const {stages,done}=orgStage(orgTab);
 return '<div class="org-choice"><select aria-label="选择关卡" id="org-pick">'+stages.map((s,i)=>
  '<option value="'+s.id+'" '+(run.stage===s?'selected':'')+'>'+orgIndex(i)+'　'+s.name+(done(s)?'　✓':'')+'</option>').join('')+'</select>'+
  (orgTab==='route'?'<span>已走 <b>'+run.steps.length+'</b> 步 · 最短 '+run.stage.par+' 步'+(done(run.stage)?' · 最佳 '+done(run.stage)+' 步':'')+'</span>':
  '<strong>'+describeStructure(DB[run.stage.answer]).formula+'</strong>')+'</div>';
}
function orgFinish(run){
 const {stages,done}=orgStage(orgTab),i=stages.indexOf(run.stage);
 const cleared=stages.every(done);
 const label=orgTab==='route'?(run.steps.length===run.stage.par?'已找到最短路线':'路线完成 · '+run.steps.length+' 步'):'辨认正确';
 const next=cleared?(orgTab==='route'?'异构辨认':'自由转化'):i===stages.length-1?'继续挑战':'下一关';
 return '<div class="org-win" role="status"><strong>✦ '+label+'</strong>'+orgButton('restart','再来一次')+orgButton('next',next+' →')+'</div>';
}
function orgQuizView(run){
 return '<div class="org-question">'+run.stage.question+'</div><div class="org-cards">'+run.cards.map((id,i)=>{
  const missed=run.misses.includes(id),correct=run.won&&id===run.stage.answer,reveal=missed||run.won;
  return '<button class="'+(correct?'correct':missed?'missed':'')+'" data-org="guess" data-value="'+i+'" '+(reveal?'disabled':'')+'><span>'+('ABCD'[i])+(correct?'　✓':missed?'　×':'')+'</span>'+orgDiagram(id)+
   '<b>'+(reveal?DB[id].name+' · '+orgTag(id):'选择此结构')+'</b></button>';
 }).join('')+'</div>'+
 (run.won?orgFinish(run)+'<div class="org-info">'+run.stage.explain+' '+action('对照本题结构','data-compare="quiz"')+(organicSeeds.includes(run.stage.answer)?' '+orgButton('sample','试试有机转化',run.stage.answer):'')+'</div>':
 '<div class="org-info" role="status">'+(run.misses.length?'再试一次。'+DB[run.misses.at(-1)].name+'的结构特征是'+orgTag(run.misses.at(-1))+'。':'候选物的分子式相同。氢标在相连的碳或氧旁，金色双线代表双键。')+'</div>');
}
function orgStepLabel(s){
 return organicOps[s.op]+(s.op==='ester'?' · '+DB[s.partner].name:s.op==='split'?' · 保留'+s.partner:'');
}
function orgToolsView(run){
 const choices=organicChoices(run.current,run.stage),free=!run.stage;
 const ops=Object.keys(orgTools).filter(op=>!free||choices.some(s=>s.op===op));
 if(!ops.length)return '<div class="org-info">这份试样没有后续转化。可以撤回，或换一种起始试样。</div>';
 let html='<div class="org-tools">'+ops.map(op=>{
  const list=choices.filter(s=>s.op===op);
  const recorded=free&&list.every(s=>g.rx.includes(s.rx));
  return '<button data-org="op" data-value="'+op+'" aria-pressed="'+(orgMenu===op)+'">'+organicOps[op]+(recorded?' ✓':'')+'<small>'+orgTools[op][0]+'</small></button>';
 }).join('')+'</div>';
 if(orgMenu){
  const list=choices.filter(s=>s.op===orgMenu);
  html+='<div class="org-menu"><span>'+(orgMenu==='split'?'继续追踪哪一侧？':'选择另一份试剂')+'</span>'+list.map(s=>
   orgButton('step',(orgMenu==='split'?'保留'+s.partner:DB[s.partner].name)+(free&&g.rx.includes(s.rx)?' ✓':''),organicSteps.indexOf(s))).join('')+'</div>';
 }
 return html;
}
function orgExperiment(step){
 const r=reactions[step.rx];
 return '<div class="org-result"><div><b>'+orgStepLabel(step)+'</b>　'+r.conditions.join(' · ')+(g.rx.includes(step.rx)?'　✓ 已记录':'')+'</div>'+
  '<strong>'+equation(r)+'</strong><div>'+r.observation+'</div>'+orgButton('load','装入正式反应器',step.rx)+'</div>';
}
function orgRouteView(run){
 const {stage,current,steps,won}=run,last=steps.at(-1),free=!stage;
 let html='<div class="org-pair">'+(free&&!last?'':orgSample(free?last.from:current,free?'上一步':'当前试样')+
 '<span class="org-arrow" aria-hidden="true">'+(won?'✓':'→')+'</span>')+orgSample(free?current:stage.goal,free?'当前试样':'合成目标')+'</div>';
 if(steps.length)html+='<div class="org-trail">'+DB[run.start].name+steps.map(s=>' <span>→</span> '+DB[s.to].name).join('')+'</div>';
 if(won)html+=orgFinish(run);
 else{
  html+='<div class="org-actions"><b>'+(free?'可用转化':'选择下一步')+'</b>'+(!free?orgButton('hint','提示'):'')+orgButton('undo','撤回','',!last)+(!free?orgButton('restart','重来'):'')+'</div>';
  html+=orgToolsView(run);
  const help=stage?.partners.length?'可外加的酯化试剂有'+stage.partners.map(id=>DB[id].name).join('、')+'。':'';
  const note=orgFeedback||(!steps.length?(free?'任选试样，自由尝试可用的转化。✓ 表示已经在正式反应器中记录。':
   (stage===synthesisCases[0]?'试试「氧化」，观察羟基和末端碳的变化。':'选一种转化，让左侧试样变成右侧目标。')+help):'');
  if(note)html+='<div class="org-info" role="status">'+note+'</div>';
 }
 if(last)html+=orgExperiment(last);
 if(steps.length>1)html+='<details class="org-log"><summary>回看前 '+(steps.length-1)+' 步</summary>'+steps.slice(0,-1).map(orgExperiment).join('')+'</details>';
 return html;
}
function organicPanel(){
 if(!orgRun())orgStart(orgTab);
 const p=organicStats(g),run=orgRun(),quiz=orgTab==='iso';
 const scores={route:p.routes+'/'+synthesisCases.length,iso:p.identified+'/'+isomerCases.length};
 const tabs=Object.entries(orgTabs).map(([tab,title])=>'<button data-org="tab" data-value="'+tab+'" aria-pressed="'+(tab===orgTab)+'">'+title+(scores[tab]?'<small>'+scores[tab]+'</small>':'')+'</button>').join('');
 const status=organicOpen(g)?'金卡 '+p.gold+'/'+chapterThree.list.length+'　反应 '+p.rx+'/'+chapterThree.rx:'点亮碳后可正式制备';
 const foot='<div class="org-footer"><span>'+(organicComplete(g)?'✦ 第三章已完成 · 已领 60 ⚡':status)+'</span>'+
  (organicOpen(g)?orgButton('book','第三章图鉴'):orgButton('carbon','去恒星炉'))+'</div>'+
  '<details class="org-rules"><summary>试样规则与通关条件</summary>独立试样不限量，不消耗能量，也不点亮图鉴。每步只追踪一种产物，方程式保留完整配比。未收录的转化不会消耗步数。<br>解锁碳后，在实验台构建并制备第三章的 '+chapterThree.list.length+' 种物质、记录 '+chapterThree.rx+' 条新反应，再完成全部路线与异构辨认，即可通关。自由转化的起始试样旁会标出待记录的反应数，同一条反应可能有两种起点。<br>通关记录与最少步数自动保存，刷新会重置未完成的实验。图中忽略立体构型和副反应，仅供游戏学习。</details>';
 setPanel('第三章 · 有机世界','<div class="organic"><div class="org-tabs">'+tabs+'</div>'+orgSelector(run)+(quiz?orgQuizView(run):orgRouteView(run))+foot+'</div>');
 q('#org-pick').onchange=e=>{
  const v=e.target.value;
  orgStart(orgTab,orgTab==='free'?v:orgStage(orgTab).stages.find(s=>s.id===v));
  organicPanel();
 };
}
function orgLoad(rx){
 const r=reactions[rx],n=countAtoms(r.inputs);
 const needs=[];
 if(!organicOpen(g))needs.push('在恒星炉点亮碳');
 const missing=[...new Set(r.inputs.filter(id=>!known(g,id)))];
 if(missing.length)needs.push('先发现'+missing.map(id=>DB[id].name).join('、'));
 if(n>maxAtoms(g))needs.push('扩容至至少 '+n+' 个位置');
 for(const c of r.conditions)if(!g.levels[conditions[c]])needs.push('解锁'+gear[conditions[c]][0]);
 if(outcome===null&&(inputs.length||cond.length))needs.push('先完成或清空反应器中的实验');
 if(needs.length){panelNote(needs.join('，')+'。');return}
 inputs=r.inputs.slice();cond=r.conditions.slice();outcome=null;closePanel();modeTo('react');
}
function organicClick({org:cmd,value}){
 if(cmd==='sample'){orgStart('free',value);organicPanel();return}
 const run=orgRun(),stage=run.stage;
 if(cmd==='load'){orgLoad(+value);return}
 if(cmd==='carbon'){furnace('C');return}
 if(cmd==='book'){bookTab='物质';bookQuery=bookFamily='';bookFilter='第三章';book();return}
 if(cmd==='tab'){
  orgTab=value;orgMenu=orgFeedback='';
 }else if(cmd==='restart')orgStart(orgTab,stage||run.start);
 else if(cmd==='next'){
  const {stages,done}=orgStage(orgTab);
  const i=stages.indexOf(stage)+1,next=stages.slice(i).concat(stages.slice(0,i)).find(s=>!done(s));
  if(next)orgStart(orgTab,next);
  else{orgTab=orgTab==='route'?'iso':'free';orgMenu=orgFeedback=''}
 }else if(cmd==='guess'){
  chooseSample(g,run,run.cards[+value]);
 }else{
  const oldMenu=orgMenu;
  orgMenu=orgFeedback='';
  if(cmd==='hint'){
   const path=organicPath(stage,run.current);
   orgFeedback=path?(run.steps.length?'从当前结构出发，最少还需 '+path.length+' 步。':stage.clue)+' 下一步可试「'+orgStepLabel(path[0])+'」。':'从这里暂时无法到达目标。撤回到上一个分支，再试另一种转化。';
  }else if(cmd==='undo')organicUndo(run);
  else if(cmd==='step')organicTurn(g,run,organicSteps[+value]);
  else if(cmd==='op'){
   const list=organicChoices(run.current,stage).filter(s=>s.op===value);
   if(!list.length)orgFeedback='当前试样没有这条路线。'+orgTools[value][1];
   else if(value==='split'||value==='ester')orgMenu=oldMenu===value?'':value;
   else organicTurn(g,run,list[0]);
  }
 }
 if(run.won&&(cmd==='guess'||cmd==='op'||cmd==='step')){
  const award=medals(g);save();refresh();
  if(award.includes('第三章完成'))burst();
 }
 organicPanel();
 const response=orgMenu?'.org-menu':orgFeedback?'.org-info':run.won&&['guess','op','step'].includes(cmd)?'.org-win':cmd==='guess'?'.org-info':'';
 if(response)q(response)?.scrollIntoView({block:'nearest'});
}
