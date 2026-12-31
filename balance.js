/* 밸런스와 추가 콘텐츠: game.js 뒤에 불러와 규칙을 덧입힌다 */
// T: [hp, 속도, 반경, 초당 피해, 경험치]
for(const i of [0,1,3,4]){T[i][0]*=1.05;T[i][1]*=1.08;T[i][3]*=1.35}
T[2][0]=11000;T[2][3]=45;
T.push([1400,40,46,28,40]); // 5: 중간보스(거대 골렘)
MOB.push(MOB[3]);MS.push(8);MCOL.push('#ffd447');
const HEART=spr(['.kk.kk.','krwkrrk','krrrrrk','.krrrk.','..krk..','...k...']);

const _start=start,_enemy=enemy,_hit=hit,_step=step,_snapshot=snapshot,_apply=apply;
start=()=>{_start();Object.assign(G,{h:[],mid:0,mm:1,bn:0,et:0,ex:0,hcd:0})};
enemy=(type,from)=>{
 _enemy(type,from);const e=G.e[G.e.length-1];
 if(type===5)G.mm=e.hp;
 if(type===2&&G.endless){e.hp*=1+.7*++G.bn;G.bm=e.hp} // 무한모드 보스는 나올수록 단단해진다
};
hit=(e,dmg)=>{
 const was=e.hp>0;_hit(e,dmg);
 if(!was||e.hp>0)return;
 const boss=e.type===2||e.type===5;
 // 회복 아이템: 일반 몹 0.8%, 상위 몹 5%, 보스는 확정 (한 번 나오면 20초 대기)
 if(boss||(G.hcd<=0&&Math.random()<(e.type>2?.05:.008))){G.h.push({x:e.x,y:e.y});G.hcd=20;if(G.h.length>5)G.h.shift()}
};
step=d=>{
 if(G.over||G.pick)return;
 _step(d);G.hcd-=d;
 if(G.over)return;
 if(!G.mid&&G.t>=180){G.mid=1;enemy(5);sfx(90,.8,'sawtooth');shake=18}
 const alive=G.p.filter(p=>!p.dn);
 for(const e of G.e)if(e.type===5&&alive.length){
  let t=alive[0];for(const p of alive)if(hyp(p,e)<hyp(t,e))t=p;
  bossAI(e,t,d);
 }
 // 추가 스폰: 1분 이후 늘어나고, 무한모드에서는 시간이 갈수록 계속 많아진다
 if(G.endless)G.et+=d;
 G.ex+=d*(G.t>60?.35:0)*(G.p.length>1?1.3:1)+d*(G.endless?.3+G.et/150:0);
 while(G.ex>=1){G.ex--;if(G.e.length<Math.min(130,70+G.et/4))enemy(G.t>170&&Math.random()<.12?4:G.t>80&&Math.random()<.2?3:Math.random()<.4?1:0)}
 G.h=G.h.filter(h=>{
  const p=alive.find(p=>p.hp<p.mx&&hyp(p,h)<28);
  if(!p)return true;
  p.hp=Math.min(p.mx,p.hp+p.mx*.35);effect(1,p.x,p.y,50);return false;
 });
};
snapshot=()=>({..._snapshot(),h:G.h.map(h=>({x:Math.round(h.x),y:Math.round(h.y)})),mm:G.mm});
apply=s=>{_apply(s);G.h=s.h||[];G.mm=s.mm};

// 벽 테두리를 그린 직후(월드 좌표)에 회복 아이템과 중간보스 체력바를 그린다
const _wall=x.strokeRect.bind(x);
x.strokeRect=(...a)=>{
 _wall(...a);
 for(const h of G.h||[])pic(HEART,h.x,h.y+Math.sin(performance.now()/120)*4,4);
 for(const e of G.e)if(e.type===5){
  label('중간보스',e.x,e.y-62,14,'#ffd447');
  x.fillStyle='#1a1423';x.fillRect(e.x-42,e.y-56,84,8);x.fillStyle='#d43d3d';x.fillRect(e.x-40,e.y-54,80*Math.max(0,e.hp/G.mm),4);
 }
};
