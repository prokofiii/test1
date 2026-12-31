/* 게임 규칙과 2인 통신 */
const db=supabase.createClient('https://dtetwbsiqppxbmrzgjxl.supabase.co','sb_publishable_OAmcyIqnIPZaAXpvmWp8hg_RS4aVsuF',{realtime:{params:{eventsPerSecond:40}}});
const $=s=>document.querySelector(s),ui=$('#ui'),me=Math.random().toString(36).slice(2,8);
const UP=['공격력 +30%','공격 속도 +20%','이동 속도 +12%','탄환 +1','최대 체력 +30','보석 흡수 범위 +50%','회전검','번개','폭발파'];
/* hp, 속도, 피격 반경, 초당 피해, 경험치 */
const T=[[15,60,18,10,1],[30,78,20,14,2],[4000,42,50,35,60],[160,36,30,22,8],[300,66,26,30,18]];
let ch,host,G,got=0,guest,seen=0,input=[0,0],stick,keys={},screen='',last=0,sent=0,spawn=0,nid=0;
const hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=v=>Math.max(20,Math.min(W-20,v));
const hero=i=>({x:W/2+i*60,y:W/2,tx:W/2+i*60,ty:W/2,hp:100,mx:100,dn:0,rv:0,dmg:10,rate:.6,spd:175,n:1,mag:100,cd:0,c1:1,c2:2,w:[0,0,0]});

function show(key,html){if(screen===key)return;screen=key;ui.innerHTML=html;ui.style.display=html?'flex':'none'}
function menu(){
 const r=new URLSearchParams(location.search).get('r')||'';
 show('menu',`<h1>둘이서 5분 생존</h1><button id="mk">방 만들기</button><input id="code" inputmode="numeric" maxlength="4" placeholder="방 코드 4자리" value="${r.replace(/\D/g,'')}"><button id="jn">참가하기</button>`);
 $('#mk').onclick=()=>connect(true,String(1000+Math.random()*9000|0));
 $('#jn').onclick=()=>{const v=$('#code').value;if(v.length==4)connect(false,v)};
}
function connect(h,code){
 host=h;show('wait','<p>연결 중…</p>');
 ch=db.channel('surv3-'+code);
 ch.on('broadcast',{event:'in'},({payload:m})=>{
  if(!host)return;
  if(guest&&guest!==m.id){if(performance.now()-seen<5000)return;guest=null}
  if(!guest){guest=m.id;if(!G)start();if(!G.p[1])G.p[1]=hero(1)}
  seen=performance.now();
  const p=G.p[1];if(p&&m.x!=null&&!p.dn){p.tx=clamp(m.x);p.ty=clamp(m.y)}
  if(m.pick!=null&&m.lv===G.lv)choose(1,m.pick);
 }).on('broadcast',{event:'st'},({payload:s})=>{
  if(host||!s.gid)return;
  if(s.gid!==me){show('full','<p>방이 꽉 찼어요</p>');G=null;return}
  apply(s);got=performance.now();
 }).subscribe(st=>{
  if(st==='SUBSCRIBED'){
   if(!host){show('wait','<p>방장을 기다리는 중…</p>');return}
   const link=location.origin+location.pathname+'?r='+code;
   show('lobby',`<h1>${code}</h1><p>친구에게 코드나 링크를 보내세요</p><button id="cp">초대 링크 복사</button><button id="solo">혼자 연습</button>`);
   $('#cp').onclick=()=>navigator.clipboard.writeText(link).then(()=>$('#cp').textContent='복사됨',()=>prompt('링크',link));
   $('#solo').onclick=start;
  }else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT')show('err','<p>연결 실패. 새로고침해 주세요</p>');
 });
}

