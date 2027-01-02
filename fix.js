/* 소리 지직거림·무음, 맵 밖 잔상 수정. 마지막에 불러온다 */
let bus=null,busOf=null,voices=0,lastTime=-1,lastTick=0;
const lastSfx={},VOL={sine:.05,triangle:.07,square:.03,sawtooth:.03};
function wake(){
 if(ac&&ac.state==='closed')ac=null;
 const A=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!ac&&A)ac=new A();
 if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
}
for(const n of ['pointerdown','pointerup','touchend','keydown','visibilitychange'])addEventListener(n,wake);
// 효과음: 동시에 최대 5개, 같은 종류는 간격을 두고, 압축기로 찢어지는 소리를 막는다
sfx=(f,d,type)=>{
 if(!ac)return;
 if(ac.state!=='running'){ac.resume().catch(()=>{});return}
 const ms=performance.now(),now=ac.currentTime;
 if(now!==lastTime){lastTime=now;lastTick=ms}
 else if(ms-lastTick>1500){ac.close().catch(()=>{});ac=null;return} // 멈춘 오디오는 다음 터치에 새로 만든다
 const key=type+(d>=.3?'L':'');
 if(ms-(lastSfx[key]||0)<60||(voices>=5&&d<.3))return;
 lastSfx[key]=ms;
 if(busOf!==ac){busOf=ac;voices=0;bus=ac.createDynamicsCompressor();bus.connect(ac.destination)}
 const o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(Math.max(40,f/2),now+d);
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(VOL[type]||.04,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+d);
 voices++;o.onended=()=>{voices--;o.disconnect();g.disconnect()};
 o.connect(g);g.connect(bus);o.start(now);o.stop(now+d+.02);
};

// 화면: 캔버스 크기를 실제 표시 크기에 맞추고, 매번 전체를 지운다
const fDraw=draw,fEnemy=enemy;
draw=(now,d)=>{
 const r=devicePixelRatio||1,w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r);
 if(w>0&&h>0&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;x.setTransform(r,0,0,r,0,0)}
 x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle='#15111f';x.fillRect(0,0,cv.width,cv.height);x.restore();
 fDraw(now,d);
};
// 몹은 맵 안에서만 등장: 벽 밖이면 플레이어 반대편으로 옮긴다
enemy=(type,from)=>{
 fEnemy(type,from);
 const e=G.e[G.e.length-1],off=p=>Math.abs(hyp(p,e)-480),c=G.p.reduce((a,b)=>off(b)<off(a)?b:a);
 if(e.x<20||e.x>W-20)e.x=2*c.x-e.x;
 if(e.y<20||e.y>W-20)e.y=2*c.y-e.y;
 e.x=clamp(e.x);e.y=clamp(e.y);
};
