/* 일시정지, 대쉬, 조이스틱 모드(직접 조준), 키보드·마우스 */
let man=0,aim=0,aimed=0,L=null,R=null,pm=null,dashT=0,inv=0,dcd=0,dd=[1,0],old=[],foc=0,pt=0,navY=0,dashSet=null;
try{const v=localStorage.getItem('dash');if(v!==null)dashSet=v==='1'}catch(e){}
const dashOn=()=>dashSet??!!man;
const btn=css=>{const b=document.createElement('button');b.style.cssText='position:fixed;display:none;padding:0;'+css;document.body.appendChild(b);return b};
const icon=spr(['..kkkkkkk..','.kpppppppk.','kpppppppppk','kppwwpwwppk','kppwwpwwppk','kppwwpwwppk','kppwwpwwppk','kpppppppppk','.kpppppppk.','..kkkkkkk..']).toDataURL();
const pz=btn(`right:12px;top:calc(22px + env(safe-area-inset-top,0px));width:33px;height:30px;border:0;box-shadow:none;image-rendering:pixelated;background:url(${icon}) center/100% 100% no-repeat`);
pz.setAttribute('aria-label','일시정지');
const db2=btn('right:20px;bottom:calc(110px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:50%;font-size:13px;border:3px solid #1a1423;box-shadow:none');
db2.textContent='대쉬';
const own=()=>G&&G.p[host?0:1];
function pause(){if(!G||G.over)return;if(host)G.paused=!G.paused;else send({pz:1})}
function dash(){
 const p=own();if(!(man||dashOn())||!p||p.dn||dcd>0||G.paused||G.pick||G.over)return;
 const l=Math.hypot(...input);dd=l>.2?[input[0]/l,input[1]/l]:[Math.cos(aim),Math.sin(aim)];
 dashT=.13;inv=.25;dcd=2;sfx(700,.15,'sawtooth');burst(p.x,p.y,6,'#c9ced8');
}
pz.onclick=pause;db2.onpointerdown=dash;

// 키보드: WASD(한글 입력 상태 포함)와 방향키 이동, 스페이스 대쉬
const KEY={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
addEventListener('keydown',e=>{if(!G)return;const k=KEY[e.code];if(k){keys[k]=1;e.preventDefault()}if(e.code==='Space'){e.preventDefault();dash()}if(e.code==='Escape')pause()});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)keys[k]=0});

// 메뉴에 조이스틱 모드 선택 버튼
ui.insertAdjacentHTML('beforeend','<button id="joy">🎮 조이스틱 모드: 꺼짐</button>');
const touch0=cv.onpointerdown;
$('#joy').onclick=()=>{
 man=1-man;$('#joy').textContent='🎮 조이스틱 모드: '+(man?'켜짐':'꺼짐');
 cv.onpointerdown=man?e=>{if(e.pointerType==='mouse')return;const s={id:e.pointerId,x:e.clientX,y:e.clientY,v:[0,0]};if(e.clientX<innerWidth/2)L=s;else R=s}:touch0;
};
addEventListener('pointermove',e=>{
 if(man&&e.pointerType==='mouse'){aim=Math.atan2(e.clientY-innerHeight/2,e.clientX-innerWidth/2);aimed=1}
 for(const s of [L,R])if(s&&s.id===e.pointerId){const a=e.clientX-s.x,b=e.clientY-s.y,l=Math.max(40,Math.hypot(a,b));s.v=[a/l,b/l]}
});
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(L&&L.id===e.pointerId)L=null;if(R&&R.id===e.pointerId)R=null});

