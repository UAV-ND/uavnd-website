/* UAV ND VIO-flight-only runtime */
if(window.__UAV_FLIGHT_RUNTIME_READY__){/* already running */}else{
(()=>{
'use strict';

'use strict';
const canvas=document.getElementById('scene'); if(!canvas){console.error('[UAV] #scene missing'); return;} const ctx=canvas.getContext('2d'); if(!ctx){console.error('[UAV] 2d context missing'); return;}
const __stub=()=>({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},setAttribute(){},getAttribute(){return null},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},innerHTML:'',textContent:'',value:'',offsetHeight:0,clientHeight:600});const $=id=>document.getElementById(id)||__stub(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};
let W=innerWidth,H=Math.max((document.getElementById('stage')||{clientHeight:0}).clientHeight,480),DPR=1,progress=0,playing=false,last=0,time=0,phase=-1,polys=[],labels=[],rig,wireframe=false,flightOnly=false,detailView="airframe";
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{reduced=e.matches;if(reduced)setPlaying(false)});
function resize(){const stageEl=$('stage');W=Math.max(stageEl.clientWidth||0,innerWidth||320);H=Math.max(stageEl.clientHeight||0,480);DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);canvas.style.width='100%';canvas.style.height='100%'}
addEventListener('resize',resize);resize();
function setPlaying(v){playing=reduced?false:!!v;$('playIcon').textContent=playing?'Ⅱ':'▶';$('playText').textContent=playing?(progress>=.65?'PAUSE FLIGHT':'PAUSE SEQUENCE'):progress>.995?(flightOnly?'REPLAY FLIGHT':'REPLAY SEQUENCE'):(progress>=.65?'PLAY FLIGHT':'PLAY SEQUENCE');$('play').setAttribute('aria-pressed',String(playing))}
flightOnly=true;wireframe=false;detailView='airframe';progress=.72;

