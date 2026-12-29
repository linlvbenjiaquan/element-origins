// 保存的是可继续编辑的二维连线图，旋转视角与窗口尺寸不参与识别。
function fitDrawing(pts,bonds){
 const lengths=bonds.map(([i,j])=>Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])).sort((a,b)=>a-b);
 const unit=lengths[Math.floor(lengths.length/2)]||1;
 const center=[0,1].map(k=>pts.reduce((n,p)=>n+p[k],0)/pts.length);
 const span=Math.max(...pts.flatMap(p=>[Math.abs(p[0]-center[0]),Math.abs(p[1]-center[1])]));
 const scale=Math.min(1.4/unit,100/(span||1));
 return pts.map(p=>center.map((x,i)=>+((p[i]-x)*scale).toFixed(3)));
}
function drawingPoints(){
 const {w,h}=area;
 const pts=board.pos?board.pos.map(([x,y])=>[x*w,y*h]):DB[board.id]?.flat||board.flat||loose(board.a.length,w,h);
 return fitDrawing(pts,board.bonds);
}
// 沿局部空隙放氢，优先避开已有的键和相邻原子。这里只做平面排版。
function hydrogenLayout(flat,bonds,first){
 const points=flat.slice();
 for(let i=first;i<bonds.length;i++){
  const [parent]=bonds[i],[x,y]=points[parent];
  const near=bonds.slice(0,i).filter(([u,v])=>u===parent||v===parent).map(([u,v])=>{
   const [a,b]=points[u+v-parent];return Math.atan2(b-y,a-x);
  });
  // 末端 CH₂、CH₃ 先尝试在剩余扇区等分角度，遇到拥挤位置再逐个寻找空隙。
  const count=bonds.slice(i).filter(([u])=>u===parent).length;
  if(near.length<=1&&count>1){
   const group=Array.from({length:count},(_,j)=>{
    const angle=(near[0]??-Math.PI/2)+tau*(j+near.length)/(count+near.length);
    return [x+.92*Math.cos(angle),y+.92*Math.sin(angle)];
   });
   if(group.every(([px,py])=>points.every(([a,b])=>Math.hypot(px-a,py-b)>.62))){
    points.push(...group);i+=count-1;continue;
   }
  }
  let best=-Infinity,pos;
  for(let step=0;step<36;step++){
   const angle=step*tau/36-Math.PI/2,px=x+.92*Math.cos(angle),py=y+.92*Math.sin(angle);
   let gap=1.35;
   for(let j=0;j<points.length;j++)if(j!==parent)gap=Math.min(gap,Math.hypot(px-points[j][0],py-points[j][1]));
   const spread=near.reduce((v,a)=>v-Math.cos(a-angle),0);
   const angleGap=Math.min(2,...near.map(a=>1-Math.cos(angle-a)));
   const score=3*Math.min(.83,gap)+angleGap+spread*.25;
   if(score>best){pos=[px,py];best=score}
  }
  points.push(pos);
 }
 return points;
}
function editHydrogens(){
 if(!board.a.includes('C')){tell('先放入碳原子，连接骨架后再补氢');return}
 const points=drawingPoints(),skeleton=stripHydrogens(board,points);
 if(skeleton){
  skeleton.flat=fitDrawing(skeleton.flat,skeleton.bonds);
  checkpoint();board={...empty(),...skeleton,edited:board.edited};
  focusBoard();refresh();tell('已移除末端氢 · 可编辑骨架或撤销');return;
 }
 const result=saturate(board,maxAtoms(g));
 if(result.error){tell(result.error);return}
 const {a,bonds,missing}=result;
 const flat=hydrogenLayout(points,bonds,board.bonds.length);
 checkpoint();board={a,bonds,flat,id:null,pos:null,edited:board.edited};
 focusBoard();refresh();pulseAtoms(missing);tell('已补入 '+missing+' 个氢 · 现在可以验证结构',true);
}
function checkFree(){
 const info=describeStructure(board);
 if(info.error){tell(info.error);return}
 const samples=g.free||[];
 const index=freeIndex(samples,board);
 if(index>=0){freeDetail(index,'已记录相同的连接方式');return}
 const flat=board.flat&&!board.pos?board.flat.map(p=>p.map(n=>+n.toFixed(3))):drawingPoints();
 const sample={a:board.a.slice(),bonds:board.bonds.map(e=>e.slice()),flat};
 if(JSON.stringify([...samples,sample]).length>freeBudget){
  tell('自由发现存储空间已满，请先导出存档并整理记录',false,4500);return;
 }
 g.free=samples;g.free.push(sample);save();
 freeDetail(samples.length-1,saved?'已存入自由发现':'仅本次保留，请导出存档');
}
const freeWarning='只检查连通性和常见价键。实际存在性、稳定性与空间构型未经验证。';
const sampleNumber=i=>String(i+1).padStart(2,'0');
let freePage=0;
const freePageSize=12;
function freeLibrary(){
 const samples=g.free||[];
 const locked=!g.open.includes('C'),small=maxAtoms(g)<7;
 const example='<div class="free-guide"><b>试一试两条相邻的双键</b><p>把三个碳连成 C＝C＝C，点「补氢」，再点「验证结构」。点「去氢」后换个接法，看看分子式和结构特征会怎样变化。</p>'+
  action(locked?'去恒星炉解锁碳':small?'去扩容至 10 个位置':'摆好三个碳 · 手动构建','data-free="demo"')+'</div>';
 let html=hintLine('自由发现　'+samples.length+' 种　·　含碳的 C、H、O、N、Cl 结构<br>'+freeWarning+' 记录不加入反应物库，不计入通关。');
 const pairs=comparisonGroups(g);
 if(pairs.length)html+='<div class="compare-invite">'+action('同分异构对照 · '+pairs.length+' 组','data-compare="library"')+'<small>比较已发现的图鉴与个人记录</small></div>';
 if(!samples.length)return html+example;
 const pages=Math.ceil(samples.length/freePageSize);
 freePage=Math.min(freePage,pages-1);
 const end=samples.length-freePage*freePageSize;
 if(pages>1)html+='<div class="panel-actions">'+action('上一页','data-free="previous"',!freePage)+
  (freePage+1)+' / '+pages+action('下一页','data-free="next"',freePage+1>=pages)+'</div>';
 html+='<div class="free-list">';
 for(let i=end-1;i>=Math.max(0,end-freePageSize);i--){
  const info=describeStructure(samples[i]);
  html+='<button data-free="detail" data-index="'+i+'"><canvas width="360" height="196"></canvas><b>'+info.formula+'</b><small>#'+sampleNumber(i)+' · '+(info.tags[0]||'共价结构')+'</small></button>';
 }
 return html+'</div>'+example;
}
function drawFreeCards(){
 for(const c of all('.free-list canvas'))sketch(c,g.free[c.parentElement.dataset.index]);
}
let freeDetailMessage='';
function freeDetail(i,message=''){
 freeDetailMessage=message;
 const sample=g.free[i],info=describeStructure(sample);
 const sig=signature(sample.a),count=g.free.filter(m=>signature(m.a)===sig).length;
 freePage=Math.floor((g.free.length-i-1)/freePageSize);
 const features=info.tags.concat(info.rings?['独立环 ×'+info.rings]:[]);
 const data=' data-index="'+i+'"';
 const body='<div class="free-art"><div><span>'+(message||'个人记录　#'+sampleNumber(i))+'</span><em>未经验证</em></div>'+
  '<canvas class="sketch" width="640" height="300"></canvas><strong>'+info.formula+'</strong>'+
  '<div class="free-tags">'+(features.length?features:['暂无可识别的特征']).map(t=>'<span>'+t+'</span>').join('')+'</div></div>'+
  item('相对分子质量','按图中原子组成计算',info.mass)+
  item('相同分子式','仅统计自由发现中的不同连接方式',count+' 种')+
  hintLine(freeWarning)+
  '<div class="panel-actions">'+action('查看记录','data-tab="自由发现"')+compareEntry(sample,null,i)+
  (message?action('继续编辑','data-free="close"'):action('删除','data-free="ask"'+data)+action('载入实验台','data-free="load"'+data))+'</div>';
 setPanel('自由发现　#'+sampleNumber(i),body);sketch(q('.sketch'),sample);
}
function freeClick(d){
 const i=Number(d.index);
 if(d.free==='previous'||d.free==='next'){freePage+=d.free==='next'?1:-1;book();return}
 if(d.free==='close'){closePanel();return}
 if(d.free==='demo'){
  if(!g.open.includes('C')){furnace('C');return}
  if(maxAtoms(g)<7){equipment('cap');return}
  checkpoint();board={...empty(),a:['C','C','C'],flat:[[-1.4,0],[0,0],[1.4,0]]};
  bondType=2;focusBoard();closePanel();modeTo('hand');
  tell('已选双键 · 先连左和中，再连中和右',false,3500);return;
 }
 const m=g.free?.[i];if(!m)return;
 if(d.free==='detail'){freeDetail(i);return}
 if(d.free==='ask'){
  setPanel('删除自由发现',hintLine('确定删除 #'+sampleNumber(i)+'　'+describeStructure(m).formula+' 的个人记录吗？此操作无法撤销。')+
   '<div class="panel-actions">'+action('取消','data-free="detail" data-index="'+i+'"')+action('确认删除','data-free="delete" data-index="'+i+'"')+'</div>');return;
 }
 if(d.free==='delete'){g.free.splice(i,1);save();book();return}
 if(d.free==='load'){
  if(m.a.length>maxAtoms(g)){panelNote('容量不足，需要 '+m.a.length+' 个位置');return}
  checkpoint();board={...empty(),...structuredClone({a:m.a,bonds:m.bonds,flat:m.flat})};
  focusBoard();closePanel();modeTo('hand');
 }
}
