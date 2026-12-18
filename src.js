import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s), canvas=$('canvas'), main=$('main')
const R=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,10,-10,.1,110)
const PI=Math.PI,rand=Math.random,clamp=T.MathUtils.clamp,dist=Math.hypot
scene.background=new T.Color(0x342547)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
scene.add(new T.HemisphereLight(0xfff4ff,0xac88ff,1.86))
const sun=new T.DirectionalLight(0xffefd6,2.32)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.2,far:65})
sun.shadow.normalBias=.022;sun.shadow.bias=-.00025
scene.add(sun,sun.target)
const mats=new Map(), cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,16)
function paint(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:25,specular:0x292033}));return mats.get(c)}
const neon=c=>new T.MeshBasicMaterial({color:c})
function group(p=scene,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,c,x,y,z,w,h,b){let o=new T.Mesh(geo,paint(c));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,b);o.castShadow=o.receiveShadow=true;return o}
const box=(p,c,x,y,z,w,h,b)=>mesh(p,cube,c,x,y,z,w,h,b)
const tube=(p,c,x,y,z,r,h)=>mesh(p,cyl,c,x,y,z,r,h,r)
function combine(g){
 let batches=new Map()
 for(let m of [...g.children]){if(!m.isMesh)continue
 m.updateMatrix();let geo=m.geometry.clone().applyMatrix4(m.matrix)
 if(!batches.has(m.material))batches.set(m.material,[]);batches.get(m.material).push(geo);g.remove(m)}
 for(let [m,a] of batches){let geo=mergeGeometries(a);mesh(g,geo,m,0,0,0,1,1,1);a.forEach(x=>x.dispose())}
}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function flat(p,map,x,y,z,w,h,horiz=false){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));p.add(m);m.position.set(x,y,z);if(horiz)m.rotation.x=-PI/2;return m}
function label(p,x,y,z,w,h,floor=false){
 let map=tex(512,128,()=>{}),m=flat(p,map,x,y,z,w,h,floor);m.renderOrder=4
 let old=''
 return (s,color='#fff')=>{if(old===s+color)return;old=s+color;let a=map.image.getContext('2d');a.clearRect(0,0,512,128);a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font='1000 98px Arial, sans-serif';a.strokeStyle='#291536';a.lineWidth=13;a.strokeText(s,256,71,476);a.strokeText(s,256,63,476);a.fillStyle=color;a.fillText(s,256,63,476);map.needsUpdate=true}
}
const ground=tex(1024,1024,(a,w,h)=>{
 a.fillStyle='#716386';a.fillRect(0,0,w,h)
 for(let i=0;i<14500;i++){a.fillStyle=rand()<.4?'#3630540d':'#f3ddeb09';let r=rand()**6*26+1;a.beginPath();a.ellipse(rand()*w,rand()*h,r,r*.6,rand()*PI,0,PI*2);a.fill()}
 for(let j=0;j<50;j++){a.fillStyle='#43365814';a.save();a.translate(rand()*w,rand()*h);a.rotate(rand()*PI);for(let i=-1;i<=1;i+=2)for(let k=0;k<18;k++)a.fillRect(i*24,k*7,12,4);a.restore()}
})
ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(1.5,3)
const floor=mesh(scene,new T.PlaneGeometry(40,80),new T.MeshLambertMaterial({map:ground}),0,0,-12,1,1,1);floor.rotation.x=-PI/2;floor.castShadow=false
const rocks=group(),gem=group(),rockGeo=new T.CylinderGeometry(.76,1,1,6,1),spark=neon(0x9bffff),glow=neon(0xffee93)
function rock(x,z){
 let h=1+rand()*4
 let m=mesh(rocks,rockGeo,[0x574272,0x463860,0x69527d,0x4c3a68][Math.floor(rand()*4)],x,h*.45,z,1+rand(),h,1.55)
 m.rotation.y=rand()*6;m.rotation.z=rand()*.22-.11
 if(rand()<.48)for(let i=0;i<3;i++){
 let q=mesh(gem,new T.CylinderGeometry(.04,.24,.94,5),i===0?0x38cddb:0x9960fe,x*.84,.32,z+i*.32,.9,rand()+.6,.9);q.rotation.z=rand()-.5}
}
for(let z=13;z>-42;z-=1.45)for(let s of [-1,1])rock((9.6+rand())*s,z)
for(let x=-9;x<10;x+=1.6){rock(x,9.8);rock(x,-36)}
for(let k=0;k<3;k++)for(let j=0;j<15;j++)rock(-10+j*1.52,12+k*1.9+rand())
combine(rocks);combine(gem)
const marks=group()
for(let z=6;z>=-33;z-=1.6)for(let x of [-7.35,7.35]){box(marks,0x473452,x,.026,z,.34,.05,1.7);box(marks,0xffbe49,x,.06,z,.14,.03,.88)}
for(let z of [1.1,-3,-13.8,-24.5,-28])for(let i=0;i<3;i++)for(let s of [-1,1])box(marks,0xa598bd,s*.36,.018,z+i*.48,.85,.021,.16).rotation.y=-s*.46
combine(marks)
const purple=0x7727d4,deep=0x402367,dark=0x221f36,steel=0x515672,ivory=0xf1f5ff,amber=0xff9f14
const gates=[],shops=[]
function pad(g,w,h){
 let base=group(g);box(base,ivory,0,.04,0,w+.12,.07,h+.12);box(base,deep,0,.085,0,w,.06,h);combine(base)
 let fill=box(g,0xffb319,0,.137,0,w,.025,h),write=label(g,0,.17,0,Math.min(4.65,w+.66),1.16,true)
 return (value,total)=>{fill.scale.x=w*(1-value/total);fill.position.x=(fill.scale.x-w)/2;write(value?fmt(value):'✓',value?'#fff':'#fff199')}
}
const fmt=n=>Math.floor(n).toLocaleString('en-US')
function gate(z,mul,cost){
 let g=group(scene,0,0,z),f=group(g)
 for(let s of [-1,1]){
 let x=s*3.05
 box(f,purple,x,.32,0,.96,.64,1);box(f,deep,x,.72,0,.76,.16,.8);box(f,0x7b3a46,x,1.66,0,.43,2.1,.43)
 box(f,0x441d7a,x,2.72,0,.94,.18,.94);box(f,0x973af8,x,2.95,0,.83,.32,.83);box(f,0xba64ff,x,3.14,0,.61,.07,.61)
 box(f,amber,x,2.4,.45,.12,.12,1);box(f,deep,x,2.12,.81,.12,.56,.12)
 box(f,glow,x,1.82,.81,.33,.46,.33)
 for(let y of [1.55,2.09])box(f,purple,x,y,.81,.47,.12,.47)
 }
 combine(f)
 let wall=box(g,new T.MeshBasicMaterial({color:0x83ddff,transparent:true,opacity:.45,depthWrite:false}),0,1.27,0,5.77,2.5,.07);wall.castShadow=false
 let line=box(g,spark,0,2.53,0,5.78,.06,.085)
 let write=label(g,0,1.67,.12,5.65,1.62);write('×'+mul)
 let base=group(g,0,0,1.08),update=cost?pad(base,6.6,1.75):null
 gates.push({g,x:0,z,mul,cost,left:cost,wall,line,base,update,write,frame:f})
}
gate(0,10,0);gate(-11,100,150);gate(-22,1000,2500)
function shop(z,cost,tier){
 let g=group(scene,4.8,0,z),p=group(g,0,0,1.6),update=pad(p,3.55,1.36)
 let sign=group(g);box(sign,deep,0,.08,-.2,3.55,.16,2.72);box(sign,0x3e99cb,0,.18,-.2,3.27,.08,2.54)
 let screen=box(sign,new T.MeshBasicMaterial({color:0x19b9cc,transparent:true,opacity:.7}),0,1.65,-1.54,3.6,1.62,.09)
 let tag=label(g,0,1.82,-1.45,3.45,.93);tag('UPGRADE')
 combine(sign)
 let model=group(g,0,.32,-.27);model.scale.setScalar(.73);vehicle(model,tier,true)
 shops.push({g,p,z,cost,left:cost,update,model,tag,tier})
}
const vault=group(scene,0,0,-31)
const goal=pad(vault,6.8,2.35);let safe=group(vault,0,0,-2.4)
box(safe,deep,0,1,0,5.4,2,2);box(safe,amber,0,1.11,.14,4.9,1.85,2);box(safe,deep,0,1.12,.28,4.6,1.53,1.85)
combine(safe);label(vault,0,1.48,-1.12,5,1.1)('GOLD BANK','#ffe570')
function vehicle(p,tier,ghost=false){
 const g=group(p),c=[0,0x098deb,0x943cff,0xff5926][tier],w=[0,2.55,3.54,4.6][tier]
 box(g,steel,0,.45,0,1.46,.32,2.05);box(g,c,0,.71,.03,1.43,.34,1.88)
 for(let side of [-1,1]){
  let x=side*.86
  box(g,dark,x,.38,0,.48,.65,2.08)
  for(let j=-4;j<=4;j++){box(g,0x3a3849,x,.69,j*.24,.52,.09,.145);box(g,0x3a3849,x,.09,j*.24,.53,.12,.15)}
  for(let j=-1;j<=1;j++){let q=tube(g,steel,x*1.27,.361,j*.67,.25,.11);q.rotation.z=PI/2;tube(g,amber,x*1.34,.361,j*.67,.116,.055).rotation.z=PI/2}
  box(g,amber,side*.62,.49,-1.03,.16,.15,1.28)
  box(g,glow,side*.54,.88,-.78,.32,.16,.17)
  box(g,neon(0xff3d40),side*.52,.63,.98,.31,.14,.08)
 }
 box(g,c,0,.59,-1.39,w,1.02,.26);box(g,0xb0dcfa,0,.104,-1.52,w+.07,.14,.24)
 box(g,tier===1?0x35cbff:ivory,0,1.12,-1.39,w,.086,.31)
 for(let s of [-1,1]){box(g,c,s*(w/2-.09),.61,-1.66,.185,1.1,.68);box(g,amber,s*(w/2-.1),1.2,-1.68,.22,.08,.68)}
 box(g,dark,0,1,.56,.82,.53,.2);box(g,0xff752b,0,1.18,.15,.63,.52,.56)
 tube(g,0xffcb95,0,1.66,.09,.347,.56);tube(g,0x402737,0,1.67,.09,.358,.26)
 box(g,0x19334d,0,1.65,-.227,.56,.23,.16)
 tube(g,amber,0,1.92,.09,.42,.33);tube(g,0xffdb39,0,1.82,.02,.498,.086)
 box(g,0xffdc4a,0,2.094,.1,.15,.058,.705)
 for(let s of [-1,1])box(g,0xffbc83,s*.342,1.22,-.23,.18,.18,.54)
 if(tier>1){for(let s of [-1,1])box(g,ivory,.61*s,1.08,.75,.21,.68,.45);box(g,ivory,0,.96,.87,1.5,.22,.36)}
 if(tier===3){for(let s of [-1,1])tube(g,dark,s*.71,1.18,.91,.126,1.02);box(g,spark,0,.47,1.086,1.44,.16,.06)}
 combine(g);if(ghost)g.children.forEach(o=>{o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.65})
 return g
}
shop(-6,150,2);shop(-17,2500,3)
const car=group(),models=[1,2,3].map(t=>vehicle(car,t))
const shadowMap=tex(96,96,c=>{let a=c.createRadialGradient(48,48,1,48,48,48);a.addColorStop(0,'#1c092bd9');a.addColorStop(.67,'#200d32a0');a.addColorStop(1,'#13032800');c.fillStyle=a;c.fillRect(0,0,96,96)})
flat(car,shadowMap,0,.03,-.1,3.62,4.58,true)
const coinMap=tex(256,256,(c,w,h)=>{
 let grad=c.createLinearGradient(60,0,180,250);['#fffbaa','#ffcb0d','#ff9d00','#fff45b'].forEach((s,i)=>grad.addColorStop(i/3,s));c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let [r,k,l] of [[120,'#fff4a7',10],[103,'#dd7500',9],[94,'#fff145',5]]){c.beginPath();c.arc(128,128,r,0,7);c.strokeStyle=k;c.lineWidth=l;c.stroke()}
 c.font='1000 163px Arial';c.textAlign='center';c.fillStyle='#c16907';c.fillText('$',128,192);c.fillStyle='#fff399';c.fillText('$',128,182)
})
const N=680,coinGeo=new T.CylinderGeometry(.26,.26,.085,16)
const gold=new T.MeshPhongMaterial({map:coinMap,shininess:48,specular:0xffdf77,emissive:0x502600})
const coins=new T.InstancedMesh(coinGeo,[paint(0xffa008),gold,gold],N)
const sh=new T.InstancedMesh(new T.PlaneGeometry(.72,.72),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.75}),N)
for(let o of [coins,sh]){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)}
const temp=new T.Object3D(),trails=new T.InstancedMesh(new T.PlaneGeometry(.44,.14),new T.MeshBasicMaterial({color:0x382b4f,transparent:true,opacity:.32,depthWrite:false}),210)
trails.count=0;trails.frustumCulled=false;scene.add(trails)
let track=0,lastTrack=0
function tread(){
 for(let side of [-1,1]){
 temp.position.set(car.position.x+side*.86*Math.cos(yaw)+.9*Math.sin(yaw),.026,car.position.z-side*.86*Math.sin(yaw)+.9*Math.cos(yaw))
 temp.rotation.set(-PI/2,yaw,0,'YXZ');temp.scale.setScalar(1);temp.updateMatrix();trails.setMatrixAt(track,temp.matrix);track=(track+1)%210;trails.count=Math.min(210,trails.count+1)}
 trails.instanceMatrix.needsUpdate=true
}
const loose=[],load=[],keys=new Set(),touch={id:null,x:0,y:0}
let tier=1,yaw=0,balance=0,progress=0,paid=0,paused=false,won=false,started=false,timer=0,speed=0,debt=0,cool=0,flash=0,muted=false,ac,now=0,elapsed=0,spawner=0,completed=0
let round=0,best=0
try{round=clamp(+localStorage.dozerRound||0,0,2);muted=localStorage.dozerMuted==='1'}catch{}
function audio(){if(muted)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}}
function ding(freq,dur=.11,delay=0){
 if(!ac||muted||ac.state!=="running")return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)
}
function cheer(msg){$('#toast').textContent=msg;flash=1.6;[523,659,784,1047].forEach((f,i)=>ding(f,.26,.085*i));if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(26)}
function coin(x,z,v=1,stage=0,jump=0){
 return {x,z,v,stage,h:0,vy:jump,spin:rand()*6,phase:rand()*6,tilt:rand()*.42,stack:rand()*.13}
}
function pile(x,z,n,v=1,stage=0){
 for(let i=0;i<n&&load.length+loose.length<N-1;i++){
 const a=i*2.4,r=Math.sqrt(i)*.187;loose.push(coin(x+Math.cos(a)*r,z+Math.sin(a)*r*.69,v,stage))
 }
}
function reset(){
 best=0;try{best=+localStorage['goldrush'+round]||0;localStorage.dozerRound=round}catch{}
 gates.forEach((q,i)=>{q.x=[[0,0,0],[0,-2.7,2.6],[0,3.35,-3.35]][round][i];q.g.position.x=q.x})
 loose.length=load.length=trails.count=0;tier=1;balance=progress=paid=yaw=speed=timer=debt=elapsed=track=flash=spawner=completed=0
 paused=won=started=false;car.position.set(0,0,4.8);car.rotation.y=0
 for(let g of [...gates,...shops])g.left=g.cost
 pile(0,2.05,53);pile(-4.65,3,34);pile(4.65,3,34)
 for(let i=0;i<3;i++){pile(-5,-5-i*11,35,[3,55,800][i],i+1);pile(1.8,-6.5-i*11,14,[4,70,1000][i],i+1)}
 $('#overlay').hidden=true;$('#hand').style.display='block';$('#hint').textContent=round===2?'3광구 · 도저를 강화해 게이트를 열어 봐!':round===1?'2광구 · 게이트를 따라 운전해 봐!':'드래그해서 동전을 ×10으로 밀어 봐!'
 refresh();follow(1)
}
function refresh(){
 $('#count').textContent=fmt(balance)
 $('#lv b').textContent=(round+1)+'광구  ·  LV. '+tier;document.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',tier>i))
 models.forEach((m,i)=>m.visible=i===tier-1)
 for(let g of gates){g.base.visible=g.left>0;g.update?.(g.left,g.cost);g.wall.material.opacity=g.left?.68:.42;g.wall.material.color.set(g.left?0xe9dbff:0x48dcff);g.line.material=g.left?glow:spark;g.write(round===2&&tier<gates.indexOf(g)+1?'LV.'+(gates.indexOf(g)+1)+' 필요':'×'+g.mul,g.left?'#fff4ca':'#fff')}
 for(let s of shops){s.update(s.left,s.cost);s.g.visible=s.tier>tier;s.model.visible=s.left>0}
 goal(1000000-paid,1000000)
}
function multiply(i){
 let q=gates[i],amount=0,n=0,original=0
 for(let c of load)if(c.stage===i){original+=c.v;amount+=c.v*q.mul;c.v=0;c.stage++;n++}
 if(!n)return false
 let keep=load.filter(c=>c.stage!==i+1)
 let prev=load.filter(c=>c.stage===i+1).reduce((s,c)=>s+c.v,0)
 amount+=prev
 let sum=balance+amount-prev-original
 load.length=0;load.push(...keep)
 let count=Math.min(N-loose.length-keep.length-1,410,amount)
 let x=car.position.x,z=q.z-.5
 for(let j=0;j<count;j++){
 let a=j*2.4,r=rand()*2.25,c=coin(x+Math.cos(a)*r,z+Math.sin(a)*r,Math.floor(amount/count)+(j<amount%count?1:0),i+1,2+rand()*7)
 load.push(c)}
 balance=sum;progress=Math.max(progress,i+1);cheer('×'+q.mul+'  ·  '+fmt(balance)+' G');refresh();return true
}
function pay(n){
 n=Math.min(n,balance);balance-=n
 let amount=n
 while(n>0&&load.length){let c=load[load.length-1],take=Math.min(n,c.v);c.v-=take;n-=take;if(!c.v)load.pop()}
 if(cool<=0){ding(610+rand()*220);cool=.064}
 return amount
}
function stop(){
 touch.id=null;touch.x=touch.y=0;keys.clear();$('#pad').style.display='none';speed=0
}
function menu(win=false){
 stop();paused=true;won=win
 if(win){best=best?Math.min(best,Math.ceil(elapsed)):Math.ceil(elapsed);try{localStorage['goldrush'+round]=best}catch{}ding(1318,.8,.41)}
 $('h1').textContent=win?(round===2?'모든 광구 정복!':(round+1)+'광구 완료!'):'잠시 멈춤'
 $('#info').innerText=win?'1,000,000 G 달성\n이번 기록 '+Math.ceil(elapsed)+'초  ·  최고 '+best+'초':'목표  ·  금고에 1,000,000 G 넣기\n현재 '+fmt(paid)+' G'+(best?'  ·  최고 '+best+'초':'')
 $('#guide').hidden=win;$('#go').textContent=win?(round===2?'1광구부터 다시':'다음 광구로'):'계속하기';$('#again').hidden=win;$('#again').style.display=win?'none':'block';$('#overlay').hidden=false
}
function resume(){if(won){round=(round+1)%3;reset()}else{paused=false;$('#overlay').hidden=true}}
$('#pause').onclick=()=>menu();$('#go').onclick=resume;$('#again').onclick=()=>{round=0;reset()}
function soundUI(){$('#waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8 M18 4q8 8 0 16')}
$('#sound').onclick=()=>{muted=!muted;try{localStorage.dozerMuted=muted?'1':'0'}catch{}audio();ding(880);soundUI()}
soundUI()
function begin(){started=true;$('#hand').style.display='none'}
canvas.onpointerdown=e=>{
 if(paused||touch.id!==null)return
 begin();if(e.pointerType==="mouse")audio();canvas.setPointerCapture(e.pointerId);touch.id=e.pointerId;touch.sx=e.clientX;touch.sy=e.clientY
 let rect=canvas.getBoundingClientRect();Object.assign($('#pad').style,{display:'block',left:e.clientX-rect.left-58+'px',top:e.clientY-rect.top-58+'px'});$('#knob').style.transform='none'
}
canvas.addEventListener('pointerup',audio)
canvas.addEventListener('touchend',audio,{passive:true})
canvas.onpointermove=e=>{
 if(e.pointerId!==touch.id)return
 let x=e.clientX-touch.sx,y=e.clientY-touch.sy,k=Math.max(44,dist(x,y))
 touch.x=x/k;touch.y=y/k;$('#knob').style.transform='translate('+touch.x*34+'px,'+touch.y*34+'px)'
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===touch.id)stop()}
addEventListener('keydown',e=>{
 if((e.code==='Escape'||e.code==='Space')&&!e.repeat){e.preventDefault();paused?resume():menu();return}
 if(paused)return
 if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();begin();audio();keys.add(e.code)}
})
addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused)menu()})
addEventListener('blur',stop)
const press=(a,b)=>+(keys.has(a)||keys.has(b))
const angle=.43,C=Math.cos(angle),S=Math.sin(angle),pitch=.83
function sim(dt){
 if(paused)return
 now+=dt;cool-=dt;flash-=dt;if(started)elapsed+=dt
 const p=car.position
 let x=touch.x+press('KeyD','ArrowRight')-press('KeyA','ArrowLeft'),y=touch.y+press('KeyS','ArrowDown')-press('KeyW','ArrowUp')
 let mag=Math.min(1,dist(x,y))
 if(mag>.09){
  y/=Math.sin(pitch)
  let dir=Math.atan2(-x*C+y*S,-x*S-y*C)
  if(Math.abs(x)<.085&&y<0)dir=0
  if(Math.abs(x)<.085&&y>0)dir=PI
  let diff=Math.atan2(Math.sin(dir-yaw),Math.cos(dir-yaw));yaw+=clamp(diff,-dt*7,dt*7)
  speed+=((4.9+tier*.85)*mag*Math.max(.04,Math.cos(diff))-speed)*Math.min(1,dt*13)
 }else speed=0
 const sn=Math.sin(yaw),cs=Math.cos(yaw),dx=-sn,dz=-cs,w=[0,2.55,3.54,4.6][tier]
 let old=p.z
 p.x=clamp(p.x+dx*dt*speed,-6.46,6.46);p.z=clamp(p.z+dz*dt*speed,-31.23,6.5)
 car.rotation.y=yaw
 let dirty=false
 for(let [i,q] of gates.entries()){
  for(let s of [-1,1]){
   const ax=p.x-q.x-s*3.05,az=p.z-q.z,d=dist(ax,az)
   if(d<1.45&&d>.001){p.x+=ax*(1.45/d-1);p.z+=az*(1.45/d-1)}
  }
  if(q.left)p.z=Math.max(p.z,q.z+1.88);else if(Math.abs(p.x-q.x)>2.4&&old>q.z+.05)p.z=Math.max(p.z,q.z+.25)
  else if(p.z<=q.z+1.45&&p.z>q.z-1.65&&Math.abs(p.x-q.x)<2.74&&dz<-.14&&speed>.15)multiply(i)
   
 }
 if((lastTrack+=dt*speed)>.235){tread();lastTrack=0}
 const fx=p.x+dx*1.65,fz=p.z+dz*1.65
 for(let i=loose.length-1;i>=0;i--){
 let c=loose[i],a=c.x-p.x,b=c.z-p.z,d=a*dx+b*dz,off=a*cs-b*sn
 if(d>.12&&d<2.25+Math.min(.98,load.length*.013)&&Math.abs(off)<w/2+.29&&speed>.06){
 load.push(c);loose.splice(i,1);balance+=c.v;dirty=true
 if(cool<=0){ding(870+load.length%8*83,.105);cool=.054}
 }}
 let active=null
 for(let q of gates)if(q.left&&Math.abs(p.x-q.x)<3.42&&p.z-q.z<3.5&&p.z>=q.z)active=q
 for(let s of shops)if(tier<s.tier&&Math.min(dist(fx-4.8,fz-s.z-1.6),dist(p.x-4.8,p.z-s.z-1.6))<2.22)active=s
 if(p.z< -28&&Math.abs(p.x)<4)active={vault:true,left:1000000-paid,cost:1000000}
 const locked=active&&round===2&&active.mul&&tier<gates.indexOf(active)+1; if(active&&balance>0&&!locked){
   debt+=dt*active.cost*1.03
   const n=Math.min(Math.floor(debt),active.left,balance)
   if(n){debt-=n;active.left-=pay(n);dirty=true;if(active.vault)paid+=n
   if(!active.left){
    if(active.vault){cheer('1,000,000 G');menu(true)}
    else if(active.tier){tier=active.tier;cheer('도저 업그레이드! LV. '+tier)}
    else cheer('×'+active.mul+' 게이트 개방!')
   }}
 }else debt=0
 if(dirty)refresh()
 if(spawner<=0){
   for(let i=0;i<4;i++){
    let z=i===0?3:6-i*11,xx=-4.85
    if(!loose.some(c=>Math.abs(c.z-z)<1.7&&c.x< -3.2)&&dist(p.x-xx,p.z-z)>3.5)pile(xx,z,35,[1,4,100,1200][i],i)
   }
   spawner=2.5
 }spawner-=dt
 if(started){
 let hint=locked?'오른쪽 UPGRADE에서 도저부터 강화해!':active?balance?'자동 결제 중  ·  '+fmt(active.left)+' G 남음':'왼쪽 동전 더미를 밀어 와!':balance===0?'동전을 밀어서 모아 봐!':p.z>1.45&&load.some(c=>!c.stage)?'×10 게이트로 밀어 넣어!':p.z> -9.55?(tier===1&&balance>300?'오른쪽에서 도저 강화  ·  150 G':'다음 게이트  ×100  ↗'):p.z> -20.55?(tier<3&&balance>5000?'오른쪽에서 도저 강화  ·  2,500 G':'다음 게이트  ×1,000  ↗'):'앞쪽 금고를 채워 봐!  ↗'
 let q=gates.find(q=>p.z>q.z+.1)
 if(!active&&q&&p.z-q.z<6&&Math.abs(p.x-q.x)>2.1)hint=(p.x<q.x?'오른쪽':'왼쪽')+' ×'+q.mul+' 게이트로 이동해!'
 if($('#hint').textContent!==hint)$('#hint').textContent=hint
 }
 $('#toast').style.opacity=clamp(flash*3,0,1)
 const cols=Math.floor(w/.39)+1
 for(let i=0;i<load.length;i++){
  let c=load[i],index=i%(cols*7),row=Math.floor(index/cols),side=(index%cols-(cols-1)/2)*.407+Math.sin(c.phase)*(.16+.066*row)
  let length=1.87+row*.39+.16*Math.cos(c.phase)+.035*Math.sin(now*9+c.phase)
  const k=1-Math.exp(-dt*16)
  let tx=p.x+length*dx+side*cs,tz=p.z+length*dz-side*sn
  if(c.h>.1){tx+=Math.sin(c.phase)*c.h*1.6;tz+=Math.cos(c.phase)*c.h*1.6}
  c.x+=(tx-c.x)*k;c.z+=(tz-c.z)*k;c.spin+=dt*(speed*.62+c.h*7)
  if(c.h>0||c.vy!==0){c.vy-=dt*20;c.h+=c.vy*dt;if(c.h<0){c.h=0;c.vy=c.vy< -2?-c.vy*.28:0}}
  c.layer=Math.floor(i/(cols*7))*.134
 }
 for(let s of shops){s.model.position.y=.43+Math.sin(now*2)*.095;s.model.rotation.y=Math.sin(now)*.22}
 follow(1-Math.exp(-dt*6))
}
let vw,vh,focus=new T.Vector3(),aim=new T.Vector3()
function resize(){
 const {width,height}=canvas.getBoundingClientRect()
 R.setPixelRatio(Math.min(1.8,devicePixelRatio,1300/height));R.setSize(width,height,false)
 vw=Math.max(11.85,17*width/height);vh=vw*height/width
 Object.assign(cam,{left:-vw/2,right:vw/2,top:vh/2,bottom:-vh/2});cam.updateProjectionMatrix()
}
function follow(t){
 const p=car.position;aim.set(p.x*.79,0,p.z-Math.min(4.25,vh*.165))
 focus.lerp(aim,t);cam.position.copy(focus).add(new T.Vector3(-S*26,Math.tan(pitch)*26,C*26));cam.lookAt(focus)
 sun.position.set(focus.x-8,17,focus.z+5);sun.target.position.copy(focus)
}
function render(){
 let i=0
 for(let batch of [loose,load])for(let c of batch){
 if(Math.abs(c.z-focus.z)>vh*.84||Math.abs(c.x-focus.x)>vw*.85)continue
 let y=.12+c.h+c.stack+(c.layer||0)
 temp.rotation.set(c.tilt+Math.sin(c.phase+now*5)*(c.h*.87+(batch===load?.22:0)),c.spin,Math.cos(c.phase)*.41,'YXZ')
 temp.position.set(c.x,y,c.z);temp.scale.setScalar(1);temp.updateMatrix();coins.setMatrixAt(i,temp.matrix)
 temp.rotation.set(-PI/2,0,0);temp.position.y=.031;temp.updateMatrix();sh.setMatrixAt(i++,temp.matrix)
 }
 coins.count=sh.count=i;coins.instanceMatrix.needsUpdate=sh.instanceMatrix.needsUpdate=true
 R.render(scene,cam)
}
let last=performance.now()
function loop(t){
 let delta=clamp((t-last)*.001,0,.09);last=t
 if(!paused){while(delta>0){let dt=Math.min(delta,.0167);sim(dt);delta-=dt}render()}
 requestAnimationFrame(loop)
}
resize();reset();addEventListener('resize',()=>{resize();render()});requestAnimationFrame(loop)
