/* 움직임 미리계산: 친구 폰이 몹을 직접 움직이고, 받은 위치로는 조금씩 바로잡는다. 마지막에 불러온다 */
const _apply6=apply,_glide6=glide,_send6=send,_snap6=snapshot,_connect6=connect;
let cur=null,prev6=null,foes=new Map(),lead=.1,et=0,etAt=0,clock=0,hx=0,hy=0;

// 왕복 지연 측정: 친구가 보낸 시각을 방장이 되돌려 준다
send=m=>_send6({ts:performance.now(),...m});
connect=(h,code)=>{
 _connect6(h,code);
 ch.on('broadcast',{event:'in'},({payload:m})=>{if(host&&m.id===guest&&m.ts){et=m.ts;etAt=performance.now()}});
};
snapshot=()=>({..._snap6(),et,hold:performance.now()-etAt});

// 방장과 같은 규칙: 가까운 사람을 향해 걸어간다. 보스는 관측한 속도를 쓴다
function vel(o){
 if(o.type===2||o.type===5){const c=v=>Math.max(-360,Math.min(360,v));return [c(o.vx),c(o.vy)]}
 let t,best=1e9;for(const p of G.p){const q=hyp(p,o);if(!p.dn&&q<best){best=q;t=p}}
 if(!t||best<6)return [0,0];
 const s=T[o.type][1]+Math.min(G.t,600)/12;return [(t.x-o.x)/best*s,(t.y-o.y)/best*s];
}
apply=s=>{
 if(G&&G.st!=null)G.t=G.st;
 _apply6(s);
 const now=performance.now(),t=s.s[0];
 if(s.et){const l=(now-s.et-s.hold)/2000;if(l>=0&&l<1)lead+=(Math.min(l,.25)-lead)*.1}
 G.st=t;
 if(cur&&t<cur.t){foes.clear();cur=null;clock=t}
 const dt=cur?t-cur.t:0,next=new Map();
 for(const [id,x,y,type,hp] of s.e){
  const o=foes.get(id)||{id,x,y,ex:0,ey:0,vx:0,vy:0,fresh:1};
  if(dt>.01&&o.sx!=null){o.vx=(x-o.sx)/dt;o.vy=(y-o.sy)/dt}
  Object.assign(o,{sx:x,sy:y,type,hp});next.set(id,o);
 }
 foes=next;
 for(const o of foes.values()){
  const [vx,vy]=vel(o),gx=o.sx+vx*lead,gy=o.sy+vy*lead;
  if(o.fresh||Math.hypot(gx-o.x,gy-o.y)>120){o.x=gx;o.y=gy;o.ex=o.ey=0;o.fresh=0}
  else{o.ex=gx-o.x;o.ey=gy-o.y}
 }
 prev6=cur;cur={t,at:now,s};
};
glide=d=>{
 // 이전 단계의 부드럽게 하기가 예측 중인 몹을 건드리지 않게 비운다
 if(!host&&cur&&!G.paused)G.e=[];
 _glide6(d);
 if(host||!cur)return;
 if(G.paused){G.t=clock;return}
 const age=Math.min(.35,(performance.now()-cur.at)/1000),frozen=G.pick||G.over,s=cur.s;
 if(!frozen){const goal=cur.t+age+lead;if(goal-clock>.5)clock=goal;else clock+=Math.max(0,d+(goal-clock)*Math.min(1,d*1.5))}
 G.t=clock;
 const k=1-Math.exp(-d*8);
 for(const o of foes.values()){
  if(!frozen&&age<.35){const [vx,vy]=vel(o);o.x+=vx*d;o.y+=vy*d}
  o.x+=o.ex*k;o.y+=o.ey*k;o.ex*=1-k;o.ey*=1-k;
 }
 G.e=[...foes.values()];
 const me_=G.p[1],h=G.p[0];
 // 방장 캐릭터도 진행 방향으로 미리 예측
 const a=s.p[0],b=prev6?prev6.s.p[0]:a,span=prev6?cur.t-prev6.t:0,c=(v,m)=>Math.max(-m,Math.min(m,v));
 const go=frozen?0:Math.min(age+lead,.25);
 const gx=a[0]+(span>.01?c((a[0]-b[0])/span,300):0)*go,gy=a[1]+(span>.01?c((a[1]-b[1])/span,300):0)*go;
 if(Math.hypot(gx-hx,gy-hy)>150){hx=gx;hy=gy}
 const m=1-Math.exp(-d*14);hx+=(gx-hx)*m;hy+=(gy-hy)*m;h.x=hx;h.y=hy;
 // 총알: 늦게 와도 계속 날아가고, 몹에 닿으면 사라진다
 const ox=me_&&s.p[1]?c(me_.x-s.p[1][0],140):0,oy=me_&&s.p[1]?c(me_.y-s.p[1][1],140):0;
 const fly=(x,y,vx,vy,q,mine)=>({x:x+vx*q+(mine?ox:0),y:y+vy*q+(mine?oy:0),vx,vy});
 const t1=frozen?0:age;
 G.b=s.b.map(([x,y,vx,vy,o])=>fly(x,y,vx,vy,t1,o)).filter(u=>!G.e.some(e=>Math.abs(e.x-u.x)<14&&Math.abs(e.y-u.y)<14));
 G.q=s.q.map(([x,y,vx,vy])=>fly(x,y,vx,vy,frozen?0:age+lead));
 if(me_)for(const [id,o] of mem)if(!foes.has(id)&&(Math.abs(o.x-me_.x)>innerWidth/2+60||Math.abs(o.y-me_.y)>innerHeight/2+60))mem.delete(id);
};
