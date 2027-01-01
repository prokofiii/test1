/* 피격 무적: 연속 피해 대신 한 방씩 맞고 잠깐 무적. 마지막에 불러온다 */
const SAFE=.4,POW=.65,BULLET=18;
const _step3=step,_snap3=snapshot,_apply3=apply,_pic=pic;
step=d=>{
 if(G.paused||G.over||G.pick)return;
 // 기존 피해 계산은 임시 체력으로 흡수하고, 아래에서 피해를 다시 적용한다
 const saved=G.p.filter(p=>!p.dn).map(p=>{const s={p,hp:p.hp};p.hp=1e9;return s});
 _step3(d);
 for(const {p,hp} of saved){
  const shot=1e9-p.hp>=13&&!p.inv;
  p.hp=hp;p.safe=(p.safe||0)-d;
  if(p.inv||p.safe>0)continue;
  let max=0,n=0;
  for(const e of G.e)if(hyp(p,e)<T[e.type][2]+6){n++;max=Math.max(max,T[e.type][3])}
  // 가장 센 적의 한 방 + 겹친 적 하나당 12%(최대 6마리)
  const dmg=Math.max(max*POW*(1+.12*Math.min(Math.max(n-1,0),6)),shot?BULLET:0);
  if(!dmg)continue;
  p.hp-=dmg;p.safe=SAFE;
  if(p.hp<=0){p.hp=0;p.dn=1}
 }
 // 회복 하트는 실제 체력으로 돌아온 뒤에 줍는다
 G.h=G.h.filter(h=>{
  const p=G.p.find(p=>!p.dn&&p.hp<p.mx&&hyp(p,h)<28);
  if(!p)return true;
  p.hp=Math.min(p.mx,p.hp+p.mx*.35);effect(1,p.x,p.y,50);return false;
 });
 if(G.p.every(p=>p.dn))G.over=2;
};
snapshot=()=>({..._snap3(),sf:G.p.map(p=>p.safe>0?1:0)});
apply=s=>{_apply3(s);G.p.forEach((p,i)=>p.safe=s.sf&&s.sf[i])};
// 무적인 동안 캐릭터가 깜빡인다
pic=(img,...a)=>{
 const n=HEROES.findIndex(h=>h.includes(img));
 if(n>=0&&G&&G.p[n]&&G.p[n].safe>0&&performance.now()%140<70)return;
 _pic(img,...a);
};
