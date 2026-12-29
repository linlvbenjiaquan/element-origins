// 同一页面中切换关卡或关闭面板可继续推理，存档只保留各关最佳成绩。
const assayRuns=new Map();
let assayIndex=0;
const vialName=row=>'ABCDEF'[row];
function resetAssays(){assayRuns.clear();assayIndex=0}
function assayArt(note,count){
 if(!note)return `<svg class="assay-art" viewBox="0 0 180 130" aria-hidden="true">
 <defs><linearGradient id="tube-glass"><stop stop-color="#9decff" stop-opacity=".38"/><stop offset=".27" stop-color="#9decff" stop-opacity=".04"/><stop offset="1" stop-color="#9decff" stop-opacity=".29"/></linearGradient></defs>
 <ellipse cx="90" cy="118" rx="77" ry="9" fill="#04111f" opacity=".7"/>
 <path d="M21 52H159V111H21Z" fill="#133450" stroke="#4e819e" stroke-width="4"/>
 ${Array.from({length:count},(_,i)=>`<g transform="translate(${90+(i-(count-1)/2)*Math.min(46,152/count)} 0) scale(${Math.min(1,4/count)} 1)">
 <path d="M-14 19V88a14 14 0 0 0 28 0V19Z" fill="url(#tube-glass)" stroke="#b6e3ef"/>
 <path d="M-12 63q12 5 24 0v25a12 12 0 0 1-24 0Z" fill="#67d7ea" opacity=".32"/>
 <ellipse cy="63" rx="12" ry="2.6" fill="#bfffff" opacity=".7"/>
 <rect x="-16" y="14" width="32" height="7" rx="3" stroke="#dbf5ff" fill="#275875"/>
 <path d="M-9 25V88" stroke="#e8feff" opacity=".5" stroke-width="2"/>
 <path d="M-4 35a4 4 0 1 1 6 3.5Q0 40 0 42M0 46v.3" stroke="#dcfeff" fill="none" stroke-width="2" stroke-linecap="round"/></g>`).join('')}
 <rect x="13" y="71" width="154" height="9" rx="3" fill="#456f90" stroke="#75a5c2"/>
 <rect x="12" y="108" width="156" height="9" rx="3" fill="#365c80" stroke="#709dbc"/></svg>`;
 const {row,tool,result}=note,caption=vialName(row)+' 瓶 · '+assayTools[tool]+' · '+result;
 const color=assayColors[result];
 if(tool==='flame'){
  const glow=color||'#68caff';
  return `<svg class="assay-art" viewBox="0 0 180 130" role="img" aria-label="${caption}">
  <defs><radialGradient id="halo"><stop stop-color="${glow}" stop-opacity=".45"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  <linearGradient id="emission" x2="0" y2="1"><stop stop-color="${glow}" stop-opacity=".5"/><stop offset=".55" stop-color="${glow}"/><stop offset="1" stop-color="#408bff"/></linearGradient></defs>
  <ellipse cx="90" cy="58" rx="80" ry="73" fill="url(#halo)"/>
  <g class="assay-fire"><path d="M90 98C49 87 79 42 88 5C89 29 121 52 107 69Q115 64 117 55Q120 93 90 98Z" fill="url(#emission)"/>
  <path d="M90 97Q66 84 90 44C88 63 116 81 90 97Z" fill="#fff" opacity=".68"/>
  <path d="M79 96L90 73L101 96" fill="#4f99ff"/></g>
  <path d="M72 117H108L100 111V94H80V111Z" fill="#6182a0" stroke="#bfd8ed"/>
  <path d="M87 96V111M69 119H111M78 94H102" stroke="#b5d4e5" stroke-width="3" stroke-linecap="round"/></svg>`;
 }
 // 杯中呈现公共现象，不将真实离子、方程式或颜色细微差别放进 DOM。
 const swap=tool==='Mg';
 return vessel({kind:swap?'swap':'cloud',agent:tool,ion:'Mg',positive:!!color,solid:color},true,caption);
}
function assayReference(stage){
 const rows=stage.ions.map(ion=>'<tr><th scope="row">'+assayLabel(ion)+'</th>'+
  stage.tests.map(tool=>'<td>'+assayResult(tool,ion)+'</td>').join('')+'</tr>').join('');
 let note='每次取独立试样，忽略副反应。';
 if(stage.tests.includes('Mg'))note+='镁片只观察有无金属析出。';
 if(stage.tests.includes('flame'))note+='焰色只区分钠、钾、钙的特征色，蓝色为底焰。';
 return '<details class="assay-ref"><summary>查看检验对照表</summary><table><thead><tr><th>离子</th>'+
  stage.tests.map(t=>'<th>'+assayTools[t]+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table><p>'+note+'</p></details>';
}
function assayGrid(run){
 const {stage,won,possible,notes,labels,hint}=run;
 const rows=labels.map((label,i)=>{
  const name=vialName(i);
  const cells=stage.tests.map(tool=>{
   const note=assayNote(run,i,tool),suggest=hint?.row===i&&hint.tool===tool;
   const dim=!note&&(won||possible.length===1||notes.length===stage.limit);
   const text=note?note.result:'＋',color=assayColors[text];
   const desc=name+' 瓶 · '+assayTools[tool]+(note?' · 回放'+text:' · 检验');
   return `<td><button data-assay="sample" data-row="${i}" data-tool="${tool}" aria-label="${desc}"
    class="${note?'tested':''}${suggest?' suggested':''}${run.last===note&&note?' current':''}"
    ${color?'style="--spot:'+color+'"':''} ${dim?'disabled':''}>${text}</button></td>`;
  }).join('');
  const options=stage.ions.map(id=>'<option value="'+id+'"'+(label===id?' selected':'')+'>'+assayLabel(id)+'</option>').join('');
  return `<tr><th scope="row">${name}</th>${cells}<td><select data-label="${i}" aria-label="${name} 瓶标签" ${won?'disabled':''}>
   <option value="">待定</option>${options}</select></td></tr>`;
 }).join('');
 const candidateNotes='<section class="assay-notes" aria-label="候选离子笔记"><div><b>候选笔记</b><small>只作局内标记，不参与判定。点离子可划掉或恢复。</small></div>'+labels.map((_,row)=>
  '<div class="assay-note-row"><b>'+vialName(row)+' 瓶</b>'+stage.ions.map(ion=>'<button data-assay="mark" data-row="'+row+'" data-ion="'+ion+'" aria-pressed="'+assayMark(run,row,ion)+'">'+assayLabel(ion)+'</button>').join('')+'</div>').join('')+'</section>';
 return `<table class="assay-grid" aria-label="点加号检验，点已有记录免费回放">
  <thead><tr><th>瓶</th>${stage.tests.map(t=>'<th scope="col">'+assayTools[t]+'</th>').join('')}<th>贴标签</th></tr></thead>
  <tbody>${rows}</tbody></table>${candidateNotes}`;
}
function assayReview(run){
 const rows=run.notes.map((n,i)=>{
  const unchanged=n.before===n.after;
  return `<li class="${unchanged?'same':''}"><span>${i+1}. ${vialName(n.row)} 瓶 · ${assayTools[n.tool]} · ${n.result}</span>
   <b>${unchanged?'未排除新可能':n.before+' → '+n.after+' 种'}</b></li>`;
 }).join('');
 return `<details class="assay-review" open><summary>本局复盘 · 可能的排列</summary><ol>${rows}</ol></details>`;
}
function assayMessage(run){
 const {stage,won,hint,possible,notes,labels}=run;
 if(won)return ['全部鉴别正确',notes.length+' 次检验锁定 '+stage.ions.length+' 瓶溶液。'+
  (Object.keys(g.assayBest).length===assayCases.length?'六关全部完成！':'最佳成绩已记录。')];
 if(possible.length===1){
  if(run.conflict){
   const {row,tool,result}=run.conflict;
   return ['标签与记录不符',vialName(row)+' 瓶用'+assayTools[tool]+'检验得到「'+result+'」，而 '+assayLabel(labels[row])+' 应为「'+assayResult(tool,labels[row])+'」。'];
  }
  return ['只剩一种排列',labels.every(Boolean)?'所有瓶子都有标签了，提交鉴定吧。':'证据已足够。用右侧菜单贴上标签，每种离子各用一次。'];
 }
 if(notes.length===stage.limit)return ['检验次数已用完','还有 '+possible.length+' 种排列符合现象。重试时瓶序不变，试试另一种检验。'];
 if(hint)return ['下一步建议','试试 '+vialName(hint.row)+' 瓶的「'+assayTools[hint.tool]+'」，可将范围缩小到最多 '+hint.worst+' 种排列。'];
 if(notes.length)return ['还有 '+possible.length+' 种排列','每瓶只含一种候选阳离子。试试能区分剩余候选的检验，点记录可免费回放。'];
 return ['给无色溶液贴回标签','点表格中的 ＋ 检验一份试样。每种离子各有一瓶，证据唯一后提交。'];
}
function assayPanel(keep=false){
 const stage=assayCases[assayIndex];
 if(!assayRuns.has(stage.id))assayRuns.set(stage.id,newAssay(stage));
 const run=assayRuns.get(stage.id);
 const {last,won,notes,labels,possible}=run,best=g.assayBest||{};
 const left=stage.limit-notes.length,stuck=!left&&possible.length>1;
 const [title,tip]=assayMessage(run);
 const choices=assayCases.map((s,i)=>`<option value="${i}" ${s===stage?'selected':''}>${i+1} · ${s.name}${best[s.id]?' ✓':''}</option>`).join('');
 const focus=document.activeElement,scroll=details.scrollTop,expanded=keep&&q('.assay-ref')?.open;
 const reviewOpen=!keep||q('.assay-review')?.open!==false;
 const controls=won?action('换一组','data-assay="shuffle"')+action(assayIndex===assayCases.length-1?'回到首关':'下一关','data-assay="next"'):
  stuck?action('重试本组','data-assay="retry"'):
  (possible.length>1?action('提示','data-assay="hint"'):'')+action('提交鉴定','data-assay="solve"',possible.length>1||!labels.every(Boolean));
 setPanel('第二章 · 金属时代',labHeader()+`<div class="assay">
  <div class="assay-top"><select aria-label="选择未知溶液关卡" class="assay-stage">${choices}</select>
   <span>完成 ${Object.keys(best).length} / ${assayCases.length}${best[stage.id]?' · 最佳 '+best[stage.id]+' 次':''}</span></div>
  <div class="assay-display">
   <div class="assay-figure">${assayArt(last,stage.ions.length)}</div>
   <div role="status"><small>${last?vialName(last.row)+' 瓶 · '+assayTools[last.tool]+' · '+last.result:'未知溶液　/　'+stage.ions.length+' 瓶'}</small>
    <b>${title}</b><p>${tip}</p></div>
  </div>
  <div class="assay-shelf"><span>${stage.ions.map(assayLabel).join('　')}</span><b>剩余 ${left} / ${stage.limit} 次</b></div>
  ${assayGrid(run)}
  <div class="assay-actions">${controls}</div>
  ${won||stuck?assayReview(run):''}
  ${assayReference(stage)}
 </div>`);
 q('.assay-stage').onchange=e=>{assayIndex=Number(e.target.value);assayPanel();q('.assay-stage').focus({preventScroll:true})};
 for(const field of all('.assay [data-label]'))field.onchange=()=>{
  markAssay(run,Number(field.dataset.label),field.value);run.conflict=null;assayPanel(true);
 };
 if(keep){
  q('.assay-ref').open=expanded;
  if(!reviewOpen&&q('.assay-review'))q('.assay-review').open=false;
  details.scrollTop=scroll;
  const d=focus?.dataset;
  if(d?.label!==undefined)q('[data-label="'+d.label+'"]')?.focus({preventScroll:true});
  if(d?.assay==='sample')q('[data-row="'+d.row+'"][data-tool="'+d.tool+'"]')?.focus({preventScroll:true});
 }
}
function assayClick(d){
 const stage=assayCases[assayIndex],run=assayRuns.get(stage.id);
 if(!run||labTab!=='assay')return;
 if(d.assay==='sample'){
  const note=sampleAssay(run,Number(d.row),d.tool);
  if(!note)return;
  run.last=note;run.hint=null;
 }else if(d.assay==='mark'){
  toggleAssayMark(run,Number(d.row),d.ion);
 }else if(d.assay==='hint')run.hint=assayHint(run);
 else if(d.assay==='solve'){
  if(solveAssay(g,run))save();
  else if(run.possible.length===1&&run.labels.every(Boolean)){
   run.conflict=assayConflict(run);
  }
 }else if(d.assay==='retry')assayRuns.set(stage.id,newAssay(stage,run.order));
 else if(d.assay==='shuffle')assayRuns.set(stage.id,newAssay(stage,null,run.order));
 else if(d.assay==='next')assayIndex=(assayIndex+1)%assayCases.length;
 assayPanel(d.assay==='sample'||d.assay==='hint'||d.assay==='mark');
}
