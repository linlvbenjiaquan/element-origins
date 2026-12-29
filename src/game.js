const root=document.getElementById('origins-lab');
const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
const frame=q('.ol-frame'),grid=q('.ol-grid'),quick=q('.ol-quick'),fold=q('.ol-fold'),mult=q('.ol-mult'),scene=q('.ol-scene'),sky=q('.ol-sky'),mol=q('.ol-mol'),toast=q('.ol-toast'),overlay=q('.ol-overlay');
const SAVE='origins.lab.chapter1.v1';
const empty=()=>({a:[],bonds:[],id:null,pos:null});
let g=fresh(),board=empty(),past=[],picked=-1,bondType=1,inputs=[],cond=[],outcome=null;
let yaw=.32,pitch=-.18,notice,focusBack,saved=false,tableStamp='',scrollStamp='';
const opt=()=>g.settings;
const reacting=()=>opt().mode==='react';
const hand=()=>opt().mode==='hand';
const occupancy=()=>reacting()?countAtoms(inputs):board.a.length;
function save(){
 try{localStorage.setItem(SAVE,JSON.stringify(g));saved=true}catch{saved=false}
 q('#saved').textContent=saved?'进度已保存在本机':'本机存档不可用，请导出';
}
function tell(msg,ok=false,ms=2450){
 clearTimeout(notice);toast.hidden=false;toast.classList.toggle('reward',ok);toast.textContent=msg;
 notice=setTimeout(()=>toast.hidden=true,ms);
}
function commit(msg,before,celebrate=false){
 const earned=medals(g),tasks=claimMissions(g),amount=g.energy-before,win=earned.some(t=>t.endsWith('章完成'));
 if(amount>0)msg+='　+'+amount+' ⚡';
 if(earned.length)msg+='　✦ '+earned.join(' · ');
 if(tasks.length)msg+='　◎ '+tasks.join(' · ');
 save();refresh();tell(msg,celebrate||amount>0,win?7500:earned.length?3950:2450);
 if(celebrate||amount>0)burst();
}
function checkpoint(){
 past.push(structuredClone(board));if(past.length>50)past.shift();
}
function focusBoard(){picked=-1;yaw=.32;pitch=-.18;}
function clearBench(){
 if(reacting()){inputs=[];outcome=null;cond=[]}
 else if(board.a.length){checkpoint();board=empty();focusBoard()}
 toast.hidden=true;refresh();
}
function undo(){
 if(reacting()){inputs.pop();outcome=null}
 else if(past.length){board=past.pop();focusBoard()}
 toast.hidden=true;refresh();
}
function add(symbols){
 if(reacting()||!symbols.length||symbols.some(s=>!g.open.includes(s)))return;
 if(board.a.length+symbols.length>maxAtoms(g)){tell('原子容量不足，剩余 '+(maxAtoms(g)-board.a.length)+' 个位置');return}
 checkpoint();focusBoard();toast.hidden=true;
 // 保持手工整理好的布局，新原子优先落在远离已有原子的位置。
 const keep=hand()&&opt().view===2&&area&&(board.pos||board.bonds.length);
 board.pos=keep?extendLayout(symbols.length):null;
 board.a.push(...symbols);board.id=null;delete board.flat;
 refresh();pulseAtoms(symbols.length);
}
function addOne(s){add(Array(opt().rate).fill(s))}
function removeAtom(){
 if(picked<0)return;
 checkpoint();const i=picked;
 if(board.id&&!board.pos)board.flat=DB[board.id].flat.map(p=>p.slice());
 board.a.splice(i,1);board.id=null;board.pos?.splice(i,1);board.flat?.splice(i,1);
 board.bonds=board.bonds.filter(([x,y])=>x!==i&&y!==i).map(([x,y,k])=>[x-(x>i),y-(y>i),k]);
 picked=-1;refresh();
}
function pick(i){
 if(!hand()||opt().view!==2)return;
 if(i===picked||i<0){picked=-1;refresh();return}
 if(picked===-1){picked=i;refresh();return}
 const u=picked,v=i;
 const idx=board.bonds.findIndex(([a,b])=>a===u&&b===v||a===v&&b===u);
 if(idx>=0&&board.bonds[idx][2]===bondType){checkpoint();board.bonds.splice(idx,1)}
 else{
  if(bondType===4&&![board.a[u],board.a[v]].some(s=>s==='Na'||s==='N'||isMetal(s))){tell('离子配对以金属或铵根的氮为连接点');picked=-1;refresh();return}
  checkpoint();if(idx>=0)board.bonds.splice(idx,1);board.bonds.push([u,v,bondType]);
 }
 if(board.id&&!board.pos)board.flat=DB[board.id].flat.map(p=>p.slice());
 picked=-1;board.id=null;board.edited=true;refresh();
}
function displayModel(id){
 const m=DB[id];
 board={id,a:m.a.slice(),bonds:m.bonds.map(b=>[...b]),pos:null};focusBoard();
}
function discover(id){
 const before=g.energy;checkpoint();
 const added=record(g,'made',[id],hand()&&board.edited);displayModel(id);
 commit((added.length?'结构发现 · ':'已记录 · ')+DB[id].name,before,added.length);
}
function combine(){
 if(reacting()){runReaction();return}
 if(!board.a.length){tell('实验台为空');return}
 const sig=signature(board.a);
 const choices=items.filter(m=>m.sig===sig&&(!hand()||matches(board.a,board.bonds,m)));
 if(!choices.length){
  if(hand()&&board.a.includes('C'))checkFree();
  else tell(hand()?'当前连接方式未匹配已收录结构':'未匹配到图鉴，可在手动构建中探索含碳结构');
  return;
 }
 if(choices.length>1){chooseIsomer(choices);return}
 discover(choices[0].id);
}
function recall(id){
 if(!known(g,id))return;
 const m=DB[id];
 if(m.a.length>maxAtoms(g)){panelNote('容量不足，需要 '+m.a.length+' 个位置');return}
 closePanel();if(reacting()){addReagent(id);return}
 checkpoint();displayModel(id);refresh();
}
function addReagent(id){
 if(!known(g,id))return;
 if(countAtoms(inputs)+DB[id].a.length>maxAtoms(g)){tell('反应物超出实验台容量');return}
 outcome=null;inputs.push(id);refresh();
}
function runReaction(){
 if(outcome!==null){clearBench();return}
 if(!inputs.length){tell('反应器内没有物质');return}
 const i=matchReaction(inputs,cond);
 if(i<0){tell('未匹配到本章反应');return}
 const before=g.energy,r=completeReaction(g,i);if(!r){tell('当前设备无法完成反应');return}
 outcome=i;commit(r.first?'新反应'+(r.added.length?' · 制备 '+r.added.map(k=>DB[k].name).join('、'):''):'已记录的反应',before,r.first);
}
function modeTo(mode){
 toast.hidden=true;opt().mode=mode;picked=-1;if(hand())opt().view=2;
 save();refresh();
}
function makeTable(){
 let z=0;const entries=[];
 periods.forEach((list,k)=>list.split(' ').forEach((s,j)=>{
  z++;let col=j+1,row=k+1;
  if(k===0&&j===1)col=18;
  if((k===1||k===2)&&j>1)col+=10;
  if(k>=5&&j>=2){if(j<=16){row=k+4;col=j+2}else col=j-13}
  const unlocked=g.open.includes(s),avail=!!elements[s];
  let node=document.createElement(avail?'button':'span');
  node.style.setProperty('--r',row);node.style.setProperty('--c',col);
  node.className='ol-el '+(unlocked?'live':avail?'locked':'off');node.textContent=s;
  if(avail){
   node.style.setProperty('--t',atoms[s][2]);
   node.title=elements[s][1]+' · '+(unlocked?'投放':cost(s)+' ⚡');node.setAttribute('aria-label',unlocked?'投放'+atoms[s][0]+'原子 '+s:'解锁'+atoms[s][0]);
   node.onclick=()=>unlocked?addOne(s):isMetal(s)&&!isSecond(g)?openPanel('金属时代'):openPanel('恒星炉',s);
   if(isMetal(s)&&!isSecond(g))node.title=elements[s][1]+' · 开启金属时代';
   if(!unlocked&&eligible(g,s)&&g.energy>=cost(s))node.classList.add('ready');
  }else node.title=s+' · 后续章节';
  entries.push(node);
 }));
 grid.replaceChildren(...entries);
 grid.insertAdjacentHTML('beforeend','<span class="ol-el ol-fgroup" style="--r:6;--c:3">57–71</span><span class="ol-el ol-fgroup" style="--r:7;--c:3">89–103</span><div class="ol-gkey"><span><i></i>已解锁</span><span><i></i>本章可解锁</span><span><i></i>后续章节</span></div>');
 quick.replaceChildren();
 const sorted=g.open.slice().sort((a,b)=>elements[a][0]-elements[b][0]);
 quick.style.setProperty('--slots',sorted.length);quick.style.setProperty('--row',Math.min(4,sorted.length));
 quick.classList.toggle('many',sorted.length>8);
 for(const s of sorted){
  const t=document.createElement('button');t.className='ol-el live';t.style.setProperty('--t',atoms[s][2]);t.setAttribute('aria-label','投放'+atoms[s][0]+'原子 '+s);
  t.innerHTML=s+'<small>'+atoms[s][0]+'</small><i>'+elements[s][0]+'</i>';t.onclick=()=>addOne(s);quick.append(t);
 }
 q('.ol-heading span').textContent=sorted.length+' / 118';
}
// 只过滤已获得的名称。普通数字和化学式下标可混用，未解锁条目不参与搜索。
function normalizeTerm(t){
 return t.trim().toLowerCase().replace(/\s+/g,'').replace(/[.⋅•]/g,'·').replace(/[₀-₉]/g,d=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d)));
}
const aliases={P4:'四磷 黄磷',S8:'八硫 硫磺 环状硫',HClO4:'过氯酸',P4O10:'五氧化二磷 P2O5',P4O6:'三氧化二磷 P2O3',NH3:'氨气',NaHCO3:'小苏打',C3H7OH:'正丙醇',C4H10:'丁烷',C3H8O3:'丙三醇',CH3COOH:'醋酸',CHCl3:'氯仿',NCl3:'三氯胺',NH2Cl:'氯胺',HNO2:'HONO',CH3COONH4:'醋酸铵'};
function searchable(m,term){
 return !term||[m.name,m.formula,m.id,m.short,m.alias,aliases[m.id]].some(v=>v&&normalizeTerm(v).includes(term));
}
function filterShelf(){
 const term=normalizeTerm(q('#shelf-query').value);
 let hits=0;
 for(const button of all('.react-shelf [data-add]')){
  button.hidden=!searchable(DB[button.dataset.add],term);
  if(!button.hidden)hits++;
 }
 q('#no-reagent').hidden=hits>0;
 q('#no-reagent').textContent=term?'已发现物质中没有匹配项':'暂无已发现物质';
}
function renderReactor(){
 const shelf=q('.react-shelf'),reactor=q('.reactor'),locked=Object.keys(conditions).filter(c=>!g.levels[conditions[c]]);
 const available=discovered(g);
 const mark=(isSecond(g)?'2:':'1:')+available.map(m=>m.id).join('.');
 if(shelf.dataset.inventory!==mark){
  shelf.dataset.inventory=mark;
  shelf.innerHTML='<div class="shelf-title">物质库　'+available.length+' / '+(isSecond(g)?items.length:chapterOne.list.length)+'<input type="search" id="shelf-query" placeholder="名称或化学式" aria-label="搜索反应物"></div><div class="chips">'+available.map(m=>'<button data-add="'+m.id+'" title="'+m.name+'">'+displayID(m.id)+'</button>').join('')+'<span id="no-reagent"></span></div>';
  q('#shelf-query').oninput=()=>{filterShelf();shelf.scrollTop=0};
  filterShelf();
 }
 if(outcome!==null){
  const r=reactions[outcome];
  reactor.innerHTML='<div class="reaction-result"><small>反应记录　'+(r.conditions.join(' · ')||'常规条件')+'</small><strong>'+equation(r)+'</strong><p>'+r.observation+'</p><div class="chips">'+(r.trial?'<button data-watch="'+r.trial.id+'">观察现象</button>':'')+[...new Set(r.outputs)].map(id=>'<button data-product="'+id+'">'+DB[id].name+' · 查看结构</button>').join('')+'</div></div>';return;
 }
 const mix=[...new Set(inputs)].map(id=>'<button data-sub="'+id+'">'+composition(inputs.filter(x=>x===id))+'　−</button>').join('');
 reactor.innerHTML='<div class="react-content"><small>反应物</small><div class="chips mix">'+(mix||'<span>从物质库添加反应物</span>')+'</div><small>反应条件</small><div class="chips conditions">'+Object.keys(conditions).map(c=>'<button data-condition="'+c+'" aria-pressed="'+cond.includes(c)+'" class="'+(locked.includes(c)?'need':'')+'">'+(locked.includes(c)?'＋':'')+c+'</button>').join('')+'</div></div>';
}
function refresh(){
 const o=opt(),rx=reacting(),open=o.expanded&&!rx,cap=maxAtoms(g),n=occupancy(),m=DB[board.id];
 sky.style.filter=skies[o.sky||0].filter;
 frame.classList.toggle('ol-open',open);frame.classList.toggle('reaction',rx);frame.classList.toggle('manual',hand()&&o.view===2);
 q('.ol-drawer').hidden=rx;q('.react-shelf').hidden=!rx;q('.reactor').hidden=!rx;mol.hidden=rx;
 q('.ol-switch').hidden=rx;grid.hidden=!open;fold.setAttribute('aria-expanded',String(open));q('.ol-fold span').textContent=open?'收起周期表':'展开周期表';
 if(rx)renderReactor();
 const stamp=g.open.join()+':'+g.energy;
 if(stamp!==tableStamp){makeTable();tableStamp=stamp}
 mult.textContent='×'+o.rate;mult.setAttribute('aria-label','投放倍率 '+o.rate+' 倍');mult.title='点击切换倍率';
 q('.ol-energy span').textContent=g.energy.toLocaleString('zh-CN');
 q('.core').classList.toggle('active',Object.keys(elements).some(k=>eligible(g,k)&&g.energy>=cost(k)));
 q('.ol-count').textContent=n+' / '+cap;q('.ol-undo').disabled=rx?!inputs.length:!past.length;
 q('.clear').disabled=rx?!inputs.length&&!cond.length:!board.a.length;
 const meter=q('.ol-meter'),size=Math.min(cap,24);meter.style.gridTemplateColumns='repeat('+size+',1fr)';
 meter.innerHTML=Array.from({length:size},(_,i)=>'<b class="'+(i<Math.round(n*size/cap)?'on':'')+'"></b>').join('');
 q('.go').textContent=rx?(outcome===null?'开始反应':'新实验'):hand()?'验证结构':'确认合成';
 q('.ol-formula').textContent=rx?(outcome===null?'反应器':'反应完成'):m?formula(m.id):n===0?'—':counts(board.a);
 const crystalView=m&&o.view===3&&['NaCl','NaH'].includes(m.id);
 q('.ol-caption').textContent=rx?(outcome===null?'已加入 '+inputs.length+' 份物质':'已记录'):m?m.name+(crystalView?' · 晶格局部':'')+(mastered(g,m.id)?'　✦':''):n===1?elements[board.a[0]][1]+'原子':n?(board.bonds.length?'已连接 '+board.bonds.length+' 条键':'游离原子'):'实验台';
 q('#progress').textContent=(isSecond(g)?'全部':'第一章')+'　物质 '+discovered(g).length+' / '+(isSecond(g)?items.length:chapterOne.list.length)+'　反应 '+g.rx.length+' / '+(isSecond(g)?reactions.length:chapterOne.rx);
 all('[data-view]').forEach(t=>t.setAttribute('aria-pressed',String(Number(t.dataset.view)===o.view)));
 all('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.mode===o.mode)));
 q('.bonds').hidden=!hand()||o.view!==2;
 all('[data-bond]').forEach(t=>t.setAttribute('aria-pressed',String(Number(t.dataset.bond)===bondType)));
 q('.delete-atom').disabled=picked<0;
 if(hand()&&o.view===2){
  const skeleton=inspectSkeleton(board),btn=q('.add-h');
  const strip=!skeleton.error&&!skeleton.missing&&board.a.includes('H');
  btn.textContent=strip?'去氢':'补氢';
  btn.title=strip?'移除末端氢，继续编辑骨架。可撤销':'为含碳骨架自动补足氢原子';
  if(!m&&!skeleton.error){
   q('.ol-caption').textContent=skeleton.missing?'还可补 '+skeleton.missing+' 个氢':'价键已满足 · 可验证';
  }
  if(picked>=0&&board.a.includes('C')&&Object.hasOwn(freeValence,board.a[picked])){
   const used=board.bonds.reduce((n,[u,v,k])=>n+((u===picked||v===picked)&&k<4?k:0),0);
   q('.ol-caption').textContent=elements[board.a[picked]][1]+' · 键级总和 '+used+' / '+freeValence[board.a[picked]];
  }
 }
 mol.dataset.d=o.view;mol.setAttribute('aria-label',(m?m.name+'，':'')+o.view+'D 模型，'+n+' 个原子');
 redraw();
}
function counts(a){
 const order=[...new Set(a)].sort((x,y)=>['C','H','N','Na','P','S','O','Cl'].indexOf(x)-['C','H','N','Na','P','S','O','Cl'].indexOf(y));
 if(order.length>4)return a.length+' 个原子';
 return order.map(s=>{const n=a.filter(k=>k===s).length;return s+(n>1?subs(String(n)):'')}).join('');
}
function start(){
 let invalid=false;
 try{const raw=localStorage.getItem(SAVE);if(raw){const data=JSON.parse(raw);if(validSave(data))g=data;else invalid=true}}catch{invalid=true}
 const restoredMissions=claimMissions(g);
 board.a=['H'];
 q('.ol-drawer').insertAdjacentHTML('afterend','<div class="react-shelf" hidden></div>');
 q('.bonds').innerHTML=['单键','双键','三键','离子配对'].map((s,i)=>'<button data-bond="'+(i+1)+'">'+s+'</button>').join('')+'<button class="delete-atom">删除原子</button><button class="add-h" title="为含碳骨架自动补足氢原子">补氢</button>';
 q('.add-h').onclick=editHydrogens;
 all('[data-bond]').forEach(t=>t.onclick=()=>{bondType=Number(t.dataset.bond);refresh()});
 q('.delete-atom').onclick=removeAtom;
 q('.clear').onclick=clearBench;q('.ol-undo').onclick=undo;q('.go').onclick=combine;
 all('[data-mode]').forEach(t=>t.onclick=()=>modeTo(t.dataset.mode));
 all('[data-view]').forEach(t=>t.onclick=()=>{opt().view=Number(t.dataset.view);picked=-1;save();refresh()});
 all('[data-panel]').forEach(t=>t.onclick=()=>openPanel(t.dataset.panel));
 q('.ol-close').onclick=closePanel;overlay.onclick=e=>{if(e.target===overlay)closePanel()};
 fold.onclick=()=>{opt().expanded=!opt().expanded;save();refresh()};
 mult.onclick=()=>{if(!g.levels.rate){openPanel('设备','rate');return}opt().rate=opt().rate%(g.levels.rate+1)+1;save();refresh()};
 q('.react-shelf').onclick=e=>{const id=e.target.closest('button')?.dataset.add;if(id)addReagent(id)};
 q('.reactor').onclick=e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.sub){inputs.splice(inputs.indexOf(d.sub),1);refresh()}
  if(d.product){modeTo('auto');recall(d.product)}
  if(d.watch)watchTrial(d.watch);
  if(d.condition){
   const c=d.condition,key=conditions[c];if(!g.levels[key]){openPanel('设备',key);return}
   if(cond.includes(c))cond=cond.filter(v=>v!==c);else cond.push(c);
   refresh();
  }
 };
 document.addEventListener('keydown',e=>{
  if(!overlay.hidden){if(e.key==='Escape')closePanel();return}
  if(e.target.matches('input,select,textarea'))return;
  if(e.key==='Escape'){picked=-1;refresh()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}
  if(e.key==='Delete'&&picked!==-1)removeAtom();
 });
 attachCanvas();refresh();
 if(invalid){q('#saved').textContent='请检查本机存档';tell('未能读取本机存档，可在存档面板导入备份')}
 else {save();if(restoredMissions.length)tell('已补发 '+restoredMissions.length+' 项委托奖励 · 在研究中查看',true,4500)}
 new ResizeObserver(redraw).observe(scene);
}
