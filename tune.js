/* 사라진 그림 복구, 자동 부활, 무한모드 강화, 보스 보상. 마지막에 불러온다 */
// 아이폰은 메모리가 부족하거나 앱을 전환하면 미리 그려 둔 작은 그림을 지워버릴 수 있다. 원본을 보관했다가 다시 칠한다
const keep=[...new Set([...HEROES.flat(),...MOB,...GEM,HEART,SWORD].flatMap(c=>c.white?[c,c.white]:[c]).concat(tile))];
const saved=keep.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height));
let floor2=floor,mendAt=0;
function mend(){
 keep.forEach((c,i)=>{c.width=c.width;c.getContext('2d').putImageData(saved[i],0,0)});
 floor2=x.createPattern(tile,'repeat');
}
for(const n of ['visibilitychange','pageshow','focus'])addEventListener(n,mend);
const yFill=x.fillRect.bind(x);
x.fillRect=(a,b,c,d)=>{if(c===W&&d===W)x.fillStyle=floor2;yFill(a,b,c,d)};

UP[11]='✦관통 +1';UP[12]='치명타 확률 +12.5%';
const yStep=step,yEnemy=enemy,yHit=hit,yRoute=route,yDraw=draw;
draw=(now,d)=>{if(now-mendAt>2000){mendAt=now;mend()}yDraw(now,d)};
route=(b,pb)=>{
 if(!b.cr){
  const p=G.p[1]&&hyp(b,G.p[1])<hyp(b,G.p[0])?G.p[1]:G.p[0];
  b.cr=1;if(Math.random()<.125*(p.w[6]|0))b.d*=2;
 }
 yRoute(b,pb);
};
step=d=>{
 if(G.paused||G.over||G.pick)return;
 const lv=G.lv;
 yStep(d);
 if(G.lv>lv)G.need=6+7*(G.lv-1);
 if(G.over)return;
 for(const p of G.p){ // 쓰러지고 60초가 지나면 스스로 부활
  if(!p.dn){p.gone=0;continue}
  p.gone=(p.gone||0)+d;
  if(p.gone>=60){p.dn=0;p.rv=0;p.gone=0;p.hp=p.mx/2;p.safe=2}
 }
 if(!G.endless)return;
 G.ex2=(G.ex2||0)+d*(1+G.et/45);
 while(G.ex2>=1){
  G.ex2--;
  if(G.e.length<Math.min(220,90+G.et))enemy(Math.random()<.15?4:Math.random()<.25?3:Math.random()<.5?1:0);
 }
};
enemy=(type,from)=>{
 yEnemy(type,from);
 if(!G.endless)return;
 const e=G.e[G.e.length-1];
 if(type===2){e.hp*=1+.8*G.bn;G.bm=e.hp}
 else if(type!==5)e.hp*=1+G.et/60+(G.et/200)**2;
};
hit=(e,dmg)=>{
 const was=e.hp>0;yHit(e,dmg);
 if(!was||e.hp>0||e.type!==2)return;
 for(let i=0;i<24;i++){const a=i/24*6.283,r=50+i%3*32;G.g.push({x:clamp(e.x+Math.cos(a)*r),y:clamp(e.y+Math.sin(a)*r),v:10})}
};
