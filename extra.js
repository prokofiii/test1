/* 새 스킬, 최종 보스 패턴, 스킬 연출. 마지막에 불러온다 */
T[2][0]=10000;T[5][0]=800;BASE.spd=145;
const needFor=lv=>6+6*(lv-1);
UP[1]='공격·스킬 속도 +15%';UP[6]='회전검';UP[7]='광역 번개';UP[8]='대충격파';
UP[11]='✦유니크 관통 +1';UP[12]='치명타 확률 +10%';UP[13]='체력 재생';UP[14]='화염 장판';

const lvOf=(p,u)=>(u<9&&p.sk?p.sk[u-6]:p.w[u-6])|0;
three=p=>{
 const mix=a=>a.sort(()=>Math.random()-.5);
 const skill=mix([6,7,8,14].filter(u=>lvOf(p,u)<5)).slice(0,1);
 const a=[...skill,...mix([0,1,2,3,4,5,12,13]).slice(0,3-skill.length)];
 const r=Math.random(),i=a.length-1;
 if(r<.15&&lvOf(p,11)<4)a[i]=11;else if(r<.23)a[i]=r<.19?9:10;
 return mix(a);
};

const xStart=start,xHit=hit,xStep=step,xGlide=glide,xDraw=draw,xBoss=bossAI,xPic=pic;
start=()=>{xStart();G.f=[]};
const add=(type,x,y,r,l,more)=>G.f.push({id:++nid,type,x,y,r,l,...more});
const fire=(e,a,v)=>G.q.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:4});
function hurtArea(f){
 for(const p of G.p){
  if(p.dn||p.inv||p.safe>0||hyp(p,f)>f.r)continue;
  p.hp-=f.dmg;p.safe=.4;if(p.hp<=0){p.hp=0;p.dn=1}
 }
}
// 최종 보스: 나선 탄막, 부채꼴 연사, 유성 낙하, 도약 내려찍기. 체력 절반 아래면 광폭화
bossAI=(e,t,d)=>{
 if(e.type!==2)return xBoss(e,t,d);
 if(e.dl>0){e.dl-=d;return}
 const rage=e.hp<G.bm*.5;
 if(e.spin>0){e.spin-=d;e.shot-=d;if(e.shot<=0){e.shot=.13;e.ang=(e.ang||0)+.31;const n=rage?5:4;for(let i=0;i<n;i++)fire(e,e.ang+i*6.283/n,165)}}
 if(e.fan>0&&(e.ft-=d)<=0){e.ft=.4;e.fan--;const a=Math.atan2(t.y-e.y,t.x-e.x);for(let i=-3;i<=3;i++)fire(e,a+i*.22,220)}
 e.cd-=d;if(e.cd>0)return;
 e.cd=rage?2.2:2.8;
 e.last=((e.last??-1)+1+(Math.random()*3|0))%4; // 직전과 다른 패턴
 if(e.last===0){e.spin=rage?2.4:1.8;e.shot=0}
 if(e.last===1){e.fan=rage?4:3;e.ft=0}
 if(e.last===2){
  const alive=G.p.filter(p=>!p.dn);
  for(let i=0;i<(rage?10:7);i++){const p=alive[i%alive.length],s=i<alive.length?0:220;add(3,clamp(p.x+(Math.random()-.5)*s),clamp(p.y+(Math.random()-.5)*s),72,1.1+i*.08,{dmg:26})}
 }
 if(e.last===3){e.dl=1;add(7,t.x,t.y,120,.95,{dmg:34,boss:e.id})}
};

hit=(e,dmg)=>{
 const was=e.hp>0;xHit(e,dmg);
 if(!was||e.hp>0||e.type!==5)return;
 for(let i=0;i<18;i++){const a=i/18*6.283,r=40+i%3*28;G.g.push({x:clamp(e.x+Math.cos(a)*r),y:clamp(e.y+Math.sin(a)*r),v:8})}
};

