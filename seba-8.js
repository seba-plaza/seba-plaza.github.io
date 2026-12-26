import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

import {buildWedding,buildEl} from './dugun-4.js';
import {yukle,kisi,klip} from './kisiler-4.js';
/* insan modelleri sayfa açılır açılmaz arkada iner */
/* ilk iki bölüme teknisyen yeter; kalanlar oynanırken iner */
let modelBas;const ilkModel=new Promise(r=>modelBas=r).then(()=>yukle(['adam','yuru'])),modeller=ilkModel.then(()=>yukle(['karisi','gelin','misafirE','misafirK','ofisE','ofisK']));

/* ───────── temel ───────── */
const $=i=>document.getElementById(i), mobile=matchMedia('(pointer:coarse)').matches;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t);
let HIZ=1;const wait=s=>new Promise(r=>setTimeout(r,Math.max(0,s)*1000/HIZ));
const rd=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
rd.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:1.7));
rd.toneMapping=T.ACESFilmicToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;
document.body.prepend(rd.domElement);
const cam=new T.PerspectiveCamera(70,1,.03,140);
const lift=new T.Scene();lift.background=new T.Color(0x020203);lift.fog=new T.FogExp2(0x120806,0);
const pm=new T.PMREMGenerator(rd);

/* ───────── dokular ───────── */
function tex(w,h,draw,{srgb=true,rep=true}={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const woodT=tex(1024,1024,(g,w,h)=>{g.fillStyle='#d6a052';g.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){g.fillStyle=`rgba(${R()<.5?'246,196,112':'176,118,48'},.07)`;g.fillRect(R()*w,0,10+R()*70,h)}
  for(let i=0;i<9000;i++){const x=R()*w,y=R()*h,l=5+R()*20,dk=R()<.7;g.strokeStyle=dk?`rgba(148,88,28,${.12+R()*.34})`:`rgba(255,216,140,${.1+R()*.26})`;g.lineWidth=.8+R()*2.4;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+R()*5-2.5,y+l/2,x+R()*3-1.5,y+l);g.stroke()}});
function speck(base,cols,n,s){return tex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){g.fillStyle=cols[R()*cols.length|0];g.globalAlpha=.35+R()*.6;const x=R()*w,y=R()*h,r=s*(.4+R()*1.2);g.beginPath();g.ellipse(x,y,r,r*(.5+R()*.6),R()*3,0,7);g.fill()}})}
const floorT=speck('#9d948b',['#5b534d','#cfc6ba','#7d746c','#b9a398','#3d3835','#ddd6ca'],26000,4);
const graniteT=speck('#6d6967',['#3c3a3a','#8e8987','#575352','#a39c98','#2b2a2b'],30000,3);
const brushT=tex(1024,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let x=0;x<w;x++){const v=128+(R()-.5)*70|0;g.fillStyle=`rgba(${v},${v},${v},.8)`;g.fillRect(x,0,1,h)}
  for(let i=0;i<260;i++){const v=R()<.5?80:180;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(R()*w,R()*h,1,60+R()*300)}},{srgb:false});
const roughT=tex(512,512,(g,w,h)=>{g.fillStyle='#d0d0d0';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=R()*w,y=R()*h,r=20+R()*90,q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,`rgba(${R()<.5?'255,255,255':'140,140,140'},.16)`);q.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}},{srgb:false});
const grooveT=tex(8,256,(g,w,h)=>{for(let y=0;y<h;y++){const v=(y%32)<20?210:30;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,y,w,1)}},{srgb:false});
const plasterT=tex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=R()*255|0;g.fillStyle=`rgba(${v},${v},${v},.2)`;const s=1+R()*4;g.fillRect(R()*w,R()*h,s,s)}},{srgb:false});

/* ───────── kutu izdüşümlü yansıma: duvarlar gerçekten bu kabini yansıtır ───────── */
function probe(min,max,pos,size){const rt=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType}),cc=new T.CubeCamera(.02,30,rt);cc.position.copy(pos);
  const blank=new T.Scene();blank.background=new T.Color(0x222222);
  const gen=new T.PMREMGenerator(rd);const p={min,max,pos,rt,cc,out:gen.fromScene(blank),mats:[],real:null};
  p.update=()=>{cc.update(rd,lift);const first=!p.real;p.real=gen.fromCubemap(rt.texture,p.real);if(first)for(const m of p.mats){m.envMap=p.real.texture;m.needsUpdate=true}};
  p.use=m=>{m.envMap=p.out.texture;p.mats.push(m);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{bMin:{value:min},bMax:{value:max},bPos:{value:pos}});
    s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 vWP;uniform vec3 bMin,bMax,bPos;\n'+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',
      T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',
      `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
       {vec3 d=reflectVec+vec3(1e-5);vec3 a=(bMax-vWP)/d,b=(bMin-vWP)/d;vec3 m=max(a,b);float k=max(min(min(m.x,m.y),m.z),0.);reflectVec=normalize(vWP+d*k-bPos);}`))};
    m.customProgramCacheKey=()=>'box';return m};return p}
const W=1.1,D=1.5,H=2.25;
const Pc=probe(new T.Vector3(-W/2,0,-.75),new T.Vector3(W/2,H,.75),new T.Vector3(0,1.25,0),mobile?256:512);
const Ph=probe(new T.Vector3(-1.75,0,-3.2),new T.Vector3(5.6,2.6,-1.05),new T.Vector3(.6,1.35,-2.1),mobile?128:256);
const std=(p,o)=>p.use(new T.MeshStandardMaterial(o)), phy=(p,o)=>p.use(new T.MeshPhysicalMaterial(o));

const M={
  wood:phy(Pc,{map:woodT,roughness:.42,roughnessMap:roughT,clearcoat:.9,clearcoatRoughness:.04,envMapIntensity:.95,color:0xf2efc0}),
  steel:phy(Pc,{color:0x9ea2a8,metalness:1,roughness:.36,roughnessMap:brushT,bumpMap:brushT,bumpScale:.25,anisotropy:.75,anisotropyRotation:0}),
  panel:phy(Pc,{color:0x77777a,metalness:1,roughness:.38,roughnessMap:brushT,anisotropy:.75,anisotropyRotation:0}),
  alu:std(Pc,{color:0xc4c3bf,metalness:1,roughness:.24}),
  rail:std(Pc,{color:0xcfccc6,metalness:1,roughness:.2}),
  floor:std(Pc,{map:floorT,roughness:.42,roughnessMap:roughT}),
  sill:std(Pc,{color:0xaeaca8,metalness:1,roughness:.38,bumpMap:grooveT,bumpScale:6}),
  black:std(Pc,{color:0x08080a,roughness:.3,metalness:.2}),
  cream:phy(Pc,{color:0xb9ae95,roughness:.36,clearcoat:.4,clearcoatRoughness:.2}),
  hfloor:std(Ph,{map:floorT,roughness:.22,roughnessMap:roughT,color:0xe4e0da}),
  hgran:std(Ph,{map:graniteT,roughness:.1,color:0x9a9694}),
  hblack:std(Ph,{color:0x0a0a0b,roughness:.07}),
  teal:std(Ph,{color:0x0b4a4a,roughness:.3,metalness:.15}),
  white:std(Ph,{color:0xe9e6df,roughness:.85,bumpMap:plasterT,bumpScale:.4}),
  pvc:std(Ph,{color:0xe6e0d2,roughness:.35}),
  mirrorish:std(Ph,{color:0xd6d6d6,metalness:1,roughness:.03}),
  grout:std(Ph,{color:0xcfcac0,roughness:.8}),
};
/* Dünya ölçeğinde UV: doku her parçada aynı büyüklükte kalır */
function wuv(geo,s,ox=0,oy=0){const p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));
  const a=ax>.7?p.getZ(i):p.getX(i),b=ay>.7?p.getZ(i):p.getY(i);u.setXY(i,(a+ox)/s,(b+oy)/s)}return geo}
function box(w,h,d,m,x,y,z,par=lift,s=1){const o=new T.Mesh(wuv(new T.BoxGeometry(w,h,d),s,x*1.37+z,y),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o}
const glow=(c,k=1,map=null)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),map,toneMapped:true});
function sign(w,h,px,draw,{k=.9,lit=false,p=Pc}={}){const t=tex(px,Math.round(px*h/w),draw,{rep:false});return new T.Mesh(new T.PlaneGeometry(w,h),lit?glow(0xffffff,k,t):p.use(new T.MeshStandardMaterial({map:t,roughness:.45})))}
const put=(o,x,y,z,ry=0,par=lift)=>{o.position.set(x,y,z);o.rotation.y=ry;par.add(o);return o};

/* ───────── KABİN ───────── */
const cabin=new T.Group();lift.add(cabin);
box(W+.1,.05,D+.02,M.floor,0,-.025,.01,cabin,.55);
// yan duvarlar: huş kaplama paneller + dikey alüminyum çıtalar
function woodWall(sx,z0,z1,n){const w=(z1-z0)/n;for(let i=0;i<n;i++){const z=z0+w*(i+.5);box(.03,H-.08,w-.004,M.wood,sx*(W/2+.015),H/2+.04,z,cabin,.62)
  if(i)box(.012,H-.08,.012,M.alu,sx*(W/2-.002),H/2+.04,z0+w*i,cabin)}
  box(.02,.08,z1-z0,M.alu,sx*(W/2+.005),.04,(z0+z1)/2,cabin)}
woodWall(-1,-.72,.75,5);woodWall(1,-.72,-.625,1);woodWall(1,-.315,.75,3);
// arka duvar: ortada ayna, iki yanda kaplama
const mw=.72;
for(const s of[-1,1]){box((W-mw)/2,H,.03,M.wood,s*(mw/2+(W-mw)/4),H/2,.765,cabin,.62);
  box(.026,H-.06,.03,M.alu,s*(mw/2+.004),H/2,.742,cabin);box(.01,H-.06,.036,M.rail,s*(mw/2+.022),H/2,.744,cabin)}
box(mw,.05,.02,M.alu,0,.985,.742,cabin);box(mw,.055,.02,M.black,0,.932,.744,cabin);box(mw,.02,.022,M.alu,0,.9,.742,cabin);box(mw,.06,.02,M.alu,0,.03,.744,cabin);
const tube=new T.Mesh(new T.CylinderGeometry(.021,.021,.86,28),M.rail);tube.rotation.z=Math.PI/2;tube.position.set(0,.915,.665);tube.castShadow=true;cabin.add(tube);
for(const s of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.021,.021,.004,28),M.alu);c.rotation.z=Math.PI/2;c.position.set(s*.432,.915,.665);cabin.add(c);
  const b=new T.Mesh(new T.CylinderGeometry(.01,.01,.09,14),M.rail);b.rotation.x=Math.PI/2-.35;b.position.set(s*.27,.93,.702);cabin.add(b)}
const mirror=new Reflector(new T.PlaneGeometry(mw,H-.06),{textureWidth:16,textureHeight:16,multisample:4,clipBias:.001,color:0x7a7d7c});
mirror.position.set(0,H/2,.75);mirror.rotation.y=Math.PI;cabin.add(mirror);
const talC=document.createElement('canvas');talC.width=512;talC.height=256;const talT=new T.CanvasTexture(talC);
function drawTally(){const g=talC.getContext('2d');g.clearRect(0,0,512,256);g.lineCap='round';let s=11;const q=()=>{s=(s*48271)%2147483647;return s/2147483647-.5};for(let i=0;i<Math.min(deaths,20);i++){const grp=i/5|0,k=i%5,x=30+(grp%4)*122,y=40;for(let p=0;p<3;p++){g.strokeStyle=`rgba(240,244,248,${.75-p*.2})`;g.lineWidth=5.5-p*1.4;g.beginPath();if(k<4){g.moveTo(x+k*20+q()*5,y+q()*8);g.lineTo(x+k*20+q()*8,y+110+q()*10)}else{g.moveTo(x-12+q()*4,y+88+q()*6);g.lineTo(x+76+q()*4,y+22+q()*6)}g.stroke()}}talT.needsUpdate=true}
const tally=new T.Mesh(new T.PlaneGeometry(.34,.17),new T.MeshBasicMaterial({map:talT,transparent:true,color:0xb8bcc0,depthWrite:false}));tally.position.set(-.03,1.5,.744);tally.renderOrder=3;tally.rotation.y=Math.PI;cabin.add(tally);
const standin=new T.Mesh(new T.PlaneGeometry(mw,H-.06),std(Pc,{color:0x9b8258,roughness:.7}));standin.position.set(0,H/2,.749);standin.rotation.y=Math.PI;standin.visible=false;cabin.add(standin);

// tavan: delikli siyah sac, arkadan mavi ışık
const holes=[];{const S=[.085,.085,.08,.072,.066,.062,.055,.05,.046];for(const r of S)for(let k=0;k<3;k++)tryHole(r*(.9+R()*.15));for(let i=0;i<46;i++)tryHole(.02+R()*.018);for(let i=0;i<90;i++)tryHole(.007+R()*.008);
function tryHole(r){for(let t=0;t<90;t++){const x=(R()-.5)*(W-.1-2*r),z=(R()-.5)*(D-.12-2*r);if(Math.abs(z)<r+.012)continue;if([[0,-.36],[0,.36]].some(d=>Math.hypot(x-d[0],z-d[1])<r+.075))continue;
  if(holes.every(h=>Math.hypot(h[0]-x,h[1]-z)>h[2]+r+.012)){holes.push([x,z,r]);return}}}}
const cw=1408,ch=1920,cx=x=>(x/W+.5)*cw,cz=z=>(z/D+.5)*ch;
const holeT=tex(cw,ch,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(const[x,z,r]of holes){const X=cx(x),Y=cz(z),q=r/W*cw,gr=g.createRadialGradient(X+q*.2,Y+q*.2,q*.1,X,Y,q);gr.addColorStop(0,'#fff');gr.addColorStop(.85,'#d4dcf4');gr.addColorStop(1,'#8f9cc8');g.fillStyle=gr;g.beginPath();g.ellipse(X,Y,q,r/D*ch,0,0,7);g.fill()}},{rep:false});
const ceilM=std(Pc,{color:0x0c0c0e,roughness:.24,metalness:.35,emissive:0x6f97ff,emissiveMap:holeT,emissiveIntensity:1.6});
const ceil=new T.Mesh(new T.PlaneGeometry(W-.05,D-.04),ceilM);ceil.rotation.x=Math.PI/2;ceil.position.set(0,H-.045,0);cabin.add(ceil);
box(W-.05,.02,.02,M.black,0,H-.05,0,cabin);
for(const s of[-1,1]){box(.012,.05,D-.04,M.black,s*(W/2-.03),H-.04,0,cabin);box(W-.05,.05,.012,M.black,0,H-.04,s*(D/2-.025),cabin)}
const seepM=glow(0x3f6dff,2.2);for(const s of[-1,1]){const l=new T.Mesh(new T.BoxGeometry(.008,.006,D-.06),seepM);l.position.set(s*(W/2-.008),H-.008,0);cabin.add(l)}
const roof=box(W+.2,.05,D+.3,M.black,0,H+.03,0,cabin);
const downM=[];const spots=[];
for(const z of[-.36,.36]){const ring=new T.Mesh(new T.TorusGeometry(.056,.009,14,48),M.alu);ring.rotation.x=Math.PI/2;ring.position.set(0,H-.05,z);cabin.add(ring);
  const m=glow(0xfff0d2,9),l=new T.Mesh(new T.CircleGeometry(.05,40),m);l.rotation.x=Math.PI/2;l.position.set(0,H-.052,z);cabin.add(l);downM.push(m);
  const s=new T.SpotLight(0xffe8c4,6.2,4.5,1.42,1,1.5);s.position.set(0,H-.07,z);s.target.position.set(0,0,z*1.02);cabin.add(s,s.target);spots.push(s)}
