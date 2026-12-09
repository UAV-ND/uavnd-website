/* UAV ND VIO-flight-only runtime */
if(window.__UAV_FLIGHT_RUNTIME_READY__){/* already running */}else{
(()=>{
'use strict';

'use strict';
const canvas=document.getElementById('scene'); if(!canvas){console.error('[UAV] #scene missing'); return;} const ctx=canvas.getContext('2d'); if(!ctx){console.error('[UAV] 2d context missing'); return;}
const createTarotRenderer=window.__UAV_CREATE_TAROT_RENDERER__;
if(!createTarotRenderer){console.error('[UAV] Aircraft renderer missing');return;}
const __stub=()=>({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},setAttribute(){},getAttribute(){return null},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},innerHTML:'',textContent:'',value:'',offsetHeight:0,clientHeight:600});const $=id=>document.getElementById(id)||__stub(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};
let W=innerWidth,H=Math.max((document.getElementById('stage')||{clientHeight:0}).clientHeight,480),DPR=1,progress=0,playing=false,last=0,time=0,phase=-1,wireframe=false,flightOnly=false,detailView="airframe";
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionPreference.matches;
function resize(){const stageEl=$('stage');W=Math.max(stageEl.clientWidth||0,innerWidth||320);H=Math.max(stageEl.clientHeight||0,480);DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);canvas.style.width='100%';canvas.style.height='100%'}
function setPlaying(v){playing=reduced?false:!!v;$('playIcon').textContent=playing?'Ⅱ':'▶';$('playText').textContent=playing?(progress>=.65?'PAUSE FLIGHT':'PAUSE SEQUENCE'):progress>.995?(flightOnly?'REPLAY FLIGHT':'REPLAY SEQUENCE'):(progress>=.65?'PLAY FLIGHT':'PLAY SEQUENCE');$('play').setAttribute('aria-pressed',String(playing))}
flightOnly=true;wireframe=false;detailView='airframe';progress=.72;

