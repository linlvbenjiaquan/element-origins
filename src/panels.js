const details=q('.ol-details');
let activePanel='',batch={},bookTab='物质',selectedID=null,bookQuery='',bookFilter='全部',bookFamily='';
const action=(text,attr='',disabled=false)=>'<button class="ctl" '+attr+(disabled?' disabled':'')+'>'+text+'</button>';
const item=(title,sub,right)=>'<div class="ol-item"><div>'+title+(sub?'<small>'+sub+'</small>':'')+'</div>'+right+'</div>';
const hintLine=t=>'<div class="intro">'+t+'</div>';
const energyLabel=()=>'<b class="energy">'+g.energy+' ⚡</b>';
function panelNote(msg){const el=q('.panelNote');el.textContent=msg;el.hidden=false}
function closePanel(){
 if(overlay.hidden)return;
 overlay.hidden=true;activePanel='';
 for(const c of frame.children)if(c!==overlay)c.inert=false;
 focusBack?.focus({preventScroll:true});
}
function setPanel(name,html){
 if(overlay.hidden){
  focusBack=document.activeElement;
  for(const c of frame.children)if(c!==overlay)c.inert=true;
 }
 activePanel=name;overlay.hidden=false;q('#ol-name').textContent=name;
 details.innerHTML='<div class="panelNote" role="status" hidden></div>'+html;details.scrollTop=0;
 q('.ol-close').focus({preventScroll:true});
}
function openPanel(key,target){
 if(key==='图鉴'){bookTab='物质';bookQuery='';bookFilter='全部';bookFamily='';freePage=0;book();return}
 if(key==='金属时代'){metalPanel();return}
 if(key==='有机世界'){organicPanel();return}
 if(key==='研究'){research();return}
 if(key==='恒星炉'){furnace(target);return}
 if(key==='设备'){equipment(target);return}
 if(key==='批量投放'){
  if(!g.levels.batch){equipment('batch');return}
  batch=Object.fromEntries(g.open.map(s=>[s,0]));showBatch();return
 }
 if(key==='成就'){
  setPanel('成就　'+g.medals.length+' / '+achievements.length,achievements.map(([name,desc,ok,value],i)=>{
   const got=g.medals.includes(i);return item((got?'✦　':'◇　')+name,got?desc:i<5?'尚未达成':'隐藏成就',got?'<span class="ol-lit">'+(ok(g)?'已达成':'旧版已达成')+'</span>':'<span>+'+value+' ⚡</span>')
  }).join(''));return
 }
 if(key==='存档与规则')settings();
}
function missionCards(){
 const claimed=Array.isArray(g.quests)?g.quests:[];
 const body=hintLine('已完成 '+claimed.length+' / '+missions.length+' 项委托。首次达成后自动领取能量。')+
  missions.slice().sort((a,b)=>Number(claimed.includes(a.id))-Number(claimed.includes(b.id))).map(m=>{
   const done=claimed.includes(m.id),value=done?m.target:Math.min(m.target,m.progress(g)),pct=Math.floor(value/m.target*100);
   const status=m.id==='preview-end'?'金色 '+Math.min(100,stars(g).length)+' / 100　反应 '+Math.min(60,g.rx.length)+' / 60':value+' / '+m.target;
   return '<section class="research-card '+(done?'done':'')+'"><div class="research-top"><b>'+(done?'✦　':'◇　')+m.name+'</b><span>+'+m.bonus+' ⚡</span></div><small>'+m.desc+'</small><div class="research-track"><i style="width:'+pct+'%"></i></div><div class="research-progress">'+(done?'已领取':status)+'<em>'+pct+'%</em></div></section>'
  }).join('');
 return body;
}
function furnace(target){
 const stage=isSecond(g)?'金属时代':baseCount(g)<3?'初生恒星':baseCount(g)===3?'氦燃烧与碳燃烧':'大质量恒星';
 const body=Object.keys(elements).filter(s=>!['H','O'].includes(s)&&(isSecond(g)||!isMetal(s))).map(s=>{
  const on=g.open.includes(s),a=elements[s],ready=eligible(g,s);
  return '<section class="'+(target===s?'focusrow':'')+'">'+item('<b style="color:'+atoms[s][2]+'">'+s+'</b>　'+a[1],a[8],on?'<span class="ol-lit">已点亮</span>':!ready?'<span>需 '+needed(s)+' 种元素</span>':action('生成　'+cost(s)+' ⚡','data-star="'+s+'"',cost(s)>g.energy))+'</section>'
 }).join('');
 setPanel('恒星炉', '<div class="stellar"><div class="sun"></div><div>'+stage+'<br><small>已点亮 '+g.open.length+' / '+(isSecond(g)?16:8)+' 种元素</small></div>'+energyLabel()+'</div>'+hintLine('氢和氧来自初始星尘。第一章点亮 3 种元素开放碳和钠，4 种开放硫和磷。第二章金属单独计数，开启后可在这里解锁。')+body+(isSecond(g)?'':action('进入第二章 · 金属时代','data-lab="start"')));
 if(target)q('.focusrow')?.scrollIntoView({block:'nearest'});
}
function equipment(target){
 setPanel('设备',hintLine(energyLabel()+'　设备可按原价退回。倍率和批量投放各自生效。')+Object.entries(gear).map(([k,[name,costs,label]])=>{
  const n=g.levels[k],full=n===costs.length;
  const capBlocked=k==='cap'&&n>0&&Math.max(board.a.length,countAtoms(inputs))>caps[n-1];
  const next=!full&&['cap','rate','batch'].includes(k)?' → '+label(n+1):'';
  return '<section class="'+(target===k?'focusrow':'')+'">'+item(name,label(n)+next+(capBlocked?' · 退回前请先清空实验台和反应器':''),
    '<div class="gear-buttons">'+(n?action('退回','data-down="'+k+'"',capBlocked):'')+(full?'<span class="ol-lit">已满级</span>':action((n||k==='cap'||k==='rate'?'升级':'解锁')+' '+costs[n]+' ⚡','data-up="'+k+'"',costs[n]>g.energy))+'</div>')+'</section>';
 }).join(''));
 if(target)q('.focusrow')?.scrollIntoView({block:'nearest'});
}
function changeGear(key,dir){
 if(key==='cap'&&dir<0&&Math.max(board.a.length,countAtoms(inputs))>caps[g.levels.cap-1])return;
 if(!upgrade(g,key,dir))return;
 if(dir<0){
  past=past.filter(b=>b.a.length<=maxAtoms(g));
  cond=cond.filter(c=>g.levels[conditions[c]]);
 }
 const old=details.scrollTop;
 const tasks=claimMissions(g);
 save();refresh();equipment();details.scrollTop=old;
 if(tasks.length){panelNote('已领取委托奖励 · '+tasks.join('、'));burst()}
}
function showBatch(){
 const max=Math.min(batchSizes[g.levels.batch],maxAtoms(g)-board.a.length);
 const total=Object.values(batch).reduce((n,v)=>n+v,0);
 setPanel('批量投放',hintLine('本批 '+total+' / '+max+'　·　不叠加点击倍率')+g.open.map(s=>item('<b style="color:'+atoms[s][2]+'">'+s+'</b>　'+atoms[s][0],'','<div class="gear-buttons">'+action('−','data-minus="'+s+'" aria-label="减少'+s+'"',!batch[s])+'<strong>'+batch[s]+'</strong>'+action('＋','data-plus="'+s+'" aria-label="增加'+s+'"',total>=max)+'</div>')).join('')+'<div class="panel-actions">'+action('确认投放 '+total+' 个原子','data-pour',!total)+'</div>');
}
function chooseIsomer(choices){
 setPanel('选择连接结构','<div class="isomers">'+choices.map((m,i)=>'<button data-structure="'+m.id+'"><canvas width="500" height="320"></canvas>结构 '+(i+1)+'</button>').join('')+'</div>');
 all('[data-structure] canvas').forEach((c,i)=>sketch(c,choices[i]));
}
// 拓展只显示已发现条目。研究方向和计数不依赖搜索词，避免通过检索猜出未收录配方。
function metalGuide(){
 return '<section class="metal-guide" hidden><div><select aria-label="按金属化合物类别筛选" id="metal-family">'+
  '<option value="">全部类别</option>'+metalFamilies.map(([name])=>'<option>'+name+'</option>').join('')+
  '</select><b></b></div><p></p></section>';
}
function filterCollection(){
 const guide=q('.metal-guide'),extra=bookFilter==='金属拓展';
 if(guide){
  guide.hidden=!extra;
  if(extra){
   const group=metalExtra.list.filter(m=>!bookFamily||m.family===bookFamily);
   q('.metal-guide b').textContent='已发现 '+group.filter(m=>known(g,m.id)).length+' / '+group.length;
   q('.metal-guide p').textContent=metalFamilies.find(([name])=>name===bookFamily)?.[1]||'选择一类查看实验线索。拓展不影响两章通关，只列出已发现的物质。';
  }
 }
 const term=normalizeTerm(bookQuery);
 let hits=0;
 for(const el of all('.collection > *')){
  const id=el.dataset.entry;
  if(!id){el.hidden=!!term||bookFilter!=='全部';continue}
  const show=extra?DB[id].family&&(!bookFamily||DB[id].family===bookFamily):bookFilter==='第三章'?chapterThree.list.includes(DB[id]):bookFilter==='第二章'?chapterTwo.list.includes(DB[id]):bookFilter==='第一章'?chapterOne.list.includes(DB[id]):bookFilter==='待制备'?!g.prepared[id]&&needsPreparation(id):
    bookFilter==='待构建'?!g.made[id]:bookFilter==='金色'?mastered(g,id):true;
  el.hidden=!show||!searchable(DB[id],term);
  if(!el.hidden)hits++;
 }
 q('.empty-book').hidden=hits>0||(!term&&bookFilter==='全部');
}
function book(){
 const tabs=['物质','元素','反应','自由发现'];
 let body='<div class="chips book-tabs">'+tabs.map(t=>action(t,'data-tab="'+t+'" aria-pressed="'+(t===bookTab)+'"')).join('')+'</div>';
 if(bookTab==='物质'){
  body+=hintLine(chapterLines())+
    '<div class="book-search"><input type="search" id="book-query" aria-label="搜索已发现物质" placeholder="已发现物质的名称或化学式"><select id="book-filter" aria-label="按完成度筛选">'+['全部','已发现','待制备','待构建','金色','第一章',...(isSecond(g)?['第二章','金属拓展']:[]),...(organicOpen(g)?['第三章']:[])].map(k=>'<option>'+k+'</option>').join('')+'</select></div>'+(isSecond(g)?metalGuide():'')+'<div class="collection">';
  body+=availableItems(g).map(m=>known(g,m.id)?'<button data-entry="'+m.id+'" class="'+(mastered(g,m.id)?'gold':'')+'"><b>'+formula(m.id)+'</b><small>'+m.name+'</small><em>'+(mastered(g,m.id)?'✦ 100%':'50%')+'</em></button>':'<div aria-label="尚未发现">?</div>').join('')+'</div>';
  body+='<div class="empty-book" hidden>当前筛选下没有已发现的物质</div>';
 }else if(bookTab==='元素'){
  body+=hintLine('已点亮 '+g.open.length+' / '+(isSecond(g)?16:8)+'　·　完整周期表 118 格');
  body+=g.open.map(s=>{
   const e=elements[s];
   return item('<b style="color:'+atoms[s][2]+'">'+e[0]+'　'+s+'　'+e[1]+'</b>　'+e[2],'电子层排布 '+e[4]+'　·　常见氧化态 '+e[5]+'<br>相关物质 '+discovered(g).filter(m=>m.a.includes(s)).length+' 种','<span>原子量 '+e[3]+'</span>');
  }).join('');
 }else if(bookTab==='自由发现'){
  body+=freeLibrary();
 }else{
  body+=hintLine(chapterLines());
  body+=g.rx.slice().reverse().map(i=>{const r=reactions[i];return item(equation(r),(r.conditions.join(' · ')||'常规条件')+'<br>'+r.observation,action('再做一次','data-replay="'+i+'"'))}).join('');
 }
 setPanel('图鉴',body);
 if(bookTab==='自由发现')drawFreeCards();
 if(bookTab==='物质'){
  const search=q('#book-query'),f=q('#book-filter');
  search.value=bookQuery;f.value=bookFilter;
  const family=q('#metal-family');
  if(family){family.value=bookFamily;family.onchange=()=>{bookFamily=family.value;filterCollection();details.scrollTop=0}}
  search.oninput=f.onchange=()=>{bookQuery=search.value;bookFilter=f.value;filterCollection();details.scrollTop=0};
  filterCollection();
 }
}
function relatedExperiments(id){
 const matches=g.rx.filter(i=>reactions[i].inputs.includes(id)||reactions[i].outputs.includes(id));
 if(!matches.length)return '';
 return '<details class="related"><summary>已记录的相关反应 · '+matches.length+'</summary>'+
  matches.reverse().map(i=>{
   const r=reactions[i];
   return item(equation(r),(r.inputs.includes(id)?'作为原料':'作为产物')+' · '+(r.conditions.join(' · ')||'常规条件'),action('再做一次','data-replay="'+i+'"'));
  }).join('')+'</details>';
}
function entry(id,restore=false){
 const m=DB[id],stamp=key=>g[key][id]?'已完成 · '+new Date(g[key][id]).toLocaleDateString('zh-CN'):'未完成';
 selectedID=id;if(!restore)scrollStamp=details.scrollTop;
 const molar=m.metal?'相对原子质量':m.ionic?'相对式量':'相对分子质量';
 setPanel(m.name+'　'+formula(id),'<canvas class="sketch" width="580" height="275"></canvas>'+hintLine((m.family?'<b>金属拓展 · '+m.family+'</b><br>':'')+m.note)+item(molar,'',m.mass)+item('结构发现','',stamp('made'))+item('实验制备','',g.prepared[id]||needsPreparation(id)?stamp('prepared'):'本章不要求')+item('完成度','','<span class="ol-lit">'+(mastered(g,id)?'✦ 100%':'50%')+'</span>')+'<div class="panel-actions">'+action('返回图鉴','data-back')+action(reacting()?'加入反应器':'在实验台查看','data-load')+compareEntry(m,id)+(organicSeeds.includes(id)?orgButton('sample','试试有机转化',id):'')+'</div>'+relatedExperiments(id));
 sketch(q('.sketch'),m);
}
function settings(){
 setPanel('存档与规则','<div class="panel-actions">'+action('导出进度','data-export')+action('导入进度','data-import')+action('重新开始','data-restart')+'</div><input hidden id="file-read" type="file" accept=".json,application/json">'+
 hintLine('游戏进度自动保存在当前浏览器。临时摆放的原子、未提交的反应和撤销记录不随存档转移。更换浏览器或移动文件前，请导出进度。')+
 item('自动合成','点元素投放原子，确认后匹配整个实验台。遇到同分异构体时可以选择连接结构。','')+
 item('手动构建','在 2D 中选择键型，再依次点击两个原子。重复同一操作可断键。离子配对从金属原子或铵根的氮连向负离子。拖动原子可以调整位置。在 3D 中拖动可旋转模型。','')+
 item('自由发现','手动连好含碳骨架，点「补氢」再验证。优先识别正式图鉴，其他符合常见价键的 C、H、O、N、Cl 结构可在「图鉴 → 自由发现」回看，收集到同一分子式的不同结构后可并排对照。独立记录，不计能量和通关进度。','')+
 item('化学反应','每点一次物质加入一份，点已加入物质可减少一份。按最简整数比配料并选择条件。未选条件代表常规条件。','')+
 item('研究','反应接力中只能用本关库存。达到目标得一星，在目标步数内再得一星，同时无失误、无撤回得第三星。星数可以解锁星空背景。临时库存不随存档转移。','')+
 item('金属拓展','开启第二章后，从「金属时代」或图鉴筛选进入。按类别查看实验线索。在图鉴卡片下方可回放做过的相关反应。拓展单独统计，不影响原章节通关。','')+
 item('未知溶液','开启金属时代后，选择「未知溶液」。点击表中加号检验试样，按证据给每瓶贴标签。六关独立记录最少检验次数，刷新会重排未完成的试样。','')+
 item('有机世界','合成路线、异构辨认和自由转化可直接使用试样。试样不消耗能量，也不授予物质卡。解锁碳后可在实验台正式制备，集齐第三章金卡、反应并完成两组挑战即可通关。','')+
 item('能量与收集','首次构建和首次制备各得 10 能量点，新反应另得 5 点。成就自动发放奖励。无制备路线的物质完成构建即为金色。','')+
 item('章节进度',chapterLines()+'<br>第二章点击「金属时代」开启。试样可自由观察，正式制备需要在化学反应中完成。其余周期表格保留给后续章节。倍率最高 ×5，批量最多 64，实验台最多 100 个原子。','')+
 item('模型边界','3D 为简化球棍示意。离子配对用虚线表示，部分晶体仅展示化学式单位。核合成按游戏进度简化，能量点为游戏奖励。反应只用于知识探索，不可作为实际实验步骤。',''));
 q('#file-read').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>1000000)throw Error();
   const data=JSON.parse(await file.text());if(!validSave(data))throw Error();
   confirmChange(data,'导入将替换当前的本机进度。');
  }catch{panelNote('无法读取该存档，请选择本游戏导出的 JSON 文件。')}
 };
}
function confirmChange(data,msg){
 setPanel('确认替换',hintLine(msg)+'<div class="panel-actions">'+action('取消','data-cancel')+action('确认替换','data-confirm')+'</div>');
 q('[data-confirm]').onclick=()=>{
  g=data;const tasks=claimMissions(g);resetResearch();resetObservatory();resetOrganic();board=empty();board.a=['H'];inputs=[];cond=[];outcome=null;past=[];tableStamp='';focusBoard();closePanel();save();refresh();tell(tasks.length?'进度已更新 · 补发 '+tasks.length+' 项委托奖励':'进度已更新');
 };
}
function exportSave(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='元素起源-进度-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
details.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if('metalBook' in d){bookTab='物质';bookQuery='';bookFilter='金属拓展';bookFamily='';book();return}
 if(d.compare!==undefined){openComparison(d);return}
 if(d.org!==undefined){organicClick(d);return}
 if(d.free!==undefined){freeClick(d);return}
 if(d.lab!==undefined){labClick(d);return}
 if(d.assay!==undefined){assayClick(d);return}
 if(d.research!==undefined){researchClick(d);return}
 if(d.star){
  const before=g.energy;
  if(unlock(g,d.star)){closePanel();commit('恒星炉 · '+elements[d.star][1]+'已点亮',before,true)}
 }else if(d.up||d.down)changeGear(d.up||d.down,d.up?1:-1);
 else if(d.plus||d.minus){
  const t=details.scrollTop;batch[d.plus||d.minus]+=d.plus?1:-1;showBatch();details.scrollTop=t;
 }else if('pour' in d){const a=g.open.flatMap(s=>Array(batch[s]).fill(s));closePanel();add(a)}
 else if(d.structure){closePanel();discover(d.structure)}
 else if(d.tab){bookTab=d.tab;book()}
 else if(d.entry)entry(d.entry);
 else if('back' in d){book();details.scrollTop=scrollStamp}
 else if('load' in d)recall(selectedID);
 else if(d.replay!==undefined){
  const r=reactions[Number(d.replay)];
  if(countAtoms(r.inputs)>maxAtoms(g)||r.conditions.some(c=>!g.levels[conditions[c]])){panelNote('实验台容量或设备不足');return}
  inputs=r.inputs.slice();cond=r.conditions.slice();outcome=null;closePanel();modeTo('react');
 }else if('export' in d)exportSave();
 else if('import' in d)q('#file-read').click();
 else if('restart' in d)confirmChange(fresh(),'这将清除当前进度。需要保留记录时请先导出。');
 else if('cancel' in d)settings();
};
