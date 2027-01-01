/* 통신: 두 폰 직접 연결(WebRTC), 실패하면 서버 경유. 밀린 데이터는 버린다 */
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
let pc,dc,raw,H={},seq=0,ack=0,lastN={},sentAt=0,rtcAt=0,view=[420,900];
const direct=()=>dc&&dc.readyState==='open';
function deliver(ev,p){
 if(p.n!=null){const k=ev+(p.id||'');if(p.n<=lastN[k]&&lastN[k]-p.n<60)return;lastN[k]=p.n}
 if(ev==='in'&&p.id===guest){if(p.ack!=null)ack=p.ack;if(p.vw)view=[p.vw,p.vh]}
 (H[ev]||[]).forEach(f=>f({payload:p}));
}
function wire(c){dc=c;c.onmessage=e=>{const m=JSON.parse(e.data);deliver(m.ev,m.p)}}
function drop(){try{pc&&pc.close()}catch(e){}pc=dc=null}
const gathered=c=>new Promise(r=>{if(c.iceGatheringState==='complete')return r();c.onicegatheringstatechange=()=>c.iceGatheringState==='complete'&&r();setTimeout(r,1500)});
const signal=p=>raw({type:'broadcast',event:'rtc',payload:p});
async function rtc(m){
 try{
  if(!m){ // 친구가 연결을 제안
   drop();const c=pc=new RTCPeerConnection(ICE);wire(c.createDataChannel('g',{ordered:false,maxRetransmits:0}));
   await c.setLocalDescription(await c.createOffer());await gathered(c);signal({from:me,sdp:c.localDescription});
  }else if(host&&m.from===guest){
   drop();const c=pc=new RTCPeerConnection(ICE);c.ondatachannel=e=>wire(e.channel);
   await c.setRemoteDescription(m.sdp);await c.setLocalDescription(await c.createAnswer());await gathered(c);signal({to:m.from,sdp:c.localDescription});
  }else if(!host&&m.to===me&&pc)await pc.setRemoteDescription(m.sdp);
 }catch(e){console.warn(e)}
}
const _channel=db.channel.bind(db);
db.channel=(...a)=>{
 const c=_channel(...a),on=c.on.bind(c);raw=c.send.bind(c);H={};
 on('broadcast',{event:'rtc'},({payload})=>rtc(payload));
 c.on=(type,f,cb)=>{if(!H[f.event]){H[f.event]=[];on(type,f,({payload})=>deliver(f.event,payload))}H[f.event].push(cb);return c};
 c.send=msg=>{
  const {event,payload:p}=msg;
  if(event==='st'){ // 친구가 못 따라오면 쌓지 않고 건너뛴다
   const now=performance.now();if(seq-ack>7&&now-sentAt<300)return;sentAt=now;p.n=++seq;
  }else{
   if(p.pick!=null||p.pz)return raw(msg); // 선택과 일시정지는 유실되지 않는 경로로
   p.n=++seq;p.ack=lastN.st;p.vw=innerWidth;p.vh=innerHeight;
  }
  if(direct()){if(dc.bufferedAmount<24000)dc.send(JSON.stringify({ev:event,p}));return}
  return raw(msg);
 };
 return c;
};

// 친구 화면 주변의 것만 보내서, 후반에도 데이터가 커지지 않게 한다
const _snap5=snapshot,_step5=step,_glide5=glide,_draw5=draw,_sfx=sfx;
snapshot=()=>{
 const s=_snap5(),p=G.p[1];if(!p)return s;
 const w=view[0]/2+150,h=view[1]/2+150,near=(x,y)=>Math.abs(x-p.x)<w&&Math.abs(y-p.y)<h,r=Math.round;
 s.e=s.e.filter(a=>a[3]===2||a[3]===5||near(a[1],a[2]));
 s.g=s.g.filter(a=>near(a[0],a[1]));
 s.b=G.b.filter(b=>near(b.x,b.y)).slice(-90).map(b=>[r(b.x),r(b.y),r(b.vx),r(b.vy),b.o|0]);
 s.q=s.q.filter(a=>near(a[0],a[1]));
 return s;
};
step=d=>{
 _step5(d);
 for(const b of G.b)if(b.o==null)b.o=G.p[1]&&hyp(b,G.p[1])<hyp(b,G.p[0])?1:0;
};
glide=d=>{
 _glide5(d);
 const now=performance.now();
 if(host){
  if(G.p[1]&&!G.paused)smooth(G.p[1],1-Math.exp(-d*25));
  if(direct()&&now-seen>2500)drop();
 }else{
  if(direct()&&now-got>2500)drop();
  if(!direct()&&got&&now-rtcAt>9000){rtcAt=now;rtc()}
 }
};
draw=(now,d)=>{
 _draw5(now,d);
 if(G.p.length>1)label(direct()?'직접 연결':'서버 경유',40,innerHeight-14,10,direct()?'#4fcf6a':'#c9ced8');
};
// 후반에 효과음이 몰려 폰이 버벅이지 않게 제한
const lastS={};
sfx=(f,d,type)=>{const n=performance.now();if(d<.12){if(n-(lastS[type]||0)<70)return;lastS[type]=n}_sfx(f,d,type)};