spots[0].castShadow=true;spots[0].shadow.mapSize.set(1024,1024);spots[0].shadow.camera.near=.05;spots[0].shadow.radius=5;spots[0].shadow.bias=-.002;
const blueL=new T.PointLight(0x5d84ff,.55,3,1.6);blueL.position.set(0,H-.18,0);cabin.add(blueL);

// kapı duvarı: solda geniş çelik dikme, sağda havalandırmalı dar dikme, üstte alın
const X0=-.35,X1=.45,DH=2.03;
box(.2,DH,.03,M.steel,-.45,DH/2,-.735,cabin,1);box(.1,DH,.03,M.steel,.5,DH/2,-.735,cabin,1);box(W,H-DH,.045,M.steel,0,(H+DH)/2,-.735,cabin,1);
box(.012,DH,.05,M.alu,X0,DH/2,-.735,cabin);box(.012,DH,.05,M.alu,X1,DH/2,-.735,cabin);box(W,.012,.055,M.alu,0,DH,-.735,cabin);
{const v=new T.InstancedMesh(new T.PlaneGeometry(.011,.005),new T.MeshBasicMaterial({color:0x050506}),66),m=new T.Matrix4();for(let i=0;i<66;i++)v.setMatrixAt(i,m.makeTranslation(.492+(i%3)*.0145,1.32+(i/3|0)*.0165+((i/3|0)>10?.05:0),-.7195));cabin.add(v)}
const pw=(X1-X0)/3,carDoors=[],landDoors=[];
for(let i=0;i<3;i++){const g=new T.Group();box(pw+.022,DH,.018,M.steel,X0+pw*(i+.5),DH/2,-.766-i*.024,g,1);box(.006,DH,.022,M.alu,X0+pw*i,DH/2,-.764-i*.024,g);cabin.add(g);carDoors.push(g)}
box(1.0,.03,.36,M.sill,.05,-.012,-.905,cabin,.09);
box(.03,H,.18,M.black,-.66,H/2,-.84,cabin);box(.02,H,.22,M.black,X1+.06,H/2,-.87,cabin);box(1.3,.03,.24,M.black,0,DH+.03,-.87,cabin);

/* kumanda paneli */
const panel=new T.Group();panel.position.set(W/2-.012,0,-.47);panel.rotation.y=-Math.PI/2;cabin.add(panel); // yerel +x: kapıdan uzağa değil, kapıya bakanın sağına
const pb=(o,x,y,z=.02)=>{o.position.set(x,y,z);panel.add(o);return o};
{const b=new T.Mesh(wuv(new T.BoxGeometry(.31,H-.06,.036),1),M.panel);b.position.set(0,H/2,0);b.castShadow=b.receiveShadow=true;panel.add(b)}
for(const s of[-1,1])pb(new T.Mesh(new T.BoxGeometry(.008,H-.06,.042),M.alu),s*.155,H/2,0);
for(const[x,y]of[[-.09,2.02],[.09,2.02],[-.1,1.215],[.1,1.205],[-.12,.08],[.12,.08]]){const s=new T.Mesh(new T.CylinderGeometry(.005,.006,.006,12),M.alu);s.rotation.x=Math.PI/2;pb(s,x,y,.021)}
pb(sign(.06,.06,128,(g,w)=>{g.fillStyle='#6a6a6d';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.fillStyle='#050505';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-3,12,6,40)}}),0,1.93,.0186);
// mavi LCD
const lcdC=document.createElement('canvas');lcdC.width=256;lcdC.height=256;const lcdT=new T.CanvasTexture(lcdC);lcdT.colorSpace=T.SRGBColorSpace;
const lcdM=glow(0xffffff,1.5,lcdT);const lcd=pb(new T.Mesh(new T.PlaneGeometry(.12,.115),lcdM),0,1.765,.0195);
pb(new T.Mesh(new T.BoxGeometry(.13,.125,.004),M.black),0,1.765,.0165);
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd','-':'g'};
function drawLcd(txt,dir=0){const g=lcdC.getContext('2d');const q=g.createLinearGradient(0,0,256,256);q.addColorStop(0,'#1a3dff');q.addColorStop(1,'#0420d8');g.fillStyle=q;g.fillRect(0,0,256,256);g.fillStyle='#e8f1ff';
  const n=txt.length,sw=n>1?56:70;let x=dir?112:128-n*sw/2-(n-1)*9;if(dir&&n>1)x=100;
  if(dir){g.beginPath();const y=dir>0?1:-1;g.moveTo(58,128-78*y);g.lineTo(90,128+70*y);g.lineTo(60,128+48*y);g.lineTo(24,128+70*y);g.fill()}
  for(const c of txt){const s=SEG[c]||'',L=76,t=13,a=sw;const H=(X,Y)=>{g.beginPath();g.moveTo(X+4,Y);g.lineTo(X+t,Y-t/2);g.lineTo(X+a-t,Y-t/2);g.lineTo(X+a-4,Y);g.lineTo(X+a-t,Y+t/2);g.lineTo(X+t,Y+t/2);g.fill()},V=(X,Y)=>{g.beginPath();g.moveTo(X,Y+4);g.lineTo(X+t/2,Y+t);g.lineTo(X+t/2,Y+L-t);g.lineTo(X,Y+L-4);g.lineTo(X-t/2,Y+L-t);g.lineTo(X-t/2,Y+t);g.fill()};
    const y=128-L;if(s.includes('a'))H(x,y);if(s.includes('g'))H(x,y+L);if(s.includes('d'))H(x,y+2*L);if(s.includes('f'))V(x,y);if(s.includes('b'))V(x+a,y);if(s.includes('e'))V(x,y+L);if(s.includes('c'))V(x+a,y+L);x+=a+20}
  lcdT.needsUpdate=true}
const qr=(g,x,y,s)=>{g.fillStyle='#111';const n=15,c=s/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(R()<.5)g.fillRect(x+i*c,y+j*c,c+.5,c+.5);for(const[a,b]of[[0,0],[10,0],[0,10]]){g.fillStyle='#111';g.fillRect(x+a*c,y+b*c,5*c,5*c);g.fillStyle='#ddd';g.fillRect(x+(a+1)*c,y+(b+1)*c,3*c,3*c);g.fillStyle='#111';g.fillRect(x+(a+2)*c,y+(b+2)*c,c,c)}};
pb(sign(.085,.05,340,(g,w,h)=>{g.fillStyle='#c9cacb';g.fillRect(0,0,w,h);g.fillStyle='#222';g.font='700 24px Arial';g.fillText('BAKIM',16,40);g.font='15px Arial';['Son bakım: Kasım','Sonraki: Aralık','Arızada yönetime','haber veriniz.'].forEach((s,i)=>g.fillText(s,16,72+i*26));qr(g,220,30,104)}),0,1.665,.0192);
// kişi ekranı (koyu cam)
const kisiC=document.createElement('canvas');kisiC.width=300;kisiC.height=240;const kisiT=new T.CanvasTexture(kisiC);kisiT.colorSpace=T.SRGBColorSpace;
function drawKisi(n){const g=kisiC.getContext('2d');g.fillStyle='#07080b';g.fillRect(0,0,300,240);g.fillStyle='#8fb7ff';g.font='600 30px Arial';g.fillText('KABİNDE',34,54);g.font='700 104px Arial';g.fillText(String(n),34,156);g.font='600 40px Arial';g.fillText('KİŞİ',34+g.measureText(String(n)).width*2.7+16,156);g.fillStyle='#4d6086';g.font='22px Arial';g.fillText('En fazla 8 kişi, 630 kg',34,208);kisiT.needsUpdate=true}
pb(new T.Mesh(new T.BoxGeometry(.125,.1,.004),M.black),0,1.57,.0165);pb(new T.Mesh(new T.PlaneGeometry(.115,.092),glow(0xffffff,1.1,kisiT)),0,1.57,.0192);
pb(sign(.075,.095,300,(g,w,h)=>{g.fillStyle='#e2e2df';g.fillRect(0,0,w,h);g.strokeStyle='#777';g.strokeRect(5,5,w-10,h-10);g.fillStyle='#1b1b1b';g.font='800 58px Arial';g.fillText('SEBA',22,72);g.font='17px Arial';g.fillText('ASANSÖR SANAYİ',24,100);g.fillStyle='#c22330';g.fillRect(22,122,130,52);g.fillStyle='#fff';g.font='700 19px Arial';g.fillText('İMDAT 7/24',32,154);qr(g,172,122,104);g.fillStyle='#333';g.font='16px Arial';['Beyan yükü 630 kg','Beyan hızı 1 m/s','10 durak'].forEach((s,i)=>g.fillText(s,24,264+i*28))}),0,1.43,.0192);
{const r=new T.Mesh(new RoundedBoxGeometry(.036,.056,.008,3,.003),p2(0xf2f1ec,.4));pb(r,0,1.31,.02);const k=new T.Mesh(new T.CylinderGeometry(.009,.009,.01,20),M.alu);k.rotation.x=Math.PI/2;pb(k,-.075,1.255,.022);
 pb(sign(.062,.036,200,(g,w,h)=>{g.fillStyle='#0b0b0c';g.fillRect(0,0,w,h);g.fillStyle='#333';for(let i=0;i<5;i++)for(let j=0;j<5;j++)g.fillRect(14+i*13,22+j*15,7,7);g.strokeStyle='#999';g.lineWidth=4;g.beginPath();g.arc(118,56,20,0,7);g.stroke();g.fillStyle='#ddd';g.fillRect(160,30,14,18);g.fillRect(160,66,14,18)}),0,1.215,.0192)}
