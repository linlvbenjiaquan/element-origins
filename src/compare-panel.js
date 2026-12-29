// 面板通过局部变量保留选项，关闭或导入备份后不再引用旧结构。
function compareEntry(m,id,index){
 if(!m.a.includes('C')||!comparisonGroups(g,signature(m.a)).length)return '';
 return action('同分异构对照',id?'data-compare="item"':'data-compare="personal" data-index="'+index+'"');
}
function openComparison({compare:source,index}){
 const quiz=source==='quiz',personal=source==='personal',fromItem=source==='item';
 const id=selectedID,i=Number(index),origin=personal?g.free?.[i]:fromItem?DB[id]:null;
 const scroll=details.scrollTop;
 let groups;
 if(quiz){
  if(!orgQuiz?.won)return;
  groups=[orgQuiz.cards.map(id=>({m:DB[id],id}))];
 }else groups=comparisonGroups(g,origin?signature(origin.a):null);
 if(!groups.length)return;
 const title=t=>t.id?DB[t.id].name:'个人记录 #'+sampleNumber(t.index);
 const start=groups[0].findIndex(t=>quiz?t.id===orgQuiz.stage.answer:fromItem?t.id===id:personal&&t.index===i);
 let group=groups[0],left=Math.max(0,start),right=left===0?1:0;
 let selected=0,rows=[],hideH=false;
 function returnToSource(){
  if(quiz)organicPanel();
  else if(fromItem)entry(id,true);
  else if(personal)freeDetail(i,freeDetailMessage);
  else book();
  details.scrollTop=scroll;
 }
 function column(n,side){
  const t=group[n],info=describeStructure(t.m);
  const tags=info.tags.concat(info.rings?['独立环 ×'+info.rings]:[]);
  const badge=quiz?'独立试样':t.id?'已发现 · 图鉴':'个人记录 · 未经验证';
  const opts=group.map((v,j)=>'<option value="'+j+'" '+(n===j?'selected':'')+'>'+title(v)+'</option>').join('');
  return '<div class="cmp-side"><span>'+side+'　'+badge+'</span><select aria-label="选择结构 '+side+'">'+opts+'</select>'+
   '<canvas width="640" height="374" role="img" aria-label="'+title(t)+'的连接结构"></canvas>'+
   '<div class="free-tags">'+(tags.length?tags:['共价结构']).map(s=>'<span>'+s+'</span>').join('')+'</div></div>';
 }
 function paint(){
  const row=rows[selected],buttons=all('.cmp-rows button');
  for(const [j,b] of buttons.entries())b.setAttribute('aria-pressed',String(j===selected));
  for(const [side,c] of all('.cmp-side canvas').entries()){
   let m=group[side?right:left].m,marks=row?row.hits[side].flat():[];
   if(hideH&&m.a.includes('H')){
    const skeleton=stripHydrogens(m,m.flat);
    const map=m.a.flatMap((s,i)=>s==='H'?[]:[i]);
    marks=marks.map(i=>map.indexOf(i)).filter(i=>i!==-1);
    m=skeleton;
   }
   sketch(c,m,marks);
  }
  q('[data-cmp="hydrogen"]').textContent=hideH?'显示氢原子':'只看骨架';
  q('[data-cmp="hydrogen"]').setAttribute('aria-pressed',String(hideH));
  const summary=q('.cmp-summary');
  if(!row){
   summary.textContent='这两种连接方式不同。当前比较项目没有区分出差别，可以对照原子在环和支链上的位置。';
   return;
  }
  const focus=row.label.includes('相隔')?'按最短路径计数，金圈标出两端。':row.label.includes('邻接')?'金圈标出符合这一整组连键的中心原子。':'金圈标出这类键连接的原子。';
  summary.textContent=row.label+'　A 有 '+row.hits[0].length+' 处，B 有 '+row.hits[1].length+' 处。'+focus+(hideH?'氢已隐藏，计数仍含氢。':'');
 }
 function render(){
  const a=group[left].m,b=group[right].m,info=describeStructure(a);
  rows=structureDiff(a,b);selected=0;
  const picker=groups.length===1?'<b>'+info.formula+'</b>':'<select id="cmp-formula" aria-label="选择分子式">'+
   groups.map((v,i)=>'<option value="'+i+'" '+(v===group?'selected':'')+'>'+describeStructure(v[0].m).formula+' · '+v.length+' 种</option>').join('')+'</select>';
  const list=rows.map(({label,hits},j)=>'<button data-row="'+j+'"><span>'+hits[0].length+'</span>'+label+'<span>'+hits[1].length+'</span></button>').join('');
  const warning=quiz?'只比较本题试样，不授予图鉴卡。':group.some(v=>!v.id)?freeWarning:'仅比较已发现的结构，按连接关系区分，不判断立体异构。';
  setPanel('同分异构对照','<div class="cmp"><div class="cmp-bar">'+picker+'<small>相对分子质量 '+info.mass+'</small></div>'+
   '<div class="cmp-pair">'+column(left,'A')+column(right,'B')+'</div>'+
   '<div class="cmp-bar">'+action(quiz?'返回题目':fromItem?'返回物质卡':personal?'返回记录':'返回自由发现','data-cmp="back"')+
   action('只看骨架','data-cmp="hydrogen"',!a.a.includes('H'))+'</div>'+
   '<div class="cmp-summary" role="status"></div>'+
   (rows.length?'<div class="cmp-head"><span>A</span>点选差异，在图中定位<span>B</span></div><div class="cmp-rows">'+list+'</div>':'')+
   '<div class="cmp-warning">'+warning+'</div></div>');
  const formulas=q('#cmp-formula');
  if(formulas)formulas.onchange=()=>{group=groups[+formulas.value];left=0;right=1;render();q('#cmp-formula').focus({preventScroll:true})};
  all('.cmp-side select').forEach((el,k)=>el.onchange=()=>{
   const next=+el.value;
   if(k===0){if(next===right)right=left;left=next}
   else{if(next===left)left=right;right=next}
   render();all('.cmp-side select')[k].focus({preventScroll:true});
  });
  q('[data-cmp="back"]').onclick=returnToSource;
  q('[data-cmp="hydrogen"]').onclick=()=>{hideH=!hideH;paint()};
  q('.cmp-rows')?.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   selected=+b.dataset.row;paint();
   if(q('.cmp-pair').getBoundingClientRect().top<details.getBoundingClientRect().top)details.scrollTop=0;
  });
  paint();
 }
 render();
}
