/* 소리: 발진기 4개를 한 번만 만들어 계속 재사용한다. 효과음마다 새로 만들지 않는다 */
let rig=null,rigOf=null;
const lastHit={},LOUD={sine:.05,triangle:.06,square:.02,sawtooth:.02};
function buildRig(){
 rig={};rigOf=ac;
 for(const type in LOUD){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type;g.gain.value=0;o.connect(g);g.connect(ac.destination);o.start();
  rig[type]={o,g,long:0};
 }
}
sfx=(f,d,type)=>{
 if(!ac)return;
 if(ac.state!=='running'){ac.resume().catch(()=>{});return}
 if(rigOf!==ac)buildRig();
 const v=rig[type],ms=performance.now(),now=ac.currentTime;
 if(d<.12&&ms-(lastHit[type]||0)<90)return; // 짧은 소리는 간격을 둔다
 if(d<.3&&now<v.long)return; // 긴 소리가 울리는 동안은 끊지 않는다
 if(d>=.3)v.long=now+d;
 lastHit[type]=ms;
 const fr=v.o.frequency,gn=v.g.gain;
 fr.cancelScheduledValues(now);fr.setValueAtTime(f,now);fr.exponentialRampToValueAtTime(Math.max(40,f/2),now+d);
 gn.cancelScheduledValues(now);gn.setTargetAtTime(LOUD[type],now,.005);gn.setTargetAtTime(0,now+d*.6,d*.15);
};