function p2(c,r){return std(Pc,{color:c,roughness:r})}
// düğmeler: 9'un yuvası boş
const btns={},hot=[];
function key(id,label,col,row,kind=''){const y=1.12-row*.052-(col===1?-.012:col===2?.012:0)*-1+(kind==='fn'?-.012:0),x=(col-1)*.052;const g=new T.Group();
  const face=on=>tex(128,128,(c,w)=>{c.fillStyle=kind==='g'?'#0e7a48':'#101012';c.beginPath();c.arc(64,64,64,0,7);c.fill();const q=c.createRadialGradient(44,38,4,64,64,64);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128);c.fillStyle=on?'#ffb9b4':'#e8e8e6';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${label.length>2?38:58}px Arial`;c.fillText(label,64,kind==='fn'?66:58);if(kind!=='fn'){c.fillStyle='#8b8b8b';for(let i=0;i<5;i++){c.beginPath();c.arc(46+(i%3)*14,96+(i/3|0)*11,2.6,0,7);c.fill()}}},{rep:false});
  const off=face(0),on=face(1);const ring=new T.Mesh(new T.TorusGeometry(.0185,.0032,12,40),M.alu);const lm=glow(kind==='b'?0x2a49ff:0xff2418,0);const lr=new T.Mesh(new T.TorusGeometry(.0148,.0017,10,40),lm);lr.position.z=.004;
  const fm=std(Pc,{map:off,roughness:.28,emissive:0xffffff,emissiveMap:off,emissiveIntensity:.18});const cap=new T.Mesh(new T.SphereGeometry(.05,28,12,0,7,0,.285),fm);cap.rotation.x=Math.PI/2;cap.position.z=-.044;
  // küre kapağının UV'sini düz izdüşüm yap
  {const p=cap.geometry.attributes.position,u=cap.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.0282,.5-p.getZ(i)/.0282)}
  g.add(ring,lr,cap);g.position.set(x,y,.0195);panel.add(g);const hit=new T.Mesh(new T.CircleGeometry(.026,12),new T.MeshBasicMaterial({visible:false}));hit.position.z=.01;hit.userData.key=id;g.add(hit);hot.push(hit);
  btns[id]={g,lit(v){lm.color.set(kind==='b'?0x2a49ff:0xff2418).multiplyScalar(v?4:0);fm.map=v?on:off;fm.emissiveMap=v?on:off}}}
[['6','6',0,1],['3','3',0,2],['0','Z',0,3,'g'],['-3','-3',0,4],['10','10',1,0],['7','7',1,1],['4','4',1,2],['1','1',1,3],['-2','-2',1,4],['8','8',2,1],['5','5',2,2],['2','2',2,3],['-1','-1',2,4],['open','◂▸',0,5.2,'fn'],['close','▸◂',2,5.2,'fn'],['fan','✻',1,5.2,'fn'],['bell','☎',2,6.2,'fn']].forEach(a=>key(...a));
{const y=1.12;const p=sign(.05,.05,128,(g,w)=>{g.fillStyle='#4b4b4e';g.fillRect(0,0,w,w);g.fillStyle='#2b2b2d';g.beginPath();g.arc(64,64,50,0,7);g.fill();g.strokeStyle='#77777a';g.lineWidth=3;g.stroke();g.fillStyle='#000';g.beginPath();g.arc(64,64,10,0,7);g.fill();g.strokeStyle='#8a8a8c';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();const a=R()*6;g.moveTo(64+Math.cos(a)*46,64+Math.sin(a)*46);g.lineTo(64+Math.cos(a+.5+R())*52,64+Math.sin(a+.5+R())*52);g.stroke()}});p.geometry=new T.CircleGeometry(.0225,32);pb(p,-.052,y,.0192);
 const e=sign(.03,.036,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='700 150px Arial';g.textAlign='center';g.fillStyle='#d9d9da';g.fillText('9',w/2+2,h*.8+2);g.fillStyle='#19191b';g.fillText('9',w/2,h*.8)});e.material.transparent=true;pb(e,-.098,y,.0193)}
const yuvaM=glow(0xff2418,0);{const o=new T.Mesh(new T.CircleGeometry(.0105,24),yuvaM);yuvaM.transparent=true;yuvaM.blending=T.AdditiveBlending;yuvaM.depthWrite=false;pb(o,-.052,1.12,.0196);const q=new T.Mesh(new T.RingGeometry(.0165,.0195,40),yuvaM);pb(q,-.052,1.12,.0197)}
const yuvaL=new T.PointLight(0xff3020,0,.5,1.6);yuvaL.position.set(-.052,1.12,.06);panel.add(yuvaL);

/* ahize ve sarmal kablo */
const phone=new T.Group();phone.position.set(W/2-.018,1.5,-.235);phone.rotation.y=-Math.PI/2;cabin.add(phone);
function pad(w,h,d,x,y,z,r){const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,6,r),M.cream);m.position.set(x,y,z);m.castShadow=true;phone.add(m);return m}
pad(.082,.235,.03,.012,0,.012,.014);pad(.046,.225,.026,-.018,0,.042,.012);pad(.054,.07,.036,-.018,.078,.043,.017);pad(.054,.07,.036,-.018,-.078,.043,.017);
for(let i=0;i<3;i++){const d=new T.Mesh(new T.CircleGeometry(.0022,8),new T.MeshBasicMaterial({color:0x4a4438}));d.position.set(.036,.05-i*.012,.0275);phone.add(d)}
{const pts=[];for(let i=0;i<=640;i++){const t=i/640,a=t*Math.PI*2*30,l=t<.5;const y=l?-.12-t*2*.3:-.42+(t-.5)*2*.27,x=l?-.018:.016;pts.push(new T.Vector3(x+Math.cos(a)*.0095,y,.02+Math.sin(a)*.0095))}
 const c=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),1500,.0021,6),M.cream);c.castShadow=true;phone.add(c)}
/* acil durum lambası ve kâğıtlar */
const wallR=(o,z,y,off=.003)=>put(o,W/2-off,y,z,-Math.PI/2,cabin);
{const g=new T.Group();g.position.set(W/2-.024,2.08,.06);cabin.add(g);const b=new T.Mesh(new RoundedBoxGeometry(.045,.075,.4,3,.008),p2(0xdedcd4,.4));g.add(b);
 var emM=std(Pc,{color:0xe8eeee,roughness:.12,metalness:.1,emissive:0xcfe6e0,emissiveIntensity:0});const n=26,v=new T.InstancedMesh(new T.OctahedronGeometry(.012,0),emM,n*4),m=new T.Matrix4();for(let i=0;i<n*4;i++)v.setMatrixAt(i,m.makeTranslation(-.024,-.026+(i%4)*.0165,-.18+(i/4|0)*.0145));g.add(v);
 var ledM=glow(0xff1a10,5);const l=new T.Mesh(new T.SphereGeometry(.003,10,8),ledM);l.position.set(-.024,-.032,.188);g.add(l)}
const emL=new T.PointLight(0xc6e4dc,0,2.6,1.5);emL.position.set(W/2-.12,2.0,.06);cabin.add(emL);
wallR(sign(.15,.115,420,(g,w,h)=>{g.fillStyle='#eee';g.fillRect(0,0,w,h);g.fillStyle='#3f8fc4';g.fillRect(14,14,w-28,h-28);g.fillStyle='#eaf6ff';g.font='700 25px Arial';g.fillText('ASANSÖR KULLANMA TALİMATI',28,58);g.font='17px Arial';['Yangın ve depremde kullanmayınız.','Kapıya yaslanmayınız.','Kabinde kalırsanız kapıyı zorlamayınız,','telefonla yönetimi arayınız.','Kapasiteyi aşmayınız.','Kapı kendiliğinden açılırsa inmeyiniz.'].forEach((s,i)=>g.fillText('• '+s,30,102+i*33))}),-.1,1.925);
wallR(sign(.1,.15,320,(g,w,h)=>{g.fillStyle='#ece9df';g.fillRect(0,0,w,h);g.fillStyle='#222';g.font='700 19px Arial';g.fillText('KATLARA GÖRE FİRMALAR',26,36);g.font='17px Arial';['10  Reklam ajansı','9','8   Mali müşavir','7   Avukatlık','6   Tekstil','5   Sigorta','4   Diş kliniği','3   Organizasyon','2   Boş','1   Muhasebe','Z   Danışma'].forEach((s,i)=>{const y=74+i*36;g.fillText(s,28,y);g.strokeStyle='#999';g.strokeRect(18,y-25,w-36,36)})}),-.12,1.755);
wallR(sign(.065,.21,200,(g,w,h)=>{g.fillStyle='#c5c8cb';g.fillRect(0,0,w,h);g.fillStyle='#223a66';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font='800 38px Arial';g.fillText('SEBA',28,48);g.fillStyle='#444';g.font='14px Arial';for(let i=0;i<20;i++)g.fillRect(18,96+i*20,110+R()*50,6);g.strokeStyle='#c22330';g.lineWidth=11;g.beginPath();g.arc(100,h-76,46,0,7);g.moveTo(68,h-108);g.lineTo(132,h-44);g.stroke()}),-.672,1.44);

/* telefon: elde tutulur gibi durur; aynada onu tutan kimse görünmez */
const phoneMe=new T.Group();lift.add(phoneMe);phoneMe.visible=false;
const phC=document.createElement('canvas');phC.width=360;phC.height=780;const phT=new T.CanvasTexture(phC);phT.colorSpace=T.SRGBColorSpace;phT.anisotropy=8;
{const body=std(Pc,{color:0x7d8894,roughness:.3,metalness:.75}),edge=std(Pc,{color:0x8d8f94,metalness:1,roughness:.25}),lens=std(Pc,{color:0x020204,roughness:.05,metalness:.4});
 const A=(geo,m,x,y,z,rx=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;phoneMe.add(o);return o};
 A(new RoundedBoxGeometry(.0755,.1565,.0072,6,.0035),edge,0,0,0);A(new RoundedBoxGeometry(.0725,.1535,.0082,6,.0035),body,0,0,0);
 A(new T.PlaneGeometry(.067,.146),glow(0xffffff,.8,phT),0,0,.0043); // ekran +z: bakana dönük
 A(new RoundedBoxGeometry(.036,.037,.003,4,.0014),body,.0155,.0555,-.005);
 for(const[x,y]of[[.0245,.064],[.0245,.047],[.0085,.0555]]){A(new T.CylinderGeometry(.0078,.0078,.0024,32),edge,x,y,-.0072,Math.PI/2);A(new T.CylinderGeometry(.0066,.0066,.0026,32),lens,x,y,-.0074,Math.PI/2)}
 A(new T.CylinderGeometry(.0026,.0026,.001,16),glow(0xfff2d8,3),.0085,.0685,-.007,Math.PI/2)}
const phL=new T.PointLight(0xbcd4ff,0,.9,1.8);phoneMe.add(phL);phL.position.set(0,0,.05);

/* ───────── KAT HOLÜ ───────── */
const hall=new T.Group();lift.add(hall);const HH=2.6,Z0=-1.05,Z1=-3.2,HX0=-1.75,HX1=5.6;
box(HX1-HX0+.2,.05,Z0-Z1+.15,M.hfloor,(HX0+HX1)/2,-.026,(Z0+Z1)/2+.0,hall,.7);
for(let x=-1.2;x<5.6;x+=.6)box(.003,.001,Z0-Z1,M.grout,x,0,(Z0+Z1)/2,hall).castShadow=false;
box(HX1-HX0+.2,.05,2.4,M.white,(HX0+HX1)/2,HH+.025,-2.1,hall,2);
// asansör duvarı: cilalı granit levhalar, açık renk derz
const ex=[.05,2.35,4.65],half=.42;
function gran(x0,x1,y0,y1){if(x1-x0<.02)return;box(x1-x0,y1-y0,.12,M.hgran,(x0+x1)/2,(y0+y1)/2,Z0+.06,hall,1.5)}
for(const y of[2.34])box(HX1-HX0,.005,.003,M.grout,(HX0+HX1)/2,y,Z0-.001,hall);gran(HX0,ex[0]-half,0,HH);gran(ex[0]+half,ex[1]-half,0,HH);gran(ex[1]+half,ex[2]-half,0,HH);gran(ex[2]+half,HX1,0,HH);for(const e of ex)gran(e-half,e+half,2.06,HH);
for(const y of[.72,1.44])for(const[a,b]of[[HX0,ex[0]-.55],[ex[0]+.55,ex[1]-.55],[ex[1]+.55,ex[2]-.55]])box(b-a,.005,.003,M.grout,(a+b)/2,y,Z0-.001,hall);
for(const x of[-1.1,1.2,3.5])box(.005,HH,.003,M.grout,x,HH/2,Z0-.001,hall);
const callM=glow(0xff2a1c,0);
ex.forEach((e,i)=>{for(const s of[-1,1]){box(.13,2.06,.2,M.hblack,e+s*(half+.06),1.03,Z0-.04,hall);for(const y of[.72,1.44])box(.131,.004,.201,M.grout,e+s*(half+.06),y,Z0-.0405,hall)}
  box(half*2+.25,.14,.2,M.hblack,e,2.13,Z0-.04,hall);
  for(const s of[-1,1])box(.045,2.06,.1,M.teal,e+s*(half-.0),1.03,Z0+.0,hall);box(half*2,.05,.1,M.teal,e,2.045,Z0,hall);
  for(let k=0;k<3;k++){const g=new T.Group(),m=box(pw+.02,DH,.018,M.teal,e-half+.02+pw*(k+.5),DH/2,-.99+k*.024,g);hall.add(g);if(!i)landDoors.push(g)}
  put(sign(.12,.045,240,(g,w,h)=>{g.fillStyle='#b8983e';g.fillRect(0,0,w,h);g.fillStyle='#241c05';g.font='700 30px Arial';g.fillText('630 kg',20,40);g.font='20px Arial';g.fillText('8 KİŞİLİK',20,70)},{p:Ph}),e+.25,2.13,Z0-.1425,Math.PI,hall);
  const b=box(.09,.16,.012,M.mirrorish,e+.62,1.12,Z0-.006,hall);
  if(!i){const c=new T.Mesh(new T.CylinderGeometry(.018,.018,.012,28),M.hblack);c.rotation.x=Math.PI/2;c.position.set(e+.62,1.12,Z0-.016);hall.add(c);const r=new T.Mesh(new T.TorusGeometry(.02,.003,10,32),callM);r.position.set(e+.62,1.12,Z0-.0205);hall.add(r);
    const h=new T.Mesh(new T.CircleGeometry(.07,16),new T.MeshBasicMaterial({visible:false}));h.rotation.y=Math.PI;h.position.set(e+.62,1.12,Z0-.03);h.userData.key='call';hall.add(h);hot.push(h)}});
// dış kat göstergesi
const outC=document.createElement('canvas');outC.width=320;outC.height=128;const outT=new T.CanvasTexture(outC);outT.colorSpace=T.SRGBColorSpace;
function drawOut(f){const g=outC.getContext('2d');g.fillStyle='#101012';g.fillRect(0,0,320,128);g.fillStyle='#ff3022';g.font='800 84px Arial';g.textAlign='center';g.fillText(f,160,96);g.textAlign='left';outT.needsUpdate=true}
put(new T.Mesh(new T.PlaneGeometry(.26,.1),glow(0xffffff,1.6,outT)),ex[0],2.31,Z0-.004,Math.PI,hall);
// karşı duvar: altta granit, üstte badana
box(HX1-HX0,1.1,.1,M.hgran,(HX0+HX1)/2,.55,Z1-.05,hall,.8);box(HX1-HX0,.03,.13,M.hgran,(HX0+HX1)/2,1.115,Z1-.045,hall,.8);box(HX1-HX0,HH-1.1,.08,M.white,(HX0+HX1)/2,(HH+1.1)/2+.0,Z1-.06,hall,2);
const katT=document.createElement('canvas');katT.width=512;katT.height=256;const katX=new T.CanvasTexture(katT);katX.colorSpace=T.SRGBColorSpace;
const katS=new T.Mesh(new T.PlaneGeometry(.62,.31),Ph.use(new T.MeshStandardMaterial({map:katX,roughness:.35,metalness:.3})));put(katS,.05,1.85,Z1-.015,0,hall);
function drawKat(f){const g=katT.getContext('2d');g.fillStyle='#b9babb';g.fillRect(0,0,512,256);g.strokeStyle='#111';g.lineWidth=7;g.strokeRect(10,10,492,236);g.fillStyle='#131313';g.textAlign='center';g.font='900 120px Archivo,Arial';g.fillText(f==='0'?'ZEMİN':f+'. KAT',256,170,460);katX.needsUpdate=true}
// sol uç: tabela, altında parlak levha, yanında camlı kapı ve sığınak koridoru
{const x=HX0;box(.08,HH,.1,M.pvc,x-.02,HH/2,-2.12,hall);
 const pl=box(.03,1.86,1.0,M.mirrorish,x,.98,-1.56,hall);box(.06,.05,1.0,M.pvc,x,.025,-1.56,hall);box(.05,HH-1.91,1.05,M.white,x-.02,(HH+1.91)/2,-1.56,hall,2);
 put(sign(.98,.5,1000,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#b4b4b6');q.addColorStop(1,'#a19f9f');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#0d0d0d';g.lineWidth=9;g.strokeRect(8,8,w-16,h-16);g.beginPath();g.moveTo(8,h*.72);g.lineTo(w-8,h*.72);g.stroke();g.fillStyle='#111';g.textAlign='center';g.font='900 118px Archivo,Arial';g.fillText('SIĞINAK VE',w/2,150,680);g.fillText('YÖNETİME GİDER',w/2,300,820);
  g.fillStyle='#c11f33';g.fillRect(160,h*.79,560,58);g.beginPath();g.moveTo(715,h*.74);g.lineTo(860,h*.79+29);g.lineTo(715,h*.79+88);g.fill()},{p:Ph}),x+.03,2.2,-1.56,Math.PI/2,hall);
 // kapı
 for(const z of[-2.2,-3.12])box(.06,2.1,.08,M.pvc,x,1.05,z,hall);box(.06,.09,1,M.pvc,x,2.1,-2.66,hall);box(.06,.2,.9,M.pvc,x,.12,-2.66,hall);box(.05,HH-2.12,1.05,M.white,x,(HH+2.12)/2,-2.66,hall,2);
 const gl=new T.Mesh(new T.PlaneGeometry(.86,1.9),Ph.use(new T.MeshPhysicalMaterial({color:0x9fb0ae,transparent:true,opacity:.16,roughness:.03,metalness:.1})));put(gl,x+.01,1.14,-2.66,Math.PI/2,hall);
 box(.012,.2,.045,M.rail,x+.036,1.02,-2.2,hall);const h=new T.Mesh(new T.CapsuleGeometry(.009,.1,6,12),std(Ph,{color:0xc79a43,metalness:1,roughness:.25}));h.rotation.x=Math.PI/2-.12;h.position.set(x+.06,1.06,-2.26);hall.add(h);
 // koridor
 const L=5;box(L,.05,1.2,M.hfloor,x-L/2,-.03,-2.66,hall,.7);box(L,.05,1.2,M.white,x-L/2,2.45,-2.66,hall,2);for(const z of[-2.12,-3.24]){box(L,1.1,.06,M.hgran,x-L/2-.05,.55,z,hall,.8);box(L,1.4,.05,M.white,x-L/2-.05,1.8,z,hall,2)}box(.06,2.5,1.2,M.hblack,x-L,1.25,-2.66,hall);
 for(const d of[.7,1.9]){const s=sign(.3,.07,300,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e02535';g.fillRect(70,22,220,26);g.beginPath();g.moveTo(6,35);g.lineTo(80,4);g.lineTo(80,66);g.fill()},{p:Ph});s.material.transparent=true;put(s,x-d,1.02,-3.2,0,hall);}
 const kar=std(Ph,{color:0x9b7448,roughness:.9});box(.9,.18,.2,kar,x-1.3,.1,-3.08,hall).rotation.y=.04;
 var corM=glow(0xe9fff4,2.2);const c=new T.Mesh(new T.BoxGeometry(.3,.05,.3),corM);c.position.set(x-1.1,2.38,-2.66);hall.add(c)}
// sağ uç: giriş camı (zeminde gündüz ışığı)
const dayM=glow(0xcfe2f2,1.5);{const x=HX1;const p=new T.Mesh(new T.PlaneGeometry(2.1,2.5),dayM);p.rotation.y=-Math.PI/2;p.position.set(x+.05,1.3,-2.12);hall.add(p);for(const z of[-1.1,-1.75,-2.45,-3.15])box(.06,HH,.06,M.pvc,x-.02,HH/2,z,hall);for(const y of[.1,1.0,2.05])box(.05,.05,2.1,M.pvc,x-.02,y,-2.12,hall);
 // saksı bitkisi
 const pot=new T.Mesh(new T.CylinderGeometry(.17,.13,.3,24),std(Ph,{color:0x9c4a2a,roughness:.7}));pot.position.set(5.2,.15,-2.9);hall.add(pot);const lm=std(Ph,{color:0x1d4a24,roughness:.5,side:T.DoubleSide});const lg=new T.PlaneGeometry(.07,.42,1,5);{const p=lg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.42+.5;p.setX(i,p.getX(i)*Math.sin(Math.PI*Math.min(1,y*.92+.06)));p.setZ(i,-y*y*.16);p.setY(i,y*.42)}lg.computeVertexNormals()}
 for(let i=0;i<54;i++){const l=new T.Mesh(lg,lm);l.position.set(5.2+(R()-.5)*.08,.35+R()*1.1,-2.9+(R()-.5)*.08);l.rotation.set(-.3-R()*.7,R()*6.3,0,'YXZ');l.castShadow=true;hall.add(l)}}
// güvenlik kamerası
{const g=new T.Group();g.position.set(3.2,2.3,Z1+.12);hall.add(g);const b=new T.Mesh(new T.CylinderGeometry(.035,.035,.14,20),M.pvc);b.rotation.set(Math.PI/2-.3,0,.7);g.add(b);const l=new T.Mesh(new T.SphereGeometry(.028,16,12),M.hblack);l.position.set(-.045,-.02,.055);g.add(l)}
// floresanlar
const fluM=[],hallL=[];for(const[x,c]of[[.05,true],[3.1,false]]){box(.42,.05,.42,M.pvc,x,HH-.02,-2.12,hall).castShadow=false;const m=glow(0xeafff6,5);const p=new T.Mesh(new T.PlaneGeometry(.36,.36),m);p.rotation.x=Math.PI/2;p.position.set(x,HH-.047,-2.12);hall.add(p);fluM.push(m);
 const s=new T.SpotLight(0xeafaf2,20,7,1.36,.9,1.4);s.position.set(x,HH-.07,-2.12);s.target.position.set(x,0,-2.13);hall.add(s,s.target);hallL.push(s);if(c){s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.camera.near=.05;s.shadow.bias=-.002;s.shadow.radius=4}}
const corL=new T.PointLight(0xe0f5ea,1.6,4,1.5);corL.position.set(HX0-1.1,2.1,-2.66);hall.add(corL);

/* ───────── PLAZANIN DIŞI (gece) ───────── */
const out=new T.Scene();out.fog=new T.FogExp2(0x101a28,.007);out.background=tex(16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0a1322');q.addColorStop(.55,'#1b2c44');q.addColorStop(.85,'#4a4350');q.addColorStop(1,'#6d4f42');g.fillStyle=q;g.fillRect(0,0,w,h)},{rep:false});{
  const sky=new T.Scene();sky.background=new T.Color(0x0d1622);const g0=new T.Mesh(new T.SphereGeometry(4,20,10),glow(0xff9d4a,1.4));g0.position.set(30,6,20);sky.add(g0);out.environment=pm.fromScene(sky,.03).texture;
  const mt=o=>new T.MeshStandardMaterial(o);const add=(w,h,d,m,x,y,z,s=3)=>{const o=box(w,h,d,m,x,y,z,out,s);return o};
  const redT=tex(1024,1024,(g,w,h)=>{g.fillStyle='#8a3a2c';g.fillRect(0,0,w,h);for(let i=0;i<170;i++){g.fillStyle=`rgba(${R()<.5?'40,14,12':'176,88,66'},.06)`;g.fillRect(R()*w,R()*h,20+R()*160,40+R()*500)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${R()<.5?'30,8,8':'190,100,80'},.16)`;g.fillRect(R()*w,R()*h,2,2)}});
  const red=mt({map:redT,bumpMap:plasterT,bumpScale:6,roughness:.95}),alu=mt({color:0xc9cbc9,roughness:.5,metalness:.15}),dk=mt({color:0x101318,roughness:.4}),glass=mt({color:0x0b1118,roughness:.07,metalness:.75,envMapIntensity:2.4});
  const fh=3.1,F=10,y0=4.4,bw=11,bd=17,top=y0+F*fh;
  add(.5,top+1.4,bd,red,-bw/2-.26,(top+1.4)/2,-bd/2,9);add(bw,top,bd-.6,dk,0,top/2,-bd/2-1.7);
  // yan duvarın kavisli üstü
  {const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(bd*.55,3.2,bd,-1);s.lineTo(bd,-2);s.lineTo(0,-2);const g=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false}),red);g.rotation.y=Math.PI/2;g.position.set(-bw/2-.51,top+1.4,0);out.add(g)}
  const lit=[];const bays=[[-5.45,-4.45],[-4.1,-3.7],[-3.3,-1.2],[-1.2,3.1],[3.1,5.3]];
  for(let f=0;f<F;f++){const y=y0+f*fh,k=f+1;add(bw+.3,.42,.3,alu,0,y,.02);
    for(const[i,[a,b]]of bays.entries()){const rec=i===3&&[1,2,3,5,6,7].includes(f),z=rec?-1.5:-.12;const n=Math.max(1,Math.round((b-a)/.82)),w=(b-a)/n;
      for(let j=0;j<n;j++){const on=k!==9&&R()<.3,x=a+w*(j+.5);let m=glass;if(on){const q=.3+R()*1.1;m=mt({color:0,emissive:R()<.6?0xe6f2ff:0xffd9a0,emissiveIntensity:q,roughness:.2})}
        const p=new T.Mesh(new T.PlaneGeometry(w-.05,fh-.42),m);p.position.set(x,y+fh/2,z);out.add(p);
        if(on&&R()<.6){const bl=new T.Mesh(new T.PlaneGeometry(w-.05,(fh-.42)*(.2+R()*.5)),mt({color:0x6b6e70,emissive:0x8d8a80,emissiveIntensity:.12}));bl.position.set(x,y+fh-.22-bl.geometry.parameters.height/2,z+.02);out.add(bl)}
        add(.05,fh,.09,dk,a+w*j,y+fh/2,z+.03)}
      add(b-a,.045,.08,dk,(a+b)/2,y+fh*.42,z+.03);if(rec){add(4.3,.35,1.5,alu,.95,y+fh,-.75);add(4.3,.9,.12,alu,.95,y+.42,.02);for(const x of[-1.2,3.1])add(.06,fh,1.4,glass,x,y+fh/2,-.8)}}
  }
  add(bw+.6,1.3,1,alu,0,top+.62,-.2);for(const x of[-5.62,-4.28,-3.5,5.45])add(.34,top-1.6,.42,alu,x,(top+3.2)/2+.0,.06);
  // giriş katı, tabela
  add(3.2,3.4,.2,dk,-3.7,1.7,-.7);const ent=new T.Mesh(new T.PlaneGeometry(2.3,2.5),mt({color:0,emissive:0xf2f7ee,emissiveIntensity:.8}));ent.position.set(-3.75,1.3,-.55);out.add(ent);for(const x of[-4.9,-3.75,-2.6])add(.09,2.6,.1,alu,x,1.3,-.5);add(2.4,.09,.1,alu,-3.75,2.05,-.5);
  add(7.2,3,.2,mt({color:0x5e6264,roughness:.6,bumpMap:grooveT,bumpScale:20}),1.7,1.8,-.3,.8);add(bw,1.1,.5,alu,0,3.85,-.1);
  const st=sign(4.6,.98,1400,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 230px Archivo,Arial';g.fillText('SEBA PLAZA',w/2,h/2+10,w-40)},{lit:true,k:2.6});st.material.blending=T.AdditiveBlending;st.position.set(-2.6,3.86,.36);out.add(st);
  // komşu bina, zemin
  add(13,26,14,mt({color:0x2c3035,roughness:.8}),12.6,13,-8);for(let f=0;f<7;f++)for(let j=0;j<6;j++){const on=R()<.12;const p=new T.Mesh(new T.PlaneGeometry(1.6,1.5),on?mt({color:0,emissive:0xffdca8,emissiveIntensity:.7}):glass);p.position.set(7.4+j*2,4.5+f*3.1,-.96);out.add(p)}
  const wet=tex(1024,1024,(g,w,h)=>{g.fillStyle='#a0a0a0';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=R()*w,y=R()*h,r=40+R()*150,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(20,20,20,.8)');q.addColorStop(1,'rgba(20,20,20,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}},{srgb:false});
  const gr=add(160,.1,120,mt({color:0x1a1c1f,roughness:.75,roughnessMap:wet,bumpMap:plasterT,bumpScale:3}),0,-.05,10,14);
  // ağaçlar
  const lf=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<9;i++){g.save();g.translate(20+R()*88,20+R()*88);g.rotate(R()*6);g.fillStyle=`rgb(${40+R()*40|0},${70+R()*50|0},${30+R()*20|0})`;g.beginPath();g.ellipse(0,0,8,20,0,0,7);g.fill();g.restore()}},{rep:false});
  const lm=mt({map:lf,alphaTest:.4,side:T.DoubleSide,roughness:.9});function tree(x,z,h,r,n){add(.22,h,.22,mt({color:0x2a211a,roughness:1}),x,h/2,z);const im=new T.InstancedMesh(new T.PlaneGeometry(.8,.8),lm,n),o=new T.Object3D();for(let i=0;i<n;i++){const u=R()*6.283,v=Math.acos(2*R()-1),q=r*(.55+.45*Math.cbrt(R()));o.position.set(x+q*Math.sin(v)*Math.cos(u),h+q*Math.cos(v)*1.15,z+q*Math.sin(v)*Math.sin(u));o.rotation.set(R()*6,R()*6,R()*6);o.scale.setScalar(.6+R()*.8);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;out.add(im)}
  tree(-9.5,1.5,3.2,1.5,420);tree(3.4,4.5,2.4,2.0,700);tree(7.2,5.5,3.2,2.6,900);
  // otopark bariyeri
  const or=mt({color:0xd98212,roughness:.5});add(.5,1.25,.4,or,1.4,.62,11);for(let i=0;i<14;i++)add(.42,.09,.05,mt({color:i%2?0xb8202a:0xe6e6e2,roughness:.5}),1.0-i*.42,1.02,11);for(let i=0;i<7;i++){add(.05,.9,.05,alu,2.2+i*1.3,.45,9)}for(const y of[.45,.88])add(8,.05,.05,alu,6,y,9);
  // sokak lambası ve ay
  add(.12,8,.12,dk,-13,4,5);add(1.6,.1,.2,dk,-12.3,8,5);const lb=new T.Mesh(new T.BoxGeometry(.6,.06,.24),glow(0xffb35c,9));lb.position.set(-11.8,7.93,5);out.add(lb);
  const s=new T.SpotLight(0xffa556,900,60,1.05,.8,1.7);s.position.set(-11.8,7.85,5);s.target.position.set(-8,0,-1);out.add(s,s.target);
  const mo=new T.DirectionalLight(0x9dbcea,1.7);mo.position.set(-34,34,22);mo.castShadow=true;mo.shadow.mapSize.set(2048,2048);Object.assign(mo.shadow.camera,{left:-26,right:26,top:40,bottom:-12,far:120});mo.shadow.bias=-.001;out.add(mo,new T.HemisphereLight(0x4a6488,0x2a1c12,1.1));
  const e=new T.PointLight(0xf2f7ee,30,12,1.8);e.position.set(-3.7,2,1.4);out.add(e);
}

