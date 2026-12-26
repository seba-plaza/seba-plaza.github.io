import * as T from 'three';
/* ───────── KATLARDAKİLER. Bütün gövdeler mesafe alanından (SDF) kodla yontulur ───────── */
const cl=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k,0,1);return mix(b,a,h)-k*h*(1-h)}, cut=(a,b,k)=>-sm(-a,b,k);
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k=Math.hypot(x/a,y/b,z/c),q=Math.hypot(x/a/a,y/b/b,z/c/c);return q<1e-6?-Math.min(a,b,c):k*(k-1)/q};
const cap=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const px=x-ax,py=y-ay,pz=z-az,dx=bx-ax,dy=by-ay,dz=bz-az,t=cl((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz),0,1);return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-mix(r0,r1,t)};
/* yüzey ağı: mesafe alanını üçgene çevirir */
function sculpt(f,a,b,h,color){const n=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/h)+1),[X,Y,Z]=n,v=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[id(i,j,k)]=f(a[0]+i*h,a[1]+j*h,a[2]+k*h);
  const P=[],C=[],N=[],I=[],vi=new Int32Array(X*Y*Z).fill(-1),E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const c=[];let m=0;for(let q=0;q<8;q++){c[q]=v[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(c[q]<0)m++}if(!m||m===8)continue;
    let x=0,y=0,z=0,s=0;for(const[p,q]of E)if(c[p]<0!==c[q]<0){const t=c[p]/(c[p]-c[q]);x+=mix(p&1,q&1,t);y+=mix(p>>1&1,q>>1&1,t);z+=mix(p>>2,q>>2,t);s++}
    x=a[0]+(i+x/s)*h;y=a[1]+(j+y/s)*h;z=a[2]+(k+z/s)*h;vi[id(i,j,k)]=P.length/3;P.push(x,y,z);const e=h*.7,nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);C.push(...color(x,y,z))}
  const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=v[id(i,j,k)]<0;
    if(s!==v[id(i+1,j,k)]<0)q(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
    if(s!==v[id(i,j+1,k)]<0)q(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
    if(s!==v[id(i,j,k+1)]<0)q(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const mx=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const fold=(x,y,z)=>.006*Math.sin(x*31+Math.sin(y*9)*2)*Math.sin(y*13+z*17)+.003*Math.sin(x*67+y*41);

/* uzanan el: avuç yukarı, parmaklar +z; bilek (0,0,0). Kol, omuza kadar ceket yeni */
const FX=[-.033,-.011,.011,.032],FL=[.074,.088,.083,.064];
function elF(x,y,z){let d=ell(x,y,z,0,-.002,.048,.04,.0145,.05);
  d=sm(d,cap(x*.8,y*1.25,z,0,0,-.09,0,0,.012,.0225,.0215),.018);
  for(let i=0;i<4;i++){const a=FX[i],l=FL[i];d=sm(d,cap(x,y,z,a*.45,-.003,.02,a,-.001,.09,.0085,.0092),.009);
    let px=a,py=0,pz=.088,an=-.02+i*.03;const sp=a*1.1;for(let k=0;k<3;k++){const L=l*[.44,.31,.25][k],nx=px+sp*L*3.2,ny=py+Math.sin(an)*L,nz=pz+Math.cos(an)*L;d=sm(d,cap(x,y,z,px,py,pz,nx,ny,nz,[.0088,.0074,.0066][k],[.0072,.0064,.0046][k]),.0035);d=sm(d,ell(x,y,z,px,py-.001,pz,.0092-k*.0008,.0092-k*.0009,.0085),.003);px=nx;py=ny;pz=nz;an+=.3+i*.04}}
  d=sm(d,cap(x,y,z,-.022,.002,.012,-.052,.008,.048,.0155,.0105),.014);d=sm(d,cap(x,y,z,-.052,.008,.048,-.07,.018,.08,.0098,.0082),.004);d=sm(d,cap(x,y,z,-.07,.018,.08,-.078,.03,.106,.0082,.0052),.003);
  d=cut(d,ell(x,y,z,.002,.019,.055,.02,.0115,.034),.012);
  const p=y>.004&&z>.01&&z<.1?1:0;d+=p*.0009*(Math.exp(-(((z-.074-x*x*9)/.0022)**2))+Math.exp(-(((z-.058+x*.35)/.0022)**2))+Math.exp(-(((x+.012-(z-.05)*(z-.05)*7)/.0022)**2)));
  if(z<.01)for(const t of[-.006,.004])d-=.0013*Math.exp(-(((x-t)/.0024)**2))*ss(-.09,-.05,z)*(y>0?1:0);
  return d}
export function buildEl(){const sk=[.4,.31,.25],kir=[.09,.06,.05];
  const g=sculpt(elF,[-.1,-.045,-.1],[.075,.075,.2],.0026,(x,y,z)=>{const n=.85+.15*Math.sin(x*210+z*90)*Math.sin(z*170-x*60);let c=sk.map(v=>v*n);c=mx(c,kir,ss(.125,.19,z)*.85);return mx(c,[.2,.13,.11],y>0?ss(.012,.0,Math.abs(z-.074-x*x*9))*.35:0)});
  const S=[.06,.28,-.72],kol=sculpt((x,y,z)=>{let d=sm(cap(x,y,z,0,-.004,-.055,.04,.02,-.4,.041,.052),cap(x,y,z,.04,.02,-.4,...S,.052,.068),.05);d+=.0045*Math.sin(z*62+x*30)*Math.sin(y*40+z*25)+.002*Math.sin(z*150+y*60);return Math.max(d,z+.05)},[-.1,-.12,-.82],[.18,.4,-.04],.009,()=>[.012,.02,.07]);
  const man=sculpt((x,y,z)=>Math.max(cap(x,y,z,0,-.003,-.075,0,-.003,-.03,.034,.033),z+.036),[-.05,-.05,-.12],[.05,.05,-.02],.005,()=>[.5,.48,.43]);
  return[g,kol,man]}
export function buildWedding(scene,{floorT}){
  const g=new T.Group();g.visible=false;scene.add(g);const std=o=>new T.MeshStandardMaterial(o),shadow=o=>(o.castShadow=o.receiveShadow=true,o);
  const box=(w,h,d,m,x,y,z)=>{const o=shadow(new T.Mesh(new T.BoxGeometry(w,h,d),m));o.position.set(x,y,z);g.add(o);return o};
  const ft=floorT.clone();ft.repeat.set(9,12);ft.needsUpdate=true;const fl=shadow(new T.Mesh(new T.PlaneGeometry(9,11),std({map:ft,color:0x8a7d72,roughness:.35})));fl.rotation.x=-Math.PI/2;fl.position.set(0,-.012,-6.55);g.add(fl);
  const wall=std({color:0x4b4038,roughness:.9});box(.1,3.2,11,wall,-4.5,1.6,-6.5);box(.1,3.2,11,wall,4.5,1.6,-6.5);box(9,.1,11,std({color:0x1c1815,roughness:1}),0,3.2,-6.5);box(3.9,3.2,.08,wall,-2.42,1.6,-1.08);box(3.9,3.2,.08,wall,2.5,1.6,-1.08);
  // sahne perdesi
  {const p=new T.PlaneGeometry(9,3.2,220,1),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,.09*Math.sin(x*9)+.04*Math.sin(x*23))}p.computeVertexNormals();const c=shadow(new T.Mesh(p,std({color:0x4a0d14,roughness:.75})));c.position.set(0,1.6,-10.8);g.add(c)}
  // renkli ampul dizileri
  const cols=[0xffb648,0xff3b2a,0x3fdc6a,0x4d86ff,0xffd06a],bm=new T.MeshBasicMaterial({color:0xffffff}),im=new T.InstancedMesh(new T.SphereGeometry(.024,12,10),bm,132),M=new T.Matrix4(),K=new T.Color();let n=0;const wire=std({color:0x0a0a0a});
  for(let r=0;r<6;r++){const z=-2-r*1.5,pts=[];for(let i=0;i<22;i++){const t=i/21,x=-4.4+t*8.8,y=3.05-.62*Math.sin(t*Math.PI)*(1+.2*Math.sin(r*2));pts.push(new T.Vector3(x,y+.035,z));im.setMatrixAt(n,M.makeTranslation(x,y,z));im.setColorAt(n,K.set(cols[(i+r)%5]).multiplyScalar(2.6));n++}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.004,5),wire))}im.frustumCulled=false;g.add(im);
  // düğün salonunun beyaz plastik sandalyeleri ve masaları
  const pl=std({color:0xb9b4a8,roughness:.45}),chair=(x,z,ry,tip)=>{const c=new T.Group(),b=(w,h,d,X,Y,Z,rx=0)=>{const o=shadow(new T.Mesh(new T.BoxGeometry(w,h,d),pl));o.position.set(X,Y,Z);o.rotation.x=rx;c.add(o)};b(.44,.035,.42,0,.43,0);for(const s of[-1,1]){b(.035,.43,.035,s*.19,.215,.17,.08);b(.035,.43,.035,s*.19,.215,-.17,-.08);b(.04,.45,.035,s*.2,.66,-.22,-.14);b(.045,.03,.4,s*.235,.64,.0);b(.03,.22,.03,s*.235,.53,.17)}for(let i=0;i<4;i++)b(.045,.36,.02,-.12+i*.08,.65,-.22,-.14);b(.44,.07,.03,0,.86,-.255,-.14);c.position.set(x,tip?.2:0,z);c.rotation.set(0,ry,tip?1.45:0);g.add(c)};
  for(const s of[-1,1])for(let i=0;i<6;i++){chair(s*(3.05+(i%2)*.75),-2.3-i*1.15,s<0?1.2+i*.13:-1.2-i*.17,i===1&&s>0||i===3&&s<0)}
  for(const s of[-1,1])for(const z of[-3.4,-6.4]){const r=new T.LatheGeometry([[0,.75],[.45,.75],[.47,.72],[.5,.3],[.54,.03]].map(p=>new T.Vector2(...p)),64),a=r.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),q=Math.atan2(a.getZ(i),a.getX(i)),k=1+(.75-y)*.09*Math.sin(q*11);a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}r.computeVertexNormals();const t=shadow(new T.Mesh(r,std({color:0xa79e8d,roughness:.9,side:T.DoubleSide})));t.position.set(s*3.4,0,z-.5);g.add(t)}
  {const s=new T.Group();s.position.set(-.27,0,-1.62);g.add(s);const cu=std({color:0x9a5a34,metalness:.95,roughness:.32});const tr=shadow(new T.Mesh(new T.LatheGeometry([[0,0],[.2,0],[.225,.02],[.232,.022],[.228,.026],[.2,.008],[0,.008]].map(p=>new T.Vector2(...p)),56),cu));tr.position.y=.86;s.add(tr);
    const c=shadow(new T.Mesh(new T.CylinderGeometry(.012,.02,.86,12),std({color:0x1a1410,roughness:.6})));c.position.y=.43;s.add(c);const lk=new T.MeshPhysicalMaterial({color:0xb4642a,roughness:.28,clearcoat:1,clearcoatRoughness:.08});let q=5;const r=()=>{q=q*16807%2147483647;return q/2147483647};
    for(let k=0,L=[13,7,3,1];k<4;k++)for(let i=0;i<L[k];i++){const a=i/L[k]*6.283+k,R=[.135,.085,.04,0][k],o=shadow(new T.Mesh(new T.SphereGeometry(.03+r()*.004,20,14),lk));o.position.set(Math.cos(a)*R,.892+k*.042,Math.sin(a)*R);o.scale.y=.86;o.rotation.set(r(),r(),r());s.add(o)}}
  // insanlar modellerden gelir (kur)
  const guests=[],bride=new T.Group();g.add(bride);bride.position.set(0,0,-7.4);
  // ışıklar sahnede hep durur, şiddeti değişir (gölgelendirici yeniden derlenmesin)
  const back=new T.SpotLight(0xff9a50,0,11,.75,.8,1.3);back.position.set(0,3,-10);back.target.position.set(0,.6,-4.5);
  const front=new T.PointLight(0xffa860,0,9,1.5);front.position.set(-1.3,2.45,-3.1);const side=new T.PointLight(0x5fd08a,0,8,1.6);side.position.set(2.8,2.4,-5.6);const jump=new T.PointLight(0xdfe8ff,0,3,1.6);scene.add(back,back.target,front,side,jump);
  let lv=0;const W={g,bride,guests,jump,dance:1,face:false,
    kur(kisi){[-2.42,-1.74,-1.06,1.06,1.74,2.42].forEach((x,i)=>{const k=kisi(i%2?'misafirK':'misafirE'),o=k.o;o.userData={x,z:-4.25+Math.abs(x)*.22,k};o.scale.setScalar(.96+((i*37)%11)*.009);o.rotation.y=Math.PI;g.add(o);guests.push(o)});
      const b=kisi('gelin').o;b.scale.setScalar(.9);b.position.y=.857;bride.add(b)},
    light(v){lv=v},
    reset(){W.dance=1;W.face=false;bride.position.set(0,0,-7.4);bride.rotation.set(0,0,0);jump.intensity=0},
    tick(t,beat){if(!g.visible)return;const fl=lv*(.93+.07*Math.sin(t*31)*Math.sin(t*7.3));bm.color.setScalar(.02+fl);back.intensity=26*fl;front.intensity=10*fl;side.intensity=4.6*fl;
      // halay: kollar kenetli, iki yana bir öne; hepsi aynı anda
      const b=beat*Math.PI,k=W.dance,a=Math.sin(b),sg=Math.max(0,a)*k,sl=Math.max(0,-a)*k;guests.forEach((o,i)=>{const u=o.userData;o.position.set(u.x+Math.sin(b*.5)*.16*k,Math.abs(a)*.045*k,u.z+Math.sin(b*.25)*.12*k);o.rotation.set(0,W.face?-u.x*.16:Math.PI,Math.sin(b*.5)*.05*k);
        const e=-1.75-a*.18*k;u.k.poz({LeftArm:[-.12,0,-.22],RightArm:[-.12,0,.22],LeftForeArm:[e,0,.35],RightForeArm:[e,0,-.35],LeftUpLeg:[-sg*.55,0,0],LeftLeg:[sg*.8,0,0],RightUpLeg:[-sl*.55,0,0],RightLeg:[sl*.8,0,0],Head:[.12*(1-k),0,k?Math.sin(b*.5)*.1:(i%2?.45:-.45)]})});
      bride.rotation.z=Math.sin(t*.9)*.012}};
  return W}
