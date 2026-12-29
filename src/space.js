const atoms={H:['氢','#ffffff','#e9f6ff'],C:['碳','#404040','#c1ccdc'],N:['氮','#3050f8','#89aaff'],O:['氧','#ff3030','#ff888c'],Na:['钠','#ab73ed','#c9a8ff'],P:['磷','#ff00ff','#ff75ff'],S:['硫','#ffff30','#ffed77'],Cl:['氯','#20d020','#80e9a0']};
const periods=['H He','Li Be B C N O F Ne','Na Mg Al Si P S Cl Ar','K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr','Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe','Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn','Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'];
for(const s of metalKeys)atoms[s]=[metals[s][1],metalColors[s],{Mg:'#c6e8df',Al:'#c6d7f6',K:'#d2adff',Ca:'#91e8b6',Fe:'#d0cfe4',Cu:'#ffad77',Zn:'#b6d7ff',Ag:'#edf8ff'}[s]];
const opts={density:78,grid:true,glow:48};
let W=0,H=0,dpr=1;const tau=Math.PI*2;
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
function halo(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(c,x,y,r,g)}
function backdrop(){
 const c=sky.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#091725');bg.addColorStop(.57,'#060e20');bg.addColorStop(1,'#10152d');c.fillStyle=bg;c.fillRect(0,0,W,H);
 let seed=63288;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 halo(c,W*.46,H*.47,W*.44,'#1e467257');
 c.save();c.translate(W*.57,H*.4);c.rotate(-.34);c.scale(1,.24);
 for(let i=0;i<110;i++){let x=(rand()-.5)*W*1.4,y=(rand()-.5)*H;halo(c,x,y,(rand()*.21+.08)*W,i%3?'#5651ad12':'#2585be16')}
 c.restore();
 for(let i=0;i<W*H*.000025*opts.density;i++){
  const x=rand()*W,y=rand()*H,r=Math.pow(rand(),5)*1.12+.28;
  c.globalAlpha=.25+rand()*.72;circle(c,x,y,r,i%4?'#c4e4ff':'#8bafff');
  if(r>1.28){halo(c,x,y,7,'#5cbfff70');c.fillStyle='#d8f4ffbc';c.fillRect(x-3,y-.35,6,.7);c.fillRect(x-.35,y-3,.7,6)}
 }
 c.globalAlpha=1;
 const R=Math.max(W,H)*.88,px=-.16*W,py=.57*H+R;
 c.save();c.translate(px,py);c.rotate(.16);
 const limb=c.createRadialGradient(0,0,R-44,0,0,R+65);
 [[0,'#061126'],[.25,'#0b2b48'],[.36,'#1f5d82'],[.394,'#519bbf'],[.406,'#b0eeff'],[.415,'#469fdb'],[.45,'#2870aa99'],[.64,'#286aaf32'],[1,'#23549b00']].forEach(([p,a])=>limb.addColorStop(p,a));
 circle(c,0,0,R+65,limb);c.save();c.beginPath();c.arc(0,0,R-4,0,tau);c.clip();
 for(let j=0;j<1100;j++){let x=W*.74*rand(),y=-Math.sqrt(R*R-x*x)+Math.pow(rand(),2)*H*.39;c.fillStyle=j%2?'#56c3ff0e':'#71b2fe13';c.beginPath();c.ellipse(x,y,rand()*21+1,rand()*2+.3,x/R,tau,0,true);c.fill()}
 c.restore();c.restore();
 const fade=c.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#050e1b44');fade.addColorStop(.54,'#080e1f00');fade.addColorStop(1,'#050c1aee');c.fillStyle=fade;c.fillRect(0,0,W,H);
 if(opts.grid){const gap=32;c.fillStyle='#87c2fc2e';for(let x=W/2%gap;x<W;x+=gap)for(let y=H/2%gap;y<H;y+=gap)c.fillRect(x,y,1.3,1.3)}
}
function rotate([x,y,z]){
 const a=x*Math.cos(yaw)+z*Math.sin(yaw),b=z*Math.cos(yaw)-x*Math.sin(yaw);
 return [a,y*Math.cos(pitch)-b*Math.sin(pitch),y*Math.sin(pitch)+b*Math.cos(pitch)];
}
function ball(c,x,y,r,s,label){
 const col=atoms[s][1];
 c.save();c.translate(x,y);c.globalAlpha=opts.glow/100;halo(c,0,0,r*1.85,col+'80');c.globalAlpha=1;
 const g=c.createRadialGradient(-.38*r,-.52*r,.01*r,-.08*r,-.17*r,1.19*r);
 g.addColorStop(0,'#ffffff');g.addColorStop(.135,s==='H'?'#ffffff':col);g.addColorStop(.45,col);g.addColorStop(1,s==='H'?'#7395b3':'#10172b');
 circle(c,0,0,r,g);
 const h=c.createRadialGradient(-r*.13,-r*.2,r*.17,0,0,r);h.addColorStop(0,'#00000000');h.addColorStop(.76,'#00102c21');h.addColorStop(.89,'#10123721');h.addColorStop(1,'#d0eaff8a');
 circle(c,0,0,r,h);
 c.fillStyle='#ffffff47';c.beginPath();c.ellipse(-r*.36,-r*.52,r*.28,r*.105,-.55,0,tau);c.fill();
 if(label){c.font='600 '+Math.max(9,r*(s.length>1?.61:.73))+'px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=['H','S','Cl','Ag','Al','Mg','Fe'].includes(s)?'#132036':'#ffffff';c.fillText(typeof label==='string'?label:s,0,r*.04,r*1.75)}
 c.restore();
}
function rod(c,a,b,n){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(dy,dx));const d=Math.min(a.r,b.r)*(n===3?.18:n===2?.25:.44);
 if(n===4){c.strokeStyle='#ffdf98';c.lineWidth=2.5;c.setLineDash([5,5]);c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();c.restore();return}
 for(const y of n===2?[-d*.98,d*.98]:n===3?[-2*d,0,2*d]:[0]){
  const g=c.createLinearGradient(0,y-d/2,0,y+d/2);
  g.addColorStop(0,'#576c86');g.addColorStop(.29,'#e5f3ff');g.addColorStop(.64,'#9caec3');g.addColorStop(1,'#354663');
  c.fillStyle=g;c.fillRect(0,y-d/2,len,d);
 }
 c.restore();
}
