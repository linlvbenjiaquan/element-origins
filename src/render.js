let screenAtoms=[],area=null,dragging=null,enterAt=0,enterCount=0,raf;
function dimensions(){
 const narrow=W<620;
 const top=hand()&&opt().view===2?(narrow?99:110):62;
 const bottom=narrow?108:92;
 const h=Math.max(62,H-top-bottom),w=W*(narrow?.94:.91);
 return {w,h,cx:W/2,cy:top+h/2};
}
function loose(n,w,h){
 if(n===1)return [[0,0,0]];
 if(n<=6)return Array.from({length:n},(_,i)=>{
  const a=i*tau/n+(n%2?-Math.PI/2:0);
  return [Math.cos(a)*1.26,Math.sin(a)*1.08,0];
 });
 const cols=Math.min(n,Math.max(2,Math.ceil(Math.sqrt(n*Math.min(3,w/h))))),rows=Math.ceil(n/cols);
 return Array.from({length:n},(_,i)=>[(i%cols-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2)*1.15,(Math.floor(i/cols)-(rows-1)/2)*1.15,0]);
}
function crystal(id){
 const a=[],p=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  a.push((x+y+z)%2===0?'Na':id==='NaCl'?'Cl':'H');p.push([x,y,z]);
 }
 return {a,p};
}
function extendLayout(count){
 const {w,h,cx,cy}=area;
 const pos=screenAtoms.map(a=>[(a.x-cx)/w,(a.y-cy)/h]);
 const spots=[];
 for(let j=0;j<10;j++)for(let i=0;i<14;i++)spots.push([(i-6.5)*.059,(j-4.5)*.078]);
 while(count-->0){
  let best=0,score=-1;
  spots.forEach(([x,y],i)=>{
   const nearest=Math.min(...pos.map(([u,v])=>((x-u)*w)**2+((y-v)*h)**2));
   if(nearest>score){score=nearest;best=i}
  });
  pos.push(spots.splice(best,1)[0]);
 }
 return pos;
}
function layout(){
 area=dimensions();
 const {w,h,cx,cy}=area,m=DB[board.id],d3=opt().view===3;
 const lattice=d3&&['NaCl','NaH'].includes(board.id)?crystal(board.id):null;
 const a=lattice?.a||board.a;
 if(!a.length)return [];
 const positions=lattice?.p||(m?(d3?m.space:m.flat):board.flat||loose(a.length,w,h));
 let pts=positions.map(([x,y,z=0])=>[x,y,z]);
 if(board.pos&&!m)pts=board.pos.map(([x,y])=>[x,y,0]);
 let x0=0,y0=0,scale;
 if(d3){
  if(board.pos&&!m)pts=pts.map(([x,y])=>[x*w/Math.min(w,h)*3,y*h/Math.min(w,h)*3,0]);
  const span=Math.max(...pts.map(p=>Math.hypot(...p)));
  scale=Math.min(154,Math.min(w,h)/(2*span+.93));pts=pts.map(rotate);
 }else{
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  x0=(Math.min(...xs)+Math.max(...xs))/2;y0=(Math.min(...ys)+Math.max(...ys))/2;
  scale=Math.min(m?146:138,w/(Math.max(...xs)-Math.min(...xs)+.96),h/(Math.max(...ys)-Math.min(...ys)+.96));
 }
 if(board.pos&&!d3)scale=Math.min(130,Math.min(w,h)/Math.max(2.1,Math.sqrt(a.length)*.93));
 return a.map((s,i)=>{
  const [x,y,z]=pts[i],offset=board.pos&&!d3;
  const k=scale*(d3?1+z*scale/Math.max(h,w)*.21:1);
  let radius=lattice?(s==='Na'?.31:.44):m||board.flat?({H:.20,P:.357,S:.34,Na:.31,Cl:.33}[s]||.276):.328;
  if(a.length===1)radius=.43;
  let label=s;
  if(lattice)label=s==='Na'?'Na⁺':s+'⁻';
  else if(m?.labels)label=m.labels[i];
  else if(m?.ionic){
   if(s==='Na')label='Na⁺';
   if(s==='Cl'&&['NaCl','NH4Cl'].includes(m.id)||m.id==='NaH'&&s==='H')label=s+'⁻';
   if(s==='N'&&m.bonds.some(([u,v,t])=>t===4&&(u===i||v===i)))label='N⁺';
   if(m.id==='Na2S'&&s==='S')label='S²⁻';
   if(m.id==='Na2O'&&s==='O')label='O²⁻';
  }
  return {x:cx+(offset?x*w:(x-x0)*scale),y:cy+(offset?y*h:(y-y0)*scale),z,r:Math.max(4,k*radius),s,i,label};
 });
}
function orbit(c){
 const {cx,cy,w,h}=area,r=Math.min(w*.42,h*.49,274);
 c.save();c.translate(cx,cy);
 const fog=c.createRadialGradient(0,0,0,0,0,r*1.34);
 fog.addColorStop(0,'#3c8fbe24');fog.addColorStop(.77,'#3172b20d');fog.addColorStop(1,'transparent');
 circle(c,0,0,r*1.34,fog);
 c.strokeStyle='#85cef638';c.lineWidth=1;
 for(const rr of [r,r*1.07,r*.72]){c.beginPath();c.arc(0,0,rr,0,tau);c.stroke();c.setLineDash([1.5,7])}
 c.setLineDash([]);
 for(let i=0;i<96;i++){c.rotate(tau/96);c.strokeStyle=i%8?'#81bcda4a':'#ade8ffac';c.beginPath();c.moveTo(0,r);c.lineTo(0,r+(i%8?3:7));c.stroke()}
 c.restore();
}
function draw(){
 const c=mol.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 if(reacting())return;
 screenAtoms=layout();orbit(c);
 const t=Math.min(1,(performance.now()-enterAt)/310);
 const p=screenAtoms;
 const jobs=p.map(a=>({z:a.z,run:()=>{
  const bounce=enterAt&&t<1&&a.i>=p.length-enterCount?1-(1-t)**3*Math.cos(t*Math.PI*2):1;
  if(a.i===picked){circle(c,a.x,a.y,a.r+7,'#7affef46');c.strokeStyle='#86ffef';c.lineWidth=2;c.beginPath();c.arc(a.x,a.y,a.r+5,0,tau);c.stroke()}
  ball(c,a.x,a.y,Math.max(.1,a.r*bounce),a.s,opt().view===2&&a.r>8&&bounce>.7?a.label:false);
 }}));
 if(p.length===board.a.length)for(const [u,v,n] of board.bonds){
  const a=p[u],b=p[v];jobs.push({z:Math.min(a.z,b.z)-.1,run:()=>rod(c,a,b,n)});
 }
 jobs.sort((a,b)=>a.z-b.z).forEach(j=>j.run());
 if(t<1&&enterAt){cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}
}
function redraw(){
 const w=scene.clientWidth,h=scene.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);if(!w||!h)return;
 if(W!==w||H!==h||dpr!==ratio){
  W=w;H=h;dpr=ratio;[sky,mol].forEach(a=>{a.width=Math.round(W*dpr);a.height=Math.round(H*dpr)});backdrop();
 }
 draw();
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function pulseAtoms(n){if(!reduced()){enterAt=performance.now();enterCount=n;draw()}}
function burst(){
 if(reduced())return;
 const dst=q('.ol-energy').getBoundingClientRect(),box=scene.getBoundingClientRect(),host=frame.getBoundingClientRect();
 for(let i=0;i<18;i++){
  const dot=document.createElement('i');dot.className='spark';frame.append(dot);
  const x=box.left-host.left+W/2,y=box.top-host.top+H/2,a=tau*i/18,r=Math.min(175,H*.36);
  const start='translate('+x+'px,'+y+'px)',mid='translate('+(x+Math.cos(a)*r)+'px,'+(y+Math.sin(a)*r)+'px)',end='translate('+(dst.left-host.left+12)+'px,'+(dst.top-host.top+9)+'px)';
  const move=dot.animate([{transform:start,opacity:0},{transform:mid,opacity:1,offset:.38},{transform:end,opacity:.2}],{duration:850+i*13,easing:'ease-in-out'});
  move.onfinish=()=>dot.remove();
 }
}
function attachCanvas(){
 function locate(e){const r=mol.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 mol.onpointerdown=e=>{
  if(e.button!==0||dragging)return;
  const [x,y]=locate(e);
  const hit=screenAtoms.findIndex(a=>Math.hypot(a.x-x,a.y-y)<=Math.max(a.r+5,14));
  if(opt().view===2&&!hand())return;
  dragging={x,y,hit,yaw,pitch,moved:false};mol.setPointerCapture(e.pointerId);
 };
 mol.onpointermove=e=>{
  const d=dragging;if(!d)return;
  const [x,y]=locate(e),dx=x-d.x,dy=y-d.y;
  if(opt().view===3){yaw=d.yaw+dx*.012;pitch=d.pitch+dy*.012;draw();return}
  if(d.hit===-1||!d.moved&&Math.hypot(dx,dy)<5)return;
  const {w,h,cx,cy}=area;
  if(!d.moved){
   checkpoint();d.moved=true;board.id=null;board.pos=screenAtoms.map(a=>[(a.x-cx)/w,(a.y-cy)/h]);
  }
  const limit=(v,max)=>Math.max(-max,Math.min(max,v));
  board.pos[d.hit]=[limit((x-cx)/w,Math.max(.1,.5-36/w)),limit((y-cy)/h,Math.max(.1,.5-36/h))];
  draw();
 };
 mol.onpointerup=e=>{
  const d=dragging;dragging=null;if(!d)return;
  if(opt().view===2&&!d.moved)pick(d.hit);else if(d.moved)refresh();
 };
 mol.onlostpointercapture=()=>{dragging=null};
}
function sketch(c,m,highlight=[]){
 const ctx=c.getContext('2d');const w=c.width,h=c.height;
 ctx.clearRect(0,0,w,h);
 const xs=m.flat.map(p=>p[0]),ys=m.flat.map(p=>p[1]),x0=(Math.min(...xs)+Math.max(...xs))/2,y0=(Math.min(...ys)+Math.max(...ys))/2;
 const k=Math.min(w/(Math.max(...xs)-Math.min(...xs)+1.15),h/(Math.max(...ys)-Math.min(...ys)+1.15));
 const p=m.flat.map(([x,y],i)=>({x:w/2+(x-x0)*k,y:h/2+(y-y0)*k,r:k*(m.a[i]==='H'?.228:.31),s:m.a[i]}));
 for(const [i,j,n] of m.bonds)rod(ctx,p[i],p[j],n);
 p.forEach((a,i)=>ball(ctx,a.x,a.y,a.r,a.s,m.labels?.[i]||true));
 if(highlight.length){
  ctx.save();ctx.strokeStyle='#ffdb80';ctx.lineWidth=Math.min(4,k*.08);
  for(const i of new Set(highlight)){
   const {x,y,r}=p[i];
   ctx.beginPath();ctx.arc(x,y,r+k*.084,0,tau);ctx.stroke();
  }
  ctx.restore();
 }
}
