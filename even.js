/* 선택지를 비교적 고르게, 화면이 작아지는 오류 수정. 마지막에 불러온다 */
// 가중치를 준 공정한 뽑기. 공격력만 조금 더 잘 나온다
const pickW=(pool,n,w)=>{
 const out=[];pool=[...pool];
 while(out.length<n&&pool.length){
  let r=Math.random()*pool.reduce((s,u)=>s+w(u),0),i=0;
  while(i<pool.length-1&&(r-=w(pool[i]))>0)i++;
  out.push(...pool.splice(i,1));
 }
 return out;
};
three=p=>{
 const skill=pickW([6,7,8,14].filter(u=>lvOf(p,u)<5),1,()=>1);
 const a=[...skill,...pickW([0,1,2,3,4,5,12,13],3-skill.length,u=>u===0?1.35:1)];
 const r=Math.random(),i=skill.length+(Math.random()*(a.length-skill.length)|0);
 if(r<.15&&lvOf(p,11)<4)a[i]=11;else if(r<.23)a[i]=r<.19?9:10;
 return pickW(a,3,()=>1);
};
// 아이폰이 화면 설정을 초기화하면 1/3 크기로 그려지므로, 매번 배율을 다시 잡는다
const zDraw=draw;
draw=(now,d)=>{const r=devicePixelRatio||1;x.setTransform(r,0,0,r,0,0);zDraw(now,d)};