function route(b,pb){ // 총알: 치명타와 관통 적용
 const p=G.p[1]&&hyp(b,G.p[1])<hyp(b,G.p[0])?G.p[1]:G.p[0];
 if(b.o==null)b.o=p===G.p[1]?1:0;
 if(!b.cr){b.cr=1;if(Math.random()<.1*(p.w[6]|0))b.d*=2}
 if(b.left==null){b.left=p.w[5]|0;b.seen=[]}
 if(b.left>0||b.seen.length)pb.push(b);else Array.prototype.push.call(G.b,b);
}
function skills(p,d){
 const [sw,bolt,nova]=p.sk,flame=p.w[8]|0,f=(p.w[9]||100)/100;
 if(p.w[7])p.hp=Math.min(p.mx,p.hp+.8*p.w[7]*d);
 if(sw)for(let k=0;k<=sw;k++){
  const a=G.t*3.5*f+k*6.283/(sw+1),R=64+4*sw,b={x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R};
  for(const e of G.e)if((e.oh||0)<G.t&&hyp(b,e)<T[e.type][2]+10){e.oh=G.t+.35/f;hit(e,p.dmg*(.7+.3*sw))}
 }
 const near=n=>G.e.filter(e=>e.hp>0&&hyp(p,e)<320).sort(()=>Math.random()-.5).slice(0,n);
 if(bolt&&(p.c1-=d*f)<=0){
  const list=near(bolt);
  if(list.length){p.c1=2.4-.2*bolt;for(const s of list){const R=70+8*bolt;add(4,s.x,s.y,R,.25);for(const e of G.e)if(hyp(s,e)<R+T[e.type][2])hit(e,p.dmg*1.5)}}
 }
 if(nova&&(p.c2-=d*f)<=0){
  p.c2=3.2-.25*nova;const R=115+28*nova;add(5,p.x,p.y,R,.45);
  for(const e of G.e)if(hyp(p,e)<R){hit(e,p.dmg*(1.2+.35*nova));if(e.type!==2&&e.type!==5){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*65;e.y+=Math.sin(a)*65}}
 }
 if(flame&&(p.c3=(p.c3||0)-d*f)<=0){
  const s=near(1)[0]||p;p.c3=3-.2*flame;add(6,s.x,s.y,55+9*flame,3,{dmg:p.dmg*(.25+.08*flame),tick:0});
 }
}
step=d=>{
 if(G.paused||G.over||G.pick)return;
 for(const f of G.f)if((f.type===3||f.type===7)&&f.l<=d){
  hurtArea(f);add(8,f.x,f.y,f.r,.35);
  const e=f.type===7&&G.e.find(e=>e.id===f.boss);
  if(e){e.x=f.x;e.y=f.y;for(let i=0;i<14;i++)fire(e,i/14*6.283,180)}
 }
 for(const p of G.p){
  for(let i=5;i<9;i++)p.w[i]=p.w[i]|0;
  p.w[9]=Math.round(.6/p.rate*100)||100;
  p.sk=[p.w[0],p.w[1],p.w[2]];p.w[0]=p.w[1]=p.w[2]=0; // 기존 스킬 처리는 끄고 아래에서 새로 처리
 }
 const pb=[],old=G.b;G.b=[];for(const b of old)route(b,pb);
 G.b.push=b=>route(b,pb);
 const lv=G.lv;
 xStep(d);
 for(const p of G.p)if(p.sk){[p.w[0],p.w[1],p.w[2]]=p.sk}
 delete G.b.push;
 if(G.lv>lv)G.need=needFor(G.lv);
 if(G.over)return;
 for(const b of pb){
  const e=G.e.find(e=>e.hp>0&&!b.seen.includes(e.id)&&hyp(b,e)<T[e.type][2]);
  if(e){b.seen.push(e.id);hit(e,b.d);if(b.left--<=0)b.life=0}
  b.x+=b.vx*d;b.y+=b.vy*d;b.life-=d;
  if(b.life>0)Array.prototype.push.call(G.b,b);
 }
 for(const p of G.p)if(!p.dn&&p.sk)skills(p,d);
 for(const f of G.f)if(f.type===6&&(f.tick-=d)<=0){f.tick=.3;for(const e of G.e)if(hyp(f,e)<f.r+T[e.type][2]*.5)hit(e,f.dmg)}
 G.e=G.e.filter(e=>e.hp>0);
 if(G.p.every(p=>p.dn))G.over=2;
};
glide=d=>{
 xGlide(d);
 if(host||!cur||G.paused)return;
 const pc=[G.p[0].w[5]|0,G.p[1]?G.p[1].w[5]|0:0];if(!pc[0]&&!pc[1])return;
 // 관통 총알은 친구 화면에서도 몹을 지나간다
 const age=G.pick||G.over?0:Math.min(.35,(performance.now()-cur.at)/1000),me_=G.p[1],m=cur.s.p[1],c=v=>Math.max(-140,Math.min(140,v));
 G.b=cur.s.b.map(([x,y,vx,vy,o])=>({o,x:x+vx*age+(o&&m?c(me_.x-m[0]):0),y:y+vy*age+(o&&m?c(me_.y-m[1]):0),vx,vy}))
  .filter(u=>pc[u.o|0]||!G.e.some(e=>Math.abs(e.x-u.x)<14&&Math.abs(e.y-u.y)<14));
};

