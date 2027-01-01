/* 2인 배율 완화 + 친구 화면 부드럽게. 마지막에 불러온다 */
const _enemy4=enemy,_step4=step,_glide4=glide,_apply4=apply;
// 2인 배율: 체력 1.5→1.4, 등장 1.4→1.3, 추가 등장 1.3→1.2
enemy=(type,from)=>{
 _enemy4(type,from);
 if(G.p.length<2)return;
 const e=G.e[G.e.length-1];e.hp*=1.4/1.5;
 if(type===2)G.bm=e.hp;if(type===5)G.mm=e.hp;
};
step=d=>{
 const was=spawn;_step4(d);
 if(G.p.length<2||G.paused||G.pick||G.over)return;
 if(spawn>was)spawn*=1.4/1.3;
 if(G.t>60)G.ex-=d*.035;
};

// 친구 화면: 받은 상태를 모아 두고, DELAY만큼 과거를 일정한 속도로 재생한다
const DELAY=.18,mixv=(a,b,k)=>a+(b-a)*k;
let buf=[],rt=0;
apply=s=>{
 _apply4(s);
 const t=s.s[0];
 if(buf.length&&t<buf[buf.length-1].t){buf=[];rt=t}
 buf.push({t,e:s.e,em:new Map(s.e.map(a=>[a[0],a])),b:s.b,q:s.q,h:s.p[0]});
 if(buf.length>20)buf.shift();
};
glide=d=>{
 // 방장은 초당 약 15번 보내도록 전송 시점을 당긴다
 if(host&&performance.now()-sent>55)sent=-1e9;
 _glide4(d);
 if(host||G.paused||!buf.length)return;
 const last=buf[buf.length-1],goal=last.t-DELAY;
 if(Math.abs(goal-rt)>.7)rt=goal;else rt+=d+(goal-rt)*Math.min(1,d*1.5);
 rt=Math.min(rt,last.t);
 let i=buf.length-1;while(i>0&&buf[i].t>rt)i--;
 const A=buf[i],B=buf[i+1]||A,k=B.t>A.t?Math.max(0,Math.min(1,(rt-A.t)/(B.t-A.t))):0,dt=rt-A.t;
 G.t=Math.max(0,rt);
 G.e=B.e.map(([id,x,y,type,hp])=>{const a=A.em.get(id);return {id,type,hp,x:a?mixv(a[1],x,k):x,y:a?mixv(a[2],y,k):y,tx:x,ty:y}});
 const fly=([x,y,vx,vy])=>({x:x+vx*dt,y:y+vy*dt,vx,vy});
 G.b=A.b.map(fly);G.q=A.q.map(fly);
 const p=G.p[0];p.x=mixv(A.h[0],B.h[0],k);p.y=mixv(A.h[1],B.h[1],k);
};