/* 통신: 배열로 줄여서 보낸다 */
function snapshot(){
 const r=Math.round;
 return {gid:guest,s:[G.t,G.xp,G.need,G.lv,G.k,G.over,G.endless,G.bm],pick:G.pick,
  p:G.p.map(p=>[r(p.x),r(p.y),r(p.hp),p.mx,p.dn,p.rv,r(p.spd),...p.w]),
  e:G.e.map(e=>[e.id,r(e.x),r(e.y),e.type,Math.ceil(e.hp)]),
  b:G.b.slice(-40).map(b=>[r(b.x),r(b.y),r(b.vx),r(b.vy)]),
  q:G.q.map(b=>[r(b.x),r(b.y),r(b.vx),r(b.vy)]),
  g:G.g.map(g=>[r(g.x),r(g.y),g.v]),
  f:G.f.map(f=>[f.id,f.type,r(f.x),r(f.y),f.r])};
}
/* 친구 폰: 내 캐릭터는 바로 움직이고, 나머지는 받은 위치로 부드럽게 따라간다 */
function apply(s){
 const old=G,[t,xp,need,lv,k,over,endless,bm]=s.s,fresh=!old||t<old.t;
 const em=new Map(fresh?[]:old.e.map(e=>[e.id,e])),fm=new Map(fresh?[]:old.f.map(f=>[f.id,f]));
 const move=a=>({x:a[0],y:a[1],vx:a[2],vy:a[3]});
 G={t,xp,need,lv,k,over,endless,bm,pick:s.pick,
  p:s.p.map(([px,py,hp,mx,dn,rv,spd,...w],i)=>{
   const o=!fresh&&old.p[i],n={x:px,y:py,tx:px,ty:py,hp,mx,dn,rv,spd,w};
   if(o){n.px=o.px;n.py=o.py;n.face=o.face;if(i===0||(!dn&&hyp(o,n)<250)){n.x=o.x;n.y=o.y}}
   return n}),
  e:s.e.map(([id,ex,ey,type,hp])=>{const o=em.get(id);return {id,type,hp,tx:ex,ty:ey,x:o?o.x:ex,y:o?o.y:ey}}),
  b:s.b.map(move),q:s.q.map(move),g:s.g.map(([x,y,v])=>({x,y,v})),
  f:s.f.map(([id,type,x,y,r])=>fm.get(id)||{id,type,x,y,r,l:.4})};
}
function smooth(o,a){o.x+=(o.tx-o.x)*a;o.y+=(o.ty-o.y)*a}
function glide(d){
 const a=1-Math.exp(-d*12);
 if(host){if(G.p[1])smooth(G.p[1],a);return}
 if(G.p[0])smooth(G.p[0],a);
 for(const e of G.e)smooth(e,a);
 for(const b of [...G.b,...G.q]){b.x+=b.vx*d;b.y+=b.vy*d}
 for(const f of G.f)f.l=Math.max(0,f.l-d);
 const p=G.p[1];
 if(p&&!p.dn&&!G.pick&&!G.over){p.x=clamp(p.x+input[0]*p.spd*d);p.y=clamp(p.y+input[1]*p.spd*d)}
}