function maxScroll(){return Math.max(1,$('experience').offsetHeight-$('stage').offsetHeight)}
function go(v){progress=clamp(Math.max(v,.68));flightOnly=true;setPlaying(true)}
$('detail-view').onchange=e=>{detailView=e.target.value};$('wire').onclick=()=>{wireframe=true;$('wire').setAttribute('aria-pressed','true');$('solid').setAttribute('aria-pressed','false')};$('solid').onclick=()=>{wireframe=false;$('wire').setAttribute('aria-pressed','false');$('solid').setAttribute('aria-pressed','true')};$('play').onclick=()=>{if(!playing&&progress>.995)progress=.68;setPlaying(!playing)};
$('scrub').oninput=e=>go(+e.target.value/1000);document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));$('explore').onclick=()=>go(.72);
const sections=[['01 / THE ANATOMY OF FLIGHT','MECHANICAL.','A purpose behind every part.<br>A team behind every flight.'],['02 / DESIGNED FROM THE INSIDE OUT','EVERY PART.<br>ONE PURPOSE.','Airframe. Power. Control. Perception.<br>Explore the systems beneath the surface.'],['03 / ENGINEERED TO CONNECT','ONE<br>COMPLETE<br>SYSTEM.','Individual components. Shared purpose.<br>Watch the aircraft come together.'],['04 / GPS-DENIED NAVIGATION','GPS-DENIED.<br>FLIGHT.','Camera features + inertial motion.<br>Watch a 3D landmark map emerge along the path.']];
function interfaceUpdate(){$("stage").classList.add("is-vio")}
const {draw: drawAircraft,rotate,skidDepth,skidRadius,clampJawDepth}=createTarotRenderer(ctx);
const droneSceneScale=.38;
function background(t){ctx.clearRect(0,0,W,H);if(progress>.65)return;ctx.save();ctx.strokeStyle='#ccd7d908';ctx.lineWidth=.7;for(let x=W*.43;x<W*.96;x+=36){ctx.beginPath();ctx.moveTo(x,H*.25);ctx.lineTo(x,H*.81);ctx.stroke()}for(let y=H*.25;y<H*.82;y+=36){ctx.beginPath();ctx.moveTo(W*.43,y);ctx.lineTo(W*.96,y);ctx.stroke()}ctx.strokeStyle='#c4cbd420';for(let [x,y] of [[W*.59,H*.35],[W*.85,H*.72]]){ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x+7,y);ctx.moveTo(x,y-7);ctx.lineTo(x,y+7);ctx.stroke()}ctx.restore()}
// Illustrative camera/IMU mapping scene. World points remain fixed after discovery.
const vio={points:true,frustum:true,top:false,landmarks:[],samples:[],projected:[],props:[],seen:0,distance:0,claw:{extend:0,open:.15},die:null,trace:[],_lastM:-1,label:'SEARCHING · RED DIE'};
const vioRoute=[[-3.7,1.4,2.3],[-4.1,1.8,-1.4],[-1.0,2.1,-3.0],[2.8,2.2,-2.3],[4.0,1.7,1.5],[1.0,1.4,2.7],[-1.8,2.5,.3],[.5,2.8,-1.7],[3.0,2.0,.1],[1.1,1.5,2.6]];
function routePosition(u){
 const n=vioRoute.length,t=clamp(u)*n,i=Math.floor(t)%n,v=t-Math.floor(t),p0=vioRoute[(i+n-1)%n],p1=vioRoute[i],p2=vioRoute[(i+1)%n],p3=vioRoute[(i+2)%n];
 return p1.map((_,k)=>.5*((2*p1[k])+(-p0[k]+p2[k])*v+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*v*v+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*v*v*v));
}
const routeArc=[{u:0,d:0}];let routePrevious=routePosition(0),routeLength=0;
for(let i=1;i<=720;i++){const p=routePosition(i/720);routeLength+=Math.hypot(...p.map((v,k)=>v-routePrevious[k]));routeArc.push({u:i/720,d:routeLength});routePrevious=p}
function flightPoint(u){const target=clamp(u)*routeLength;let lo=0,hi=routeArc.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(routeArc[mid].d<target)lo=mid;else hi=mid}const a=routeArc[lo],b=routeArc[hi],t=(target-a.d)/(b.d-a.d||1);return routePosition(mix(a.u,b.u,t))}
function flightHeading(u){const a=flightPoint(Math.max(0,u-.001)),b=flightPoint(Math.min(1,u+.001));let dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;return[dx/len,0,dz/len]}
function isObserved(point,position,heading){const d=point.map((x,i)=>x-position[i]),range=Math.hypot(...d),forward=d[0]*heading[0]+d[2]*heading[2],side=Math.abs(d[0]*heading[2]-d[2]*heading[0]);return range<5.4&&forward>.2&&side<forward*.88&&Math.abs(d[1]+forward*.22)<forward*.67}
function shellBox(cx,cy,cz,w,h,d,kind,step=.14){
 for(let x=-w/2;x<=w/2;x+=step)for(let y=0;y<=h;y+=step){addLandmark(cx+x,cy+y,cz-d/2,kind);addLandmark(cx+x,cy+y,cz+d/2,kind)}
 for(let z=-d/2;z<=d/2;z+=step)for(let y=0;y<=h;y+=step){addLandmark(cx-w/2,cy+y,cz+z,kind);addLandmark(cx+w/2,cy+y,cz+z,kind)}
 for(let x=-w/2;x<=w/2;x+=step)for(let z=-d/2;z<=d/2;z+=step)addLandmark(cx+x,cy+h,cz+z,kind);
}
let __vioSeed=0;
function addLandmark(x,y,z,kind){const rand=n=>{const v=Math.sin(n*91.733+7.19)*43758.5453;return v-Math.floor(v)};const k=__vioSeed++;vio.landmarks.push({p:[x+(rand(k)-.5)*.05,y+(rand(k+19)-.5)*.03,z+(rand(k+37)-.5)*.05],kind,first:Infinity,size:rand(k+71)})}
function initVio(){
 const rand=n=>{const x=Math.sin(n*91.733+7.19)*43758.5453;return x-Math.floor(x)};
 __vioSeed=0;vio.landmarks=[];vio.samples=[];vio.props=[];
 const add=(x,y,z,kind)=>addLandmark(x,y,z,kind);
 for(let x=-5.5;x<=5.5;x+=.24)for(let z=-4.1;z<=4.1;z+=.26)if(rand((__vioSeed++)+3)>.18)add(x,0,z,'floor');
 for(let x=-5.5;x<=5.5;x+=.22)for(let y=.15;y<4.2;y+=.22)if(rand((__vioSeed++)+11)>.14)add(x,y,-4.2,'wall');
 for(let z=-4.2;z<=4.2;z+=.22)for(let y=.15;y<4.2;y+=.24)if(rand((__vioSeed++)+23)>.16)add(-5.55,y,z,'wall');
 for(let [cx,cz,r,h] of [[-1.8,-.6,.38,3.7],[2.0,.9,.45,3.4],[4.2,-1.2,.28,2.4]])for(let a=0;a<Math.PI*2;a+=Math.PI/12)for(let y=.1;y<h;y+=.16)add(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r,'pillar');

 // Sparse land clutter + a small red die in the open floor near the flight path.
 const land=[
  {type:'crate',x:-3.3,z:-2.5,w:1.1,d:.8,h:1.0,color:[168,152,118]},
  {type:'crate',x:3.5,z:-2.7,w:1.15,d:.7,h:1.25,color:[162,148,116]},
  {type:'barrier',x:-4.2,z:.9,w:1.5,d:.22,h:.55,color:[196,92,62]},
  {type:'barrier',x:2.5,z:2.55,w:1.4,d:.22,h:.55,color:[196,92,62]},
  {type:'planter',x:-4.5,z:-3.1,w:.85,d:.65,h:.46,color:[72,96,78]},
  {type:'cone',x:-2.1,z:1.2,w:.28,d:.28,h:.55,color:[220,118,42]},
  {type:'cone',x:3.0,z:1.4,w:.28,d:.28,h:.55,color:[220,118,42]},
  {type:'drum',x:-4.0,z:-.4,w:.55,d:.55,h:.95,color:[78,98,118]},
  // Small red die — sit it in clear view left of center so it reads against the grid.
  {type:'dice',x:-.15,z:.55,w:.42,d:.42,h:.42,color:[198,36,42]}
 ];
 for(const item of land){
  vio.props.push(item);
  shellBox(item.x,0,item.z,item.w,item.h,item.d,item.type==='dice'?'dice':'object',item.type==='cone'?.12:.13);
  if(item.type==='cone')for(let y=.1;y<item.h;y+=.1)add(item.x,y,item.z,'object');
  if(item.type==='dice'){
   vio.die={home:[item.x,0,item.z],pos:[item.x,0,item.z],size:item.w,color:item.color,foundU:.3};
   for(let u=-.18;u<=.18;u+=.1)for(let v=-.18;v<=.18;v+=.1){
    add(item.x+u,item.h,item.z+v,'dice');
    add(item.x+u,.02,item.z+v,'dice');
    add(item.x+item.w/2,item.h*.5+u,item.z+v,'dice');
    add(item.x-item.w/2,item.h*.5+u,item.z+v,'dice');
   }
  }
 }

 let distance=0,prev;
 for(let i=0;i<=360;i++){const u=i/360,p=flightPoint(u),heading=flightHeading(u);if(prev)distance+=Math.hypot(...p.map((v,j)=>v-prev[j]));vio.samples.push({u,p,heading,distance});prev=p}
 for(let pt of vio.landmarks)for(let sample of vio.samples)if(isObserved(pt.p,sample.p,sample.heading)){pt.first=sample.u;break}
 if(vio.die){
  const hits=vio.landmarks.filter(pt=>pt.kind==='dice'&&isFinite(pt.first));
  vio.die.foundU=hits.length?Math.min(...hits.map(pt=>pt.first)):0.28;
 }
}
function worldProject(p){const q=rotate([p[0],p[1]-1.4,p[2]],vio.camera.yaw,vio.camera.pitch),k=22/(22+q[2]);return[vio.camera.x+q[0]*vio.camera.scale*k,vio.camera.y-q[1]*vio.camera.scale*k,q[2],k]}
function worldLine(points,color,width=1,dash=[]){ctx.beginPath();points.forEach((p,i)=>{const q=worldProject(p);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function worldFace(points,fill,stroke){
 const proj=points.map(worldProject);const z=proj.reduce((s,p)=>s+p[2],0)/proj.length;
 // Back-face cull in camera space: skip faces pointing away.
 const a=proj[0],b=proj[1],c=proj[2],cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 if(cross<=0)return {z,draw(){}};
 return{z,draw(){ctx.beginPath();proj.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}}}
}
function drawWorldBox(x,y,z,w,h,d,rgb,shade=1){
 const hw=w/2,hd=d/2,faces=[
  [[x-hw,y,z-hd],[x+hw,y,z-hd],[x+hw,y+h,z-hd],[x-hw,y+h,z-hd]],
  [[x+hw,y,z+hd],[x-hw,y,z+hd],[x-hw,y+h,z+hd],[x+hw,y+h,z+hd]],
  [[x-hw,y,z+hd],[x-hw,y,z-hd],[x-hw,y+h,z-hd],[x-hw,y+h,z+hd]],
  [[x+hw,y,z-hd],[x+hw,y,z+hd],[x+hw,y+h,z+hd],[x+hw,y+h,z-hd]],
  [[x-hw,y+h,z-hd],[x+hw,y+h,z-hd],[x+hw,y+h,z+hd],[x-hw,y+h,z+hd]],
  [[x+hw,y,z-hd],[x-hw,y,z-hd],[x-hw,y,z+hd],[x+hw,y,z+hd]]
 ];
 const light=[.72,.9,.8,.95,1.08,.55];
 return faces.map((face,i)=>{
  const n=light[i]*shade,fill=`rgba(${Math.round(rgb[0]*n)},${Math.round(rgb[1]*n)},${Math.round(rgb[2]*n)},.88)`;
  return worldFace(face,fill,'rgba(20,24,26,.35)');
 });
}
function drawDicePips(x,y,z,s){
 // White pips on the small red die.
 const pip=(px,py,pz)=>{const q=worldProject([px,py,pz]);ctx.beginPath();ctx.fillStyle='#f4f1ea';ctx.arc(q[0],q[1],Math.max(1.8,s*vio.camera.scale*.045*q[3]),0,Math.PI*2);ctx.fill()};
 const o=s*.22;
 pip(x,y+s,z);
 [[-o,o],[o,o],[0,0],[-o,-o],[o,-o]].forEach(([u,v])=>pip(x+u,y+s*.5+v,z+s*.5));
 [[0,o],[0,0],[0,-o]].forEach(([u,v])=>pip(x+s*.5,y+s*.5+v,z+u));
 [[-o,o],[o,o],[-o,-o],[o,-o]].forEach(([u,v])=>pip(x-s*.5,y+s*.5+v,z+u));
 [[-o,o],[o,-o]].forEach(([u,v])=>pip(x+u,y+s*.5+v,z-s*.5));
}
function drawLandProps(f){
 const faces=[];
 for(const item of vio.props){
  if(item.type==='dice'){
   if(!vio.die)continue;
   const [dx,dy,dz]=vio.die.pos;
   faces.push(...drawWorldBox(dx,dy,dz,item.w,item.h,item.d,item.color,1.12));
   continue;
  }
  if(item.type==='cone'){
   faces.push(...drawWorldBox(item.x,0,item.z,item.w*1.15,item.h*.12,item.d*1.15,[240,240,236],1));
   faces.push(...drawWorldBox(item.x,item.h*.12,item.z,item.w*.85,item.h*.55,item.d*.85,item.color,1));
   faces.push(...drawWorldBox(item.x,item.h*.67,item.z,item.w*.45,item.h*.28,item.d*.45,item.color,1.05));
  }else if(item.type==='drum'){
   faces.push(...drawWorldBox(item.x,0,item.z,item.w,item.h,item.d,item.color,.95));
   faces.push(...drawWorldBox(item.x,item.h*.72,item.z,item.w*1.02,item.h*.08,item.d*1.02,[210,210,205],1.05));
  }else{
   faces.push(...drawWorldBox(item.x,0,item.z,item.w,item.h,item.d,item.color,1));
  }
 }
 faces.filter(Boolean).sort((a,b)=>b.z-a.z).forEach(face=>face.draw&&face.draw());
 if(vio.die)drawDicePips(vio.die.pos[0],vio.die.pos[1],vio.die.pos[2],vio.die.size);
}
const landingSite=[-7.4,0,2.6];
const landingStart=.89,touchdown=.978;
function drawLandingPad(){
 const [x,y,z]=landingSite;
 const corner=(dx,dz)=>[x+dx,y,z+dz];
 const corners=[corner(-.82,-.72),corner(-.82,.72),corner(.82,.72),corner(.82,-.72)];
 worldFace(corners,'rgba(108,132,122,.16)','rgba(190,204,198,.68)').draw();
 worldLine([corner(-.22,-.28),corner(-.22,.28)],'rgba(190,204,198,.55)',1.4);
 worldLine([corner(.22,-.28),corner(.22,.28)],'rgba(190,204,198,.55)',1.4);
 worldLine([corner(-.22,0),corner(.22,0)],'rgba(190,204,198,.55)',1.4);
}
function flightTrail(){
 const pts=vio.trace.length?vio.trace:[flightPoint(0)];
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor='#b7ff25';ctx.shadowBlur=13;
 worldLine(pts,'#b7ff25',W<700?2.4:3.1);ctx.shadowBlur=0;
 for(let i=0;i<pts.length-1;i+=14){const q=worldProject(pts[i]);ctx.fillStyle='#d8ff92';ctx.fillRect(q[0]-1.8,q[1]-1.8,3.6,3.6)}
 const start=worldProject(vio.samples[0].p);ctx.strokeStyle='#b7ff25';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(start[0],start[1],6,0,Math.PI*2);ctx.stroke();
 if(W>700){ctx.font='9px monospace';ctx.fillStyle='#c1eaa1';ctx.fillText('ORIGIN',start[0]+10,start[1]+3)}
 ctx.restore();
}
function headingBetween(a,b){let dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;return[dx/len,0,dz/len]}
function turnHeading(from,to,t){
 const start=Math.atan2(from[0],from[2]);
 const turn=Math.atan2(to[0],to[2])-start;
 const angle=start+Math.atan2(Math.sin(turn),Math.cos(turn))*t;
 return[Math.sin(angle),0,Math.cos(angle)];
}
function missionEval(m){
 const die=vio.die||{home:[-.15,0,.55],pos:[-.15,0,.55],size:.42,foundU:.28};
 const home=die.home, size=die.size;
 const hover=[home[0],1.7,home[2]];
 const payloadOffset=extend=>clampJawDepth(extend)*droneSceneScale+size/2;
 const low=[home[0],home[1]+payloadOffset(1),home[2]];
 const [landingX,groundY,landingZ]=landingSite;
 const outside=[landingX,1.55,landingZ];
 const carryExtension=.32;
 const touchdownY=groundY+(skidDepth+skidRadius)*droneSceneScale;
 const foundU=clamp(die.foundU??.28,.12,.75);
 const surveyU=Math.min(.9,foundU+.16);
 const approachMapU=Math.min(1,surveyU+.2);
 const pickupMapU=Math.min(1,surveyU+.35);
 const surveyEnd=flightPoint(surveyU);
 const pickupHeading=headingBetween(surveyEnd,hover);
 const returnHeading=headingBetween(hover,outside);
 let position,heading,clawExt=0,clawOpen=.18,carry=0,label='SEARCHING · RED DIE',mapU=0;

 if(m<.34){
  // Maintain survey speed until detection, then ease to a stop.
  const surveySpeed=(2*surveyU-foundU)/.34;
  const foundAt=foundU/surveySpeed;
  const slowdown=clamp((m-foundAt)/(.34-foundAt));
  mapU=m<foundAt?m*surveySpeed:mix(foundU,surveyU,1-(1-slowdown)**2);
  position=flightPoint(mapU);
  heading=flightHeading(mapU);
  if(m>=foundAt)label='TARGET ACQUIRED · RED DIE';
 }else if(m<.46){
  const t=smooth(.34,.46,m);
  position=surveyEnd.map((v,i)=>mix(v,hover[i],t));
  heading=turnHeading(flightHeading(surveyU),pickupHeading,t);
  clawExt=.2*t;clawOpen=mix(.18,.9,t);
  mapU=mix(surveyU,approachMapU,t);
  label='CENTERING OVER TARGET';
 }else if(m<.60){
  const descent=smooth(.46,.55,m);
  const grip=smooth(.55,.60,m);
  position=hover.map((v,i)=>mix(v,low[i],descent));
  heading=pickupHeading;
  clawExt=mix(.2,1,descent);
  clawOpen=mix(.9,.04,grip);
  mapU=mix(approachMapU,pickupMapU,smooth(.46,.60,m));
  label=m<.55?'DESCENDING · CLAW DEPLOY':'GRIP · RED DIE';
 }else if(m<.70){
  const t=smooth(.60,.70,m);
  position=low.map((v,i)=>mix(v,hover[i],t));
  heading=turnHeading(pickupHeading,returnHeading,smooth(.63,.70,m));
  clawExt=mix(1,carryExtension,t);clawOpen=.04;carry=t;
  mapU=mix(pickupMapU,1,t);label='LIFTING · PAYLOAD SECURE';
 }else if(m<landingStart){
  const t=smooth(.70,landingStart,m);
  position=hover.map((v,i)=>mix(v,outside[i],t));
  position=[position[0],position[1]+Math.sin(t*Math.PI)*.4,position[2]];
  heading=returnHeading;
  clawExt=carryExtension;clawOpen=.04;carry=1;
  mapU=1;label='RETURNING OUTSIDE MAP';
 }else{
  const t=smooth(landingStart,touchdown,m);
  position=[landingX,mix(outside[1],touchdownY,t),landingZ];
  heading=returnHeading;
  clawExt=carryExtension;clawOpen=.04;carry=1;
  mapU=1;label=m<touchdown?'LANDING · PAYLOAD SECURE':'LANDED · PAYLOAD SECURE';
 }

 if(carry>0){
  die.pos=[position[0],position[1]-payloadOffset(clawExt),position[2]];
 }else{
  die.pos=home.slice();
 }

 vio.claw={extend:clawExt,open:clawOpen};
 vio.label=label;
 return{position,heading,mapU,label,carry};
}
function drawFrustum(position,heading,f,alpha){
 if(!vio.frustum||alpha<=0)return;
 const right=[heading[2],0,-heading[0]],near=position.map((v,i)=>v+heading[i]*.32-(i===1?.05:0));
 function corners(depth){const center=near.map((v,i)=>v+heading[i]*depth-(i===1?depth*.22:0));return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>center.map((v,i)=>v+right[i]*x*depth*.88+(i===1?y*depth*.67:0)))}
 const far=corners(2.45);ctx.save();ctx.globalAlpha=alpha;
 ctx.beginPath();const n=worldProject(near);ctx.moveTo(n[0],n[1]);for(const p of far){const q=worldProject(p);ctx.lineTo(q[0],q[1])}ctx.closePath();ctx.fillStyle='rgba(91,224,226,.035)';ctx.fill();
 for(const p of far)worldLine([near,p],'rgba(101,225,221,.30)',.8,[3,5]);worldLine([...far,far[0]],'rgba(128,244,227,.56)',.9);
 const sweep=corners(.35+((f*22)%1)*2.1);worldLine([...sweep,sweep[0]],'rgba(183,255,37,.44)',1);
 let rays=0;
 for(let i=0;i<vio.landmarks.length&&rays<7;i+=13){const pt=vio.landmarks[i];if(pt.first<=f&&isObserved(pt.p,position,heading)){worldLine([near,pt.p],'rgba(139,241,216,.14)',.6);rays++}}
 ctx.restore();
}
function drawVioScene(m,alpha){
 const mobile=W<700;
 // Ease the camera left as the aircraft returns outside the mapped volume.
 const camShift=smooth(.68,.92,m);
 vio.camera={x:mobile?mix(W*.50,W*.42,camShift):mix(W*.56,W*.40,camShift),y:mobile?H*.54:H*.48,scale:mobile?Math.min(W*.092,H*.096):Math.min(W*.056,H*.100),yaw:vio.top?0:mix(-.46,-.32,camShift),pitch:vio.top?1.49:.42};
 vio.camera.x+=Math.max(0,W*.32-worldProject(landingSite)[0])*camShift;
 const mission=missionEval(m);
 const position=mission.position,heading=mission.heading,f=mission.mapU,q=worldProject(position);
 // Trace path for the full retrieve mission; reset when the loop restarts.
 if(m<vio._lastM)vio.trace=[];
 vio._lastM=m;
 if(!vio.trace.length||Math.hypot(position[0]-vio.trace.at(-1)[0],position[2]-vio.trace.at(-1)[2])>.07)vio.trace.push(position.slice());
 vio.projected=[];vio.seen=0;
 ctx.save();ctx.globalAlpha=alpha;
 for(let x=-6;x<=6;x++)worldLine([[x,0,-4.5],[x,0,4.5]],'rgba(151,178,170,.12)',.7);
 for(let z=-4;z<=4;z++)worldLine([[-6,0,z],[6,0,z]],'rgba(151,178,170,.12)',.7);
 worldLine([[-5.55,0,4.2],[-5.55,0,-4.2],[5.55,0,-4.2]],'rgba(168,187,179,.28)',1.1);
 // Mark the route from the map boundary to the pad.
 worldLine([[-5.55,0,2.6],[-6.58,0,2.6]],'rgba(240,140,120,.45)',1.2,[4,4]);
 drawLandingPad();
 drawLandProps(f);
 for(const pt of vio.landmarks){if(pt.first>f)continue;vio.seen++;if(!vio.points)continue;const pr=worldProject(pt.p),active=isObserved(pt.p,position,heading),fresh=clamp(1-(f-pt.first)/.035);vio.projected.push({pr,active,fresh,pt})}
 vio.projected.sort((a,b)=>b.pr[2]-a.pr[2]);
 for(const p of vio.projected){const k=p.pr[3],s=(p.active?2.0:1.15+p.pt.size*.45)*k*(mobile?.9:1.15),a=p.active?.85:.35+p.pt.size*.27;
  ctx.fillStyle=p.fresh>.35?'rgba(209,255,128,'+(.5+p.fresh*.5)+')':p.active?'rgba(127,247,225,'+a+')':p.pt.kind==='floor'?'rgba(158,193,192,'+a*.7+')':p.pt.kind==='dice'?'rgba(255,120,110,'+a+')':'rgba(188,211,229,'+a+')';
  ctx.fillRect(p.pr[0]-s*.5,p.pr[1]-s*.5,s,s);
  if(p.fresh>.7&&p.pt.size>.90){ctx.strokeStyle='rgba(183,255,37,'+p.fresh*.45+')';ctx.lineWidth=.7;ctx.strokeRect(p.pr[0]-3,p.pr[1]-3,6,6)}
 }
 const landingFade=1-smooth(landingStart,touchdown,m);
 flightTrail();drawFrustum(position,heading,f,landingFade);
 if(landingFade>0){
  const floor=worldProject([position[0],0,position[2]]);
  worldLine([[position[0],0,position[2]],position],`rgba(183,255,37,${.26*landingFade})`,.8,[2,5]);
  ctx.strokeStyle=`rgba(183,255,37,${.5*landingFade})`;ctx.beginPath();ctx.ellipse(floor[0],floor[1],9,3.4,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
 const sample=vio.samples[Math.min(360,Math.floor(f*360))];
 let dist=sample?sample.distance:0;
 if(vio.trace.length>1){dist=0;for(let i=1;i<vio.trace.length;i++)dist+=Math.hypot(...vio.trace[i].map((v,k)=>v-vio.trace[i-1][k]))}
 vio.distance=dist;
 $('vio-features').textContent=vio.seen.toLocaleString();$('vio-distance').textContent=vio.distance.toFixed(1)+' m';
 $('vio-state').textContent=mission.label;
 return{position,heading,screen:q,scale:vio.camera.scale*droneSceneScale*q[3],yaw:Math.atan2(-heading[0],-heading[2])+vio.camera.yaw,pitch:vio.camera.pitch};
}
initVio();
$('vio-demo').onclick=()=>{go(.72);flightOnly=true;setPlaying(true)};
$('vio-points').onclick=()=>{vio.points=!vio.points;$('vio-points').setAttribute('aria-pressed',String(vio.points))};
$('vio-frustum').onclick=()=>{vio.frustum=!vio.frustum;$('vio-frustum').setAttribute('aria-pressed',String(vio.frustum))};
$('vio-view').onclick=()=>{vio.top=!vio.top;$('vio-view').setAttribute('aria-pressed',String(vio.top));$('vio-view').textContent=vio.top?'PERSPECTIVE ↗':'TOP VIEW ↓'};
let rotorAngle=0;
function draw(dt=0){flightOnly=true;detailView='airframe';wireframe=false;if(progress<.68)progress=.68;
 const p=progress,mobile=W<700,launch=smooth(.65,.73,p),m=clamp((p-.68)/.32),idle=reduced?0:Math.sin(time*.22)*.009;
 const rotorPower=reduced?0:1-smooth(.965,.992,m);
 rotorAngle=(rotorAngle+dt*24*rotorPower)%(2*Math.PI);
 background(time);
 const base=mobile?Math.min(W*.160,H*.098):Math.min(W*.100,H*.168),cx=mobile?W*.50:W*.56,cy=mobile?H*.54:H*.48;
 const rig={x:cx,y:cy,scale:base,yaw:-.55+p*.7+idle,pitch:.47,roll:0};
 if(p>.65){
  const pose=drawVioScene(m,launch);rig.x=mix(cx,pose.screen[0],launch);rig.y=mix(cy,pose.screen[1],launch);rig.scale=mix(base,pose.scale,launch);rig.yaw=mix(rig.yaw,pose.yaw,launch);rig.pitch=mix(.47,pose.pitch,launch);
  const h=pose.heading||[0,0,1];rig.roll=clamp(h[0]*-.04,-.055,.055)*launch*(1-smooth(landingStart,touchdown,m));
 }else{
  ctx.save();ctx.translate(cx,mobile?H*.82:H*.78);ctx.scale(1,.25);let shadow=ctx.createRadialGradient(0,0,0,0,0,base*2.8);shadow.addColorStop(0,'#00000090');shadow.addColorStop(1,'#00000000');ctx.fillStyle=shadow;ctx.fillRect(-base*3,-base*3,base*6,base*6);ctx.restore();
 }
 drawAircraft(rig,rotorAngle,rotorPower,vio.claw);interfaceUpdate();
}

function resetDieMission(){
 if(vio.die)vio.die.pos=vio.die.home.slice();
 vio.claw={extend:0,open:.15};vio.trace=[];vio._lastM=-1;vio.label='SEARCHING · RED DIE';
}
let inView=false;
let animationFrame=0;
function loop(now){
 const dt=last?Math.min((now-last)/1000,.05):0;
 last=now;
 time+=dt;
 if(playing){
  // Hold the final approach and touchdown a little longer before restarting.
  progress+=dt/(progress>=.68+.32*landingStart?112:68);
  if(progress>=1){progress=.68;resetDieMission()}
 }
 draw(dt);
 animationFrame=requestAnimationFrame(loop);
}
function syncAnimation(){
 if(inView&&!reduced&&!document.hidden){
  if(!animationFrame)animationFrame=requestAnimationFrame(loop);
 }else if(animationFrame){
  cancelAnimationFrame(animationFrame);
  animationFrame=0;
  last=0;
 }
}
$('stage').classList.add('is-vio');
progress=.70;
setPlaying(true);
resetDieMission();
function renderFrame(){resize();draw()}
renderFrame();
addEventListener('resize',renderFrame);
document.addEventListener('visibilitychange',syncAnimation);
motionPreference.addEventListener('change',event=>{
 reduced=event.matches;
 setPlaying(!reduced);
 syncAnimation();
 if(reduced)draw();
});
if('IntersectionObserver' in window){
 const threshold=.15;
 const observer=new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting&&entry.intersectionRatio>=threshold;
  syncAnimation();
 },{threshold});
 observer.observe($('stage'));
}else{
 inView=true;
 syncAnimation();
}
window.__UAV_FLIGHT_RUNTIME_READY__=true;

})();
}