const wed=buildWedding(lift,{floorT});
const HOL=9;function hallOn(v){for(const o of hall.children)if(!o.isLight)o.visible=v;hallL.forEach(l=>l.intensity=v?HOL:0);corL.intensity=v?.8:0}

/* ───────── görüntü zinciri ───────── */
const comp=new EffectComposer(rd,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));
const rp=new RenderPass(out,cam);comp.addPass(rp);const bloom=new UnrealBloomPass(new T.Vector2(4,4),.32,.55,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());
const film=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},k:{value:.045}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,k;float h(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))+fract(sin(floor(p.x)*1.7+floor(p.y)*113.1)*4375.5)));}
 void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u-d*r*.006).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+d*r*.006).b);
 float n=h(gl_FragCoord.xy+fract(t)*517.);float l=dot(c,vec3(.3,.6,.1));c+=(n-.5)*k*(1.3-l);c*=1.-r*.75;gl_FragColor=vec4(c,1.);}`});comp.addPass(film);
function size(){const w=innerWidth,h=innerHeight;rd.setSize(w,h,false);comp.setPixelRatio(rd.getPixelRatio());comp.setSize(w,h);cam.aspect=w/h;const p=rd.getPixelRatio();mirror.getRenderTarget().setSize(Math.min(2048,w*p)|0,Math.min(2048,h*p)|0);cam.fov=w<h?82:68;cam.updateProjectionMatrix()}
addEventListener('resize',size);

/* ───────── ses: hepsi kodla ───────── */
let ac,hum,master;const nz=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
/* iPhone sessiz moddayken de duyulsun; tarayıcı sesi durdurursa ilk dokunuşta geri gelsin */
let sessiz=null;
function sesAc(){if(!ac)return;try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
  if(/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)){
    if(!sessiz){const n=8000,d=new DataView(new ArrayBuffer(44+n)),y=(o,t)=>[...t].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));y(0,'RIFF');d.setUint32(4,36+n,true);y(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);y(36,'data');d.setUint32(40,n,true);for(let i=0;i<n;i++)d.setUint8(44+i,128);
      sessiz=new Audio(URL.createObjectURL(new Blob([d.buffer],{type:'audio/wav'})));sessiz.loop=true}
    if(sessiz.paused&&!document.hidden)sessiz.play().catch(()=>{})}
  if(ac.state!=='running')ac.resume().catch(()=>{})}
for(const o of['pointerup','touchend','click','keydown'])addEventListener(o,sesAc,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sessiz)sessiz.pause()}else sesAc()});
function sound(){if(ac){sesAc();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}sesAc();master=ac.createGain();master.gain.value=.7;{const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=12;master.connect(c).connect(ac.destination)}hum=ac.createGain();hum.gain.value=.0;hum.connect(master);
 for(const[f,v]of[[49.5,.5],[99,.22],[148.7,.08]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=v;o.connect(g).connect(hum);o.start()}const s=ac.createBufferSource();s.buffer=nz();s.loop=true;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=260;const g=ac.createGain();g.gain.value=.5;s.connect(l).connect(g).connect(hum);s.start()}
function noise(dur,f0,f1,v,q=1.2){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=nz();s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.linearRampToValueAtTime(f1,t+dur);const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.15);g.gain.setValueAtTime(v,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(b).connect(g).connect(master);s.start();s.stop(t+dur)}
function tone(f,dur,v,at=0){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur)}
const sfx={click(){noise(.05,2600,1400,.25,3)},ding(){tone(880,1.5,.16);tone(1760,.9,.05);tone(660,1.8,.15,.28)},door(){noise(1.7,420,300,.2,.8);setTimeout(()=>noise(.13,120,70,.9),1600)},off(){noise(.12,90,50,1);tone(56,.8,.4)}};
/* bozuk davul zurna: tempo ve ses perdesi yavaşça çöker */
let band=null;
function reverb(sec){const c=ac.createConvolver(),n=ac.sampleRate*sec|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}c.buffer=b;return c}
function startBand(){if(!ac||band)return;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const g=ac.createGain();g.gain.value=0;const rv=reverb(3.2),wet=ac.createGain();wet.gain.value=.6;const bus=ac.createGain();bus.connect(lp);bus.connect(rv).connect(wet).connect(lp);lp.connect(g).connect(master);
  // zurna: testere dalga + genizden iki rezonans; ikinci zurna dem tutar, akordu bozuk
  const zur=(v,det)=>{const o=ac.createOscillator(),o2=ac.createOscillator(),a=ac.createGain(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),vb=ac.createOscillator(),vg=ac.createGain();o.type='sawtooth';o2.type='square';o.detune.value=det;o2.detune.value=det+9;f1.type=f2.type='peaking';f1.frequency.value=1150;f1.gain.value=15;f1.Q.value=3;f2.frequency.value=2900;f2.gain.value=12;f2.Q.value=4;vb.frequency.value=5.4;vg.gain.value=22;vb.connect(vg);vg.connect(o.detune);vg.connect(o2.detune);const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=380;const q=ac.createGain();q.gain.value=.35;o.connect(a);o2.connect(q).connect(a);a.gain.value=0;const out=ac.createGain();out.gain.value=v;a.connect(h).connect(f1).connect(f2).connect(out).connect(bus);o.start();o2.start();vb.start();return{o,o2,a,vg}};
  const z=zur(.04,0),dem=zur(.017,-34);
  const B={g,lp,bus,beat:0,t0:ac.currentTime,next:ac.currentTime+.1,step:0,bpm:104,sink:0,on:true,nodes:[z,dem]};band=B;
  // hicaz dizisi: 0 1 4 5 7 8 10 12
  const S=[0,1,4,5,7,8,10,12],mel=[4,4,5,4,3,2,3,4,3,2,1,2,1,0,0,-1,4,5,6,5,4,3,4,5,4,3,2,1,2,1,0,-1],hz=i=>440*Math.pow(2,(S[i]-B.sink)/12);
  const drum=(t,big)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(big?92:300,t);o.frequency.exponentialRampToValueAtTime(big?40:170,t+(big?.16:.04));a.gain.setValueAtTime(big?.95:.16,t);a.gain.exponentialRampToValueAtTime(.001,t+(big?.6:.09));o.connect(a).connect(bus);o.start(t);o.stop(t+.7);const s=ac.createBufferSource();s.buffer=noiseB;const f=ac.createBiquadFilter();f.type=big?'lowpass':'highpass';f.frequency.value=big?420:2100;const h=ac.createGain();h.gain.setValueAtTime(big?.3:.2,t);h.gain.exponentialRampToValueAtTime(.001,t+(big?.12:.05));s.connect(f).connect(h).connect(bus);s.start(t,Math.random());s.stop(t+.2)};
  const noiseB=nz();B.timer=setInterval(()=>{if(!B.on)return;while(B.next<ac.currentTime+.25){const e=60/B.bpm/2,t=B.next,k=B.step%16,m=mel[B.step%32];if([0,3,6,8,11].includes(k))drum(t,true);if([2,4,5,7,10,12,13,14,15].includes(k))drum(t,false);
      for(const[x,i]of[[z,m],[dem,0]]){if(i<0){x.a.gain.setTargetAtTime(0,t,.03);continue}const h=hz(i)*(x===dem?.5:1);x.o.frequency.setTargetAtTime(h,t,.028);x.o2.frequency.setTargetAtTime(h,t,.028);x.a.gain.setTargetAtTime(1,t,.012);if(x===z)x.a.gain.setTargetAtTime(.62,t+e*.5,.05)}
      B.next+=e;B.step++;B.beat=B.step/2;B.stepAt=t;B.stepLen=e}},60)}
const bandTo=(vol,cut,sec=1)=>{if(!band)return;const t=ac.currentTime;for(const[p,v]of[[band.g.gain,vol],[band.lp.frequency,cut]]){p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+sec)}};
function stopBand(){if(!band)return;const b=band;band=null;b.on=false;clearInterval(b.timer);b.g.gain.cancelScheduledValues(0);b.g.gain.setValueAtTime(0,ac.currentTime);b.nodes.forEach(n=>{n.o.stop();n.o2.stop()})}
const beatNow=()=>band&&band.stepAt?(band.step-1)/2+clamp((ac.currentTime-band.stepAt)/band.stepLen,-1,1)/2:tt*1.7;
// zılgıt: dil çırpması, iki ünlü rezonansı arasında gidip gelir
function zilgit(dur,v,f=880){if(!ac)return;const t=ac.currentTime,rv=reverb(2.4),out=ac.createGain();out.gain.value=v;out.connect(master);out.connect(rv).connect(master);for(let k=0;k<4;k++){const o=ac.createOscillator(),a=ac.createGain(),b=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain(),am=ac.createGain(),ag=ac.createGain();o.type='sawtooth';const b0=f*(1+k*.043);o.frequency.setValueAtTime(b0*.9,t);o.frequency.linearRampToValueAtTime(b0*1.08,t+dur*.6);o.frequency.linearRampToValueAtTime(b0*.8,t+dur);b.type='bandpass';b.Q.value=4;b.frequency.value=1900;l.type='square';l.frequency.value=8.6+k*.9;lg.gain.value=750;l.connect(lg).connect(b.frequency);am.gain.value=.6;ag.gain.value=.4;l.connect(ag).connect(am.gain);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.25,t+.15+k*.1);a.gain.setValueAtTime(.25,t+dur*.8);a.gain.linearRampToValueAtTime(0,t+dur);o.connect(b).connect(am).connect(a).connect(out);o.start(t);l.start(t);o.stop(t+dur);l.stop(t+dur)}}
function scream(){if(!ac)return;const t=ac.currentTime,sh=ac.createWaveShaper(),c=new Float32Array(512);for(let i=0;i<512;i++)c[i]=Math.tanh((i/256-1)*5);sh.curve=c;const g=ac.createGain();g.gain.setValueAtTime(.0,t);g.gain.linearRampToValueAtTime(.62,t+.015);g.gain.setValueAtTime(.62,t+.85);g.gain.linearRampToValueAtTime(0,t+.95);sh.connect(g).connect(master);
  for(let i=0;i<9;i++){const o=ac.createOscillator(),a=ac.createGain(),b=ac.createBiquadFilter(),w=ac.createOscillator(),wg=ac.createGain();o.type='sawtooth';const f=[311,329,622,740,784,1175,1245,1661,2093][i];o.frequency.setValueAtTime(f*.6,t);o.frequency.exponentialRampToValueAtTime(f*1.35,t+.12);o.frequency.linearRampToValueAtTime(f*(1+Math.random()*.3),t+.9);w.frequency.value=23+i*5;wg.gain.value=f*.07;w.connect(wg).connect(o.frequency);b.type='peaking';b.frequency.value=2400;b.gain.value=10;a.gain.value=.11;o.connect(b).connect(a).connect(sh);o.start(t);w.start(t);o.stop(t+1);w.stop(t+1)}
  noise(.9,3200,1500,.5,.6);tone(41,1.3,.9);tone(58,1,.6)}
function breath(){noise(1.1,700,420,.09,2);setTimeout(()=>noise(1.3,480,900,.06,2),1250)}
const knock=()=>{for(let i=0;i<3;i++)setTimeout(()=>{noise(.09,150,90,.9,1);tone(74,.22,.55)},i*620)};
const humTo=v=>hum&&hum.gain.linearRampToValueAtTime(v,ac.currentTime+.8);

/* ───────── sesli replikler ───────── */
const REP={"a1":["a",6.24,[[0.3,"Yeğenim! Yeğenim, sesim geliyor mu?"],[3.6,"Bana sakın, asansöre bindiğini söyleme."]]],"a2a":["a",4.56,[[1.2,"Hay Allah… Allah'ım, sen koru."]]],"a2b":["a",4.48,[[0.58,"Bindin. Bindin demek… Sesin kuyudan geliyor."]]],"a3":["a",15.04,[[0.32,"Şimdi iyi dinle beni. Kurtulmak istiyorsan, dokuzuncu kata çıkacaksın."],[5,"Başka katta inme. Kapı açılsa da inme, çağırsalar da inme."],[9.68,"Ben sana hep yeğenim derim."],[11.88,"Başka türlü diyen olursa, o ben değilim. Unutma."]]],"a5":["a",2.32,[[0.16,"Tutun! Tutun yeğenim!"]]],"a7":["a",8.96,[[1.12,"İnmedin. Aferin yeğenim. Çıkıyor şimdi…"],[5.2,"Davul sesi duyarsan, sofralarından bir şey yeme."],[8.11,"Bir lokma bile."]]],"a9":["a",3.44,[[0.16,"Aynaya bak yeğenim. Kendini görüyor musun?"]]],"a10a":["a",4.56,[[0.24,"Yalan söyleme bana. Ben de ilk sabah, görüyorum demiştim."]]],"a10b":["a",3.28,[[0.24,"Korkma. Ben de ilk sabah görmemiştim."]]],"a11":["a",4.8,[[0.08,"Tamam evladım, bitti. Ona bas, çık gel."],[3.52,"Herkes seni bekliyor."]]],"a12":["a",9.84,[[0.3,"Yeğenim, benim. O adam bir konuda yalan söylemedi."],[4.56,"Ben öldüm. Dokuz sene oldu."],[7.12,"Numaramı silmedin ya… Ondan arayabiliyorum."]]],"a14":["a",3.6,[[0.24,"Geldin işte. Dokuz burası. İn hadi."]]],"a16":["a",1.52,[[0.24,"Evladımsın."]]],"a17":["a",7.76,[[2.31,"Kapattın. Aferin yeğenim."],[4.79,"Bitti artık. Hadi… Numaramı da sil."]]],"k1":["k",4.72,[[0.08,"Hoş geldin evladım. Bir lokma almadan olmaz… Ayıp olur."]]],"w1":["w",4.32,[[0.16,"Yavrum… Arkandayım. Dön hele, yüzünü göreyim."]]],
"b6":["a",8.56,[[.24,"Yeğenim, kim o? Kiminle konuşuyorsun sen?"],[3.6,"İnme! İnme diyorum sana!"],[6.32,"Kusura bakma… Burası çekmiyor."]]],"b6b":["a",6.48,[[1.28,"Şimdi sırası mı bunun?"],[3.6,"Telefonu kapatma. Ne olur, kapatma."]]],"b6c":["a",4,[[.16,"Ayağına… Ayağına bak…"],[2.64,"Önce bir ayağına bak onun."]]],"b8":["a",2.32,[[.16,"Al bir tane. Ayıp olur."]]],
"b13":["a",11.04,[[.16,"Dokuzun düğmesini ben söktüm yeğenim."],[2.72,"Kimse oraya yalnız çıkmasın diye."],[5.52,"Parmağım da yuvasında kaldı."],[7.92,"Sok parmağını. Korkma… İçerideki benim."]]],"b13b":["a",1.6,[[.22,"Tuttum yeğenim."]]],
"n1":["m",8,[[.48,"Hah, buradaymışsın. Geçmiş olsun."],[3.28,"Ben teknik servisten, Kadir."],[4.96,"Halat kaçırdı, asansör bire düştü."],[7.28,"İyi misin?"]]],"n1k":["m",3.1,[[.48,"Hah, buradaymışsın. Geçmiş olsun."]],"n1",0],"n2":["m",11.04,[[.16,"Kiminle konuşuyorsun sen?"],[2.22,"Ali Dayı mı?"],[3.2,"Ali Dayı öldü ya."],[4.64,"Dokuz sene önce, bu asansörde."],[7.12,"Bir parmağı eksikti, öyle gömdük."],[9.52,"Cenazesinde sen de vardın."]]],"n3":["m",9.2,[[1.02,"Dokuzun düğmesine kaptırmış. Aradık, bulamadık."],[5.36,"Boş ver şimdi onu."],[6.64,"Gel, merdivenden inelim. Aşağıda çay var."]]],"n3b":["m",4,[[.16,"Boş ver şimdi onu."],[1.44,"Gel, merdivenden inelim. Aşağıda çay var."]],"n3",5.2],"n4":["m",6.4,[[.22,"Hah, şöyle. Dikkat et, karanlık."],[3.58,"Gel… Az kaldı."],[5.6,"Gel…"]]],"n5":["m",1.92,[[.16,"Baktın… değil mi?"]]]};
/* hattın bozulduğu aralıklar (kayıt saniyesi) */
const BOZ={a3:[[7.2,8.6]],a7:[[8.05,8.96]],a9:[[2.2,3.3]],b6:[[3.5,6.1]],b6b:[[0,1],[5,6.4]],b6c:[[.1,2.5]],b8:[[0,2.32]],a12:[[4.5,7]],b13:[[9.2,9.9]]};
const EFEKT=['x-hat','x-halat','x-adam','x-karisi','x-ofis','x-kemik','muz-1','muz-2'];
const KIM={a:'Ali Dayı',m:'Kapıdaki adam',k:'Gelin tarafı',w:'Arkandaki'},SES={};
let sesHazir=null;
const HAM={},SESLER=[...Object.keys(REP).filter(k=>!REP[k][3]),...EFEKT];
/* dosyalar sayfa açılınca iner, çözme işi ilk dokunuştan sonra yapılır */
const sesIndir=(k,n=4)=>fetch(k).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>n>1?new Promise(r=>setTimeout(r,800)).then(()=>sesIndir(k,n-1)):null);
/* sıra: önce konuşma ve efektler, sonra karakterler ve müzik, en son videolar */
const ONCE=SESLER.filter(k=>!k.startsWith('muz'));const paket=sesIndir('ses-7.bin').then(b=>{if(!b)return null;const n=new DataView(b).getUint32(0,true),i=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));return k=>i[k]?b.slice(4+n+i[k][0],4+n+i[k][0]+i[k][1]):null});
for(const k of ONCE)HAM[k]=paket.then(p=>p&&p(k));
const sesIndi=Promise.race([Promise.all(ONCE.map(k=>HAM[k])),new Promise(r=>setTimeout(r,20000))]);
for(const k of SESLER)if(!HAM[k])HAM[k]=sesIndi.then(()=>sesIndir(k+'.m4a'));sesIndi.then(()=>modelBas());
const sesAl=k=>HAM[k].then(b=>b&&ac.decodeAudioData(b)).then(b=>{delete HAM[k];if(!b)return;SES[k]=b;if(k===muzK)muzik(k,muzV,1)}).catch(()=>{});
function sesYukle(){if(!ac||SES.ok)return;SES.ok=1;const h={};for(const k of SESLER)h[k]=sesAl(k);sesHazir=Promise.all(ONCE.map(k=>h[k]))}
function efekt(k,v=1,bas=0,sur,hedef=master){if(!ac||!SES[k])return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime,n=Math.min(sur||99,SES[k].duration-bas);s.buffer=SES[k];g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+Math.max(0,n-.25));g.gain.linearRampToValueAtTime(0,t+n);s.connect(g).connect(hedef);s.start(t,bas,n);return s}
/* arka plan müziği: parça kendi üstüne binerek döner; konuşurken kısılır */
let muzK='',muzV=0,muzG=null,muzT=0,muzB=null;
function muzik(k,v=.3,sn=4){muzV=v;if(!ac)return;const t=ac.currentTime;if(!muzB){muzB=ac.createGain();muzB.gain.value=MZ;muzB.connect(master)}if(k===muzK&&muzG){muzG.gain.cancelScheduledValues(t);muzG.gain.setTargetAtTime(v,t,sn/3);return}muzKes(sn);muzK=k;muzV=v;if(!SES[k])return;
  const G=muzG=ac.createGain();G.gain.value=0;G.gain.setTargetAtTime(v,t,sn/3);G.connect(muzB);const X=6,L=SES[k].duration,cal=()=>{if(muzG!==G)return;const n=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=SES[k];g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(1,n+X);g.gain.setValueAtTime(1,n+L-X);g.gain.linearRampToValueAtTime(0,n+L);s.connect(g).connect(G);s.start();muzT=setTimeout(cal,(L-X)*1000)};cal()}
function muzKes(sn=.05){clearTimeout(muzT);muzK='';if(!muzG)return;const g=muzG,t=ac.currentTime;muzG=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,sn/3);setTimeout(()=>g.disconnect(),sn*2000+200)}
const MZ=3.4,kis=v=>muzB&&muzB.gain.setTargetAtTime(v*MZ,ac.currentTime,.4);
/* çekmeyen hat: temiz ses susar, aynı anda aynı söz ağır, metalik ve kesik kesik gelir */
let bozN=0,bozM=null;function bozHat(k,hz,gate,t0){for(const[a,b]of BOZ[k]||[]){const A=t0+a/hz,Z=t0+b/hz;gate.gain.setValueAtTime(1,A);gate.gain.linearRampToValueAtTime(.0,A+.05);gate.gain.setValueAtTime(0,Z-.05);gate.gain.linearRampToValueAtTime(1,Z);
    const s=ac.createBufferSource(),rm=ac.createGain(),o=ac.createOscillator(),og=ac.createGain(),sh=ac.createWaveShaper(),c=new Float32Array(257),ch=ac.createGain(),l=ac.createBiquadFilter();for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*4)*.8;sh.curve=c;s.buffer=SES[k];s.playbackRate.value=.6*hz;rm.gain.value=.55;o.frequency.value=43;og.gain.value=.5;o.connect(og).connect(rm.gain);l.type='lowpass';l.frequency.value=2300;ch.gain.value=0;
    for(let t=A;t<Z-.05;){const n=.09+Math.random()*.3;ch.gain.setValueAtTime(.62+Math.random()*.2,t);t+=n;if(t<Z-.12){ch.gain.setValueAtTime(.05,t);t+=.03+Math.random()*.09}}ch.gain.setValueAtTime(0,Z);
    s.connect(rm).connect(sh).connect(l).connect(ch).connect(master);s.start(A,a,(b-a)*.6);o.start(A);o.stop(Z);setTimeout(()=>efekt('x-hat',.3,Math.random()*2,Z-A+.15),Math.max(0,(A-ac.currentTime)*1000-60))}}
const KRS='▒▚╳/\\|·—';const boz=s=>[...s].map(c=>c===' '||Math.random()>.42?c:KRS[Math.random()*KRS.length|0]).join('');
function kanal(k){const g=ac.createGain(),F=(t,f,q=.8,v=0)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=v;return b};
  if(k==='a'){const sh=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*1.8)/1.05;sh.curve=c;const h=F('highpass',430),l=F('lowpass',2900),p=F('peaking',1500,1,5);g.gain.value=1.5;g.connect(h).connect(p).connect(l).connect(sh).connect(master);return g}
  const w=ac.createGain(),rv=reverb(k==='w'?.5:2.6),pn=ac.createStereoPanner();pn.pan.value=k==='w'?-.75:0;w.gain.value=k==='w'?.1:.45;g.gain.value=k==='w'?2.2:k==='m'?2.9:1.7;g.connect(pn).connect(master);g.connect(rv).connect(w).connect(master);return g}
async function soyle(k,ad){const hz={a3:1.07,a12:1.08,a17:1.08}[k]||1,[kim,ham,sz,kay,bas]=REP[k],dur=ham/hz,seg=sz.map(([a,b])=>[a/hz,b]),src=kay||k;kis(.6);if(ac&&SES[src]){const s=ac.createBufferSource(),gt=ac.createGain(),t0=ac.currentTime+.02;s.buffer=SES[src];s.playbackRate.value=hz;s.connect(gt).connect(kanal(kim));s.start(t0,bas||0,ham);bozHat(k,hz,gt,t0);if(kim==='a')noise(dur,1900,2300,.006,.5)}
  for(const[a,b]of BOZ[k]||[]){setTimeout(()=>{bozN++;telSn=-1},a/hz*1000/HIZ);setTimeout(()=>{bozN=Math.max(0,bozN-1);telSn=-1;drawPhone()},b/hz*1000/HIZ)}
  let t=0;for(let i=0;i<seg.length;i++){await wait(seg[i][0]-t);t=seg[i][0];const e=(seg[i+1]||[dur+.7])[0];yazi(seg[i][1],e-t,ad||KIM[kim])}await wait(dur+.15-t);kis(1)}
let hintT;function yazi(s,t=5,kim){const h=$('hint');h.replaceChildren();if(kim){const b=document.createElement('b');b.textContent=kim;h.append(b)}bozM=kim===KIM.a?{s,n:document.createElement('span')}:null;if(bozM){bozM.n.textContent=s;h.append(bozM.n)}else h.append(s);h.className=kim?'soz':'';h.style.opacity=1;clearTimeout(hintT);hintT=setTimeout(()=>h.style.opacity=0,t*1000/HIZ)}

/* ───────── telefon ───────── */
let tel=0,telHal='kilit',telT0=0,telSn=-1,zil=0,titre=0,telSabit=null,isik=0;
function telYap(h){telHal=h;if(h==='konus'){telT0=performance.now()}telSn=-1;drawPhone()}
function drawPhone(){const g=phC.getContext('2d'),q=g.createLinearGradient(0,0,0,780),son=telHal==='bitti'||telHal==='sil';q.addColorStop(0,telHal==='kilit'?'#1a2a3e':son?'#2a1210':'#15261d');q.addColorStop(1,'#07090d');g.fillStyle=q;g.fillRect(0,0,360,780);g.fillStyle='#000';g.beginPath();g.roundRect(125,16,110,30,15);g.fill();g.fillStyle='#e9eef5';g.textAlign='center';
  if(telHal==='kilit'){g.font='500 30px Archivo,Arial';g.fillText('Pazartesi',180,150);g.font='700 112px Archivo,Arial';g.fillText('08:47',180,256,310);phT.needsUpdate=true;return}
  g.fillStyle='#39443f';g.beginPath();g.arc(180,200,66,0,7);g.fill();g.fillStyle='#e9eef5';g.font='600 62px Archivo,Arial';g.fillText('AD',180,222);g.font='700 58px Archivo,Arial';g.fillText(bozN?boz('Ali Dayı'):'Ali Dayı',180,338,320);g.font='500 30px Archivo,Arial';
  const s=Math.max(0,(performance.now()-telT0)/1000|0);g.fillStyle='#aab8b0';g.fillText(telHal==='ariyor'?'arıyor…':telHal==='konus'?String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):telHal==='sil'?'Numara silinsin mi?':'Arama sonlandı',180,388,320);
  const D=(x,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,640,48,0,7);g.fill()};if(telHal==='ariyor'){D(96,'#d8293a');D(264,'#2fae5b')}else if(telHal==='konus')D(180,'#d8293a');if(bozN)for(let i=0;i<9;i++){const y=Math.random()*740|0,q=12+Math.random()*50|0;g.drawImage(phC,0,y,360,q,(Math.random()-.5)*90,y,360,q);g.fillStyle=`rgba(${Math.random()<.5?'216,41,58':'190,220,210'},${Math.random()*.4})`;g.fillRect(0,y+q,360,3)}phT.needsUpdate=true}
function cal(){if(zil)return;telYap('ariyor');tel=1;const f=()=>{for(const a of[0,.09,.18,.27,.36,.45])tone(a*100%18<9?1180:940,.085,.13,a);noise(.75,62,58,.5,2);titre=1;setTimeout(()=>titre=0,750)};f();zil=setInterval(f,1900/Math.min(HIZ,3))}
function sus(){clearInterval(zil);zil=0;titre=0}

/* ───────── akış araçları ───────── */
let floor=0,doors=0,busy=false,power=1,inside=0,yaw=0,pitch=0,tyaw=0,tpitch=0,shake=0,dirty=8,look='',mode='title',egim=0,tegim=0,dal=null;
const pos=new T.Vector3(),tpos=new T.Vector3();
function setDoors(v){doors=v;const e=ease(v);for(let i=0;i<3;i++){carDoors[i].position.x=-pw*(i+1)*e;landDoors[i].position.x=-pw*(i+1)*e}rd.shadowMap.needsUpdate=true;dirty=Math.max(dirty,2)}
function anim(dur,f){return new Promise(r=>{const s=performance.now();const k=()=>{const t=Math.min(1,(performance.now()-s)/dur/1000*HIZ);f(t);t<1?requestAnimationFrame(k):r()};k()})}
async function doorTo(v,sn=1.8){if(doors===v)return;sfx.door();const a=doors;await anim(sn,t=>setDoors(lerp(a,v,t)))}
function show(f,dir=0){drawLcd(String(f),dir);drawOut(f===0?'Z':String(f));dirty=Math.max(dirty,2)}
function dress(f){drawKat(String(f));const g=f===0||f===9;dayM.color.set(g?0xcfe2f2:0x10151c).multiplyScalar(g?1.5:.4)}
let isk=1;function setPower(p){power=p;const a=Math.max(p,0)*isk;ceilM.emissiveIntensity=.62*a;seepM.color.set(0x3f6dff).multiplyScalar(1.4*a);downM.forEach(m=>m.color.set(0xffe2b4).multiplyScalar(3.8*a+.01));spots.forEach(s=>s.intensity=2.35*a);blueL.intensity=.4*a;const e=1-a;emM.emissiveIntensity=.8*e;emL.intensity=.5*e;dirty=Math.max(dirty,7)}
function holIsik(v){hallL.forEach(l=>l.intensity=HOL*v);corL.intensity=.8*v;fluM.forEach(m=>m.color.set(0xeafff6).multiplyScalar(3.2*v+.004));corM.color.set(0xe9fff4).multiplyScalar(1.3*v+.004);if(!v)dayM.color.set(0x030405);rd.shadowMap.needsUpdate=true;dirty=Math.max(dirty,3)}
/* asansör hiç rahat durmaz: arada ışık çöker, arada halat inler ve kabin sallanır */
let huzT=14,sal=0,salF=1,huzS=0;async function huzur(tur){if(tur==='isik'){noise(.5,110,130,.35,6);const kor=Math.random()<.45;for(const v of kor?[.4,.9,.15,0]:[.5,.95,.3,.8,.2,.6]){isk=v;setPower(power);noise(.04,3000,1800,.09,2);await wait(.05+Math.random()*.11)}if(kor){sfx.off();await wait(.7+Math.random()*.9);isk=.35;setPower(power);await wait(.07);isk=.05;setPower(power);await wait(.12)}isk=1;setPower(power)}
  else{sal=1;salF=.8+Math.random()*.5;efekt('x-halat',.55,Math.random()*2.5,5);noise(1.6,70,110,.5,1)}}
function huzTik(dt){sal*=Math.exp(-dt*.42);if(sal<.01)sal=0;huzT-=dt*HIZ;if(huzT>0)return;const uy=power>=.9&&doors===0&&inside&&!wed.g.visible&&!aynaG.visible&&!shake&&['door','tel','lcd','mirror','dokuz'].includes(look);if(!uy){huzT=2;return}huzT=10+Math.random()*9;huzur(huzS++%2?'sal':'isik')}
const kirp=async(a)=>{for(const v of a){setPower(v);if(v<.3)noise(.05,3000,1800,.12,2);await wait(.05+Math.random()*.1)}};
async function git(n,sn=1.05,f){const d=Math.sign(n-floor);if(!d)return;humTo(.32);shake=1;await wait(.6);while(floor!==n){floor+=d;show(floor,d);f&&f(floor);await wait(sn)}humTo(.05);shake=0;show(floor);dress(floor)}
const V={ // bakış noktaları; s: sürükleme payı [yan, dikey]
  hall:{p:[1.25,1.62,-2.55],y:2.35,x:-.03,i:0},sign:{p:[.9,1.62,-2.35],y:1.42,x:.03,i:0},
  door:{p:[0,1.62,.42],y:0,x:-.03,i:1},tel:{p:[-.05,1.58,.3],y:.12,x:-.12,i:1},mirror:{p:[0,1.6,-.3],y:Math.PI,x:-.02,i:1},
  dokuz:{p:[.24,1.16,-.515],y:-1.571,x:-.14,i:1,s:[.25,.2]},parmak:{p:[.33,1.135,-.52],y:-1.571,x:-.07,i:1,s:[.12,.1]},lcd:{p:[.12,1.66,-.44],y:-1.5,x:.14,i:1,s:[.6,.3]},kisi:{p:[.22,1.585,-.455],y:-1.571,x:-.04,i:1,s:[.4,.3]},
  adam:{p:[-.02,1.6,.12],y:-.03,x:-.06,i:1,s:[2.4,.9]},yuz:{p:[.02,1.6,-.35],y:0,x:.0,i:1,s:[.5,.3]},ayak:{p:[.38,.66,-.93],y:.66,x:-.72,i:1,s:[.4,.25]},wed:{p:[.05,1.62,-.36],y:0,x:-.05,i:1}};
let taban=[0,0],pay=[3,.6];
function view(n,snap){look=n;const v=V[n];tpos.set(...v.p);let y=v.y;while(y-tyaw>Math.PI)y-=2*Math.PI;while(y-tyaw<-Math.PI)y+=2*Math.PI;tyaw=y;tpitch=v.x;taban=[y,v.x];pay=v.s||[2.6,.55];inside=v.i;if(snap){pos.copy(tpos);yaw=tyaw;pitch=tpitch}}
const fade=v=>{$('fade').style.opacity=v;return wait(.75)};
const kara=(v,sn=0)=>{const f=$('fade');f.style.transition=sn?`opacity ${sn}s`:'none';f.style.opacity=v;return wait(sn)};
function bar(list){$('bar').replaceChildren(...list.map(([t,f,id])=>{const b=document.createElement('button');b.textContent=t;if(id)b.id=id;b.onclick=f;return b}))}
/* ekranda her zaman en fazla iki seçenek */
function sec(...list){tone(196,.9,.05);return new Promise(r=>bar(list.map((t,i)=>[t,()=>{sfx.click();bar([]);r(i)}])))}

/* ───────── katlardakiler ───────── */
const adam=new T.Group(),kal=new T.Group(),aynaG=new T.Group();for(const o of[adam,kal,aynaG]){o.visible=false;lift.add(o)}mirror.camera.layers.enable(1);
const kol=new T.Group();{const[e,s,mn]=buildEl();[[e,.52],[s,.85],[mn,.8]].forEach(([g,r])=>{const x=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:r}));x.castShadow=x.receiveShadow=true;kol.add(x)})}
const ADAM_Z=-1.42;
/* teknisyen: yürür, durur, elini uzatır. Ayakları baştan beri terstir */
let AK=null,KK=[],YK=null;const A={el:0,kafa:0,ters:0,yuru:0};
let hepsi=0;
function adamKur(){const k=kisi('adam'),m=new T.AnimationMixer(k.o),yr=m.clipAction(klip('yuru')),h=k.b.Hips,q={};for(const n in k.b)q[n]=k.b[n].quaternion.clone();yr.play();adam.add(k.o);AK={k,m,w:0,q,hp:h.position.clone(),hy:h.position.clone()}}
function adamTik(dt){if(!AK)return;const{k,m,q,hp,hy}=AK,h=k.b.Hips;AK.w+=(A.yuru-AK.w)*(1-Math.exp(-dt*7));const w=AK.w>.004?AK.w:0;
  if(w){for(const n in q)k.b[n].quaternion.copy(q[n]);h.position.copy(hy);m.update(dt*1.15);for(const n in q)q[n].copy(k.b[n].quaternion);hy.copy(h.position)}
  const e=A.el,n1=Math.sin(tt*1.25),n2=Math.sin(tt*.47),p={LeftArm:[.04,0,-.36],RightArm:[.04-1.0*e,.28*e,.36+.12*e],LeftForeArm:[-.22,0,0],RightForeArm:[-.22-.28*e,.15*e,0],RightHand:[0,-1.1*e,0],Spine01:[.012*n1,0,.012*n2],Head:[-.02,.05*n2,.02*n2],LeftUpLeg:[0,0,.05],RightUpLeg:[0,0,-.05],LeftLeg:[0,.45,0],RightLeg:[0,-.45,0],LeftFoot:[0,2.35,0],RightFoot:[0,-2.35,0]};
  if(A.ters){p.neck=[0,1.45*A.ters,0];p.Head=[0,1.65*A.ters,0]}else if(A.kafa){p.neck=[0,0,.5*A.kafa];p.Head=[.1*A.kafa,0,.95*A.kafa]}
  k.poz(p);h.position.copy(hp);if(w){for(const n in q)if(!/Foot|Toe/.test(n))k.b[n].quaternion.slerp(q[n],w);h.position.lerp(hy,w)}}
/* onuncu kat: gülümseyen mesai arkadaşları; başları hep birlikte yana düşer */
function kalKur(){[[-.42,-1.95],[.42,-1.9],[0,-2.2],[-.95,-2.35],[1.0,-2.3],[1.7,-2.2],[-.42,-2.8],[.5,-2.85],[1.3,-2.8]].forEach(([x,z],i)=>{const k=kisi(i%2?'ofisE':'ofisK'),o=k.o;o.scale.setScalar(.95+(i*5%7)*.015);o.userData={x:x+.05,z,i};KK.push(k);kal.add(o)})}
function kalYak(k){KK.forEach(({o,poz},i)=>{const u=o.userData;o.position.set(lerp(u.x,u.x*.72,k),0,lerp(u.z,-.62+(u.z+1.9)*.62,k));o.rotation.y=Math.atan2(cam.position.x-o.position.x,cam.position.z-o.position.z);poz({LeftArm:[-.75*k*(i%3?1:.3),0,-.42],RightArm:[-.75*k*(i%3?.3:1),0,.42],LeftForeArm:[-.5*k,0,0],RightForeArm:[-.5*k,0,0],Head:[.08*k,0,(.1+.5*k)*(i%2?1:-1)]})});rd.shadowMap.needsUpdate=true}
/* yalnızca aynada görünen al karısı (1. katman) */
function aynaKur(){YK=kisi('karisi',{katman:1});YK.o.scale.setScalar(.93);aynaG.add(YK.o)}
const hazirA=ilkModel.then(adamKur),hazir=Promise.all([hazirA,modeller]).then(()=>{hepsi=1;kalKur();aynaKur();wed.kur(kisi);kalYak(0);if(window.__s)window.__s.hazir=1});
Promise.all([hazirA,hazir]).catch(()=>{$('load').textContent='Karakterler yüklenemedi. Sayfayı yenile.'});

/* ───────── kaybetmek ───────── */
let deaths=0,cp=0;const kaydet=n=>{cp=n;try{localStorage.setItem('seba-bolum',n)}catch{}};
async function dark(s,f){wed.light(.0);sfx.click();await wait(s);f();rd.shadowMap.needsUpdate=true;wed.light(.5);await wait(.05);wed.light(.05);await wait(.06);wed.light(1)}
const CIG={adam:[2.05,'x-adam'],karisi:[2.4,'x-karisi'],ofis:[2.05,'x-ofis'],gelin:[2.35,'']};
/* videolar önden belleğe alınır ve atılma anında bekletilir; olmazsa fotoğraf kalır */
for(const k in CIG){const v=CIG[k].v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.poster='gorsel/cig-'+k+'.jpg';const sar=()=>{try{v.currentTime=CIG[k][0]}catch{}};v.onloadedmetadata=sar;CIG[k].sar=sar;(k==='adam'?ilkModel:modeller).then(()=>fetch('gorsel/cig-'+k+'.mp4')).then(r=>r.blob()).then(b=>{const u=URL.createObjectURL(b);v.onerror=()=>{v.onerror=null;v.src='gorsel/cig-'+k+'.mp4'};if(!v.src)v.src=u}).catch(()=>{v.src='gorsel/cig-'+k+'.mp4'})}
async function olum(n){sus();stopBand();muzKes();bar([]);tel=0;$('hint').style.opacity=0;const c=CIG[n],v=c.v,q=$('cig');if(!v.src)v.src='gorsel/cig-'+n+'.mp4';q.replaceChildren(v);q.className=calm?'':'sars';q.hidden=false;v.play().catch(()=>{});tone(41,1.6,.9);noise(.12,90,50,1);await wait(.16);scream();if(c[1])efekt(c[1],1.15);else zilgit(1.4,.3,1050);
  await wait(4-c[0]-.2);q.hidden=true;v.pause();c.sar();kara(1);shake=0;wed.jump.intensity=0;deaths++;drawTally();$('lost').hidden=false;await wait(3.4);$('lost').hidden=true}
/* temiz sahne: bölüm hangi kattaysa asansör orada */
const KAT=[0,1,1,6,6,9];
function temiz(n){sus();stopBand();bar([]);wed.g.visible=false;wed.reset();wed.light(0);adam.visible=kal.visible=aynaG.visible=false;telSabit=null;isik=0;lift.fog.density=0;egim=tegim=0;shake=sal=0;isk=1;bozN=0;Object.assign(A,{el:0,kafa:0,ters:0,yuru:0});adam.rotation.y=0;kol.removeFromParent();hallOn(true);holIsik(1);setDoors(0);floor=KAT[n];show(floor);dress(floor);drawKisi(n>=3?2:1);[10,6,3].forEach(k=>btns[k].lit(false));yuvaM.color.setScalar(0);yuvaL.intensity=0}
async function uyan(n,yeni){temiz(n);setPower(0);tel=0;look='uyan';inside=1;pos.set(-.12,.24,.42);tpos.copy(pos);yaw=tyaw=.35;pitch=tpitch=1.12;taban=[.35,1.12];pay=[.3,.2];humTo(.05);muzik(n===3||n===5?'muz-2':'muz-1',.24,5);await wait(.8);breath();
  for(const[o,s]of[[.55,.5],[1,.45],[.3,.6],[.85,.35],[0,.6]]){kara(o,.35);await wait(s)}
  await kirp([.3,0,.7,.1]);setPower(1);capture();capture();sfx.ding();await wait(.9);tpitch=.1;tyaw=.1;tpos.set(-.05,.75,.35);await wait(.9);
  if(yeni){view('mirror');telYap('konus');tel=1;await wait(1.6);yazi(deaths>1?'Aynada bir çizik daha var.':'Aynada yeni bir çizik var.',2.6);await wait(2.6)}else{telYap('konus');tel=1;view('tel');await wait(1.2)}}

/* ───────── BÖLÜMLER: true = devam, false = kaybetti ───────── */
async function acilis(){
  view('hall');callM.color.set(0xff2a1c).multiplyScalar(5);sfx.click();await wait(1.4);sfx.ding();await doorTo(1);callM.color.set(0);
  tpos.set(.05,1.62,-1.9);tyaw=Math.PI+Math.PI*2*Math.round((tyaw-Math.PI)/(2*Math.PI));tpitch=0;taban=[tyaw,0];await wait(1.3);view('mirror');await wait(1.7);view('door');await wait(1);await doorTo(0);
  yazi('Saat 08:47. Toplantı 9. katta.',3.4);await wait(1.7);view('dokuz');await wait(2.3);
  for(let i=0;i<2;i++){tpos.x+=.035;noise(.04,900,500,.35,2);tone(140,.07,.2);await wait(.22);tpos.x-=.035;await wait(i?.5:.75)}
  yazi('9’un düğmesi yok.',3);await wait(2.6);
  await kirp([.3,1,.15,.8,.05,.6]);sfx.off();setPower(0);await wait(1.3);cal();view('tel');await wait(1.4);
  await sec('Telefonu aç');sus();telYap('konus');await wait(.6);
  await soyle('a1');const c=await sec('“Bindim Ali Dayı.”','“Ne oldu?”');await wait(.5);await soyle(c?'a2b':'a2a');await wait(.5);
  const h=(async()=>{await wait(7.5);view('lcd');await git(6,1.5)})();await soyle('a3');await h;
  /* 6'da arıza */
  await wait(.5);shake=9;tegim=.05;noise(1.4,90,240,1,1);tone(47,1.6,.7);btns[6].lit(true);await wait(.7);const t=soyle('a5');noise(.5,2600,700,.35,1);await wait(1.2);tegim=-.07;view('door');shake=14;await t;telYap('bitti');noise(.4,2400,3000,.2,.6);
  noise(3.2,160,900,.9,.8);humTo(.5);shake=20;tegim=.12;tpitch=.25;tel=0;for(let f=5;f>=1;f--){floor=f;show(f,-1);tone(70+f*14,.35,.4);await wait(.5)}
  noise(.35,70,40,1,1);tone(36,1.2,1);kara(1);shake=0;humTo(0);btns[6].lit(false);await wait(1.6);tegim=0;show(1);dress(1);return true}

async function el(tekrar){floor=1;show(1);dress(1);holIsik(.42);dayM.color.set(0x030405);setPower(0);tel=1;telYap('bitti');view('door',!tekrar);muzik('muz-1',.26);
  adam.position.set(.04,0,-3.15);adam.visible=true;A.yuru=0;wed.jump.position.set(.3,1.95,-.35);wed.jump.color.set(0xffe6c8);wed.jump.intensity=1.8;
  if(!tekrar){kara(0,1.6);await wait(1.8);yazi('1. kat.',2.4);await wait(2.2)}
  sfx.ding();await wait(.5);view('adam');await doorTo(1,2.4);await wait(.5);A.yuru=1;for(let i=0;i<5;i++)setTimeout(()=>noise(.07,190,110,.35,1.4),(i*.5+.2)*1000/HIZ);const y=anim(2.7,t=>{adam.position.z=lerp(-3.15,ADAM_Z,t)}).then(()=>A.yuru=0);await wait(1.1);
  await soyle('n1');await y;await wait(.3);efekt('x-hat',.4,0,1);telYap('konus');await wait(.5);await soyle('b6');await wait(.3);
  if(!tekrar){await soyle('n2');await wait(.5);const s=await sec('“Ali Dayı, sen öldün mü?”','“Parmağı niye eksikti?”');await wait(.4);if(s===0){await soyle('b6b');await wait(.4);await soyle('n3b')}else await soyle('n3');await wait(.2)}else await soyle('n3b');
  anim(1.3,t=>A.el=ease(t));await wait(.9);await soyle('b6c');
  const c=await sec('Adamla git','Ali Dayı’yı dinle');
  if(c===0){anim(.9,t=>A.el=1-ease(t));tpos.set(.05,1.55,-.3);await soyle('n4');telYap('bitti');tel=0;tpitch=0;look='yol';holIsik(.1);sfx.click();await wait(.15);holIsik(0);sfx.off();adam.visible=false;wed.jump.intensity=.05;tpos.set(.05,1.6,-1.5);pay=[2.6,.4];await wait(1.4);const d=doorTo(0);yazi('Asansörün kapısı arkandan kapandı.',3);await d;
    await sec('Yürümeye devam et','Geri dön');muzKes(1);noise(.07,190,110,.4,1.4);humTo(0);await wait(1.5);breath();await wait(2.1);
    /* karanlık, bir nefes, sonra doğrudan yüzü */
    await olum('adam');return false}
  A.el=1;V.ayak.i=1;anim(.8,t=>A.el=1-t);view('ayak');isik=1;sfx.click();muzik('muz-1',.08,1);await wait(1.7);tone(233,2.4,.16);tone(247,2.4,.14);tone(46,2.5,.5);yazi('Ayakları ters.',2.6);await wait(2.9);
  view('yuz');isik=.3;await wait(1.1);await soyle('n5');efekt('x-kemik',.9,0,2.4);await anim(1.5,t=>A.kafa=ease(t));await wait(.5);
  isik=0;view('door');tpos.z=.4;const d=doorTo(0,1.15);noise(.5,300,900,.3,1);await d;adam.visible=false;A.yuru=A.kafa=0;wed.jump.intensity=0;efekt('x-adam',.35,0,2);knock();shake=2;await wait(2.4);shake=0;
  await kirp([.4,.05,.7,.1]);setPower(1);holIsik(1);dress(1);muzik('muz-1',.26);view('tel');await wait(.8);return true}

async function dugun(tekrar){tel=1;telYap('konus');if(!tekrar){await soyle('a7');await wait(.3)}view('door');await wait(.5);wed.reset();startBand();muzik(muzK||'muz-1',.05,3);
  await git(3,1.7,f=>bandTo(f===2?.3:.55,f===2?190:330,.9));tel=0;
  sfx.off();for(const v of[.2,.9,.1,.5,.12]){setPower(v);await wait(.09)}setPower(.1);await wait(1.4);
  hallOn(false);wed.g.visible=true;wed.light(1);lift.fog.density=.055;rd.shadowMap.needsUpdate=true;view('wed');tone(622,2.2,.12);tone(588,2.6,.12,.3);bandTo(.85,9000,2.2);await doorTo(1);
  await wait(1.6);zilgit(2.2,.22);await wait(1.8);bandTo(.4,3000,.6);await soyle('k1');tel=1;await wait(.5);bandTo(.12,900,.3);await soyle('b8');tel=0;bandTo(.85,9000,1);
  let pick=null;tone(196,.9,.05);bar([['Lokmayı al',()=>pick='al'],['“Destur” de, kapıyı kapat',()=>pick='kapat']]);
  const steps=[-7.4,-5.6,-3.7,-2.5];let i=0,t=performance.now();
  while(!pick&&i<3){await wait(.1);if((performance.now()-t)*HIZ>4200){t=performance.now();i++;await dark(.34,()=>{wed.bride.position.z=steps[i];if(i>=2)wed.face=true;if(band){band.bpm-=17;band.sink+=1.1}})}}
  if(!pick){const s=performance.now();while(!pick&&(performance.now()-s)*HIZ<3200)await wait(.1)}
  bar([]);sfx.click();
  if(pick==='kapat'){yazi('“Destur.”',2);const c=doorTo(0);await wait(.75);await dark(.2,()=>{wed.bride.position.z=-1.75;wed.face=true});await c;stopBand();await wait(1.3);knock();shake=2;await wait(2.4);shake=0;
    wed.g.visible=false;wed.light(0);hallOn(true);holIsik(1);dress(3);lift.fog.density=0;await kirp([.4,.1,.8]);setPower(1);capture();capture();muzik('muz-1',.26);
    /* biri içeri girdi */view('kisi');await wait(1.3);sfx.click();drawKisi(2);tone(233,1.8,.12);await wait(2.4);return true}
  if(pick)yazi('Elini uzattın.',1.6);await wait(pick?1:0);stopBand();wed.dance=0;wed.face=true;await wait(1.5);sfx.click();wed.light(0);wed.bride.position.set(.03,0,-2.2);await wait(.7);breath();await wait(2.3);await olum('gelin');return false}

async function ayna(tekrar){muzik('muz-2',.38,5);tel=1;telYap('konus');drawKisi(2);view('lcd');if(floor!==6)await git(6,1.2);await wait(.4);shake=3;noise(.5,90,60,.8,1);await wait(.4);shake=0;await wait(.7);
  view('mirror');await wait(1.2);await soyle('a9');const c=await sec('“Görüyorum.”','“Görmüyorum.”');await wait(.5);await soyle(c?'a10b':'a10a');await wait(.6);
  aynaG.position.set(.22,0,-.5);const git2=async(z,x)=>{sfx.click();setPower(0);await wait(.35);aynaG.visible=true;aynaG.position.set(x,0,z);YK.poz(z>-.3?{RightArm:[-1.15,0,.2],RightForeArm:[-.7,0,0],Head:[-.35,0,.3]}:{Head:[-.15,0,-.12]});await kirp([.3,.05]);setPower(.85)};
  await git2(-.42,.22);tone(311,2.2,.14);tone(329,2.2,.14);tone(44,3,.6);await wait(2.2);await soyle('w1');
  const k=await sec('Arkana dön','Dönme');
  if(k===0){view('door');await wait(1.5);yazi('Kimse yok.',1.7);await wait(2.1);aynaG.visible=false;setPower(0);sfx.click();await wait(1.1);breath();await wait(1.6);await olum('karisi');return false}
  yazi('Gözünü telefondan ayırmadın.',2.6);await wait(1.2);await git2(-.2,.17);breath();await wait(2.6);sfx.click();setPower(0);aynaG.visible=false;await wait(1.3);drawKisi(1);await kirp([.3,.05,.7]);setPower(1);await wait(1);return true}

async function sahte(tekrar){muzik('muz-1',.26,4);tel=1;telYap('konus');view('tel');await wait(.8);sfx.ding();btns[10].lit(true);await soyle('a11');
  const c=await sec('10’a bas','Telefonu kapat');
  if(c===0){V.on=V.on||{p:[.22,1.165,-.47],y:-1.571,x:-.12,i:1,s:[.25,.2]};view('on');await wait(1);sfx.click();await wait(.7);view('lcd');for(const f of[7,8,10]){if(f===7){humTo(.32);shake=1;await wait(.6)}floor=f;show(f,1);await wait(1.1)}shake=0;humTo(0);show(10);dress(10);btns[10].lit(false);tel=0;view('door');kal.visible=true;kalYak(0);holIsik(.22);setPower(.3);rd.shadowMap.needsUpdate=true;sfx.ding();await wait(.8);tpos.z=.05;await doorTo(1,2.4);tone(41,3,.6);yazi('Herkes seni bekliyormuş.',2.4);await wait(2.6);
    for(const k of[.45,.8,1]){sfx.click();holIsik(0);setPower(0);await wait(.42);kalYak(k);holIsik(k<1?.28:.16);await wait(.7-k*.35)}holIsik(0);await wait(.5);await olum('ofis');return false}
  telYap('bitti');btns[10].lit(false);await wait(1.8);cal();await wait(1.2);await sec('Telefonu aç');sus();telYap('konus');await wait(.5);await soyle('a12');await wait(.7);view('dokuz');await wait(.4);await soyle('b13');tel=0;await wait(.4);
  await sec('Parmağını sok');view('parmak');noise(.6,260,120,.3,1);await wait(1.4);setPower(0);sfx.off();await wait(.9);shake=6;noise(.18,1800,3400,.8,1);tone(58,1.4,.8);yazi('İçeride bir parmak daha var.',2.6);await wait(1.6);shake=0;await wait(1.7);await soyle('b13b');await wait(.7);
  await anim(1.2,t=>{yuvaM.color.set(0xff2418).multiplyScalar(5*t);yuvaL.intensity=.35*t});await kirp([.3,.05,.7]);setPower(1);await wait(.8);view('lcd');await git(9,1.6);await wait(.5);return true}

async function dokuz(tekrar){muzik('muz-2',.32,5);tel=1;telYap('konus');floor=9;show(9);dress(9);holIsik(1);view('door');yuvaM.color.set(0);yuvaL.intensity=0;sfx.ding();await wait(.8);await doorTo(1);await wait(1.2);await soyle('a14');
  const c=await sec('İn','“Ben senin neyinim?”');
  if(c===0){tel=0;tpos.set(.05,1.62,-2.05);inside=0;await wait(1.4);const d=doorTo(0);await d;holIsik(0);sfx.off();setPower(0);await wait(1.2);tyaw=Math.PI+2*Math.PI*Math.round((tyaw-Math.PI)/(2*Math.PI));taban=[tyaw,0];tpitch=-.05;await wait(2.2);
    yazi('Zaman geçti.',2.6);await wait(3);tpos.set(.05,1.6,-1.5);telSabit=new T.Vector3(.0,1.42,-.34);tel=1;inside=0;telYap('konus');sfx.ding();await wait(.6);await doorTo(1,2.6);await wait(.6);await soyle('a1');yazi('Asansörde biri var.',2.6);await wait(1.6);
    await sec('Elini uzat');lift.add(kol);await anim(1.5,t=>kol.position.set(.17,1.24,lerp(-1.75,-.82,ease(t))));await soyle('n1k','Sen');await wait(.9);muzKes(2);await kara(1,1.2);kol.removeFromParent();telSabit=null;tel=0;
    deaths++;drawTally();await kart('Kapıdaki artık sensin.');return false}
  await wait(2);muzKes(1.5);await wait(1);humTo(0);await wait(1.6);await soyle('a16');tone(41,2.5,.7);tone(311,2,.12);tone(329,2,.12);await kirp([.4,1,.2]);setPower(.35);holIsik(.25);
  await sec('Kapıyı kapat');await doorTo(0,1.1);knock();shake=2;await wait(2.3);shake=0;setPower(0);sfx.off();await wait(1.6);telYap('konus');await git(0,.55);holIsik(1);dress(0);await kirp([.3,.05,.7]);setPower(1);view('tel');muzik('muz-1',.12,6);await wait(.6);
  await soyle('a17');sfx.ding();view('door');await doorTo(1);telYap('sil');await wait(.6);const s=await sec('Numarayı sil','Silme');
  if(s===0){telYap('kilit');await wait(1.2);tel=0;tpos.set(.05,1.62,-1.9);await wait(1.2);tyaw-=1.35;tpos.x=1.9;await wait(2.2);muzKes(3);await kara(1,2);await kart('Kurtuldun.')}
  else{telYap('kilit');await wait(1.4);muzKes(1.5);await doorTo(0);await wait(1.6);cal();await wait(2.2);kirp([.2,1,.1]).then(()=>setPower(0));await wait(1.6);sus();await kara(1);await kart('Ali Dayı arıyor.')}
  return 'bitti'}
async function kart(t){$('son').textContent=t;$('son').hidden=false;await wait(3.6);$('son').hidden=true}

const B=[acilis,el,dugun,ayna,sahte,dokuz];
async function oyna(n,tekrar){while(n<B.length){kaydet(n);if(n>1&&!hepsi){$('load').hidden=false;await hazir;$('load').hidden=true}const r=await B[n](tekrar);if(r==='bitti'){kaydet(0);break}if(r){n++;tekrar=false}else{await uyan(n,true);tekrar=true}}await title()}
async function sahneye(){sound();sesYukle();sfx.click();bar([]);await fade(1);$('load').hidden=false;await hazirA;await Promise.race([sesHazir,new Promise(r=>setTimeout(r,45000))]);$('load').hidden=true;mode='lift';rp.scene=lift;$('title').hidden=true;bloom.threshold=1;humTo(.05)}
async function start(){await sahneye();temiz(0);setPower(1);tel=0;V.sign.y=innerWidth<innerHeight?1.78:1.42;view('sign',true);inside=1;for(let i=0;i<3;i++)capture();inside=0;muzik('muz-1',.22,6);await wait(.2);await kara(0,.7);yazi('Sürükleyerek etrafa bak.',4);await sec('Asansörü çağır');oyna(0)}
async function devam(){const n=cp;await sahneye();if(n>1&&!hepsi){$('load').hidden=false;await hazir;$('load').hidden=true}for(let i=0;i<2;i++)capture();await uyan(n);oyna(n,true)}
async function title(){muzKes(2);await kara(1,.7);mode='title';rp.scene=out;rd.shadowMap.needsUpdate=true;humTo(0);$('title').hidden=false;baslik();kara(0,.7)}
function baslik(){bar(cp>0?[['Devam et',devam,'go'],['Baştan başla',start]]:[['İçeri gir',start,'go']])}
try{cp=clamp(+localStorage.getItem('seba-bolum')||0,0,5)}catch{}

/* ───────── girdi: yalnızca etrafa bakmak ───────── */
let drag=null;const elx=rd.domElement;
elx.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};elx.setPointerCapture(e.pointerId)});
elx.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(mode==='lift'){tyaw=clamp(tyaw+dx*.0042,taban[0]-pay[0],taban[0]+pay[0]);tpitch=clamp(tpitch+dy*.0036,taban[1]-pay[1],taban[1]+pay[1])}});
elx.addEventListener('pointerup',()=>drag=null);elx.addEventListener('pointercancel',()=>drag=null);

/* ───────── döngü ───────── */
let lastCap=0,hold=0,mk=0;const hv=new T.Vector3();
function holdPhone(dt){const w=innerWidth<innerHeight,s=calm?0:1;
  if(bozN&&fr%5===0){drawPhone();if(bozM)bozM.n.textContent=boz(bozM.s)}else if(!bozN&&bozM&&bozM.n.textContent!==bozM.s)bozM.n.textContent=bozM.s;
  if(telHal==='konus'){const n=(performance.now()-telT0)/1000|0;if(n!==telSn){telSn=n;drawPhone()}}
  if(telSabit){phoneMe.visible=tel>0;phoneMe.position.copy(telSabit);phoneMe.position.y+=Math.sin(tt*1.1)*.004;phoneMe.quaternion.identity();phoneMe.rotateY(Math.PI-.28);phoneMe.rotateX(-.12);phL.position.set(0,0,.1);phL.distance=2.6;phL.intensity=.9;return}
  hold+=((inside>.5&&tel?1:0)-hold)*(1-Math.exp(-dt*3));phoneMe.visible=hold>.03;
  const mz=look==='mirror'?1:0;adS+=((look==='adam'||look==='yuz'?1:0)-adS)*(1-Math.exp(-dt*3));mk+=(mz-mk)*(1-Math.exp(-dt*3));const ti=titre*s*.0016;hv.set(lerp(w?.045:.085,w?.03:.1,mk)+Math.max(0,isikS-.4)*.3+(w?.07:.03)*adS+Math.sin(tt*.9)*.0016*s+(Math.random()-.5)*ti,lerp(w?-.065:-.13,-.035,mk)-(1-hold)*.35-adS*(w?.27:.05)+Math.sin(tt*1.4+.6)*.0024*s+(Math.random()-.5)*ti,lerp(-.36,-.42,mk));cam.updateMatrixWorld();phoneMe.position.copy(hv.applyMatrix4(cam.matrixWorld));phoneMe.quaternion.copy(cam.quaternion);phoneMe.rotateX(lerp(-.22,-.05,mk)+Math.sin(tt*.7)*.008*s);phoneMe.rotateY(-.1);phoneMe.rotateZ(-.04+Math.sin(tt*.5)*.01*s);
  isikS+=(isik-isikS)*(1-Math.exp(-dt*6));phL.position.set(-.34*Math.max(0,isikS-.4),.1*isikS,isikS>.3?-.06:.05);phL.distance=.9+isikS*2.2;phL.intensity=.05*(1-power)*hold+.004+isikS*(4*(1-isikS)+.8*isikS)}
let isikS=0,adS=0;
const ck=new T.Clock();let tt=0,fr=0;
function capture(){const pv=phoneMe.visible;phoneMe.visible=false;mirror.visible=false;standin.visible=true;Pc.update();if(doors>0||inside<.5)Ph.update();mirror.visible=true;standin.visible=false;phoneMe.visible=pv}
let q0=0,qn=0,qs=1;const Q=Math.min(devicePixelRatio,mobile?1.5:1.7);
function quality(now){if(document.hidden){q0=0;return}if(!q0||now-q0>4000){q0=now;qn=0;return}qn++;if(now-q0>2000){const f=qn/((now-q0)/1000);q0=0;if(f<34&&f>4&&Q*qs>1.2){qs*=.8;rd.setPixelRatio(Q*qs);size()}}}
function tick(){quality(performance.now());const dt=Math.min(.05,ck.getDelta());tt+=dt;fr++;const k=1-Math.exp(-dt*4.2);film.uniforms.t.value=tt;
  if(mode==='title'){const s=calm?0:Math.sin(tt*.07);cam.position.set(-23+s*1.4,1.8,23);const nar=innerWidth<innerHeight;cam.lookAt(nar?-3:-11,nar?7:14.5,-3);rd.toneMappingExposure=1.15}
  else{pos.lerp(tpos,k);yaw+=(tyaw-yaw)*(1-Math.exp(-dt*7));pitch+=(tpitch-pitch)*(1-Math.exp(-dt*7));egim+=(tegim-egim)*(1-Math.exp(-dt*5));const br=calm?0:Math.sin(tt*1.4)*.004,j=calm?0:shake*.0011;
    huzTik(dt);const sw=calm?0:sal*Math.sin(tt*2.1*salF);cam.position.set(pos.x+sw*.03+(Math.random()-.5)*j,pos.y+br+(Math.random()-.5)*j,pos.z);cam.rotation.set(pitch,yaw,calm?0:egim+sw*.03,'YXZ');rd.toneMappingExposure=.77;
    holdPhone(dt);if(aynaG.visible)YK.o.rotation.z=Math.sin(tt*.8)*.015;
    if(adam.visible)adamTik(dt);if((adam.visible||wed.g.visible)&&fr%3===0)rd.shadowMap.needsUpdate=true;
    wed.tick(tt,beatNow());if(dirty>0&&(tt-lastCap>.045||tt<lastCap)){dirty--;lastCap=tt;capture()}}
  comp.render(dt)}
/* açılış */
drawPhone();drawLcd('0');drawKisi(1);drawOut('Z');dress(0);setDoors(0);setPower(1);callM.color.set(0);
document.fonts.load('900 100px Archivo').catch(()=>{}).finally(()=>{size();rp.scene=out;rd.shadowMap.needsUpdate=true;$('title').hidden=false;$('load').hidden=true;baslik();rd.setAnimationLoop(tick);$('fade').style.opacity=0;drawPhone()});
if(/^(localhost|127\.)/.test(location.hostname))window.__s={hallOn,YK:()=>YK,B,A,KK,muzik,huzur,hazirP:hazir,get muz(){return[muzK,muzV,!!muzG]},get bozN(){return bozN},set hiz(v){HIZ=v},SES,cam,kol,adam,kal,aynaG,wed,rd,T,V,uyan,oyna,temiz,sahneye,setPower,holIsik,setDoors,view,git,kara,olum,kalYak,capture,set tel(v){tel=v},set isik(v){isik=v},set telSabit(v){telSabit=v},telYap,drawKisi,get st(){return{floor,doors,power,look,mode,cp,deaths,telHal}},get ac(){return ac},master:()=>master,setMode(){mode='lift';rp.scene=lift;$('title').hidden=true;kara(0)}};
