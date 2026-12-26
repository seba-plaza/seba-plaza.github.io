import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
/* ───────── KİŞİLER: Higgsfield'da üretilen iskeletli modeller. Duruşları burada kemik kemik verilir ───────── */
const YOL={adam:'./model/adam.js',yuru:'./model/yuru.js',misafirE:'./model/misafir-e.js',misafirK:'./model/misafir-k.js',karisi:'./model/karisi.js',ofisE:'./model/ofis-e.js',ofisK:'./model/ofis-k.js',gelin:'./model/gelin.js'};
const G={},ld=new GLTFLoader();
/* dokular <img> ile yüklenir: yayın sayfası blob adresine fetch'i engelleyebilir */
ld.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'img-doku'}});
async function al(k){try{if(k==='yuru'){const t=(await import(YOL.yuru)).default;G.yuru={clip:new T.AnimationClip('yuru',-1,t.map(([n,p,a,v])=>p==='rotation'?new T.QuaternionKeyframeTrack(n+'.quaternion',a,v):new T.VectorKeyframeTrack(n+'.position',a,v)))};return}const b=atob((await import(YOL[k])).default),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  G[k]=await new Promise((r,x)=>ld.parse(u.buffer,'',r,x));G[k].scene.traverse(o=>{if(o.isMesh){const m=o.material;m.roughness=.82;m.metalness=0;if(m.map)m.map.anisotropy=8}})}catch(e){console.error('model',k,e)}}
export const yukle=(list=Object.keys(YOL))=>Promise.all(list.map(al));
const E=new T.Euler(),Q=new T.Quaternion(),A=new T.Quaternion();
export function kisi(k,{katman}={}){const g=G[k];if(!g)return null;const o=clone(g.scene),b={},rest={},P={};o.updateMatrixWorld(true);
  o.traverse(n=>{if(n.isBone||/Hips|Spine|Head|neck|Arm|Hand|Leg|Foot|Shoulder|Toe/.test(n.name)){b[n.name]=n}if(n.isMesh){n.castShadow=n.receiveShadow=true;n.frustumCulled=false}if(katman!=null)n.layers.set(katman)});
  for(const n in b){rest[n]=b[n].quaternion.clone();P[n]=b[n].parent.getWorldQuaternion(new T.Quaternion())}
  const R={o,b,/* açı, modelin kendi eksenlerinde: x öne eğilme, y dönme, z yana */
    poz(p,temiz=true){if(temiz)for(const n in b)b[n].quaternion.copy(rest[n]);for(const n in p)if(b[n]){Q.setFromEuler(E.set(...p[n],'YXZ'));A.copy(P[n]).invert().multiply(Q).multiply(P[n]);b[n].quaternion.premultiply(A)}return R}};return R}
export const klip=k=>G[k]&&(G[k].clip||G[k].animations[0]);