// 게임패드: 왼쪽 스틱 이동, 오른쪽 스틱 조준, A/RB/RT 대쉬, START 일시정지
function pad(now){
 const d=Math.min(.05,(now-pt)/1000);pt=now;dcd-=d;inv-=d;
 const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);
 const hit_=i=>g&&g.buttons[i]&&g.buttons[i].pressed&&!old[i];
 let mv=null,av=null;
 if(g){
  const a=g.axes;
  if(Math.hypot(a[0],a[1])>.2)mv=[a[0],a[1]];
  if(Math.hypot(a[2]||0,a[3]||0)>.3)av=[a[2],a[3]];
 }
 if(L)mv=L.v;if(R&&Math.hypot(...R.v)>.3)av=R.v;
 pm=mv;
 if(av){aim=Math.atan2(av[1],av[0]);aimed=1}else if(!aimed&&mv)aim=Math.atan2(mv[1],mv[0]);
 const list=ui.style.display==='none'?[]:[...ui.querySelectorAll('button')];
 if(g&&list.length){
  const y=g.axes[1]>.5?1:g.axes[1]<-.5?-1:0;
  if(hit_(13)||(y===1&&navY!==1))foc++;
  if(hit_(12)||(y===-1&&navY!==-1))foc--;
  navY=y;foc=(foc+list.length)%list.length;
  list.forEach((b,i)=>b.style.outline=i===foc?'4px solid #fff':'');
  if(hit_(0))list[foc].click();
 }else if(hit_(0)||hit_(5)||hit_(7))dash();
 if(hit_(9))pause();
 old=g?g.buttons.map(b=>b.pressed):[];
 const live=G&&!G.over;
 pz.style.display=live?'block':'none';
 db2.style.display=live&&dashOn()&&ui.style.display==='none'?'block':'none';
 db2.style.opacity=dcd>0?.2:.55;
 requestAnimationFrame(pad);
}
requestAnimationFrame(pad);

const _step2=step,_glide=glide,_draw=draw,_hud=hud,_send=send,_snap=snapshot,_apply2=apply,_connect=connect,_start2=start;
start=()=>{_start2();G.paused=false;aimed=0};
connect=(h,code)=>{
 _connect(h,code);
 ch.on('broadcast',{event:'in'},({payload:m})=>{
  if(!host||!G||m.id!==guest)return;
  const p=G.p[1];if(p){p.man=m.man;p.aim=m.aim;p.inv=m.ds}
  if(m.pz&&!G.over)G.paused=!G.paused;
 });
};
send=m=>_send({man,aim:+aim.toFixed(2),ds:inv>0,...m});
snapshot=()=>({..._snap(),ps:G.paused});
apply=s=>{_apply2(s);G.paused=s.ps};
step=d=>{
 if(G.paused||G.over||G.pick)return;
 if(man&&pm)input=pm;
 const me_=G.p[0];me_.man=man;me_.aim=aim;me_.inv=inv>0;
 const saved=G.p.map(p=>{const s={p,hp:p.hp,cd:p.cd};if(p.inv)p.hp=1e9;if(p.man)p.cd=1e9;return s});
 _step2(d);
 for(const {p,hp,cd} of saved){
  if(p.inv)p.hp=hp;
  if(!p.man)continue;
  p.cd=cd-d;
  if(p.cd<=0&&!p.dn&&!G.over){ // 직접 조준한 방향으로 발사
   p.cd=p.rate;
   for(let k=0;k<p.n;k++){const a=p.aim+(k-(p.n-1)/2)*.18;G.b.push({x:p.x,y:p.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,d:p.dmg,life:1})}
  }
 }
};
glide=d=>{
 if(G.paused)return;
 if(man&&pm)input=pm;
 _glide(d);
 const p=own();
 if(dashT>0&&p&&!p.dn&&!G.pick&&!G.over){dashT-=d;p.x=clamp(p.x+dd[0]*550*d);p.y=clamp(p.y+dd[1]*550*d);burst(p.x,p.y,1,'#c9ced8')}
};
draw=(now,d)=>{
 _draw(now,G.paused?0:d);
 if(!man)return;
 const ax=innerWidth/2+Math.cos(aim)*24,ay=innerHeight/2+Math.sin(aim)*24;
 box(ax,ay,8,'#1a1423');box(ax,ay,4,'#ffd447');
 for(const s of [L,R])if(s){dot(s.x,s.y,50,'#fff2');dot(s.x+s.v[0]*40,s.y+s.v[1]*40,20,'#fff6')}
};
hud=()=>{
 if(!G.paused||G.over)return _hud();
 const key='pause'+dashOn();if(screen===key)return;
 show(key,`<h1>일시정지</h1><button id="res">계속하기</button><button id="dset">대쉬 버튼: ${dashOn()?'켜짐':'꺼짐'}</button>`);
 $('#res').onclick=pause;
 $('#dset').onclick=()=>{dashSet=!dashOn();try{localStorage.setItem('dash',dashSet?'1':'0')}catch(e){}};
};
