// 第一章增补。新物质和反应都追加到末尾，旧档的反应序号保持不变。
{
 const hn=molecule('HN3','叠氮酸','HNNN','1-2 2-3:2 3-4:2',
  '-.34,-.78 0,0 1.10,0 2.13,-.16',
  '氢连在氮链末端，三个氮原子接近共线。图中展示一种共振式，正负号表示形式电荷。仅收录结构。');
 hn.labels=['H','N','N⁺','N⁻'];
 hn.alternates=[[[0,1,1],[1,2,1],[2,3,3]]];
 const na=molecule('NaN3','叠氮化钠','NaNNN','1-2:i 2-3:2 3-4:2',
  '-1.35,-.62 0,0 1.04,0 2.08,0',
  '由钠离子和直线形叠氮根组成。两条氮氮键等价。虚线表示离子配对，图中只显示一个化学式单位。仅收录结构。');
 na.labels=['Na⁺','N⁻','N⁺','N⁻'];
 na.alternates=[[[0,1,4],[1,2,1],[2,3,3]],[[0,1,4],[1,2,3],[2,3,1]]];
 molecule('COS','羰基硫','OCS','1-2:2 2-3:2','-1,0 0,0 1.31,0','又名硫化羰，骨架为 O=C=S。分子呈直线形，两端原子不同。');
 molecule('H2S2','二硫化氢','HSSH','1-2 2-3 3-4','-.76,-.72 -.55,0 .55,0 .76,.72','分子内有一条硫硫单键，两个氢与中间的硫原子不共面。','-.66,-.72,0 -.55,0,0 .55,0,0 .66,0,.72');
 molecule('Na2S2O3','硫代硫酸钠','SSOOONaNa','1-2 1-3:2 1-4:2 1-5 2-6:i 5-7:i',tetra+' .97,-1.63 .97,1.63',
  '硫代硫酸根里两个硫处在不同的化学环境。图中采用一种共振式，分子式不含结晶水。',tetra3+' .76,-1.63,.33 .91,.87,1.42');
 molecule('Na2S2O5','焦亚硫酸钠','SSOOOOONaNa','1-2 1-3:2 1-4 2-5:2 2-6:2 2-7 4-8:i 7-9:i',
  '-.7,0 .7,0 -1.18,-.94 -1.18,.94 .7,-1.06 1.76,0 .7,1.06 -2.32,1.05 1.74,1.6',
  '又称偏重亚硫酸钠。其阴离子中有一条硫硫键，两个硫分别连接两个氧和三个氧。',
  '-.7,0,0 .7,0,0 -1.12,-.82,-.49 -1.12,.82,-.49 1.04,-.83,-.49 1.04,0,.98 1.04,.83,-.49 -2.1,1.22,-.76 2.1,1.22,-.76');
 sodiumSalt('Na2HPO3','亚磷酸钠','H3PO3',2,'阴离子保留一条磷氢键。两个钠离子与一个亚磷酸根配对。');
 sodiumSalt('NaH2PO2','次磷酸钠','H3PO2',1,'次磷酸根有两条磷氢键，整体带一个单位负电荷。');
 for(const isP of [false,true]){
  const acid=isP?'H4P2O7':'H2S2O7',salt=isP?'Na4P2O7':'Na2S2O7';
  const flat=points('0,0 -1.32,0 1.32,0 -1.32,-1.12 -2.43,0 -1.32,1.12 1.32,-1.12 2.43,0 1.32,1.12');
  const space=points('0,-.43,0 -1.15,0,0 1.15,0,0 -1.83,-.86,0 -1.35,.66,.86 -1.35,.66,-.86 1.83,-.86,0 1.35,.66,-.86 1.35,.66,.86');
  const links=['1-2','1-3','2-4:2','2-5'+(isP?'':':2'),'2-6','3-7:2','3-8'+(isP?'':':2'),'3-9'];
  const ends=isP?[5,6,8,9]:[6,9];
  for(const j of ends){
   const sign=j<=6?-1:1,side=j===5||j===8;
   flat.push(side?[sign*2.94,-.55]:[sign*1.93,1.58]);
   const [x,y,z]=space[j-1];space.push([x+sign*.67,y+.32,z*1.2]);
   links.push(j+'-'+flat.length);
  }
  molecule(acid,isP?'焦磷酸':'焦硫酸','O'+(isP?'PP':'SS')+'OOOOOO'+'H'.repeat(ends.length),links.join(' '),flat,
   isP?'两个磷氧四面体共用一个桥氧，分子还含有四个羟基。':'又称二硫酸。分子中两个硫经桥氧相连，保留两个羟基。',space);
  sodiumSalt(salt,isP?'焦磷酸钠':'焦硫酸钠',acid,ends.length,isP?'焦磷酸根带四个单位负电荷，两个磷经氧相连。':'两个硫氧四面体共用一个氧，阴离子整体带两个单位负电荷。');
 }
}
{
 const {skeleton:make,pathBonds:chain,zig}=organicTools;
 const B=(...pairs)=>pairs.map(([i,j,k=1])=>[i,j,k]);
 // 环的平面图与空间构象分别建立。环己烷使用交替起伏的椅式骨架。
 function cyclic(id,name,seq,order,z,formula,note,short){
  const n=seq.length,len=1.55,r=len/(2*Math.sin(Math.PI/n));
  const circle=Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n)*r,Math.sin(2*Math.PI*i/n)*r]);
  const links=Array.from({length:n},(_,i)=>[i+1,(i+1)%n+1,order.includes(i)?2:1]);
  const m=make(id,name,seq,note,circle,links,formula,short);
  if(!z)return;
  const ring=m.flat.slice(0,n).map(([x,y],i)=>[x,y,z[i]]);
  // 由相邻两条环键的外角平分线和法向量定位每对氢。
  const norm=v=>v.map(t=>t/Math.hypot(...v));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const space=ring.slice();
  for(let i=0;i<n;i++){
   const adjacent=j=>norm(ring[i].map((x,d)=>x-ring[(i+j+n)%n][d]));
   const a=adjacent(1),b=adjacent(-1),out=norm(a.map((x,k)=>x+b[k])),axis=norm(cross(a,b));
   if(seq[i]==='C')for(const dir of [-1,1])space.push(ring[i].map((x,k)=>x+out[k]*.53+dir*axis[k]*.75));
  }
  m.space=space;
 }
 const heights=[null,null,null,[0,0,0],[.15,-.15,.15,-.15],[.35,-.17,0,0,-.17],[.26,-.26,.26,-.26,.26,-.26],[.42,-.14,-.4,.34,.34,-.4,-.14],[.4,-.25,-.25,.4,-.4,.25,.25,-.4]];
 const ringNotes=['三元碳环中三个碳原子共面，键角约为 60°。','四元碳环略微折叠。','五元环可以采取信封式构象。','椅式构象中碳氢键分为直立键和平伏键。','七元碳环可在多种非平面构象之间变化。','八元环具有多种空间构象。'];
 for(let n=3;n<=8;n++)cyclic('(CH2)'+n,'环'+'丙丁戊己庚辛'[n-3]+'烷','C'.repeat(n),[],heights[n],'C'+n+'H'+n*2,ringNotes[n-3],'环-C'+n+'H'+n*2);
 cyclic('OCH2CH2','环氧乙烷','OCC',[],heights[3],'C2H4O','由两个碳和一个氧组成三元环。','环-C2H4O');
 cyclic('O(CH2)4','四氢呋喃','OCCCC',[],heights[5],'C4H8O','饱和五元环醚，含四个碳和一个氧。','环-C4H8O');
 cyclic('(C2H4O)2','1,4-二氧六环','OCCOCC',[],heights[6],'C4H8O2','两个氧位于六元环的相对位置。','环-C4H8O2');
 cyclic('C5H5N','吡啶','NCCCCC',[0,2,4],null,'C5H5N','六元芳香杂环，氮的孤电子对位于环平面内。');
 for(const [id,s,name] of [['C4H4O','O','呋喃'],['C4H4S','S','噻吩'],['C4H5N','N','吡咯']])
  cyclic(id,name,s+'CCCC',[1,3],null,id,'五元芳香杂环。杂原子的一对孤电子参与环上的共轭体系。');
 const mid=[...zig(4),[1.23,2.3]],fourLinks=[...chain(4),[2,5]];
 make('CH3CH(OH)CH2CH3','2-丁醇','CCCCO','羟基位于第二个碳上。',mid.slice(),fourLinks,'C4H10O');
 make('(CH3)2CHCH2OH','异丁醇','CCCOC','又称 2-甲基-1-丙醇，属于伯醇。',mid.slice(),fourLinks,'C4H10O');
 const cross5=[[0,0],[1.58,0],[-1.58,0],[0,1.58],[0,-1.58]];
 const tert=make('(CH3)3COH','叔丁醇','CCCCO','中心碳连接三个甲基和一个羟基。',cross5,[[1,2],[1,3],[1,4],[1,5]],'C4H10O');
 tert.space=DB.CCH3CH3CH3CH3.space.slice(0,14).concat([[.72,.76,1.69]]);
 make('CH3OC3H7','甲丙醚','COCCC','一个氧分别连接甲基和正丙基。',null,null,'C4H10O');
 make('CH3OCH(CH3)2','甲基异丙基醚','CCOCC','氧连接甲基和异丙基。',mid.slice(),fourLinks,'C4H10O');
 make('CH3CH(CH3)C3H7','2-甲基戊烷','CCCCCC','五碳主链上有一条甲基支链。',[...zig(5),[1.23,2.3]],[...chain(5),[2,6]],'C6H14');
 make('C2H5CH(CH3)C2H5','3-甲基戊烷','CCCCCC','甲基连在五碳主链中央。',[...zig(5),[2.46,-1.56]],[...chain(5),[3,6]],'C6H14');
 const branch=make('(CH3)3CCH2CH3','2,2-二甲基丁烷','CCCCCC','同一个碳上连接三个甲基和一个乙基。',[[0,0],[1.58,0],[-1.58,0],[0,1.58],[0,-1.58],[2.57,.96]],[[1,2],[1,3],[1,4],[1,5],[2,6]],'C6H14');
 branch.space=[[0,0,0],[0,-1.55,0],[-1.27,.52,-.73],[1.27,.52,-.73],[0,.52,1.46],[1.31,-2.04,.2],
  [-.45,-1.86,.7],[-.31,-1.93,-.72],...DB.CCH3CH3CH3CH3.space.slice(8),[1.95,-1.65,-.27],[1.32,-2.9,.14],[1.51,-1.81,1.01]];
 make('CH3CH(CH3)CH(CH3)CH3','2,3-二甲基丁烷','CCCCCC','两个相邻的碳上各有一个甲基支链。',[...zig(4),[1.23,2.34],[2.46,-1.6]],[...chain(4),[2,5],[3,6]],'C6H14');
 make('CH2C(CH3)2','异丁烯','CCCC','又名 2-甲基丙烯。双键一端的碳连着两个甲基。',[...zig(3),[1.23,2.32]],[[1,2,2],[2,3],[2,4]],'C4H8','CH2=C(CH3)2');
 make('CH3C3H5','甲基环丙烷','CCCC','三元环上有一个甲基取代基。',[[0,0],[-1.28,-.75],[-1.28,.75],[1.52,0]],[[1,2],[2,3],[3,1],[1,4]],'C4H8','甲基环丙烷');
 const phenyl=Array.from({length:6},(_,i)=>[1.54*Math.cos(i*Math.PI/3),1.54*Math.sin(i*Math.PI/3)]);
 const aromatic=Array.from({length:6},(_,i)=>[i+1,(i+1)%6+1,i%2?1:2]);
 for(const [i,id] of ['C6H4(CH3)2','CH3C6H4CH3','(CH3)2C6H4'].entries()){
  const name='邻间对'[i]+'二甲苯';
  make(id,name,'CCCCCCCC','两个甲基位于苯环的 1、'+(i+2)+' 位。',[...phenyl,[3.1,0],phenyl[i+1].map(x=>x*2)],[...aromatic,[1,7],[i+2,8]],'C8H10',name);
 }
 make('C6H5C2H5','乙苯','CCCCCCCC','芳香环上连接一个乙基。',[...phenyl,[3.1,0],[3.85,1.32]],[...aromatic,[1,7],[7,8]],'C8H10');
 make('HCONH2','甲酰胺','OCN','最简单的酰胺。羰基碳与氮直接相连。',zig(3),chain(3,2),'CH3NO');
 make('CH3CONH2','乙酰胺','CCNO','酰胺基的氮和羰基之间存在电子离域。',[...zig(3),[1.23,2.12]],[[1,2],[2,3],[2,4,2]],'C2H5NO');
 for(const [id,name,X,desc,f] of [['CH3CH(OH)COOH','乳酸','O','又名 2-羟基丙酸，含羟基和羧基。','C3H6O3'],['CH3CH(NH2)COOH','丙氨酸','N','侧链是甲基的 α-氨基酸，图中展示中性结构。','C3H7NO2']])
  make(id,name,'CCCOO'+X,desc,[...zig(4),[2.46,-1.38],[1.23,2.26]],[...chain(4),[3,5,2],[2,6]],f);
 make('HOOCCOOH','草酸','OCCOOO','又称乙二酸，两个羧基直接相连。',[...zig(4),[1.23,2.11],[2.46,-1.37]],[...chain(4),[2,5,2],[3,6,2]],'C2H2O4','(COOH)2');
 make('CH3COC2H5','2-丁酮','CCCCO','羰基两侧分别为甲基和乙基。',mid.slice(),[...chain(4),[2,5,2]],'C4H8O');
 make('CH2CHCl','氯乙烯','CCCl','又名氯乙烯单体，氯直接连接烯碳。',zig(3),chain(3,2),'C2H3Cl','CH2=CHCl');
 make('ClCH2CH2Cl','1,2-二氯乙烷','ClCCCl','两个氯原子分别连接在不同的碳上。',null,null,'C2H4Cl2');
 make('CH3CHCl2','1,1-二氯乙烷','CCClCl','两个氯原子连在同一个碳上。',[...zig(3),[1.23,2.22]],B([1,2],[2,3],[2,4]),'C2H4Cl2');
 make('CH3SH','甲硫醇','CS','含有巯基的最简单硫醇。');
}
reaction('H2S2O7 H2O','','H2SO4 H2SO4','桥氧所在的连接被水解，形成硫酸。');
reaction('Na2S2O5 H2O','','NaHSO3 NaHSO3','记录焦亚硫酸根在水中的平衡。');
reaction('Na2S2O7 H2O','','NaHSO4 NaHSO4','焦硫酸根水解得到硫酸氢根。');
reaction('NaHSO4 NaHSO4','加热','Na2S2O7 H2O','两个硫酸氢根发生脱水缩合。');
reaction('H3PO3 NaOH NaOH','','Na2HPO3 H2O H2O','两个羟基参与中和，磷氢键保留。');
reaction('H3PO2 NaOH','','NaH2PO2 H2O','次磷酸是一元酸。');
reaction('H3PO4 H3PO4','加热','H4P2O7 H2O','正磷酸分子间脱水形成桥氧。');
reaction('H4P2O7 H2O','加热','H3PO4 H3PO4','焦磷酸在水中水解。');
reaction('Na2HPO4 Na2HPO4','加热','Na4P2O7 H2O','磷酸氢根受热缩合得到焦磷酸根。');
reaction('CH3CHCHCH3 H2O','加热 加压 催化','CH3CH(OH)CH2CH3','双键发生水合，得到仲醇。');
reaction('OCH2CH2 H2O','催化','C2H6O2','三元环开环，两个碳上各有一个羟基。');
const isomerGroups=Object.values(items.reduce((all,m)=>{(all[m.sig]??=[]).push(m.id);return all},{})).filter(group=>group.length>1);