function maxScroll(){return Math.max(1,$('experience').offsetHeight-$('stage').offsetHeight)}
function go(v){progress=clamp(Math.max(v,.68));flightOnly=true;setPlaying(true)}
$('detail-view').onchange=e=>{detailView=e.target.value};$('wire').onclick=()=>{wireframe=true;$('wire').setAttribute('aria-pressed','true');$('solid').setAttribute('aria-pressed','false')};$('solid').onclick=()=>{wireframe=false;$('wire').setAttribute('aria-pressed','false');$('solid').setAttribute('aria-pressed','true')};$('play').onclick=()=>{if(!playing&&progress>.995)progress=.68;setPlaying(!playing)};
$('scrub').oninput=e=>go(+e.target.value/1000);document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));$('explore').onclick=()=>go(.72);
/* Embedded VIO stage: never pause on page scroll/touch — those listeners blanked the flight when users reached Competitions. */
/* no scroll drive */;
const sections=[['01 / THE ANATOMY OF FLIGHT','MECHANICAL.','A purpose behind every part.<br>A team behind every flight.'],['02 / DESIGNED FROM THE INSIDE OUT','EVERY PART.<br>ONE PURPOSE.','Airframe. Power. Control. Perception.<br>Explore the systems beneath the surface.'],['03 / ENGINEERED TO CONNECT','ONE<br>COMPLETE<br>SYSTEM.','Individual components. Shared purpose.<br>Watch the aircraft come together.'],['04 / GPS-DENIED NAVIGATION','GPS-DENIED.<br>FLIGHT.','Camera features + inertial motion.<br>Watch a 3D landmark map emerge along the path.']];
function interfaceUpdate(){$("stage").classList.add("is-vio")}
function rotate(p,yaw,pitch,roll=0){let x=p[0]*Math.cos(yaw)+p[2]*Math.sin(yaw),z=-p[0]*Math.sin(yaw)+p[2]*Math.cos(yaw),y=p[1]*Math.cos(pitch)+z*Math.sin(pitch);z=-p[1]*Math.sin(pitch)+z*Math.cos(pitch);return[x*Math.cos(roll)-y*Math.sin(roll),x*Math.sin(roll)+y*Math.cos(roll),z]}
function project(p){const q=rotate(p,rig.yaw,rig.pitch,rig.roll),k=rig.scale*8/(8+q[2]);return[rig.x+q[0]*k,rig.y-q[1]*k,q[2]]}
function shade(color,n){return 'rgb('+color.map(c=>Math.round(clamp(c*n,0,255))).join(',')+')'}
function face(points,color,edge=true){
 const a=rotate(points[0],rig.yaw,rig.pitch,rig.roll),b=rotate(points[1],rig.yaw,rig.pitch,rig.roll),c=rotate(points[2],rig.yaw,rig.pitch,rig.roll),u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);
 let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;n=n.map(x=>x/len);
 const key=Math.abs(n[0]*-.42+n[1]*.78-n[2]*.46),fill=Math.abs(n[2]),metal=Math.min(...color)>105&&Math.max(...color)-Math.min(...color)<50;
 const light=.30+.62*key+.16*fill+(metal?.18*Math.pow(key,9):0),pp=points.map(project);
 polys.push({p:pp,z:pp.reduce((s,p)=>s+p[2],0)/pp.length,color:shade(color,light),highlight:shade(color,light*(metal?1.15:1.06)),shadow:shade(color,light*(metal?.86:.92)),raw:color,edge,metal});
}
function box(x,y,z,w,h,d,col,angle=0){let p=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,-h/2,d/2],[-w/2,-h/2,d/2],[-w/2,h/2,-d/2],[w/2,h/2,-d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]].map(q=>[x+q[0]*Math.cos(angle)+q[2]*Math.sin(angle),y+q[1],z-q[0]*Math.sin(angle)+q[2]*Math.cos(angle)]);[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].forEach(f=>face(f.map(i=>p[i]),col))}
function plate(y,w,d,h,col){const outline=[[-.7,-1],[.7,-1],[1,-.65],[1,.65],[.7,1],[-.7,1],[-1,.65],[-1,-.65]],bottom=outline.map(q=>[q[0]*w,y-h/2,q[1]*d]),top=outline.map(q=>[q[0]*w,y+h/2,q[1]*d]);face(top,col);face([...bottom].reverse(),col);for(let i=0;i<8;i++)face([bottom[i],bottom[(i+1)%8],top[(i+1)%8],top[i]],col)}
function cylinder(x,y,z,r,h,col,axis='y',segments=28){let top=[],bottom=[];for(let i=0;i<segments;i++){let a=i/segments*Math.PI*2,c=Math.cos(a)*r,s=Math.sin(a)*r;if(axis==='y'){top.push([x+c,y+h/2,z+s]);bottom.push([x+c,y-h/2,z+s])}else{top.push([x+c,y+s,z-h/2]);bottom.push([x+c,y+s,z+h/2])}}face(top,col);face(bottom,col);for(let i=0;i<segments;i++)face([bottom[i],bottom[(i+1)%segments],top[(i+1)%segments],top[i]],col)}
function tube(a,b,r,col,segments=18){
 let axis=b.map((v,i)=>v-a[i]),len=Math.hypot(...axis);axis=axis.map(v=>v/len);let side=Math.abs(axis[1])<.9?[axis[2],0,-axis[0]]:[1,0,0],sl=Math.hypot(...side);side=side.map(v=>v/sl);const up=[axis[1]*side[2]-axis[2]*side[1],axis[2]*side[0]-axis[0]*side[2],axis[0]*side[1]-axis[1]*side[0]],rings=[a,b].map(p=>Array.from({length:segments},(_,i)=>p.map((x,k)=>x+r*(side[k]*Math.cos(i/segments*Math.PI*2)+up[k]*Math.sin(i/segments*Math.PI*2)))));
 face(rings[0],col,false);face(rings[1],col,false);for(let i=0;i<segments;i++)face([rings[0][i],rings[0][(i+1)%segments],rings[1][(i+1)%segments],rings[1][i]],col,false);
}
function deckSlot(x,y,z){const pts=[[-.025,-.12],[.025,-.12],[.035,-.10],[.035,.10],[.025,.12],[-.025,.12],[-.035,.10],[-.035,-.10]];face(pts.map(p=>[x+p[0],y,z+p[1]]),[12,15,17],false)}
function rotor(x,y,z,a){
 const flying=progress>.67&&!reduced;
 if(flying){
  const center=project([x,y,z]),xrim=project([x+1,y,z]),zrim=project([x,y,z+1]);ctx.save();ctx.translate(center[0],center[1]);ctx.transform(xrim[0]-center[0],xrim[1]-center[1],zrim[0]-center[0],zrim[1]-center[1],0,0);ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fillStyle='rgba(148,156,155,.055)';ctx.fill();ctx.lineWidth=.012;ctx.strokeStyle='rgba(179,188,187,.12)';ctx.stroke();ctx.restore();
 }
 const shape=[[-.065,0],[-.10,.22],[-.125,.74],[-.065,.99],[.015,1],[.075,.72],[.06,.25],[.065,0],[.10,-.22],[.125,-.74],[.065,-.99],[-.015,-1],[-.075,-.72],[-.06,-.25]];
 face(shape.map(q=>[x+q[0]*Math.cos(a)+q[1]*Math.sin(a),y,z-q[0]*Math.sin(a)+q[1]*Math.cos(a)]),flying?[39,44,48]:[48,54,59],false);
}
function bar(a,b,r,col){let d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);d=d.map(v=>v/len);let side=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0],sl=Math.hypot(...side);side=side.map(v=>v/sl*r);let up=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]];let pts=[];for(let q of[a,b])for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])pts.push(q.map((n,i)=>n+side[i]*u+up[i]*v));for(let f of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])face(f.map(i=>pts[i]),col)}
// Illustrative fasteners: head, socket, threaded shank and a separate washer.
// Each bolt follows its parent part, then withdraws along its mounting axis.
function washer(x,y,z,outer,inner,dir){
 const metal=[156,166,169],n=12;
 for(let i=0;i<n;i++){let a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;
  let point=(r,t,h)=>[x+Math.cos(t)*r,y+dir*h,z+Math.sin(t)*r];
  face([point(inner,a,.012),point(outer,a,.012),point(outer,b,.012),point(inner,b,.012)],metal);
  face([point(outer,a,0),point(outer,b,0),point(outer,b,.012),point(outer,a,.012)],metal);
 }
}
function fastener(x,y,z,e,dir=1,travel=.52,length=.19,r=.055){
 r*=.68;length*=.90;const lift=travel*smooth(0,.85,e),seat=y+dir*(.014+lift),shaft=r*.43,metal=[160,171,174];
 washer(x,y+dir*lift*.28,z,r*1.22,shaft*1.18,dir);
 cylinder(x,seat-dir*length*.5,z,shaft,length,metal,'y',10);
 if(e>.08)for(let i=1;i<=4;i++)cylinder(x,seat-dir*length*i/5,z,shaft*1.17,.009,[144,157,153],'y',10);
 cylinder(x,seat+dir*.019,z,r,.038,metal,'y',6);
 const socket=[];for(let i=0;i<6;i++){let a=i/6*Math.PI*2;socket.push([x+Math.cos(a)*r*.43,seat+dir*.0385,z+Math.sin(a)*r*.43])}face(socket,[25,31,32]);
}
// Mechanical details are illustrative, with simpler geometry at flight-view scale.
function ring(x,y,z,outer,inner,h,col,axis='y',segments=24){
 const pt=(r,a,t)=>axis==='y'?[x+Math.cos(a)*r,y+t,z+Math.sin(a)*r]:[x+Math.cos(a)*r,y+Math.sin(a)*r,z+t];
 for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
  face([pt(outer,a,-h/2),pt(outer,b,-h/2),pt(outer,b,h/2),pt(outer,a,h/2)],col,false);
  face([pt(inner,a,h/2),pt(outer,a,h/2),pt(outer,b,h/2),pt(inner,b,h/2)],col);
  face([pt(inner,a,-h/2),pt(inner,b,-h/2),pt(outer,b,-h/2),pt(outer,a,-h/2)],col);
  face([pt(inner,a,-h/2),pt(inner,a,h/2),pt(inner,b,h/2),pt(inner,b,-h/2)],col,false);
 }
}
function cable(a,mid,b,r,col){let prev=a;for(let i=1;i<=7;i++){const t=i/7,p=a.map((x,k)=>(1-t)*(1-t)*x+2*(1-t)*t*mid[k]+t*t*b[k]);tube(prev,p,r,col,6);prev=p}}
function screwHead(x,y,z,r,axis='y'){
 cylinder(x,y,z,r,.012,[155,166,169],axis,10);
 if(axis==='y')box(x,y+.007,z,r*1.05,.001,r*.16,[22,28,31]);else box(x,y,z-.007,r*1.05,r*.16,.001,[22,28,31]);
}
function motorAssembly(x,y,z,e=0,detailed=true){
 const dark=[44,49,54],metal=[140,151,155],copper=[150,94,57],cap=y+.105+e*.10;
 cylinder(x,y-.135,z,.213,.026,dark,'y',24);cylinder(x,y-.109,z,.175,.025,metal,'y',24);
 cylinder(x,y-.018,z,.137,.15,[65,72,74],'y',24);
 if(detailed){
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
   box(x+ca*.151,y-.018,z+sa*.151,.048,.111,.040,copper,-a);
   for(let j=0;j<3;j++)box(x+ca*.168,y-.055+j*.036,z+sa*.168,.035,.008,.012,[190,119,68],-a);
   // Segmented outer bell leaves real gaps through which the windings show.
   const a0=a-.17,a1=a+.17,r=.204,lo=y-.078,hi=y+.083;
   face([[x+Math.cos(a0)*r,lo,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,lo,z+Math.sin(a1)*r],[x+Math.cos(a1)*r,hi,z+Math.sin(a1)*r],[x+Math.cos(a0)*r,hi,z+Math.sin(a0)*r]],dark,false);
  }
  ring(x,y-.085,z,.208,.174,.024,dark);
  ring(x,cap,z,.212,.172,.026,metal);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;box(x+Math.sin(a)*.117,cap,z+Math.cos(a)*.117,.033,.026,.116,dark,a)}
  cylinder(x,cap,z,.076,.029,dark,'y',24);ring(x,cap+.020,z,.057,.029,.012,[177,184,185]);
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.4;screwHead(x+Math.cos(a)*.193,cap+.019,z+Math.sin(a)*.193,.010)}
  ring(x,y-.131,z,.184,.148,.015,metal);
 }else{cylinder(x,y,z,.204,.19,dark,'y',16);cylinder(x,y+.11,z,.211,.023,metal,'y',16)}
 cylinder(x,cap+.052,z,.028,.10,[173,183,188],'y',16);cylinder(x,cap+.094,z,.022,.014,[95,108,115],'y',12);
}
function frontHousing(x,y,z,w,h,d,col){
 const bevel=Math.min(h*.18,.026),extent=xx=>h/2-Math.max(0,Math.abs(xx)-(w/2-bevel)),point=(xx,yy,zz)=>[x+xx,y+yy,z+zz];
 for(let j=0;j<16;j++){
  const x0=-w/2+j*w/16,x1=-w/2+(j+1)*w/16,h0=extent(x0),h1=extent(x1),f=-d/2,b=d/2;
  face([point(x0,-h0,f),point(x1,-h1,f),point(x1,h1,f),point(x0,h0,f)],col,false);
  face([point(x0,-h0,b),point(x1,-h1,b),point(x1,h1,b),point(x0,h0,b)],col,false);
  face([point(x0,h0,f),point(x1,h1,f),point(x1,h1,b),point(x0,h0,b)],col,false);
  face([point(x0,-h0,f),point(x1,-h1,f),point(x1,-h1,b),point(x0,-h0,b)],col,false);
 }
 for(let side of[-1,1]){const xx=side*w/2,hh=extent(xx);face([point(xx,-hh,-d/2),point(xx,hh,-d/2),point(xx,hh,d/2),point(xx,-hh,d/2)],col,false)}
}
function optics(x,y,z,r,detailed=true){
 const n=detailed?28:14;
 cylinder(x,y,z,r,.030,[37,44,48],'z',n);ring(x,y,z-.018,r*.91,r*.72,.012,[132,147,153],'z',n);
 cylinder(x,y,z-.027,r*.72,.014,[10,20,25],'z',n);cylinder(x,y,z-.036,r*.57,.004,[25,51,58],'z',n);
 cylinder(x,y,z-.039,r*.28,.002,[10,18,23],'z',n);
 if(detailed){
  const lens=[];for(let i=0;i<=6;i++){let a=2.55+i/6*.9;lens.push([x+Math.cos(a)*r*.47,y+Math.sin(a)*r*.47,z-.041])}face(lens,[116,145,148],false);
  cylinder(x-r*.18,y+r*.20,z-.043,r*.085,.001,[159,179,177],'z',10);
 }
}
function stereoCamera(x,y,z,e=0,detailed=true){
 const front=z-.105;
 frontHousing(x,y,z,.84,.23,.21,[137,149,154]);frontHousing(x,y,front-.035,.79,.176,.008,[27,34,38]);
 optics(x-.286,y,front-.055-e*.045,.067,detailed);optics(x+.286,y,front-.055-e*.045,.067,detailed);optics(x+.071,y+.007,front-.055-e*.025,.031,detailed);
 box(x-.074,y,front-.045,.092,.056,.008,[63,74,76]);if(detailed){for(let i=0;i<5;i++)box(x-.109+i*.017,y,front-.050,.006,.040,.002,[20,30,33]);
  for(let sx of[-1,1])for(let sy of[-1,1])screwHead(x+sx*.378,y+sy*.078,front-.047,.009,'z');
  // Small data connector with a recessed socket and contact tongue.
  box(x+.420,y,z+.020,.012,.060,.082,[56,67,72]);box(x+.428,y,z+.020,.003,.038,.059,[12,19,22]);box(x+.431,y-.008,z+.020,.004,.009,.042,[149,142,107]);
  for(let sx of[-1,1]){box(x+sx*.27,y+.13,z+.05,.07,.04,.15,[58,68,74]);screwHead(x+sx*.27,y+.154,z+.05,.012)}
  box(x,y+.025,z+.115+e*.05,.61,.13,.015,[35,62,51]);for(let i=0;i<6;i++)box(x-.21+i*.08,y+.025,z+.126+e*.05,.035,.048,.008,[40,47,49]);
 }
}
function visionBoard(x,y,z,kind='camera',front=false,detailed=true){
 const green=[33,64,52],dark=[29,36,40],metal=[155,164,161],w=kind==='flow'?.28:.25,d=kind==='flow'?.25:.28;
 // In the inspection view, the detached board is turned toward the viewer.
 function panel(px,py,pz,ww,hh,dd,col){if(front)box(x+px,y+pz,z-py,ww,dd,hh,col);else box(x+px,y-py,z+pz,ww,hh,dd,col)}
 function round(px,py,pz,r,h,col){if(front)cylinder(x+px,y+pz,z-py,r,h,col,'z',20);else cylinder(x+px,y-py,z+pz,r,h,col,'y',20)}
 panel(0,0,0,w,.018,d,green);
 for(let sx of[-1,1])for(let sz of[-1,1]){round(sx*(w/2-.025),.012,sz*(d/2-.025),.015,.010,[156,140,91]);round(sx*(w/2-.025),.018,sz*(d/2-.025),.007,.003,[18,29,25])}
 panel(0,.028,0,.11,.040,.11,dark);round(0,.061,0,.053,.040,[50,57,62]);round(0,.084,0,.047,.012,metal);round(0,.092,0,.035,.006,[14,29,36]);round(-.008,.096,-.009,.009,.002,[75,110,118]);
 panel(.01,.028,d/2-.025,.10,.035,.04,[174,177,163]);panel(.01,.047,d/2-.02,.067,.003,.017,[54,62,54]);
 if(detailed){for(let side of[-1,1])panel(side*.071,.011,-.02,.004,.002,.13,[83,110,81]);for(let i=0;i<5;i++)panel(-.018+i*.014,.049,d/2-.02,.005,.003,.013,[172,149,93]);
  for(let i=0;i<4;i++){panel(-w/2+.034,.023,-.06+i*.035,.027,.016,.014,[57,65,65]);panel(w/2-.031,.022,-.065+i*.031,.015,.012,.019,[153,143,104])}
  panel(-.07,.024,.063,.015,.008,.010,[81,117,78]);
  if(kind==='flow'){panel(.085,.031,.035,.035,.034,.065,[47,54,58]);round(.085,.052,.035,.012,.004,[19,31,36])}
 }
}
function componentStudy(e){
 const mobile=W<700;
 rig={x:mobile?W*.50:W*.69,y:mobile?H*.62:H*.55,scale:detailView==='motor'?Math.min(W*(mobile?.58:.31),H*.47):Math.min(W*(mobile?.61:.26),H*.39),yaw:-.47,pitch:detailView==='motor'?.50:.22,roll:0};
 if(detailView==='motor'){
  motorAssembly(0,.04,0,e,true);
  box(0,-.18-e*.17,0,.49,.035,.42,[44,53,59]);for(let side of[-1,1])fastener(side*.15,-.205-e*.17,0,e,-1,.17,.14,.042);
  fastener(0,.245+e*.10,0,e,1,.20,.17,.065);
  for(let i=0;i<3;i++)cable([.16,-.06,-.025+i*.025],[.34,-.14,.04+i*.03],[.30,-.31-e*.1,.18+i*.026],.010,i===1?[94,59,47]:[33,40,44]);
  labels.push({p:[.20,.02,.02],text:'VENTED BELL / COPPER WINDINGS',offset:5},{p:[.03,.24+e*.10,0],text:'SHAFT + PROPELLER ADAPTER',offset:-12},{p:[.24,-.18-e*.17,0],text:'MOUNTING PLATE + FASTENERS',offset:12});
 }else{
  stereoCamera(0,.28+e*.12,-.03,e,true);visionBoard(-.33,-.24-e*.12,.04,'camera',true,true);visionBoard(.33,-.24-e*.12,.04,'flow',true,true);
  cable([.42,.28,.02],[.57,.08,.15],[.46,-.12-e*.12,.16],.009,[40,47,50]);
  labels.push({p:[-.44,-.24-e*.12,.03],text:'DOWNWARD CAMERA / AR0234',offset:12,side:-1},{p:[.30,.28+e*.12,-.15],text:'STEREO CAMERA / LENS ASSEMBLY',offset:-8},{p:[.44,-.24-e*.12,.03],text:'FLOW SENSOR / PCB + OPTICS',offset:16});
 }
}

