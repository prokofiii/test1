/* 그림, 소리, 타격 효과 */
const cv=document.querySelector('#c'),x=cv.getContext('2d');
const W=1400,END=300;
const PAL={k:'#1a1423',h:'#c9ced8',s:'#f2c29b',y:'#ffd447',b:'#6b4a2f',g:'#5ec46b',d:'#35874a',w:'#fff',p:'#8b55c9',r:'#d43d3d',c:'#3fe0c5',m:'#8d8a9c',n:'#5c596b'};
function spr(rows,a){
 const make=white=>{const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const t=c.getContext('2d');
  rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.'){t.fillStyle=white?'#fff':q==='a'?a:PAL[q];t.fillRect(i,j,1,1)}}));return c};
 const c=make();c.white=make(true);return c;
}
const HR=['....kkkk....','...khhhhk...','..khhhhhhk..','..kssssssk..','..kskssksk..','...kssssk...','..kaaaaaak..','.kskaaaaksk.','.kkkayyakkk.','...kaaaak...','...kbkkbk...','...kk..kk...'];
const HEROES=['#4f9dff','#4fcf6a'].map(a=>[spr(HR,a),spr([...HR.slice(0,11),'....kkkk....'],a)]);
/* 몹 순서: 슬라임, 박쥐, 보스, 골렘, 암흑기사 */
const MOB=[
 spr(['....kkkk....','..kkggggkk..','.kgwwgggggk.','.kgwggggggk.','kggkggggkggk','kggkggggkggk','kggggkkggggk','kddggggggddk','.kddddddddk.','..kkkkkkkk..']),
 spr(['k..........k','kk..k..k..kk','kpk.kkkk.kpk','kppkppppkppk','kppprpprpppk','.kpppwwpppk.','..kppppppk..','..kk.kk.kk..']),
 spr(['kk........kk','kwk......kwk','.kwkkkkkkwk.','..krrrrrrk..','.krrrrrrrrk.','.kryyrryyrk.','.krrrrrrrrk.','krrkwkwkwrrk','krrrkkkkrrrk','kk.krrrrk.kk','...krkkrk...','...kk..kk...']),
 spr(['...kkkkkk...','..kmmmmmmk..','kkkmykkymkkk','kmmkmmmmkmmk','kmmkmmmmkmmk','knnkmnnmknnk','kkkknnnnkkkk','..knnkknnk..','..kkk..kkk..']),
 spr(HR.map(r=>r.replace(/s/g,'k').replace(/h/g,'r')),'#4a2545')];
const MCOL=['#5ec46b','#8b55c9','#ff8a1f','#8d8a9c','#d43d3d'],MS=[3,3.5,8,4.5,4];
const GEM=['c','g','r'].map(q=>spr(['.kkk.','kwXXk','kXXXk','.kXk.','..k..'].map(r=>r.replace(/X/g,q))));
const tile=document.createElement('canvas');tile.width=tile.height=96;
{const t=tile.getContext('2d');t.fillStyle='#2b2540';t.fillRect(0,0,96,96);
 for(let n=0;n<60;n++){t.fillStyle=n%2?'#352e4f':'#231e35';t.fillRect((Math.random()*31|0)*3,(Math.random()*32|0)*3,6,3)}
 t.fillStyle='#1c182b';for(const r of [[0,0,96,3],[0,48,96,3],[0,0,3,48],[48,48,3,48]])t.fillRect(...r)}
const floor=x.createPattern(tile,'repeat');
function pic(img,px,py,s,flip){x.save();x.translate(Math.round(px),Math.round(py));if(flip)x.scale(-1,1);x.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s);x.restore()}
function dot(px,py,r,col){x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
function ring(px,py,r,col,w){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.arc(px,py,r,0,7);x.stroke()}
function box(px,py,s,col){x.fillStyle=col;x.fillRect(Math.round(px-s/2),Math.round(py-s/2),s,s)}
function label(s,px,py,size,col){x.font=size+'px Galmuri11,sans-serif';x.textAlign='center';x.fillStyle='#1a1423';x.fillText(s,px+2,py+2);x.fillStyle=col;x.fillText(s,px,py)}

let ac,snd=0,ps=[],tx=[],shake=0,mem=new Map(),seenF=new Set(),php=[],lx=0,llv=1,lt=0,combo=0,ct=0,hurt=0;
addEventListener('pointerdown',()=>{ac=ac||new AudioContext();ac.resume()});
function sfx(f,d,type){
 if(!ac)return;const n=ac.currentTime;if(type==='square'&&d<.05){if(n-snd<.07)return;snd=n}
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f/2,n+d);
 g.gain.setValueAtTime(.08,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d);
}
function burst(px,py,n,col){while(n--&&ps.length<200)ps.push({x:px,y:py,vx:(Math.random()-.5)*360,vy:(Math.random()-.5)*360,l:.25+Math.random()*.25,col})}
function fx(now){
 if(G.t<lt){mem.clear();seenF.clear();php=[];lx=0;llv=1}lt=G.t;
 const cur=new Set();
 for(const e of G.e){
  cur.add(e.id);const o=mem.get(e.id);
  if(o&&e.hp<o.hp){o.fl=now+90;if(tx.length<30)tx.push({x:e.x+Math.random()*16-8,y:e.y-20,s:Math.ceil(o.hp-e.hp),l:.5});burst(e.x,e.y,2,'#fff');sfx(220,.04,'square')}
  if(!o&&e.type===2){shake=20;sfx(120,.9,'sawtooth')}
  mem.set(e.id,{hp:e.hp,x:e.x,y:e.y,type:e.type,fl:o?o.fl:0});
 }
 for(const [id,o] of mem)if(!cur.has(id)){
  mem.delete(id);burst(o.x,o.y,o.type===2?90:o.type>2?30:10,MCOL[o.type]);
  shake=Math.max(shake,o.type===2?24:o.type>2?9:3);combo=now-ct<1500?combo+1:1;ct=now;sfx(300*2**(Math.min(combo,24)/12),.09,'triangle');
 }
 for(const f of G.f)if(!seenF.has(f.id)){seenF.add(f.id);if(f.type===0)sfx(900,.12,'sawtooth');if(f.type===1)sfx(160,.3,'square');if(f.type===2)sfx(500,.4,'square')}
 G.p.forEach((p,n)=>{
  if(p.hp<php[n]&&n===(host?0:1)&&now>hurt+200){hurt=now+120;shake=Math.max(shake,7);sfx(110,.15,'sawtooth');if(navigator.vibrate)navigator.vibrate(30)}
  php[n]=p.hp;
 });
 if(G.xp>lx)sfx(1400,.05,'sine');lx=G.xp;
 if(G.lv>llv)[523,659,784,1046].forEach((f,i)=>setTimeout(()=>sfx(f,.15,'square'),i*80));llv=G.lv;
}
function draw(now,d){
 const i=host?0:1,m=G.p[i]||G.p[0],fr=now/160|0;
 x.imageSmoothingEnabled=false;x.fillStyle='#15111f';x.fillRect(0,0,innerWidth,innerHeight);
 shake*=.86;x.save();x.translate(Math.round(innerWidth/2-m.x+(Math.random()-.5)*shake),Math.round(innerHeight/2-m.y+(Math.random()-.5)*shake));
 x.fillStyle=floor;x.fillRect(0,0,W,W);x.strokeStyle='#6b5a8e';x.lineWidth=18;x.strokeRect(-9,-9,W+18,W+18);
 for(const g of G.g)pic(GEM[g.v>=8?2:g.v>=2?1:0],g.x,g.y+Math.sin(now/150+g.x)*2,g.v>=8?5:g.v>=2?4:3);
 for(const e of G.e){
  const img=MOB[e.type],s=MS[e.type],o=mem.get(e.id);
  x.fillStyle='#0005';x.fillRect(e.x-s*4,e.y+s*5,s*8,s);
  pic(o&&o.fl>now?img.white:img,e.x,e.y-(fr+e.id)%2*3,s,e.x>m.x);
 }
 for(const b of G.b){box(b.x,b.y,12,'#ff8a1f88');box(b.x,b.y,6,'#fff3a0')}
 for(const b of G.q){box(b.x,b.y,16,'#d43d3d');box(b.x,b.y,8,'#ffb0d0')}
 G.p.forEach((p,n)=>{
  const dx=p.x-(p.px??p.x),dy=p.y-(p.py??p.y);p.px=p.x;p.py=p.y;
  if(Math.abs(dx)>.3)p.face=dx<0;
  x.fillStyle='#0005';x.fillRect(p.x-12,p.y+15,24,4);
  x.globalAlpha=p.dn?.4:1;pic(HEROES[n][Math.abs(dx)+Math.abs(dy)>.3?fr%2:0],p.x,p.y,3,p.face);x.globalAlpha=1;
  if(p.w[0]&&!p.dn)for(let k=0;k<=p.w[0];k++){const a=G.t*3.5+k*6.283/(p.w[0]+1),bx=p.x+Math.cos(a)*64,by=p.y+Math.sin(a)*64;box(bx,by,15,'#1a1423');box(bx,by,9,'#c9ced8');box(bx,by,3,'#fff')}
  label(p.dn?(p.rv?'부활 중 '+Math.ceil(3-p.rv):'도와줘!'):n==i?'나':'친구',p.x,p.y-32,11,'#fff');
  x.fillStyle='#1a1423';x.fillRect(p.x-21,p.y-28,42,7);x.fillStyle='#e0525f';x.fillRect(p.x-19,p.y-26,38*p.hp/p.mx,3);
 });
 for(const f of G.f){
  if(f.type===0){x.strokeStyle='#fff3a0';x.lineWidth=5;x.beginPath();x.moveTo(f.x,f.y-220);for(let k=1;k<=5;k++)x.lineTo(f.x+(k<5?Math.random()*30-15:0),f.y-220+k*44);x.stroke()}
  else if(f.type===1)ring(f.x,f.y,f.r*(1-f.l*2.5),'#ff8a1f',8);
  else ring(f.x,f.y,40,'#d43d3d',5);
 }
 ps=ps.filter(p=>(p.l-=d)>0);for(const p of ps){p.x+=p.vx*d;p.y+=p.vy*d;box(p.x,p.y,p.l>.2?6:3,p.col)}
 tx=tx.filter(t=>(t.l-=d)>0);for(const t of tx){t.y-=50*d;label(t.s,t.x,t.y,t.l>.4?22:16,'#ffd447')}
 x.restore();
 if(hurt>now){x.fillStyle='#d43d3d44';x.fillRect(0,0,innerWidth,innerHeight)}
 x.fillStyle='#1a1423';x.fillRect(0,0,innerWidth,14);x.fillStyle='#3fe0c5';x.fillRect(3,3,(innerWidth-6)*Math.min(1,G.xp/G.need),8);
 const t=G.endless?G.t|0:Math.max(0,Math.ceil(END-G.t)),clock=`${t/60|0}:${String(t%60).padStart(2,'0')}`;
 label(G.endless?'무한 '+clock:G.t>=END?'보스전!':clock,innerWidth/2,46,26,'#fff');
 label(`Lv ${G.lv} · 처치 ${G.k}`,innerWidth/2,68,13,'#ffd447');
 const boss=G.e.find(e=>e.type===2);
 if(boss){const w=innerWidth-60;x.fillStyle='#1a1423';x.fillRect(30,80,w,12);x.fillStyle='#d43d3d';x.fillRect(32,82,(w-4)*Math.max(0,boss.hp/G.bm),8)}
 if(combo>2&&now-ct<1500)label(combo+' 콤보!',innerWidth/2,118,22,'#ff8a1f');
 const f=G.p[1-i];
 if(f){const dx=f.x-m.x,dy=f.y-m.y;if(Math.abs(dx)>innerWidth/2||Math.abs(dy)>innerHeight/2){const a=Math.atan2(dy,dx);box(innerWidth/2+Math.cos(a)*innerWidth*.4,innerHeight/2+Math.sin(a)*innerWidth*.4,14,'#4fcf6a')}}
 if(stick){dot(stick.x,stick.y,50,'#fff2');dot(stick.x+input[0]*40,stick.y+input[1]*40,20,'#fff6')}
 if(!host&&now-got>3000)label('방장 연결 대기 중…',innerWidth/2,140,14,'#fff');
}
