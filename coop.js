/* 2인 배율, 대박 수치, 친구 화면 재생 */
const _enemy4=enemy,_step4=step,_glide4=glide,_apply4=apply,_choose4=choose;
UP[9]='✦대박 공격력 ×1.15';UP[10]='✦대박 공속 ×1.1';
choose=(i,c)=>{
 const u=G.pick&&G.pick[i]&&G.pick[i][c];_choose4(i,c);const p=G.p[i];
 if(u===9){p.md*=1.15/1.12;p.dmg*=1.15/1.12}
 if(u===10){p.mr*=1.1/1.08;p.rate/=1.1/1.08}
};
// 2인: 체력 1.1배, 기본 등장 1.5배, 추가 등장 1.2배
enemy=(type,from)=>{
 _enemy4(type,from);
 if(G.p.length<2)return;
 const e=G.e[G.e.length-1];e.hp*=1.1/1.5;
 if(type===2)G.bm=e.hp;if(type===5)G.mm=e.hp;
};
step=d=>{
 const was=spawn;_step4(d);
 if(G.p.length<2||G.paused||G.pick||G.over)return;
 if(spawn>was)spawn*=1.4/1.5;
 if(G.t>60)G.ex-=d*.035;
};

// 친구 화면: 통신 상태에 맞춘 짧은 지연(0.06~0.18초)으로 받은 위치 사이를 재생
const mixv=(a,b,k)=>a+(b-a)*k;
let buf=[],rt=0,arr=0,gap=70,dev=20,delay=.12;
apply=s=>{
 _apply4(s);
 const t=s.s[0],now=performance.now(),iv=Math.min(400,now-arr);arr=now;
 gap=gap*.9+iv*.1;dev=dev*.9+Math.abs(iv-gap)*.1;
 delay=Math.max(.06,Math.min(.18,(gap*.6+dev*2)/1000));
 if(buf.length&&t<buf[buf.length-1].t){buf=[];rt=t}
 buf.push({t,e:s.e,em:new Map(s.e.map(a=>[a[0],a])),b:s.b,q:s.q,h:s.p[0],m:s.p[1]});
 if(buf.length>20)buf.shift();
};
glide=d=>{
 if(host&&performance.now()-sent>55)sent=-1e9;
 _glide4(d);
 if(host||G.paused||!buf.length)return;
 const last=buf[buf.length-1],goal=last.t-delay;
 if(Math.abs(goal-rt)>.5)rt=goal;else rt+=d+(goal-rt)*Math.min(1,d*2);
 rt=Math.min(rt,last.t);
 let i=buf.length-1;while(i>0&&buf[i].t>rt)i--;
 const A=buf[i],B=buf[i+1]||A,k=B.t>A.t?Math.max(0,Math.min(1,(rt-A.t)/(B.t-A.t))):0,dt=rt-A.t;
 G.t=Math.max(0,rt);
 G.e=B.e.map(([id,x,y,type,hp])=>{const a=A.em.get(id);return {id,type,hp,x:a?mixv(a[1],x,k):x,y:a?mixv(a[2],y,k):y,tx:x,ty:y}});
 const h=G.p[0];h.x=mixv(A.h[0],B.h[0],k);h.y=mixv(A.h[1],B.h[1],k);
 // 내 총알은 지금 내 캐릭터 위치에서 나가도록 어긋난 만큼 옮긴다
 const me_=G.p[1];let ox=0,oy=0;
 if(me_&&A.m){const c=v=>Math.max(-140,Math.min(140,v));ox=c(me_.x-mixv(A.m[0],B.m[0],k));oy=c(me_.y-mixv(A.m[1],B.m[1],k))}
 const fly=([x,y,vx,vy,o])=>({x:x+vx*dt+(o?ox:0),y:y+vy*dt+(o?oy:0),vx,vy});
 G.b=A.b.map(fly);G.q=A.q.map(([x,y,vx,vy])=>fly([x,y,vx,vy,0]));
 // 화면 밖에서 전송 대상에서 빠진 몹은 죽은 것으로 치지 않는다
 if(me_){const ids=new Set(G.e.map(e=>e.id));
  for(const [id,o] of mem)if(!ids.has(id)&&(Math.abs(o.x-me_.x)>innerWidth/2+60||Math.abs(o.y-me_.y)>innerHeight/2+60))mem.delete(id)}
};