/* 연출: 바닥 효과는 벽을 그린 뒤, 공중 효과는 캐릭터를 그리기 직전에 */
const SWORD=spr(['..k..','.kwk.','.kwk.','.khk.','.khk.','.khk.','.khk.','kyyyk','.kbk.','..k..']);
let list=[],levels=[],topDone=1;const born=new Map();
const age_=f=>(performance.now()-(born.get(f.id)||0))/1000;
const disc=(px,py,r,col)=>dot(px,py,Math.max(0,r),col);
function ground(){
 for(const f of list){
  const t=age_(f);
  if(f.type===3||f.type===7){const k=Math.min(1,t/(f.type===3?1.1:.95));disc(f.x,f.y,f.r,'#d43d3d33');disc(f.x,f.y,f.r*k,'#d43d3d66');ring(f.x,f.y,f.r,'#ff5a4a',4)}
  if(f.type===2)ring(f.x,f.y,40,'#d43d3d',5);
  if(f.type===6){
   disc(f.x,f.y,f.r,'#ff6a1f44');ring(f.x,f.y,f.r,'#ffb02988',3);
   for(let i=0;i<9;i++){const a=i*2.4,R=f.r*(i%3+1)/3.4,h=6+Math.sin(t*14+i*2)*5,px=f.x+Math.cos(a)*R,py=f.y+Math.sin(a)*R;box(px,py,9,'#d9421f');box(px,py-h,6,'#ff8a1f');box(px,py-h*1.7,3,'#ffe66b')}
  }
 }
}
function topFx(){
 for(const f of list){
  const t=age_(f);
  if(f.type===4){
   const pts=[[f.x,f.y-260]];for(let i=1;i<6;i++)pts.push([f.x+(i<5?Math.random()*44-22:0),f.y-260+i*52]);
   for(const [col,w] of [['#4f9dff88',14],['#fff3a0',7],['#fff',3]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}
   disc(f.x,f.y,f.r,'#9fd0ff33');ring(f.x,f.y,f.r,'#fff3a0',3);
  }
  if(f.type===5||f.type===1){
   const k=Math.min(1,t/.35),R=f.r*k;disc(f.x,f.y,R,'#7fe0ff22');ring(f.x,f.y,R,'#fff',5);ring(f.x,f.y,R*.82,'#3fe0c5',10);
   for(let i=0;i<16;i++){const a=i*.393;box(f.x+Math.cos(a)*R*1.08,f.y+Math.sin(a)*R*1.08,8,i%2?'#fff':'#3fe0c5')}
  }
  if(f.type===8){const k=Math.min(1,t/.3);disc(f.x,f.y,f.r*k,'#ff8a1f99');disc(f.x,f.y,f.r*k*.6,'#fff3a0cc')}
 }
 G.p.forEach((p,n)=>{
  const sw=levels[n];if(!sw||p.dn)return;
  const f=(p.w[9]||100)/100,R=64+4*sw;
  for(let k=0;k<=sw;k++){
   const a=G.t*3.5*f+k*6.283/(sw+1);
   x.strokeStyle='#bfe8ff66';x.lineWidth=10;x.beginPath();x.arc(p.x,p.y,R,a-.7,a);x.stroke();
   x.save();x.translate(p.x+Math.cos(a)*R,p.y+Math.sin(a)*R);x.rotate(a+Math.PI);x.drawImage(SWORD,-9,-18,18,36);x.restore();
  }
 });
}
const wall2=x.strokeRect;
x.strokeRect=(...a)=>{wall2(...a);ground()};
pic=(img,...a)=>{if(!topDone&&HEROES.some(h=>h.includes(img))){topDone=1;topFx()}xPic(img,...a)};
draw=(now,d)=>{
 list=G.f;topDone=0;
 for(const f of list)if(!born.has(f.id)){born.set(f.id,performance.now());if(f.type===4)sfx(900,.12,'sawtooth');if(f.type===5)sfx(160,.3,'square');if(f.type===8){sfx(70,.4,'sawtooth');shake=Math.max(shake,10)}}
 levels=G.p.map(p=>p.w[0]|0);const ws=G.p.map(p=>p.w[0]);
 G.f=[];G.p.forEach(p=>p.w[0]=0);
 xDraw(now,d);
 G.f=list;G.p.forEach((p,i)=>p.w[0]=ws[i]);
};