function drone(e,spin){const dark=[48,53,58],carbon=[39,44,48],blue=[40,62,119],alloy=[151,161,164],copper=[116,84,63];
plate(-.08,.64,.98,.055,carbon);plate(.12+e*.24,.61,.94,.045,carbon);
for(let sx of[-1,1])for(let sz of[-1,1]){
 let x=sx*1.64,z=sz*1.48,y=-.03-e*.12,angle=Math.atan2(sx*1.2,sz*1.1);
 tube([sx*.36,y,sz*.42],[x,y,z],.065,carbon);box(sx*1.4,y+.01,sz*1.28,.23,.15,.3,blue,angle);
 let rad=[sx*.74,sz*.67],tan=[-rad[1],rad[0]],guard=[];
 for(let [r,t] of [[.15,-.86],[.83,-.65],[1.05,0],[.83,.65],[.15,.86]])guard.push([x+rad[0]*r+tan[0]*t,y+.22,z+rad[1]*r+tan[1]*t]);
 for(let i=0;i<guard.length-1;i++)bar(guard[i],guard[i+1],.034,blue);bar([x,y+.02,z],guard[0],.024,blue);bar([x,y+.02,z],guard[4],.024,blue);
 cylinder(x,y+.08,z,.23,.08,blue);let my=.19+e*.70;motorAssembly(x,my,z,e,progress<.65);
 if(progress<.65)for(let i=0;i<3;i++)cable([x-rad[0]*.17,my-.07,z-rad[1]*.17+i*.024],[x-rad[0]*.35,y+.05,z-rad[1]*.35+i*.024],[sx*1.1,y+.13,sz*.98+i*.024],.008,i===1?[93,63,50]:[31,38,42]);
 let py=.39+e*1.36;rotor(x,py,z,spin*(sx*sz)+sx+sz*.8);fastener(x,py+.009,z,e,1,.40,.16,.063);
 // Paired motor screws descend from the motor mounting face.
 for(let side of[-1,1])fastener(x+tan[0]*side*.15,my-.115,z+tan[1]*side*.15,e,-1,.37,.14,.044);
 // A guard fastener lifts away from each blue mounting bracket.
 fastener(sx*1.4,y+.09,sz*1.28,e,1,.55,.18,.052);
 box(sx*1.10,y+.08,sz*.98,.19,.11,.42,dark,angle);box(sx*1.10,y+.142,sz*.98,.13,.01,.22,[90,98,105],angle);
 tube([sx*.43,-.2-e*.12,sz*.58],[sx*.74,-1.1-e*.48,sz*.83],.030,dark);cylinder(sx*.74,-1.10-e*.48,sz*.83,.078,.085,dark);
 cylinder(sx*.42,.26+e*.43,sz*.61,.025,.26+e*.1,alloy,'y',8);
 fastener(sx*.43,.145+e*.24,sz*.76,e,1,.60,.22,.058);deckSlot(sx*.25,.146+e*.24,sz*.60);deckSlot(sx*.25,-.050,sz*.60);
 fastener(sx*.46,-.13,sz*.77,e,-1,.46,.20,.055);
 fastener(sx*.345,.925+e*1.58,.02+sz*.285,e,1,.43,.16,.046);
}
plate(.35+e*.64,.48,.69,.055,[36,59,48]);for(let i=0;i<6;i++)box(-.34+i*.13,.39+e*.64,.57,.045,.025,.075,copper);
box(-.20,.54+e*1.11,-.14,.48,.28,.43,[163,81,38]);box(-.2,.69+e*1.11,-.14,.31,.018,.29,[46,47,44]);
box(.20,.46+e*.81,.42,.39,.15,.31,dark);bar([.28,.53+e*.81,.5],[.28,1.04+e*.9,.5],.014,dark);
box(0,.83+e*1.58,.02,.79,.17,.69,[79,88,84]);box(0,.94+e*1.58,.02,.68,.07,.59,alloy);for(let i=0;i<9;i++)box(-.29+i*.073,1.005+e*1.58,.02,.025,.08,.55,[108,117,113]);
box(.58,.35+e*.83,.20,.10,.025,.55,[35,57,47]);for(let i=0;i<6;i++)box(.58,.37+e*.83,-.02+i*.067,.08,.012,.025,copper);
box(0,-.38-e*.87,.15,.78,.42,.95,[50,57,64]);box(0,-.38-e*.87,.15,.82,.44,.14,dark);box(0,-.598-e*.87,.15,.5,.015,.4,[45,72,130]);
stereoCamera(0,-.18-e*.24,-1.08-e*.30,e,progress<.65);
visionBoard(.38,-.37-e*.9,-.35,'camera',false,progress<.65);
visionBoard(-.38,.27+e*.54,-.67,'flow',false,progress<.65);
if(progress<.65){cable([.41,-.15-e*.24,-.98-e*.30],[.58,.05,-.67],[.35,.35+e*.64,-.30],.009,[44,50,54]);box(.39,-.32-e*.9,-.22,.11,.012,.10,[158,132,77]);}
for(let i=0;i<3;i++)bar([-.33+i*.11,.42+e*.64,.35],[.2+i*.09,.70+e*1.3,-.2],.009,i===1?[191,60,40]:[211,168,61]);
if(e>.35){labels.push({p:[.38,1+e*1.58,.02],text:'JETSON ORIN NANO',offset:-16});labels.push({p:[.06,.56+e*1.11,-.14],text:'CUBE ORANGE / PX4',offset:0});labels.push({p:[.43,.173+e*.24+.60*smooth(0,.85,e),.76],text:'FRAME BOLTS + WASHERS',offset:0});labels.push({p:[.34,-.4-e*.87,.15],text:'6S ZEEE / 22.2 V',offset:12})}
clawAssembly(vio.claw?.extend||0,vio.claw?.open||.15);
}
function clawAssembly(extend,open){
 const metal=[158,168,172],dark=[40,46,52],pad=[198,48,42];
 const reach=.35+extend*1.55, mastY=-.58-reach*.5, tipY=-.58-reach;
 cylinder(0,mastY,.16,.055,reach,metal,'y',10);
 box(0,tipY+.04,.16,.34,.08,.26,dark);
 const spread=.08+open*.28;
 box(-spread,tipY-.14,.16,.07,.32,.12,pad);
 box(spread,tipY-.14,.16,.07,.32,.12,pad);
 box(-spread,tipY-.32,.16,.07,.1,.18,metal);
 box(spread,tipY-.32,.16,.07,.1,.18,metal);
 box(0,tipY,.16,.12,.05,.12,[120,128,132]);
}