function start(){G={t:0,p:[hero(0)],e:[],b:[],q:[],g:[],f:[],xp:0,need:6,lv:1,k:0,over:0,endless:0,nb:END,bm:1,pick:null};if(guest)G.p[1]=hero(1);spawn=0}
function choose(i,c){
 if(!G.pick||!G.pick[i])return;
 const u=G.pick[i][c],p=G.p[i];
 if(u==0)p.dmg*=1.3;if(u==1)p.rate*=.83;if(u==2)p.spd*=1.1;if(u==3)p.n++;
 if(u==4){p.mx+=30;p.hp=Math.min(p.mx,p.hp+60)}if(u==5)p.mag*=1.5;
 if(u>5)p.w[u-6]++;
 G.pick[i]=null;if(!G.pick[0]&&!G.pick[1])G.pick=null;
}
/* 선택지 3개 중 하나는 보조공격 */
function three(p){
 const mix=a=>a.sort(()=>Math.random()-.5),w=mix([6,7,8].filter(u=>p.w[u-6]<5)).slice(0,1);
 return mix([...w,...mix([0,1,2,3,4,5]).slice(0,3-w.length)]);
}
function enemy(type,from){
 const a=Math.random()*7,c=from||G.p[Math.random()*G.p.length|0],far=from?70:480;
 const coop=G.p.length>1?1.5:1,hp=T[type][0]*coop*(type===2?1+(G.t-END)/300:1+G.t/150);
 if(type===2)G.bm=hp;
 G.e.push({id:++nid,x:c.x+Math.cos(a)*far,y:c.y+Math.sin(a)*far,hp,type,cd:2,sk:0,dl:0,ds:0,oh:0});
}
function effect(type,x,y,r){G.f.push({id:++nid,type,x,y,r,l:.4})}
function hit(e,dmg){
 if(e.hp<=0)return;
 e.hp-=dmg;if(e.hp>0)return;
 G.k++;G.g.push({x:e.x,y:e.y,v:T[e.type][4]});
 if(G.g.length>100){const o=G.g.shift();G.g[0].v+=o.v}
 if(e.type===2){G.q=[];if(G.endless)G.nb=G.t+120;else G.over=1}
}
function bossAI(e,t,d){
 if(e.dl>0){e.dl-=d;return}
 if(e.ds>0){e.ds-=d;e.x=clamp(e.x+e.ax*340*d);e.y=clamp(e.y+e.ay*340*d);return}
 e.cd-=d;if(e.cd>0)return;
 e.cd=G.endless?2.4:3;const k=e.sk++%3;
 if(k===0){const n=G.endless?24:16;for(let i=0;i<n;i++){const a=i/n*6.283;G.q.push({x:e.x,y:e.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,l:4})}}
 if(k===1){const a=Math.atan2(t.y-e.y,t.x-e.x);e.ax=Math.cos(a);e.ay=Math.sin(a);e.dl=.6;e.ds=.8;effect(2,t.x,t.y,0)}
 if(k===2)for(let i=0;i<5;i++)enemy(1,e);
}
function step(d){
 if(G.over||G.pick)return;
 G.t+=d;
 const boss=G.e.some(e=>e.type===2);
 if(!boss&&G.t>=G.nb){enemy(2);G.nb=1e9}
 spawn-=d;
 if(spawn<=0&&G.e.length<60){
  spawn=Math.max(.2,1-G.t/330)/(G.p.length>1?1.4:1)*(boss?2.5:1);
  const r=Math.random();enemy(G.t>170&&r<.1?4:G.t>80&&r<.23?3:G.t>40&&r<.5?1:0);
 }
 G.f=G.f.filter(f=>(f.l-=d)>0);
 G.p.forEach((p,i)=>{
  const o=G.p[1-i];
  if(p.dn){
   p.rv=o&&!o.dn&&hyp(p,o)<60?p.rv+d:0;
   if(p.rv>=3){p.dn=0;p.rv=0;p.hp=p.mx/2}
   return;
  }
  if(!i){p.x=clamp(p.x+input[0]*p.spd*d);p.y=clamp(p.y+input[1]*p.spd*d)}
  p.cd-=d;
  let t,best=360;for(const e of G.e){const q=hyp(p,e);if(q<best){best=q;t=e}}
  if(t&&p.cd<=0){
   p.cd=p.rate;const a=Math.atan2(t.y-p.y,t.x-p.x);
   for(let k=0;k<p.n;k++){const s=a+(k-(p.n-1)/2)*.18;G.b.push({x:p.x,y:p.y,vx:Math.cos(s)*420,vy:Math.sin(s)*420,d:p.dmg,life:1})}
  }
  const [sw,bolt,nova]=p.w;
  if(sw)for(let k=0;k<=sw;k++){const a=G.t*3.5+k*6.283/(sw+1),b={x:p.x+Math.cos(a)*64,y:p.y+Math.sin(a)*64};
   for(const e of G.e)if(e.oh<G.t&&hyp(b,e)<T[e.type][2]+8){e.oh=G.t+.35;hit(e,p.dmg*(.7+.3*sw))}}
  if(bolt&&(p.c1-=d)<=0){
   const near=G.e.filter(e=>e.hp>0&&hyp(p,e)<300).sort(()=>Math.random()-.5).slice(0,bolt);
   if(near.length){p.c1=2.4-.25*bolt;for(const e of near){effect(0,e.x,e.y,0);hit(e,p.dmg*3)}}
  }
  if(nova&&(p.c2-=d)<=0){
   p.c2=3.6-.3*nova;const r=80+22*nova;effect(1,p.x,p.y,r);
   for(const e of G.e)if(hyp(p,e)<r){hit(e,p.dmg*1.6);if(e.type!==2){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*30;e.y+=Math.sin(a)*30}}
  }
 });
 let alive=G.p.filter(p=>!p.dn);
 for(const e of [...G.e]){
  if(e.hp<=0||!alive.length)continue;
  let t=alive[0];for(const p of alive)if(hyp(p,e)<hyp(t,e))t=p;
  if(e.type===2)bossAI(e,t,d);
  if(!(e.dl>0||e.ds>0)){const a=Math.atan2(t.y-e.y,t.x-e.x),s=T[e.type][1]+Math.min(G.t,600)/12;e.x+=Math.cos(a)*s*d;e.y+=Math.sin(a)*s*d}
  if(hyp(t,e)<T[e.type][2]+6)t.hp-=T[e.type][3]*d;
 }
 for(const b of G.b){
  const e=G.e.find(e=>e.hp>0&&hyp(b,e)<T[e.type][2]);
  if(e){b.life=0;hit(e,b.d);if(e.type<2){e.x+=b.vx*.03;e.y+=b.vy*.03}}
  b.x+=b.vx*d;b.y+=b.vy*d;b.life-=d;
 }
 for(const b of G.q){
  b.x+=b.vx*d;b.y+=b.vy*d;b.l-=d;
  const p=alive.find(p=>hyp(p,b)<18);if(p){p.hp-=14;b.l=0}
 }
 for(const p of alive)if(p.hp<=0){p.hp=0;p.dn=1}
 alive=alive.filter(p=>!p.dn);
 G.b=G.b.filter(b=>b.life>0);G.q=G.q.filter(b=>b.l>0);G.e=G.e.filter(e=>e.hp>0);
 if(!alive.length){G.over=2;return}
 G.g=G.g.filter(g=>{
  for(const p of alive){const q=hyp(p,g);
   if(q<24){G.xp+=g.v;return false}
   if(q<p.mag){const m=Math.min(q,450*d);g.x+=(p.x-g.x)/q*m;g.y+=(p.y-g.y)/q*m}}
  return true;
 });
 if(G.xp>=G.need){G.xp-=G.need;G.lv++;G.need+=3+G.lv;G.pick=[three(G.p[0]),G.p[1]?three(G.p[1]):null]}
}
function hud(){
 const i=host?0:1,c=G.pick&&G.pick[i];
 if(G.over){
  const key='over'+G.over;if(screen===key)return;
  const win=G.over==1;
  show(key,`<h1>${win?'보스 처치! 클리어':'전멸했어요'}</h1><p>처치 ${G.k} · 레벨 ${G.lv} · ${G.t/60|0}분 ${G.t%60|0}초</p>`+(host?(win?'<button id="go">무한 모드 계속</button>':'')+'<button id="re">처음부터</button>':'<p>방장의 선택을 기다리는 중…</p>'));
  if(host){$('#re').onclick=start;if(win)$('#go').onclick=()=>{G.over=0;G.endless=1;G.nb=G.t+120}}
 }else if(c){
  const key='lv'+G.lv;if(screen===key)return;
  const w=G.p[i].w;
  show(key,`<h2>레벨 ${G.lv}!</h2>`+c.map((u,n)=>`<button data-n="${n}">${u>5?'★ '+UP[u]+' Lv'+(w[u-6]+1):UP[u]}</button>`).join(''));
  ui.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   if(host)choose(0,+b.dataset.n);else send({pick:+b.dataset.n,lv:G.lv});
   b.textContent='✓ '+b.textContent;
  });
 }else if(G.pick)show('pw','<p>친구가 고르는 중…</p>');
 else show('','');
}
function send(m){
 const p=G&&G.p[1];
 ch.send({type:'broadcast',event:'in',payload:{id:me,...(p?{x:Math.round(p.x),y:Math.round(p.y)}:{}),...m}});
}
function loop(now){
 const d=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
 if(!stick){const a=(keys.d?1:0)-(keys.a?1:0),b=(keys.s?1:0)-(keys.w?1:0),l=Math.hypot(a,b)||1;input=[a/l,b/l]}
 if(host&&G){
  if(guest&&now-seen>3000&&G.pick&&G.pick[1])choose(1,0);
  step(d);
 }
 if(G)glide(d);
 if(ch&&now-sent>(host?80:66)){sent=now;
  if(!host)send();
  else if(G&&guest)ch.send({type:'broadcast',event:'st',payload:snapshot()});
 }
 if(G){fx(now);draw(now,d);hud()}
 requestAnimationFrame(loop);
}
const size=()=>{const r=devicePixelRatio||1;cv.width=innerWidth*r;cv.height=innerHeight*r;x.setTransform(r,0,0,r,0,0)};
addEventListener('resize',size);size();
cv.onpointerdown=e=>{stick={x:e.clientX,y:e.clientY,id:e.pointerId};input=[0,0]};
addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;const a=e.clientX-stick.x,b=e.clientY-stick.y,l=Math.max(40,Math.hypot(a,b));input=[a/l,b/l]});
const up=e=>{if(stick&&e.pointerId===stick.id){stick=null;input=[0,0]}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>keys[e.key]=1);addEventListener('keyup',e=>keys[e.key]=0);
menu();requestAnimationFrame(loop);
