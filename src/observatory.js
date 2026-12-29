// 第二章的观察用独立试样。只记录判断，不能从借来的试样领取物质卡。
function chapterLines(){
 const lines=[false,true].map(second=>{
  const p=chapterStats(g,second);
  return (second?'第二章':'第一章')+'　发现 '+p.found+'/'+p.total+'　金色 '+p.gold+'　反应 '+p.rx+'/'+p.required;
 });
 if(isSecond(g)){
  const count=metalExtra.list.filter(m=>known(g,m.id)).length,gold=metalExtra.list.filter(m=>mastered(g,m.id)).length;
  lines.push('金属拓展　发现 '+count+'/'+metalExtra.list.length+'　金色 '+gold+'　反应 '+g.rx.filter(i=>i>=metalExtra.start&&i<metalExtra.start+metalExtra.rx).length+'/'+metalExtra.rx);
 }
 if(organicOpen(g)){
  const p=organicStats(g);
  lines.push('第三章　发现 '+p.found+'/'+chapterThree.list.length+'　金色 '+p.gold+'　反应 '+p.rx+'/'+chapterThree.rx);
 }
 return lines.join('<br>');
}
const firstTrial=kind=>trials.find(t=>t.id===(kind==='cloud'?'OH-Fe3':'Fe-Cu'));
let trial=firstTrial('swap'),labTab='swap',answer=null;
function resetObservatory(){trial=firstTrial('swap');labTab='swap';answer=null;resetAssays()}
const trialTitle=t=>(t.kind==='swap'?t.agent:drops[t.agent][0])+' ＋ '+ionData[t.ion][0];
function vessel(t,played,caption){
 const swap=t.kind==='swap',ion=ionData[t.ion],start=ion[3],changed=played&&t.positive;
 const finish=changed?(swap?ionData[t.agent][3]:'#a2d7f0'):start;
 const fill=k=>k==='#a2d7f0'?.15:.74;
 const steel=metalColors[t.agent]||'#c5e1ed',solid=t.solid||'transparent';
 let grains='',marks='';
 for(let j=0;j<7;j++)marks+='<path d="M82 '+(88+18*j)+'h'+(j%2?9:17)+'" stroke="#e0f6ff" stroke-opacity=".56" stroke-width="1.4"/>';
 if(changed)for(let j=0;j<(swap?115:178);j++){
  const x=swap?143+((j*83)%360)/10:81+((j*67)%158);
  const y=swap?133+((j*47)%730)/10:224-((j*37)%140)/10-4*Math.sin(x*.065);
  const r=swap?1+(j%9)*.32:2+(j%13)*.43;
  grains+='<circle class="'+(swap?'plate':'settle')+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(j%7===0?'#ffffff':solid)+'" opacity="'+(swap?.85:.62)+'" style="animation-delay:'+(j%24)*.037+'s"/>';
 }
 return `<svg class="vessel" viewBox="0 0 320 264" role="img" aria-label="${caption??(trialTitle(t)+'，'+(played?t.explanation:'初始溶液'+ion[4]))}">
 <defs>
  <linearGradient id="glass"><stop stop-color="#cdefff" stop-opacity=".29"/><stop offset=".1" stop-color="#7bb4cd" stop-opacity=".06"/><stop offset=".49" stop-color="#95d6fa" stop-opacity=".11"/><stop offset=".94" stop-color="#97bccf" stop-opacity=".03"/><stop offset="1" stop-color="#e7ffff" stop-opacity=".35"/></linearGradient>
  <linearGradient id="bar"><stop stop-color="#8493a2"/><stop offset=".08" stop-color="${steel}"/><stop offset=".26" stop-color="#fff" stop-opacity=".95"/><stop offset=".52" stop-color="${steel}"/><stop offset=".92" stop-color="${steel}"/><stop offset="1" stop-color="#34445e"/></linearGradient>
  <linearGradient id="shine"><stop stop-color="#cdecff" stop-opacity=".26"/><stop offset=".29" stop-color="#ffffff" stop-opacity=".06"/><stop offset=".74" stop-color="#052343" stop-opacity=".2"/><stop offset="1" stop-color="#bddbff" stop-opacity=".18"/></linearGradient>
  <clipPath id="jar"><path d="M76 66H244V213Q244 232 160 232T76 213Z"/></clipPath>
 </defs>
 <ellipse cx="160" cy="232" rx="121" ry="15" fill="#010b17" opacity=".62"/>
 <ellipse cx="160" cy="231" rx="88" ry="12" fill="${finish}" opacity=".14"/>
 <path d="M72 62 Q55 51 56 61L71 79V215Q71 237 160 237T249 215V62" fill="url(#glass)" stroke="#a4d6ea" stroke-width="2"/>
 <ellipse cx="160" cy="62" rx="89" ry="10" fill="#a2d3eb" fill-opacity=".11" stroke="#c4e3ee" stroke-width="2"/>
 <ellipse cx="160" cy="124" rx="84" ry="9" fill="${finish}" opacity=".35"/>
 ${swap?`<g transform="rotate(7 160 124)"><g class="${played?'dip':'raised'}">
  <rect x="141" y="14" width="40" height="190" rx="3" fill="url(#bar)" stroke="#ffffff77"/>
  <text x="161" y="${played?44:137}" font-size="17" font-weight="700" text-anchor="middle" fill="#172533">${t.agent}</text></g></g>`:
  `<g><path d="M148 -1V28L157 42V52H163V42L172 28V-1" fill="url(#glass)" stroke="#8cc6db" stroke-width="1.8"/>
  <path d="M152 10V26L160 40L168 26V10Z" fill="#a7e0ff88"/><path class="${played?'drip':''}" d="M160 54Q148 72 160 73Q172 72 160 54" fill="#c1ecff"/></g>`}
 <g clip-path="url(#jar)">
  <path d="M76 124Q160 142 244 124V235H76Z" fill="${finish}" opacity="${fill(finish)}"/>
  ${changed?`<path class="fade-liquid" d="M76 124Q160 142 244 124V235H76Z" fill="${start}" opacity="${fill(start)}"/>`:''}
  <ellipse cx="160" cy="124" rx="84" ry="9" fill="${finish}" fill-opacity=".42" stroke="#e1fcff88"/>
  ${swap?'<g transform="rotate(7 160 124)">'+grains+'</g>':grains}
  <rect x="76" y="68" width="168" height="168" fill="url(#shine)"/>
  ${marks}<path d="M111 81V209M221 83V210" stroke="white" stroke-width="5" opacity=".21" stroke-linecap="round"/>
 </g>
 <path d="M71 62 Q160 83 249 62" fill="none" stroke="#d2efff" stroke-width="2"/>
 </svg>`;
}
function labHeader(){
 const total=g.observations.length;
 const tabs=[['swap','金属置换'],['cloud','离子沉淀'],['journal','观察记录'],['assay','未知溶液']];
 const nav='<div class="chips book-tabs lab-tabs">'+tabs.map(([key,title])=>action(title,'data-lab="tab" data-key="'+key+'" aria-pressed="'+(labTab===key)+'"')).join('')+'</div>';
 if(labTab==='assay')return nav;
 return nav+
 '<div class="lab-score"><span>预测正确　<b>'+total+' / '+trials.length+'</b></span><progress value="'+total+'" max="'+trials.length+'"></progress>'+energyLabel()+'</div>';
}
function labNotebook(){
 let html='<div class="intro">'+chapterLines()+'<br>第二章需集齐本章金卡、反应和全部正确预测。金属拓展可自由探索，不计入通关。</div>';
 const order=activityEvidence(g.observations);
 html+='<section class="lab-order"><div><b>金属活动性</b><small>已推断 '+order.known+' / '+order.total+' 对</small></div>'+
  '<div class="lab-ranks"><small>强</small>'+order.ranks.map(s=>s?'<b>'+s+'</b>':'<i>?</i>').join('<span>›</span>')+'<small>弱</small></div>'+
  (order.next?'<div><small>串联答对的置换实验，确定每种金属的排名。</small>'+action('继续推断','data-lab="review" data-key="'+order.next+'"')+'</div>':'<small>已推出这五种金属的完整顺序。还可以反过来做对照实验。</small>')+'</section>';
 for(const kind of ['swap','cloud']){
  const list=trials.filter(t=>t.kind===kind);
  html+='<h4>'+(kind==='swap'?'金属置换':'离子沉淀')+'　'+list.filter(t=>g.observations.includes(t.id)).length+' / '+list.length+'</h4><div class="trial-list">';
  html+=list.map(t=>{
   const ok=g.observations.includes(t.id);
   return '<button data-lab="review" data-key="'+t.id+'"><b>'+trialTitle(t)+'</b><small>'+(ok?'✓ '+(t.positive?(t.kind==='swap'?'置换':'沉淀'):'无明显变化'):'待判断')+'</small></button>';
  }).join('')+'</div>';
 }
 return html;
}
function labChoices(){
 const t=trial,swap=t.kind==='swap',done=answer!==null;
 const choice=(key,items)=>'<div class="lab-options">'+items.map(([id,title])=>'<button data-lab="'+key+'" data-key="'+id+'" aria-pressed="'+(t[key]===id)+'">'+title+'</button>').join('')+'</div>';
 const agents=swap?metalSamples.map(s=>[s,s+' '+metals[s][1]]):Object.entries(drops).map(([s,d])=>[s,d[0]]);
 const ions=trials.filter(o=>o.agent===t.agent).sort((a,b)=>metals[metalSymbol(a.ion)][0]-metals[metalSymbol(b.ion)][0]).map(o=>[o.ion,ionData[o.ion][0]]);
 const no=swap?'不能置换':'没有沉淀',yes=swap?'可以置换':'产生沉淀';
 let html='<div class="lab-label">'+(swap?'金属片':'滴入的离子')+'</div>'+choice('agent',agents)+
  '<div class="lab-label">溶液中的阳离子</div>'+choice('ion',ions);
 if(done){
  const comparison=swap?'<div class="lab-comparison">活动性　'+(t.positive?t.agent+' ＞ '+t.ion:t.ion+' ＞ '+t.agent)+'</div>':'';
  html+='<div class="lab-answer" role="status"><small>'+answer+'</small><b>'+t.eq+'</b><div>'+t.explanation+'</div>'+comparison+'</div>'+
   '<div class="panel-actions">'+action('回放','data-lab="replay"')+action('重新预测','data-lab="retry"')+action('下一组','data-lab="next"')+'</div>';
 }else{
  html+='<div class="lab-question">'+(swap?'金属片能否置换出溶液中的金属？':'两种离子相遇后，会产生沉淀吗？')+'</div>'+
   '<div class="panel-actions">'+action(no,'data-lab="no"')+action(yes,'data-lab="yes"')+'</div><div class="lab-mini">'+(g.observations.includes(t.id)?'这组已完成，可以重试。':'每组首次答对 +5 ⚡，猜错可以重试。')+'</div>';
 }
 return html;
}
function metalPanel(){
 if(isSecond(g)&&labTab==='assay'){assayPanel();return}
 const active=isSecond(g),done=answer!==null,t=trial;
 const welcome='<div class="welcome-metal"><small>第二章　/　金属时代</small><h2>铁片遇到蓝色溶液</h2><p>观察金属表面，判断哪些离子会留在溶液里。完成 39 组预测，记录沉淀和颜色的变化。</p>'+
   action('免费开启 · 领取铁和铜','data-lab="start"')+'<p>保留第一章进度。其他六种金属可在恒星炉解锁。</p></div>';
 const after=done&&t.positive?(t.kind==='swap'?ionData[t.agent][4]:'沉淀析出'):ionData[t.ion][4];
 const scene='<div class="metal-scene"><div class="lab-sample">'+trialTitle(t)+'</div>'+vessel(t,done)+
  '<span>'+(done?'观察结果 · '+after:'初始溶液 · '+ionData[t.ion][4])+'</span></div>';
 const interactive='<div class="metal-bench">'+scene+'<div class="metal-controls">'+(active?labChoices():welcome)+'</div></div>';
 setPanel('第二章 · 金属时代',(active?labHeader():'')+(active&&labTab==='journal'?labNotebook():interactive)+
  (active?'<div class="lab-footer"><span>独立试样只记录预测，颜色为示意。</span>'+action('金属拓展','data-metal-book')+action('恒星炉','data-lab="furnace"')+'</div>':''));
}
function watchTrial(id){
 trial=trials.find(t=>t.id===id);labTab=trial.kind;answer='实验回放 · 净离子方程式';metalPanel();
}
function labClick(d){
 const cmd=d.lab,k=d.key;
 if(cmd==='start'){
  beginMetals(g);resetObservatory();claimMissions(g);save();refresh();
 }else if(cmd==='furnace'){furnace('Mg');return}
 else if(cmd==='tab'){
  labTab=k;answer=null;if(k==='swap'||k==='cloud')trial=firstTrial(k);
 }else if(cmd==='review'){
  trial=trials.find(t=>t.id===k);labTab=trial.kind;answer=null;
 }else if(cmd==='retry'){
  answer=null;
 }else if(cmd==='agent'){
  trial=trials.find(t=>t.agent===k&&t.ion===trial.ion)||trials.find(t=>t.agent===k);answer=null;
 }else if(cmd==='ion'){
  trial=trials.find(t=>t.agent===trial.agent&&t.ion===k);answer=null;
 }else if(cmd==='yes'||cmd==='no'){
  if(answer!==null)return;
  const guess=cmd==='yes',before=g.energy,correct=guess===trial.positive;
  gradeTrial(g,trial,guess);
  const awards=[...medals(g),...claimMissions(g)];
  answer=(correct?'判断正确':'再想一想')+(g.energy>before?'　+'+(g.energy-before)+' ⚡':'')+(awards.length?' · '+awards.join('、'):'');
  save();refresh();
 }else if(cmd==='next'){
  const i=trials.indexOf(trial),cycle=trials.slice(i+1).concat(trials.slice(0,i));
  trial=cycle.find(t=>t.kind===trial.kind&&!g.observations.includes(t.id))||cycle.find(t=>!g.observations.includes(t.id))||
   (!g.observations.includes(trial.id)?trial:cycle[0]);
  labTab=trial.kind;answer=null;
 }
 metalPanel();
}