function drawPolys(){
 polys.sort((a,b)=>b.z-a.z);
 for(const f of polys){
  ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  const blue=f.raw[2]>f.raw[0]*1.8,minX=Math.min(...f.p.map(p=>p[0])),maxX=Math.max(...f.p.map(p=>p[0])),minY=Math.min(...f.p.map(p=>p[1])),maxY=Math.max(...f.p.map(p=>p[1]));
  if(wireframe){ctx.fillStyle=blue?'#202936':'#1b2022';ctx.fill();if(f.edge){ctx.lineWidth=.45;ctx.strokeStyle=blue?'rgba(120,150,180,.64)':'rgba(183,196,197,.46)';ctx.stroke()}}
  else{
   if(f.edge&&maxX-minX>8&&maxY-minY>5){const g=ctx.createLinearGradient(minX,minY,maxX+.01,maxY+.01);g.addColorStop(0,f.highlight);g.addColorStop(.65,f.color);g.addColorStop(1,f.shadow);ctx.fillStyle=g}else ctx.fillStyle=f.color;ctx.fill();
   // Restrained edge illumination; avoid outlining every face of the model.
   if(f.edge&&f.metal){ctx.lineWidth=.25;ctx.strokeStyle='rgba(206,214,210,.11)';ctx.stroke()}
   if(progress<.65&&Math.max(...f.raw)<58&&(maxX-minX)*(maxY-minY)>1200){
    ctx.save();ctx.clip();ctx.lineWidth=.45;ctx.strokeStyle='rgba(145,155,154,.045)';
    for(let x=minX-(maxY-minY);x<maxX;x+=5){ctx.beginPath();ctx.moveTo(x,minY);ctx.lineTo(x+maxY-minY,maxY);ctx.stroke()}ctx.restore();
   }
  }
 }
}
function drawLabels(alpha){if(W<850||!alpha)return;ctx.save();ctx.globalAlpha=alpha;ctx.font='8px monospace';for(let l of labels){let p=project(l.p),side=l.side||1,ey=p[1]-15+l.offset,ex=side>0?Math.min(W*.91,p[0]+120):Math.max(W*.43,p[0]-120);ctx.textAlign=side>0?'left':'right';ctx.strokeStyle='#d6ded260';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+side*24,ey);ctx.lineTo(ex,ey);ctx.stroke();ctx.fillStyle='#90adff';ctx.fillRect(p[0]-1.5,p[1]-1.5,3,3);ctx.fillStyle='#d2d7d0';ctx.fillText(l.text,p[0]+side*28,ey-8)}ctx.restore()}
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
   vio.die={home:[item.x,0,item.z],pos:[item.x,0,item.z],size:item.w,color:item.color,foundU:.3,carried:0};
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
function flightTrail(){
 const pts=vio.trace.length?vio.trace:[flightPoint(0)];
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor='#b7ff25';ctx.shadowBlur=13;
 worldLine(pts,'#b7ff25',W<700?2.4:3.1);ctx.shadowBlur=0;
 for(let i=0;i<pts.length-1;i+=14){const q=worldProject(pts[i]);ctx.fillStyle='#d8ff92';ctx.fillRect(q[0]-1.8,q[1]-1.8,3.6,3.6)}
 const start=worldProject(vio.samples[0].p);ctx.strokeStyle='#b7ff25';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(start[0],start[1],6,0,Math.PI*2);ctx.stroke();
 if(W>700){ctx.font='9px monospace';ctx.fillStyle='#c1eaa1';ctx.fillText('ORIGIN',start[0]+10,start[1]+3)}
 const outside=worldProject([-7.4,0,2.6]);
 if(W>700){ctx.fillStyle='#f0a090';ctx.fillText('OUTSIDE',outside[0]-18,outside[1]+14)}
 ctx.restore();
}
function headingBetween(a,b){let dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;return[dx/len,0,dz/len]}
function missionEval(m){
 const die=vio.die||{home:[-.15,0,.55],pos:[-.15,0,.55],size:.42,foundU:.28};
 const home=die.home, size=die.size;
 const hover=[home[0],1.7,home[2]];
 const low=[home[0],size+.32,home[2]];
 const outside=[-7.4,1.55,2.6];
 const foundU=clamp(die.foundU??.28,.12,.75);
 const surveyU=Math.min(.9,foundU+.16);
 let position,heading,clawExt=0,clawOpen=.18,carry=0,label='SEARCHING · RED DIE',mapU=0;

 if(m<.34){
  mapU=(m/.34)*surveyU;
  position=flightPoint(mapU);
  heading=flightHeading(mapU);
  label=mapU>=foundU?'TARGET ACQUIRED · RED DIE':'SEARCHING · RED DIE';
  clawOpen=.18;
 }else if(m<.46){
  const t=smooth(.34,.46,m);
  const from=flightPoint(surveyU);
  position=from.map((v,i)=>mix(v,hover[i],t));
  heading=headingBetween(from,hover);
  clawExt=.2*t;clawOpen=mix(.18,.9,t);
  mapU=mix(surveyU,Math.min(1,surveyU+.2),t);
  label='CENTERING OVER TARGET';
 }else if(m<.60){
  const t=smooth(.46,.60,m);
  position=hover.map((v,i)=>mix(v,low[i],t));
  heading=[0,0,1];
  clawExt=mix(.2,1,smooth(0,.55,t));
  clawOpen=t<.5?.9:mix(.9,.04,smooth(.5,1,t));
  carry=t>.62?smooth(.62,.85,t):0;
  mapU=Math.min(1,surveyU+.35);
  label=t<.5?'CLAW DEPLOY':'GRIP · PICKUP';
 }else if(m<.70){
  const t=smooth(.60,.70,m);
  position=low.map((v,i)=>mix(v,hover[i],t));
  heading=headingBetween(low,hover);
  clawExt=mix(1,.58,t);clawOpen=.04;carry=1;
  mapU=1;label='PAYLOAD SECURE';
 }else if(m<.95){
  const t=smooth(.70,.95,m);
  position=hover.map((v,i)=>mix(v,outside[i],t));
  position=[position[0],position[1]+Math.sin(t*Math.PI)*.4,position[2]];
  heading=headingBetween(hover,outside);
  clawExt=.58;clawOpen=.04;carry=1;
  mapU=1;label='RETURNING OUTSIDE MAP';
 }else{
  position=outside.slice();
  heading=[-1,0,0];
  clawExt=mix(.58,.4,smooth(.95,1,m));clawOpen=.04;carry=1;
  mapU=1;label='DELIVERED · OUTSIDE START';
 }

 // Keep the die visually tucked under the airframe once gripped.
 const clawTipY=position[1]-.22-clawExt*.18;
 if(carry>0){
  die.pos=[position[0],mix(home[1],Math.max(size*.15,clawTipY-size*.65),carry),position[2]];
  die.carried=carry;
 }else if(m>=.46&&m<.60){
  const close=smooth(.53,.60,m);
  die.pos=[home[0],mix(home[1],Math.max(size*.15,clawTipY-size*.65),close),home[2]];
  die.carried=close;
 }else{
  die.pos=home.slice();
  die.carried=0;
 }

 vio.claw={extend:clawExt,open:clawOpen};
 vio.label=label;
 return{position,heading,mapU,label,carry};
}
function drawFrustum(position,heading,f,alpha){
 if(!vio.frustum)return;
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
 // Gate mark outside the map for the dropoff / return start.
 worldLine([[-5.55,0,2.6],[-7.6,0,2.6]],'rgba(240,140,120,.45)',1.2,[4,4]);
 drawLandProps(f);
 for(const pt of vio.landmarks){if(pt.first>f)continue;vio.seen++;if(!vio.points)continue;const pr=worldProject(pt.p),active=isObserved(pt.p,position,heading),fresh=clamp(1-(f-pt.first)/.035);vio.projected.push({pr,active,fresh,pt})}
 vio.projected.sort((a,b)=>b.pr[2]-a.pr[2]);
 for(const p of vio.projected){const k=p.pr[3],s=(p.active?2.0:1.15+p.pt.size*.45)*k*(mobile?.9:1.15),a=p.active?.85:.35+p.pt.size*.27;
  ctx.fillStyle=p.fresh>.35?'rgba(209,255,128,'+(.5+p.fresh*.5)+')':p.active?'rgba(127,247,225,'+a+')':p.pt.kind==='floor'?'rgba(158,193,192,'+a*.7+')':p.pt.kind==='dice'?'rgba(255,120,110,'+a+')':'rgba(188,211,229,'+a+')';
  ctx.fillRect(p.pr[0]-s*.5,p.pr[1]-s*.5,s,s);
  if(p.fresh>.7&&p.pt.size>.90){ctx.strokeStyle='rgba(183,255,37,'+p.fresh*.45+')';ctx.lineWidth=.7;ctx.strokeRect(p.pr[0]-3,p.pr[1]-3,6,6)}
 }
 flightTrail();drawFrustum(position,heading,f,1);
 if(vio.die&&vio.die.carried>.25){
  const top=[vio.die.pos[0],vio.die.pos[1]+vio.die.size,vio.die.pos[2]];
  worldLine([position,top],'rgba(190,200,205,.75)',1.6);
 }
 const floor=worldProject([position[0],0,position[2]]);worldLine([[position[0],0,position[2]],position],'rgba(183,255,37,.26)',.8,[2,5]);ctx.strokeStyle='rgba(183,255,37,.5)';ctx.beginPath();ctx.ellipse(floor[0],floor[1],9,3.4,0,0,Math.PI*2);ctx.stroke();
 ctx.restore();
 const sample=vio.samples[Math.min(360,Math.floor(f*360))];
 let dist=sample?sample.distance:0;
 if(vio.trace.length>1){dist=0;for(let i=1;i<vio.trace.length;i++)dist+=Math.hypot(...vio.trace[i].map((v,k)=>v-vio.trace[i-1][k]))}
 vio.distance=dist;
 $('vio-features').textContent=vio.seen.toLocaleString();$('vio-distance').textContent=vio.distance.toFixed(1)+' m';
 $('vio-state').textContent=mission.label;
 return{position,heading,screen:q,scale:vio.camera.scale*.38*q[3],yaw:Math.atan2(-heading[0],-heading[2])+vio.camera.yaw,pitch:vio.camera.pitch};
}
initVio();
$('vio-demo').onclick=()=>{go(.72);flightOnly=true;setPlaying(true)};
$('vio-points').onclick=()=>{vio.points=!vio.points;$('vio-points').setAttribute('aria-pressed',String(vio.points))};
$('vio-frustum').onclick=()=>{vio.frustum=!vio.frustum;$('vio-frustum').setAttribute('aria-pressed',String(vio.frustum))};
$('vio-view').onclick=()=>{vio.top=!vio.top;$('vio-view').setAttribute('aria-pressed',String(vio.top));$('vio-view').textContent=vio.top?'PERSPECTIVE ↗':'TOP VIEW ↓'};
function draw(){flightOnly=true;detailView='airframe';wireframe=false;if(progress<.68)progress=.68;
 const p=progress,mobile=W<700,e=smooth(.15,.32,p)*(1-smooth(.43,.59,p)),launch=smooth(.65,.73,p),m=clamp((p-.68)/.32),idle=reduced?0:Math.sin(time*.22)*.009;
 polys=[];labels=[];background(time);
 const base=mobile?Math.min(W*.160,H*.098):Math.min(W*.100,H*.168),cx=mobile?W*.50:W*.56,cy=mobile?H*.54:H*.48;
 rig={x:cx,y:cy+e*(mobile?7:20),scale:base*(1-e*.15),yaw:-.55+p*.7+idle,pitch:.47,roll:0};
 if(p>.65){
  const pose=drawVioScene(m,launch);rig.x=mix(cx,pose.screen[0],launch);rig.y=mix(cy,pose.screen[1],launch);rig.scale=mix(base,pose.scale,launch);rig.yaw=mix(rig.yaw,pose.yaw,launch);rig.pitch=mix(.47,pose.pitch,launch);
  const h=pose.heading||[0,0,1];rig.roll=clamp(h[0]*-.04,-.055,.055)*launch;
 }else{
  ctx.save();ctx.translate(cx,mobile?H*.82:H*.78);ctx.scale(1,.25);let shadow=ctx.createRadialGradient(0,0,0,0,0,base*2.8);shadow.addColorStop(0,'#00000090');shadow.addColorStop(1,'#00000000');ctx.fillStyle=shadow;ctx.fillRect(-base*3,-base*3,base*6,base*6);ctx.restore();
 }
 if(detailView!=='airframe'&&p<.65)componentStudy(e);else drone(e,reduced?0:time*(p>.64?24:0));drawPolys();/* labels skipped */;interfaceUpdate();
}

function resetDieMission(){
 if(vio.die){vio.die.pos=vio.die.home.slice();vio.die.carried=0}
 vio.claw={extend:0,open:.15};vio.trace=[];vio._lastM=-1;vio.label='SEARCHING · RED DIE';
}
function loop(now){let dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!document.hidden){time+=dt;if(playing){progress+=dt/68;if(progress>=1){progress=.68;resetDieMission()}if(progress<.68)progress=.68}draw()}requestAnimationFrame(loop)}
$('stage').classList.add('is-vio');
progress=.70;
playing=!reduced;
setPlaying(playing);
resetDieMission();
window.__UAV_FLIGHT_RUNTIME_READY__=true;
requestAnimationFrame(()=>{resize();draw();requestAnimationFrame(loop)});

})();
}
