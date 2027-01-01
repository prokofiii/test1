/* 밸런스와 추가 콘텐츠: game.js 뒤에 불러와 규칙을 덧입힌다 */
// T: [hp, 속도, 반경, 초당 피해, 경험치]
for(const i of [0,1,3,4]){T[i][0]*=1.05;T[i][1]*=1.08;T[i][3]*=1.35}
T[2][0]=11000;T[2][3]=45;
T.push([1400,40,46,28,40]); // 5: 중간보스(거대 골렘)
MOB.push(MOB[3]);MS.push(8);MCOL.push('#ffd447');
const HEART=spr(['.kk.kk.','krwkrrk','krrrrrk','.krrrk.','..krk..','...k...']);
GEM[2]=spr(['.kkk.','kwppk','kpppk','.kpk.','..k..']); // 큰 경험치 보석은 보라색

// 레벨업: %는 처음 기본값 기준으로 합산, ✦선택지(9,10)만 복리
UP[0]='공격력 +50%';UP[1]='공격 속도 +30%';UP[2]='이동 속도 +12%';UP[5]='보석 흡수 범위 +60%';
UP[9]='✦대박 공격력 ×1.3';UP[10]='✦대박 공속 ×1.25';
const BASE={dmg:12,rate:.55,spd:185,mag:100};
function init(p){
 if(p.ud!=null)return;
 Object.assign(p,BASE,{ud:0,ur:0,us:0,um:0,md:1,mr:1});p.w[3]=0;p.w[4]=0;
}
choose=(i,c)=>{
 if(!G.pick||!G.pick[i])return;
 const u=G.pick[i][c],p=G.p[i];init(p);
 if(u==0)p.ud++;if(u==1)p.ur++;if(u==2)p.us++;if(u==5)p.um++;
 if(u==3)p.n++;if(u==4){p.mx+=30;p.hp=Math.min(p.mx,p.hp+60)}
 if(u>5)p.w[u-6]++;
 if(u==9)p.md*=1.3;if(u==10)p.mr*=1.25;
 p.dmg=BASE.dmg*(1+.5*p.ud)*p.md;p.rate=BASE.rate/((1+.3*p.ur)*p.mr);
 p.spd=BASE.spd*(1+.12*p.us);p.mag=BASE.mag*(1+.6*p.um);
 G.pick[i]=null;if(!G.pick[0]&&!G.pick[1])G.pick=null;
};
const _three=three;
three=p=>{
 const a=_three(p);
 if(Math.random()<.15)a[a.findIndex(u=>u<6)]=Math.random()<.5?9:10;
 return a;
};

const _start=start,_enemy=enemy,_hit=hit,_step=step,_snapshot=snapshot,_apply=apply;
start=()=>{_start();T[2][3]=45;Object.assign(G,{h:[],mid:0,mm:1,bn:0,et:0,ex:0,hcd:0})};
enemy=(type,from)=>{
 _enemy(type,from);const e=G.e[G.e.length-1];
 if(type!==2&&type!==5)e.hp*=(1+G.t/230)/(1+G.t/150); // 후반 몹 체력 완화
 if(type===5)G.mm=e.hp;
 if(type===2&&G.endless){ // 무한모드 보스는 체력과 공격력이 가파르게 오른다
  const n=++G.bn;e.hp*=1+.9*n+.25*n*n;G.bm=e.hp;T[2][3]=45+15*n;
 }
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
 G.p.forEach(init);
 _step(d);G.hcd-=d;
 if(G.over)return;
 if(!G.mid&&G.t>=180){G.mid=1;enemy(5);sfx(90,.8,'sawtooth');shake=18}
 const alive=G.p.filter(p=>!p.dn);
 for(const e of G.e){
  if(e.type===2&&G.bn)e.cd-=d*Math.min(1,.2*G.bn); // 스킬도 더 자주
  if(e.type!==5||!alive.length)continue;
  let t=alive[0];for(const p of alive)if(hyp(p,e)<hyp(t,e))t=p;
  bossAI(e,t,d);
 }
 // 추가 스폰: 1분 이후 늘어나고, 무한모드에서는 시간이 갈수록 빠르게 많아진다
 if(G.endless)G.et+=d;
 G.ex+=d*(G.t>60?.35:0)*(G.p.length>1?1.3:1)+d*(G.endless?.8+G.et/60:0);
 while(G.ex>=1){G.ex--;if(G.e.length<Math.min(180,70+G.et/2))enemy(G.t>170&&Math.random()<.12+G.et/3000?4:G.t>80&&Math.random()<.2?3:Math.random()<.4?1:0)}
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
