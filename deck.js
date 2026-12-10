{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C=h=>new THREE.Color(h);
const TH={gold:{g:'#ffcc33',b:'#fffaf0',l:'#231f20',p:'#f6e2a4',t:'#2d6a4f',t2:'#4c9a4a',f:'#4fa34d',f2:'#5cb258',a:'#86c45c',rd:'#eeb310',w:'#ffffff',k:'#cf5f40'},
 night:{g:'#1c1819',b:'#332c2d',l:'#6b5a2c',p:'#4a5347',t:'#24402f',t2:'#2c4d33',f:'#2f6f42',f2:'#377d4b',a:'#202c23',rd:'#3a3233',w:'#7f9c86',k:'#6b3a2d'},
 lawn:{g:'#2d6a4f',b:'#fffaf0',l:'#143526',p:'#e9d9a0',t:'#1b4935',t2:'#2f7a45',f:'#4fa657',f2:'#5fb866',a:'#3f8f5b',rd:'#4b8a6d',w:'#ffffff',k:'#d7674a'},
 paper:{g:'#ffffff',b:'#ffcc33',l:'#231f20',p:'#ffffff',t:'#2d6a4f',t2:'#4c9a4a',f:'#8cc77f',f2:'#9ad08d',a:'#cfe8bd',rd:'#e8e5df',w:'#ffffff',k:'#e2a08c'}};
/* ---------- 3D model ---------- */
const cv=$('gl');let R,ok=true;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){ok=false}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,5,6000);
scene.background=C(TH.gold.g);scene.fog=new THREE.Fog(TH.gold.g,900,2200);
scene.add(new THREE.AmbientLight(0xffffff,.66));
const sun=new THREE.DirectionalLight(0xffffff,.44);sun.position.set(-420,700,330);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-700,right:700,top:700,bottom:-700,near:10,far:2000});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;scene.add(sun);
if(ok){R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(devicePixelRatio,2))}
const M={b:new THREE.MeshLambertMaterial(),p:new THREE.MeshBasicMaterial(),f:new THREE.MeshBasicMaterial(),t:new THREE.MeshLambertMaterial(),t2:new THREE.MeshLambertMaterial(),f2:new THREE.MeshBasicMaterial(),a:new THREE.MeshBasicMaterial(),rd:new THREE.MeshBasicMaterial(),w:new THREE.MeshBasicMaterial(),k:new THREE.MeshBasicMaterial(),l:new THREE.LineBasicMaterial()};
for(const k in M)M[k].color.set(TH.gold[k]);
const sh=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),new THREE.ShadowMaterial({opacity:.3}));sh.rotation.x=-Math.PI/2;sh.position.y=.9;sh.receiveShadow=true;scene.add(sh);
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
function ribbon(segs,w,y,mat){const v=[];for(const[a,b]of segs){let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz)||1;dx*=w/2/L;dz*=w/2/L;
 const q=[[a[0]-dz-dx,a[1]+dx-dz],[a[0]+dz-dx,a[1]-dx-dz],[b[0]+dz+dx,b[1]-dx+dz],[b[0]-dz+dx,b[1]+dx+dz]];
 for(const i of[0,2,1,0,3,2])v.push(q[i][0],y,q[i][1])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));mat.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;return m}
const chain=a=>a.slice(1).map((p,i)=>[a[i],p]);
scene.add(ribbon(MAP.r.flatMap(r=>chain(pairs(r))),9,.5,M.rd));
const N=pairs(MAP.n),adj=N.map(()=>[]),es=[];
for(let i=0;i<MAP.e.length;i+=3){const[a,b,s]=MAP.e.slice(i,i+3),d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);adj[a].push([b,d,s]);adj[b].push([a,d,s]);es.push([N[a],N[b]])}
scene.add(ribbon(es,3,.65,M.p));
const shape=a=>new THREE.Shape(a.map(p=>new THREE.Vector2(p[0],-p[1])));
const flat=(a,y,mat)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(shape(a)),mat);m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m)};
flat(pairs(MAP.u),.12,M.a);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],mid=a=>[a.reduce((q,p)=>q+p[0],0)/a.length,a.reduce((q,p)=>q+p[1],0)/a.length],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let track=[],court=null;
for(const[kind,fl]of MAP.f){let a=pairs(fl);flat(a,.3,M.f);const c=mid(a);
 if(a.length!==4){if(kind==='baseball'){const q=a.map(p=>mix(c,p,.4));flat(q,.38,M.p)}else{const q=a.map(p=>mix(c,p,.9));scene.add(ribbon(chain([...q,q[0]]),1.3,.6,M.w))}continue}
 if(dist(a[0],a[1])<dist(a[1],a[2]))a=[a[1],a[2],a[3],a[0]];const[A,B,Q,D]=a,n=/tennis|ball/.test(kind)&&!/american/.test(kind)?2:10;
 for(let i=0;i<n;i+=2)flat([mix(A,B,i/n),mix(A,B,(i+1)/n),mix(D,Q,(i+1)/n),mix(D,Q,i/n)],.38,M.f2);
 const z=a.map(p=>mix(c,p,.9)),wd=n===2?.6:1.3;scene.add(ribbon([...chain([...z,z[0]]),[mix(z[0],z[1],.5),mix(z[3],z[2],.5)]],wd,.6,M.w));
 if(kind==='tennis'&&(!court||dist(c,[-145,149])<dist(court.c,[-145,149])))court={c,e1:mix(A,D,.5),e2:mix(B,Q,.5),s1:mix(A,B,.5),s2:mix(D,Q,.5)};
 if(kind==='american_football'){const L=dist(A,B)/2,w=dist(A,D)/2+9,u=[(B[0]-A[0])/2/L,(B[1]-A[1])/2/L],v=[-u[1],u[0]],h=L-18;for(let i=0;i<=72;i++){const th=i/72*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),x=cs*w+(cs>=0?h:-h),y=sn*w;track.push([c[0]+u[0]*x+v[0]*y,c[1]+u[1]*x+v[1]*y])}scene.add(ribbon(chain(track),11,.45,M.k))}}
function facade(lit){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=lit?'#000':'#fff';x.fillRect(0,0,128,128);for(let i=0;i<16;i++){x.fillStyle=lit?((i*7+3)%5<3?'#fff':'#000'):'#8f9aa3';x.fillRect((i%4)*32+9,(i>>2)*32+8,14,17)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/28,1/28);t.anisotropy=8;return t}
const wall=facade(0),glow=facade(1),GOLD=C('#ffc12e');
const big=[],hits=[],loose=[],lines=[];
for(const[nm,h,c,fl]of MAP.b){const a=pairs(fl);if(a.length<3)continue;const g=new THREE.ExtrudeGeometry(shape(a),{depth:c?h*1.35:h,bevelEnabled:false});g.rotateX(-Math.PI/2);
 if(c||h>5)lines.push(new THREE.EdgesGeometry(g,30).attributes.position.array);
 if(nm){const P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)*Q.getZ(i)-P.getZ(i)*Q.getX(i),P.getY(i));const mat=[M.b.clone(),M.b.clone()],m=new THREE.Mesh(g,mat);mat[1].map=wall;mat[1].emissiveMap=glow;mat[1].emissive=C('#000');m.castShadow=m.receiveShadow=true;m.userData.c=[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length];m.userData.h=h*1.35;m.userData.n=nm;big.push(m);hits.push(m);scene.add(m)}
 else loose.push(g.toNonIndexed())}
const cat=(arrs)=>{const o=new Float32Array(arrs.reduce((s,a)=>s+a.length,0));let i=0;for(const a of arrs){o.set(a,i);i+=a.length}return new THREE.BufferAttribute(o,3)};
{const g=new THREE.BufferGeometry();g.setAttribute('position',cat(loose.map(x=>x.attributes.position.array)));g.setAttribute('normal',cat(loose.map(x=>x.attributes.normal.array)));const m=new THREE.Mesh(g,M.b);m.castShadow=m.receiveShadow=true;scene.add(m);
 const l=new THREE.BufferGeometry();l.setAttribute('position',cat(lines));scene.add(new THREE.LineSegments(l,M.l))}
/* link buildings to the app's own place list */
const keyOf=new Map();for(const m of big){let best,bd=45;for(const k in MAP.p){const[,n,x,z]=MAP.p[k],d=Math.hypot(x-m.userData.c[0],z-m.userData.c[1]);if(d<bd){bd=d;best=k}}if(best)keyOf.set(m,best)}
const uT={value:0};
/* trees */
{let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,u=pairs(MAP.u),ins=(p,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!=(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r};
 const polys=[...MAP.b.map(b=>pairs(b[3])),...MAP.f.map(f=>pairs(f[1]))],pts=[];
 for(let t=0;t<6000&&pts.length<420;t++){const p=[rnd()*900-460,rnd()*680-320];if(!ins(p,u)||N.some(n=>Math.hypot(n[0]-p[0],n[1]-p[1])<7)||polys.some(P=>ins(p,P)||P.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<9)))continue;pts.push(p)}
 for(const mt of[M.t,M.t2])mt.onBeforeCompile=q=>{q.uniforms.uT=uT;q.vertexShader='uniform float uT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*1.6+instanceMatrix[3].x*.08+instanceMatrix[3].z*.05)*max(position.y+9.,0.)*.055;')};
 const blob=new THREE.IcosahedronGeometry(8.5,1),kinds=[[new THREE.ConeGeometry(5.5,19,7),M.t,10],[blob,M.t2,10]];
 kinds.forEach(([g,mt,y],q)=>{const sub=pts.filter((_,i)=>(i%5<2)==!!q),im=new THREE.InstancedMesh(g,mt,sub.length),m=new THREE.Matrix4();sub.forEach((p,i)=>{const k=(q?.5:.6)+rnd()*.6;m.makeScale(k,k,k).setPosition(p[0],y*k,p[1]);im.setMatrixAt(i,m)});im.castShadow=true;scene.add(im)})}
/* pieces */
const anims=new Set();let busy=0;
const wake=(ms=1500)=>busy=Math.max(busy,performance.now()+ms);
function tween(ms,f,done,delay=0){if(calm){ms=1;delay=0}const a={t0:performance.now()+delay,ms,f,done};anims.add(a);wake(ms+delay+200);return a}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,bounce=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
let props=[],labs=[];
const mesh=(g,c,y)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.y=y;m.castShadow=true;return m};
function put(o,x,z){o.position.set(x,0,z);scene.add(o);props.push(o);wake();return o}
function pin(x,z,c,delay=0,y=0){const g=new THREE.Group();g.add(mesh(new THREE.SphereGeometry(10,24,16),c,32));const k=mesh(new THREE.ConeGeometry(6.5,26,20),c,13);k.rotation.x=Math.PI;g.add(k);put(g,x,z);g.position.y=260;g.visible=false;tween(700,t=>{g.visible=true;g.position.y=y+(1-bounce(t))*240},null,delay);return g}
function pawn(x,z,c,k=1){const g=new THREE.Group(),pf=[[0,0],[9,0],[9,3],[7,5],[4,18],[5.5,20],[0,21]].map(p=>new THREE.Vector2(...p));g.add(mesh(new THREE.LatheGeometry(pf,28),c,0),mesh(new THREE.SphereGeometry(6.5,24,16),c,25));g.scale.set(k,k,k);return put(g,x,z)}
function label(o,html,cls,y=46,tag='div',fn){const el=document.createElement(tag);el.className=cls;el.textContent=html;if(fn)el.onclick=fn;$('labels').append(el);const l={o,el,y};labs.push(l);wake();return l}
function clear(){for(const o of props)scene.remove(o);for(const l of labs)l.el.remove();props=[];labs=[];anims.clear();act=null;rally=null;for(const m of big){m.userData.tint=null}}
const at=k=>[MAP.p[k][2],MAP.p[k][3]],door=k=>N[MAP.p[k][1]];
function route(a,b,avoid){const D=N.map(()=>1e9),from=[],done=new Set();D[a]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<D.length;i++)if(!done.has(i)){const f=D[i]+Math.hypot(N[i][0]-N[b][0],N[i][1]-N[b][1]);if(D[i]<1e9&&f<m){m=f;u=i}}if(u<0)return null;if(u===b)break;done.add(u);for(const[v,w,s]of adj[u]){const c=D[u]+w*(avoid&&s?50:1);if(c<D[v]){D[v]=c;from[v]=u}}}
 const p=[b];while(p[0]!==a)p.unshift(from[p[0]]);return p.map(i=>N[i])}
const len=p=>chain(p).reduce((s,[a,b])=>s+Math.hypot(a[0]-b[0],a[1]-b[1]),0);
const along=(p,d)=>{for(const[a,b]of chain(p)){const L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<=L&&L)return[a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L];d-=L}return p[p.length-1]};
function trail(p,c,w=6){const m=ribbon(chain(p),w,1.6,new THREE.MeshBasicMaterial({color:c,depthTest:false}));m.renderOrder=2;scene.add(m);props.push(m);return m}
/* campus life: walkers on real paths, joggers on the track, a game on the field */
const CR=64,crowd=new THREE.InstancedMesh(new THREE.LatheGeometry([[0,0],[2.6,0],[1.5,5],[0,5.4],[1.9,7.4],[0,9.4]].map(p=>new THREE.Vector2(...p)),10),new THREE.MeshLambertMaterial(),CR),CM=new THREE.Matrix4(),bot=[];
crowd.castShadow=true;crowd.frustumCulled=false;scene.add(crowd);
for(let i=0;i<CR;i++){crowd.setColorAt(i,C(['#231f20','#fffaf0','#d7332a','#2f7fd6','#ffcc33'][i%5]));let a=(i*37)%N.length;while(Math.abs(N[a][0])>330||Math.abs(N[a][1])>300)a=(a+13)%N.length;bot.push({a,b:adj[a][0][0],d:0,ph:i*1.7})}
const trk=len(track);
const ball=mesh(new THREE.SphereGeometry(1.6,12,8),'#e9f542',0);scene.add(ball);
let rally=null;
function life(T,dt){uT.value=T;for(let i=0;i<CR;i++){const o=bot[i];let x,z,y=0;
 if(i<9&&trk){const q=along(track,(T*13*(1+i%3*.12)+i*trk/9)%trk);x=q[0];z=q[1];y=Math.abs(Math.sin(T*7+i))*2}
 else if(i<21){x=-66+Math.sin(T*.5+o.ph*2.1)*30+Math.sin(T*.9+o.ph)*8;z=-26+Math.cos(T*.43+o.ph*1.3)*20;y=Math.abs(Math.sin(T*6+i))*1.6}
 else{o.d+=dt*9;let p=N[o.a],q=N[o.b],L=dist(p,q)||.1;while(o.d>=L){o.d-=L;const was=o.a;o.a=o.b;const nx=adj[o.a].filter(e=>e[0]!==was&&Math.abs(N[e[0]][0])<380&&Math.abs(N[e[0]][1])<340);o.b=nx.length?nx[(i*7+Math.floor(T))%nx.length][0]:was;p=N[o.a];q=N[o.b];L=dist(p,q)||.1}[x,z]=mix(p,q,o.d/L);y=Math.abs(Math.sin(T*5+i))}
 crowd.setMatrixAt(i,CM.makeTranslation(x,y+.6,z))}crowd.instanceMatrix.needsUpdate=true;
 if(court){const u=T*.75%2,f=u<1?u:2-u,q=mix(...(rally||[court.e1,court.e2]),.06+f*.88),k=rally?1.6:1;ball.scale.setScalar(k);ball.position.set(q[0],k*(10+Math.sin(Math.PI*f)*11),q[1])}}
if(court){const l=dist(court.s1,court.s2),nt=new THREE.Mesh(new THREE.BoxGeometry(l,4,.5),new THREE.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.75}));nt.position.set(court.c[0],2.5,court.c[1]);nt.rotation.y=-Math.atan2(court.s2[1]-court.s1[1],court.s2[0]-court.s1[0]);scene.add(nt)}
/* toy people */
const SKIN='#f0c592',cyl=(a,b,h,c,y)=>mesh(new THREE.CylinderGeometry(a,b,h,18),c,y),bx=(w,h,d,c,x,y,z)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),c,y);m.position.x=x;m.position.z=z;return m},sp=(r,c,x,y,z)=>{const m=mesh(new THREE.SphereGeometry(r,20,14),c,y);m.position.x=x;m.position.z=z;return m};
function figure(x,z,o,k=1){const g=new THREE.Group();for(const s of[-1,1]){const l=cyl(1.9,1.9,9,o.leg,4.5);l.position.x=s*2.3;g.add(l,bx(3.6,2,5.4,'#231f20',s*2.3,1,.8),sp(.7,'#231f20',s*1.6,24,4.4))}
 g.add(cyl(4,5,10,o.top,14),sp(4.8,SKIN,0,23.5,0));const hair=mesh(new THREE.SphereGeometry(5.15,20,12,0,7,0,1.45),o.hair,24.2);hair.rotation.x=-.28;g.add(hair);
 const arm=s=>{const a=new THREE.Group();a.position.set(s*5.2,18,0);const c=cyl(1.4,1.4,9,o.top,-4.5);a.add(c,sp(1.8,SKIN,0,-9.5,0));a.rotation.z=s*.25;g.add(a);return a};g.L=arm(-1);g.R=arm(1);g.scale.set(k,k,k);return put(g,x,z)}
function racket(){const g=new THREE.Group(),t=mesh(new THREE.TorusGeometry(3.6,.6,8,24),'#d7332a',-18.5);t.scale.y=1.25;const f=mesh(new THREE.CircleGeometry(3.4,20),'#fffaf0',-18.5);f.material.side=2;f.material.transparent=true;f.material.opacity=.55;f.scale.y=1.25;g.add(cyl(.6,.6,6,'#231f20',-12),t,f);return g}
function band(g,c){const t=mesh(new THREE.TorusGeometry(4.75,.8,8,28),c,25.6);t.rotation.x=1.35;g.add(t)}
function tent(x,z,c){const g=new THREE.Group();for(const a of[-1,1])for(const b of[-1,1]){const q=cyl(.5,.5,14,'#231f20',7);q.position.x=a*7;q.position.z=b*7;g.add(q)}const t=mesh(new THREE.ConeGeometry(12.5,9,4),c,18);t.rotation.y=Math.PI/4;g.add(t,bx(13,5,3,'#fffaf0',0,4,5));return put(g,x,z)}
function grow(o,delay=0,k=1){o.scale.setScalar(.001);tween(500,t=>o.scale.setScalar(Math.max(.001,k*(1-Math.pow(1-t,3)*Math.cos(t*9)))),null,delay);return o}
const ground=MAP.b.map(b=>pairs(b[3]));
function clearSpot(x,z){for(let q=0;q<70;q+=4)for(let a=0;a<12;a++){const p=[x+Math.cos(a*.524+1.57)*q,z+Math.sin(a*.524+1.57)*q];if(!ground.some(P=>P.some((v,i)=>{const w=P[(i+1)%P.length],L2=(w[0]-v[0])**2+(w[1]-v[1])**2||1,t=Math.max(0,Math.min(1,((p[0]-v[0])*(w[0]-v[0])+(p[1]-v[1])*(w[1]-v[1]))/L2));return dist(p,mix(v,w,t))<16})))return p}return[x,z]}
/* ---------- camera ---------- */
const cur={x:0,z:0,r:1500,az:.3,el:.9,sx:0,sy:0},drag={az:0,el:0,zm:1};let go=null,theme='gold',spin=0,nightK=0;
function fly(v,ms=1700){const a={...cur};a.az+=drag.az;a.el+=drag.el;a.r*=drag.zm;drag.az=drag.el=0;drag.zm=1;const b={sx:0,sy:0,...v};if(tall){b.sx=0;b.r*=1.5}if(go)anims.delete(go);go=tween(ms,t=>{const e=ease(t);for(const k in cur)cur[k]=a[k]+(b[k]-a[k])*e;cur.r+=Math.sin(Math.PI*e)*120})}
function paint(to){theme=to;document.body.className=to;const A={g:scene.background.clone()};for(const k in M)A[k]=M[k].color.clone();const T=TH[to];tween(900,t=>{scene.background.copy(A.g).lerp(C(T.g),t);scene.fog.color.copy(scene.background);for(const k in M)M[k].color.copy(A[k]).lerp(C(T[k]),t);for(const m of big){for(const q of m.material)q.color.copy(m.userData.tint?C(m.userData.tint):M.b.color);m.material[1].emissive.copy(GOLD).multiplyScalar(nightK=to==='night'?Math.max(nightK,t):Math.min(nightK,1-t))}})}
const tint=(m,c)=>{m.userData.tint=c;for(const q of m.material)q.color.copy(c?C(c):M.b.color);wake(200)};
let W,H,S,tall=false;
function size(){W=innerWidth;H=innerHeight;tall=W/H<1.15;S=tall?W/900:Math.min(H/900,W/1400);const st=$('stage').style;st.width=W/S+'px';st.height=H/S+'px';st.transform=`scale(${S})`;$('stage').classList.toggle('tall',tall);document.documentElement.style.setProperty('--s',Math.max(S,.5));if(ok)R.setSize(W,H,false);cam.aspect=W/H;wake()}
const v3=new THREE.Vector3();let lastF=0,act=null;
function frame(now){requestAnimationFrame(frame);if(!ok)return;const s=SL[idx],am=!calm&&s&&!s.still&&!document.hidden;if(now>busy&&!spin&&!am)return;if(now>busy&&now-lastF<30)return;const dt=Math.min(.1,(now-lastF)/1000);lastF=now;if(am){life(now/1000,dt);if(act)act(now/1000)}
 for(const a of[...anims]){const t=(performance.now()-a.t0)/a.ms;if(t<0)continue;a.f(Math.min(1,t));if(t>=1){anims.delete(a);a.done&&a.done()}}
 if(spin&&!calm)cur.az+=spin;
 const el=Math.max(.15,Math.min(1.5,cur.el+drag.el)),az=cur.az+drag.az,r=cur.r*drag.zm;
 cam.position.set(cur.x+r*Math.cos(el)*Math.sin(az),r*Math.sin(el),cur.z+r*Math.cos(el)*Math.cos(az));cam.lookAt(cur.x,0,cur.z);
 scene.fog.near=r*1.15;scene.fog.far=r*2.1;
 cam.setViewOffset(W,H,-cur.sx*W,-cur.sy*H,W,H);cam.updateMatrixWorld();
 R.render(scene,cam);
 for(const l of labs){v3.copy(l.o.position);v3.y+=l.y;v3.project(cam);l.el.style.transform=`translate(${(v3.x+1)/2*W}px,${(1-v3.y)/2*H}px) translate(-50%,-100%)`;l.el.style.visibility=v3.z<1&&l.o.visible?'':'hidden'}}
/* ---------- slides ---------- */
let walkAt,walkRun=0,avoid=false,walker,tl,destPin,lastDest;
function walkTo(k,from){if(from===undefined)from=walkAt;const to=MAP.p[k][1];if(to===from)return;const p=route(from,to,avoid);if(!p)return;const id=++walkRun;lastDest=[k,from];
 if(tl)scene.remove(tl);if(destPin)scene.remove(destPin);for(const m of big)tint(m,keyOf.get(m)===k?'#231f20':null);
 tl=trail(p,'#231f20',7);const L=len(p),n=p.length-1,cum=[0];chain(p).forEach(([a,b],i)=>cum.push(cum[i]+Math.hypot(a[0]-b[0],a[1]-b[1])));
 destPin=pin(...p[n],'#d7332a');labs=labs.filter(l=>!l.dest||(l.el.remove(),0));const lb=label(destPin,MAP.p[k][0].replace(/ \(.*| Residence/g,'').replace(' for the Performing Arts',''),'tag k',50);lb.dest=1;
 $('eta').textContent=Math.max(1,Math.round(L/1.4/60))+' min';$('eto').textContent=Math.round(L*3.281/10)*10+' feet on foot';
 tl.geometry.setDrawRange(0,0);tween(Math.min(4200,900+L*5),t=>{if(id!==walkRun)return;const d=L*ease(t),q=along(p,d);walker.position.set(q[0],Math.abs(Math.sin(d/6))*5*(t<1),q[1]);let i=0;while(i<n&&cum[i+1]<=d)i++;tl.geometry.setDrawRange(0,(t<1?i:n)*6)},()=>{if(id===walkRun)walkAt=to})}
$('stairs').onclick=e=>{avoid=!avoid;e.target.classList.toggle('on',avoid);e.target.setAttribute('aria-pressed',avoid);if(lastDest)walkTo(...lastDest)};
/* hub */
const HUB=[['Built','g','#2d6a4f',[['Clubs + quiz','anderson_university_center'],['Events + news','mortvedt_library'],['Leader portal','hinderlie_hall'],['Admin dashboard','hauge_administration'],['3D map','rieke_science_center'],['Event pins','tinglestad_hall']]],
['Improving','k','#231f20',[['Campus Life access','anderson_university_center'],['Verified club data','hauge_administration'],['Skip the stairs','pflueger_hall'],['Moderation','hinderlie_hall'],['Phone app','morken_center']]],
['New','','#ffffff',[['Study partners','mortvedt_library'],['Pickup games','olson_auditorium'],['Resource hub','hong_international_hall'],['Department editors','tinglestad_hall']]],
['Stretch','s','#8d8786',[['AI assistant','morken_center'],['Push notifications','anderson_university_center'],['GIS for Facilities','facilities_management']]]];
$('hubb').innerHTML=HUB.map((h,i)=>`<button data-i="${i}">${h[0]}</button>`).join('');
function hub(i){for(const o of props)scene.remove(o);for(const l of labs)l.el.remove();props=[];labs=[];[...$('hubb').children].forEach((b,j)=>b.classList.toggle('on',i===j));
 HUB.forEach((h,j)=>{if(j>i)return;h[3].forEach((f,q)=>{const[x,z]=at(f[1]),off=j*18-27,o=pin(x+off,z+12,h[2],j===i?q*110:-900,18);if(j===i)label(o,f[0],'tag '+h[1],46)})})}
$('hubb').onclick=e=>{const b=e.target.closest('button');if(b){step=+b.dataset.i;hub(step)}};
/* people */
const PPL=[['Eldar','International student','Find my people. Find my way.',{top:'#2f7fd6',leg:'#231f20',hair:'#231f20'}],
['Daniel','Tennis club president','Fill the courts with new members.',{top:'#ffffff',leg:'#fffaf0',hair:'#6b4226'}],
['Rachel','Campus Life','Keep every club official.',{top:'#ffcc33',leg:'#231f20',hair:'#8a3b1e'}],
['Marcus','I&TS Help Desk','Send every question to the right door.',{top:'#231f20',leg:'#4a4747',hair:'#231f20'}],
['Troll Tyler','Not invited','Fake pins. Spam.',{top:'#d7332a',leg:'#7d1611',hair:'#3fae49'}]];
let pawns=[],spot=[],extras=[];
$('whos').innerHTML=PPL.map((p,i)=>`<button data-i="${i}">${p[0]}</button>`).join('');$('whos').onclick=e=>{const b=e.target.closest('button');if(b)person(+b.dataset.i)};
function drop(){const gone=new Set(extras);for(const o of extras)scene.remove(o);props=props.filter(o=>!gone.has(o));labs=labs.filter(l=>!(gone.has(l.o)||l.dest===0)||(l.el.remove(),0));extras=[];act=null;rally=null}
const ex=o=>(extras.push(o),o);
function cast(){spot=[clearSpot(60,-20),court?mix(court.c,court.e1,2.6):[-136,149],clearSpot(150,90),clearSpot(...door('mortvedt_library')),[-62,-22]];
 pawns=PPL.map((p,i)=>{const[x,z]=spot[i],g=figure(x,z,p[3],1.25);g.userData={x,z};
 if(i===0){const pk=bx(7,9,4,'#e07b2c',0,14.5,-5.5);g.add(pk,bx(5,3,2,'#b85f1c',0,12.5,-8),bx(6,10,4,'#d7332a',11,6,0),bx(.6,7,.6,'#231f20',9,14,0),bx(.6,7,.6,'#231f20',13,14,0),bx(5,.8,.8,'#231f20',11,17.5,0));
  const gl=new THREE.Group();gl.add(sp(5.4,'#2f8fd6',0,0,0));[[2,3,3.2],[-3,1,3.3],[1,-3,3.3],[-2,2,-3.4],[3.6,-1,-2.4]].forEach(q=>gl.add(sp(2.5,'#4fae57',...q)));gl.position.y=40;g.add(gl);g.gl=gl}
 if(i===1){g.R.add(racket());g.R.rotation.set(-1.9,0,.5);band(g,'#ffcc33');g.add(bx(10.2,1.4,.4,'#2d6a4f',0,15,4.9))}
 if(i===2){const m=mesh(new THREE.ConeGeometry(3.4,8,18,1,true),'#d7332a',-12);m.material.side=2;g.R.add(m);g.R.rotation.set(-2,0,.25);const c=bx(6,8,.7,'#fffaf0',0,-9,3.4);g.L.add(c);g.L.rotation.x=-.9}
 if(i===3){const t=mesh(new THREE.TorusGeometry(5.5,.7,8,24,Math.PI),'#8fc9ff',24);g.add(t,sp(1.9,'#8fc9ff',5.2,23.5,0),sp(1.9,'#8fc9ff',-5.2,23.5,0),bx(.5,.5,5,'#8fc9ff',4.4,21.5,3));g.add(bx(26,1.4,9,'#8a5a33',0,11,11),bx(1.5,10,8,'#6e4526',-11,5.5,11),bx(1.5,10,8,'#6e4526',11,5.5,11),bx(9,.6,6,'#c9ced2',0,12,11));const sc=bx(9,6,.5,'#c9ced2',0,15,14);sc.rotation.x=.25;g.add(sc);g.L.rotation.x=g.R.rotation.x=-1}
 if(i===4){for(const q of[-1,1]){const h=mesh(new THREE.ConeGeometry(1.5,5,10),'#231f20',29);h.position.x=q*2.8;h.rotation.z=-q*.35;g.add(h)}g.L.rotation.z=-2.6;g.R.rotation.z=2.6}
 label(g,p[0],'tag who',50,'button',()=>person(i));return g})}
const PV=[{r:225,az:.3,el:.42},{r:270,az:.95,el:.45},{r:250,az:1.05,el:.45},{r:330,az:.3,el:.6},{r:250,az:.25,el:.48}];
function person(i){const run=++walkRun;drop();step=i+1;const p=PPL[i],o=pawns[i],{x,z}=o.userData;pawns.forEach((q,j)=>{q.visible=j===i;q.rotation.set(0,j===i?PV[i].az:.3,0);q.position.set(q.userData.x,0,q.userData.z)});
 $('people').classList.add('met');[...$('whos').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('pw').textContent=p[0];$('pn').textContent=p[1];$('pq').textContent=p[2];fly({x,z,sx:.17,sy:.1,...PV[i]},1300);
 const pt=(dx,dz)=>{const c=Math.cos(PV[i].az),n=Math.sin(PV[i].az);return[x+dx*c+dz*n,z-dx*n+dz*c]},A=[];
 if(i===0){['Hello','Hola','Салам','Hei','你好'].forEach((w,q)=>{const[a,b]=pt([-46,-22,36,58,-62][q],[14,-26,-30,10,-12][q]),f=ex(figure(a,b,{top:['#ffcc33','#2d6a4f','#d7332a','#fffaf0','#8fc9ff'][q],leg:'#231f20',hair:['#6b4226','#231f20','#c98b2b','#231f20','#8a3b1e'][q]},.95));grow(f,1200+q*260,.95);tween(1,()=>{},()=>{if(run===walkRun)label(f,w,'tag',32)},1300+q*260);A.push(f)});
  act=T=>{o.gl.rotation.y=T*1.2;o.gl.position.y=40+Math.sin(T*2)*1.5;o.R.rotation.z=2.5+Math.sin(T*7)*.35;A.forEach((f,q)=>{f.R.rotation.z=2.3+Math.sin(T*6+q)*.4})}}
 if(i===1){const q=court?mix(court.c,court.e2,2.6):pt(0,-50),f=ex(figure(...q,{top:'#2d6a4f',leg:'#fffaf0',hair:'#231f20'},1.1));f.R.add(racket());f.R.rotation.x=-1.6;f.lookAt(x,0,z);o.lookAt(q[0],0,q[1]);rally=[[x,z],q];
  const lab=label(o,'Tennis club: 0 new','tag y',74);lab.dest=0;extras.push(new THREE.Object3D());const num=[];for(let m=0;m<8;m++){const[a,b]=pt(-34+m*1.5-(m%4)*11-12,-4-(m>3?16:0)+(m%4)*3),e=ex(figure(a,b,{top:['#ffcc33','#fffaf0','#2f7fd6','#d7332a'][m%4],leg:'#231f20',hair:['#231f20','#6b4226','#c98b2b'][m%3]},.75));grow(e,1500+m*420,.75);num.push(e);tween(1,()=>{},()=>{if(run===walkRun)lab.el.textContent='Tennis club: '+(m+1)+' new'},1700+m*420)}
  act=T=>{const u=T*.75%2;o.R.rotation.x=-1.6-Math.exp(-40*Math.min(u,2-u)**2)*1.3;f.R.rotation.x=-1.6-Math.exp(-40*(u-1)**2)*1.3;num.forEach((e,q)=>{e.position.y=Math.abs(Math.sin(T*5+q))*3;e.R.rotation.z=2.4})}}
 if(i===2){[[-44,-12],[-30,26],[46,-18],[48,24]].forEach((d,q)=>{const e=ex(tent(...pt(...d),['#2d6a4f','#ffcc33','#231f20','#d7332a'][q]));grow(e,1100+q*320);tween(1,()=>{},()=>{if(run===walkRun)label(e,q===3?'Not a club':'Approved','tag '+(q===3?'k':'y'),28)},1500+q*320);if(q===3)tween(700,t=>{e.position.y=-t*t*40},()=>{e.visible=false},4200)});act=T=>{o.R.rotation.x=-2+Math.sin(T*5)*.12}}
 if(i===3){[['Wi-Fi?',-58,34],['Printer?',-64,-16],['Password?',52,38]].forEach(([w,a,b],q)=>{const[c,d]=pt(a,b),e=ex(figure(c,d,{top:['#ffcc33','#d7332a','#2d6a4f'][q],leg:'#231f20',hair:'#6b4226'},.95));grow(e,1000+q*200,.95);tween(1,()=>{},()=>{if(run!==walkRun)return;const l=label(e,w,'tag',32),to=[door('hauge_administration'),door('anderson_university_center'),door('xavier_hall')][q],s=e.position.clone();tween(3200,t=>{if(run!==walkRun)return;const v=mix([s.x,s.z],to,ease(t));e.position.set(v[0],Math.abs(Math.sin(t*40))*3,v[1]);if(t>.12)l.el.textContent='On it'},null,1500+q*500)},1200+q*200)});act=T=>{o.L.rotation.x=-1+Math.sin(T*11)*.14;o.R.rotation.x=-1+Math.cos(T*12)*.14}}
 if(i===4){const ps=[[-44,10],[-30,-26],[26,-32],[46,4],[-18,30],[34,30]].map((d,q)=>ex(pin(...pt(...d),'#d7332a',900+q*130)));tween(1,()=>{},()=>{if(run===walkRun)ps.slice(0,3).forEach((e,q)=>label(e,['FREE iPHONE','Party (fake)','Click me!!'][q],'tag',44))},1900);
  act=T=>{o.L.rotation.z=-2.6+Math.sin(T*9)*.3;o.R.rotation.z=2.6-Math.sin(T*9)*.3};
  tween(1,()=>{},()=>{if(run!==walkRun)return;$('pq').textContent='Blocked: PLU login, reports, moderation.';ps.forEach(e=>tween(350,t=>e.scale.setScalar(Math.max(.001,1-t))));labs=labs.filter(l=>!ps.includes(l.o)||(l.el.remove(),0));tween(1400,t=>{o.position.set(x+t*150,t*t*340,z-t*60);o.rotation.z=-t*11},()=>{o.visible=false})},4200)}}
/* stories */
const ST=[['C4','Quiz matches','As a new student, I want ranked club matches from a quiz so I know where to start.'],['M2','Walking directions','As a student, I want walking directions across campus so I don’t get lost.'],['L2','Events on the map','As a club leader, I want to post events that show up on the map so students find us.'],['P2','Drop a pin','As a student, I want to drop a pin when something is happening so others can join.'],['S3','Join a study group','As a student, I want to request to join a study group for my course.'],['G3','RSVP to a game','As a student, I want to RSVP to a pickup game and see how many are in.'],['K3','Know who to ask','As a student or staff member, I want to see who to contact on every help article.'],['D2','Approve leaders','As Campus Life staff, I want to approve club leaders so only real officers edit clubs.']];
$('tks').innerHTML=ST.map((s,i)=>`<button class="tk ${i<4?'o':'n'}" data-i="${i}"><i>${s[0]}</i>${s[1]}</button>`).join('');
$('tks').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('tks').children].forEach(x=>x.classList.toggle('on',x===b));$('full').textContent=ST[b.dataset.i][2]};
/* game */
let mine=false,over=false,gpin;
function game(){$('spots').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<7?'f':i===7&&mine?'me':''}"></i>`).join('');$('rsvp').textContent=over?'Game over':mine?'You’re in. Tap to cancel':'I’m in';$('rsvp').classList.toggle('on',mine);$('gt').textContent=over?'Off the map':'Pickup basketball';for(const l of labs)l.el.textContent=(mine?8:7)+' of 10 going'}
function rsvp(){if(over)return;mine=!mine;$('c1').className='ok';if(!mine)$('c0').className='ok';game();tween(500,t=>gpin.position.y=Math.sin(Math.PI*t)*26)}
function expire(){if(over)return;over=true;mine=false;$('c2').className='ok';game();labs.forEach(l=>l.el.remove());labs=[];tween(800,t=>gpin.scale.setScalar(Math.max(.001,1-t)))}
$('rsvp').onclick=rsvp;$('expire').onclick=expire;
/* sketches */
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{$('zoom').hidden=false;const i=$('zoom').firstChild;i.src=b.dataset.z;i.alt=b.firstChild.alt});
$('zoom').onclick=()=>$('zoom').hidden=true;
/* architecture */
const AR=[['Your phone','React PWA',['Clubs, quiz, events','3D campus map','A* directions','Games + resources']],['Firebase','',['Sign-in','Firestore + rules','File storage','Hosting']],['Cloud Functions','',['AI assistant','Scheduled jobs','Push alerts','LLM + map tiles']]];
$('cols').innerHTML=AR.map((c,i)=>`<div><h3>${c[0]}</h3>${c[2].map((n,j)=>`<div class="nd ${i>1?'x':''}" id="n${i}${j}">${n}</div>`).join('')}</div>`).join('');
const FL={fg:[['03','Fill in the form'],['10','Signed in with @plu.edu?'],['11','Rules check, then saved'],['01','Live on everyone’s map'],['21','Cleans itself up after']],fa:[['03','“How do I get on Wi-Fi?”'],['20','Names and emails hidden'],['11','Find PLU sources'],['23','Answer only from those'],['03','Answer, with citations']]};
let flowT=0;
function flow(k){clearTimeout(flowT);$('fg').classList.toggle('on',k==='fg');$('fa').classList.toggle('on',k==='fa');document.querySelectorAll('.nd').forEach(n=>n.classList.remove('hit'));$('wire').innerHTML='';$('say').textContent='';if(!k)return;
 const box=id=>{let e=$('n'+id),x=0,y=0,w=e.offsetWidth,h=e.offsetHeight;while(e&&e.id!=='arch'){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x,y,w,h}};let i=0;
 (function hop(){const f=FL[k];if(i>=f.length)return;document.querySelectorAll('.nd').forEach(n=>n.classList.remove('hit'));$('n'+f[i][0]).classList.add('hit');$('say').textContent=f[i][1];
  if(i){const a=box(f[i-1][0]),b=box(f[i][0]);let d;if(Math.abs(a.x-b.x)<9){const x=a.x+a.w,y1=a.y+a.h/2,y2=b.y+b.h/2;d=`M${x} ${y1}C${x+46} ${y1} ${x+46} ${y2} ${x} ${y2}`}else{const r=b.x>a.x,x1=r?a.x+a.w:a.x,x2=r?b.x:b.x+b.w,y1=a.y+a.h/2,y2=b.y+b.h/2,m=(x1+x2)/2;d=`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`}
   $('wire').insertAdjacentHTML('beforeend',`<path d="${d}" fill="none" stroke="#ffcc33" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`);if(!calm)$('wire').lastChild.animate([{strokeDashoffset:1},{strokeDashoffset:0}],500)}
  i++;flowT=setTimeout(hop,1500)})()}
$('fg').onclick=()=>{step=1;flow('fg')};$('fa').onclick=()=>{step=2;flow('fa')};
/* roadmap */
const SP=['Fix roles','Map fixes + study partners','v1 rollout + usability test','Pickup games + knowledge base','Resource hub','MVP v2 release','AI prototype','Hardening + testing','Handover'],SK=['columbia_center','tinglestad_hall','pflueger_hall','anderson_university_center','mortvedt_library','hauge_administration','stuen_hall','rieke_science_center','morken_center'];
$('rail').innerHTML='<b style="grid-column:1/4">Fall</b><b style="grid-column:5/11">Spring, from Feb 8</b><span class="ln"></span><em style="grid-column:4">J-Term</em>'+SP.map((_,i)=>`<button data-i="${i}" style="grid-column:${i<3?i+1:i+2}">${i+1}</button>`).join('');
let rp,stopD,sprint=0,rtl,nums=[];
function toSprint(i,ms=2200){const a=stopD[sprint],b=stopD[i];sprint=i;$('sp').textContent=SP[i];[...$('rail').querySelectorAll('button')].forEach((x,j)=>x.classList.toggle('on',j<=i));nums.forEach((l,j)=>l.el.classList.toggle('done',j<=i));const id=++walkRun;
 tween(ms,t=>{if(id!==walkRun)return;const d=a+(b-a)*ease(t),q=along(rp,d);walker.position.set(q[0],t<1?Math.abs(Math.sin(d/8))*5:0,q[1])})}
$('rail').onclick=e=>{const b=e.target.closest('button');if(b)toSprint(+b.dataset.i)};
/* flyers */
const paths=es.map(([a,b])=>`M${a}L${b}`).join('');
const PP=[['<div class="big">Inbox</div><hr>FW: FW: Club fair!!<hr>Re: which room?',0],['<div class="big">OPEN MIC</div>Tonight!<br>(whichever night you found this)',0,'#ffcc33'],['<div style="background:linear-gradient(135deg,#d7332a,#ffcc33);height:150px"></div><p style="font-size:24px;margin-top:10px">See story for details. Story expired.</p>',0],
[`<svg viewBox="-460 -320 920 660" width="100%" height="190"><path d="${paths}" stroke="#888" stroke-width="7" fill="none"/></svg><div style="font-size:24px">Campus map (please recycle)</div>`,1],['<div class="big" style="color:#1769ff">No walking route found</div><hr>Try a nearby street',1],
['<div class="big">Help articles</div><hr>Did you mean: something else?',2],['<div class="big" style="color:#fff">Try the other office &#8594;</div>',2,'#2d6a4f']];
$('paps').innerHTML=PP.map(p=>`<div class="pap" style="background:${p[2]||'#fff'}">${p[0]}</div>`).join('');
const paps=[...document.querySelectorAll('.pap')],mess=[[-470,-30,-9],[-130,-120,6],[190,-20,-4],[440,-140,8],[-310,150,5],[60,190,-7],[420,170,4]];
function setPap(i,x,y,r){paps[i].style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}deg)`;paps[i].dataset.p=[x,y,r]}
function lay(sorted){$('problem').classList.toggle('sorted',sorted);const w=W/S,cnt=[0,0,0];paps.forEach((_,i)=>{if(sorted){const c=PP[i][1],n=cnt[c]++;setPap(i,(c-1)*w/3+(n-.8)*26,-70+n*88,[-4,3,-2][n])}else{const m=mess[i];setPap(i,m[0]*(tall?.6:w/1600),m[1]*(tall?1.5:1)+70,m[2])}})}
paps.forEach((el,i)=>{let s;el.onpointerdown=e=>{s=[e.clientX,e.clientY,...el.dataset.p.split(',').map(Number)];el.setPointerCapture(e.pointerId);el.classList.add('drag');el.parentNode.append(el)};el.onpointermove=e=>{if(s)setPap(i,s[2]+(e.clientX-s[0])/S,s[3]+(e.clientY-s[1])/S,s[4])};el.onpointerup=el.onpointercancel=()=>{s=null;el.classList.remove('drag')}});
const V={x:-20,z:-10,r:1010,az:.28,el:.66};
const SL=[
{id:'cover',th:'gold',v:{x:20,z:-20,r:1000,az:.5,el:.52,sx:.2},spin:.0006,in(){['anderson_university_center','rieke_science_center','olson_auditorium','mortvedt_library','tinglestad_hall'].forEach((k,i)=>pin(...door(k),['#d7332a','#231f20'][i%2],900+i*160))},n:'Lute Club Finder is a campus engagement and resource hub for PLU. This is a model of our campus, built from real building footprints and our app’s own walking paths. Drag to look around.'},
{id:'problem',th:'night',v:{...V,el:.9},steps:1,in(){lay(false)},step(i){lay(i>0)},n:'You can drag the papers. Press next to sort them. Clubs and events live in emails, flyers, Instagram and an outdated web page. The campus map is paper only, and Google Maps misses campus paths and entrances. Help articles are hard to search and people don’t know which office to contact. New and transfer students feel this most, and engagement is tied to retention.'},
{id:'built',th:'gold',v:{x:60,z:-40,r:1300,az:-.3,el:.8},steps:1,in(){$('lapi').src='map-desktop.jpg'},step(i){$('lapi').src=i?'home.jpg':'map-desktop.jpg'},n:'Press next to switch the laptop to the home page. 55+ clubs with search, filters and pages. Five-question matching quiz with ranked results. 3D campus map with walking directions and event pins. Also built: events and news, leader portal, admin dashboard.'},
{id:'walk',th:'gold',v:{...V,r:960,sx:.1,sy:.04},in(){walkAt=MAP.p.harstad_hall[1];tl=destPin=null;walker=pawn(...N[walkAt],'#ffffff',1.15);tween(1,()=>{},()=>walkTo('rieke_science_center'),1700)},pick(m){const k=keyOf.get(m);if(k)walkTo(k)},hov:m=>keyOf.has(m),n:'This is real: the same A* search and the same hand-traced path network the app uses, running in the browser. Let someone in the room pick a building. Avoid stairs reroutes around steps where there is another way.'},
{id:'hub',th:'gold',v:{...V,r:1000,sx:.06,sy:.07},steps:3,in(){hub(0)},step:hub,n:'Built: club discovery and quiz, events and announcements, leader portal, admin dashboard, 3D map and directions, events map pins. Improving: Campus Life admin access, club data verified with Campus Life, routing accuracy and avoiding stairs, moderation and pin expiry, the mobile PWA. New: study partner finder, pickup games, resource hub (knowledge base), department editor role. Stretch: AI chat assistant (RAG), push notifications, GIS layer for Facilities and I&TS.'},
{id:'people',th:'lawn',v:{x:20,z:-20,r:930,az:.28,el:.72,sx:.08,sy:.05},steps:5,in(){$('people').classList.remove('met');[...$('whos').children].forEach(b=>b.classList.remove('on'));cast()},step(i){if(i)person(i-1);else{walkRun++;drop();$('people').classList.remove('met');[...$('whos').children].forEach(b=>b.classList.remove('on'));pawns.forEach(o=>{o.visible=true;o.position.set(o.userData.x,0,o.userData.z);o.rotation.set(0,.3,0)});fly(this.v)}},n:'Click a person or press next. Primary: Eldar, international student: find people, events tonight, a study group, and the way around campus. Secondary: Daniel, tennis club president: recruit members and see if outreach works. Rachel, Campus Life: manages the official club list and moderates posts. Marcus, I&TS Help Desk: routing throughout campus. Negative persona: Troll Tyler, fake pins and spam; stopped by PLU-only sign-in, reports, a moderation queue and auto-expiry. Give Tyler four seconds.'},
{id:'stories',still:1,th:'paper',v:{x:0,z:60,r:1500,az:-.2,el:1.1},in(){},n:'Click any ticket for the full story. Green is built and kept stable; gold is new this year. 70+ stories are in the design doc, each with measurable acceptance criteria. G3 is the one we play next.'},
{id:'game',th:'gold',v:{x:-185,z:75,r:470,az:.5,el:.6,sx:-.04},steps:3,in(){mine=over=false;['c0','c1','c2'].forEach(c=>$(c).className='');gpin=pin(-197,69,'#d7332a',600,22);label(gpin,'','tag k',50);for(const m of big)if(/Olson/.test(m.userData.n))tint(m,'#231f20');game()},step(i,back){if(!back)[,rsvp,rsvp,expire][i]()},n:'Story G3: as a student, I want to RSVP to a pickup game and see how many are in. Tap I’m in, then cancel, then skip to 8:00; or press next three times. One RSVP per user is enforced by security rules, not just the button. The count uses a Firestore real-time listener. A scheduled Cloud Function expires the game. Built in sprint 4, tested with 20+ users. This card is a demo.'},
{id:'sketch',still:1,th:'paper',v:{x:0,z:0,r:1500,az:.4,el:1.1},n:'Click a sketch to enlarge it. Study partners: post a group by course; the owner approves join requests. Pickup games: post a game, RSVP, and it appears on the map. Resource hub: search help articles; each lists the responsible office.'},
{id:'arch',still:1,th:'night',v:{x:0,z:0,r:1500,az:-.4,el:.95},steps:2,in(){flow()},out(){flow()},step(i){flow([null,'fg','fa'][i])},n:'Press next for each flow. React 19, TypeScript, Tailwind, MapLibre GL. Firebase: Google sign-in for @plu.edu only; five roles checked on every read and write; Cloud Storage for logos and images; Hosting on a global CDN. Dashed is new this year: RAG chat, scheduled jobs that expire pins, posts and games, push notifications (stretch). The assistant is a stretch goal: if it finds no source it says to contact the I&TS Help Desk.'},
{id:'road',th:'gold',v:{...V,x:0,r:960,sx:.03,sy:-.01},steps:3,in(){rp=[];stopD=[0];SK.slice(1).forEach((k,i)=>{const p=route(MAP.p[SK[i]][1],MAP.p[k][1]);rp.push(...(i?p.slice(1):p));stopD.push(len(rp))});trail(rp,'#231f20',5);nums=SK.map((k,i)=>{const o=new THREE.Object3D(),p=along(rp,stopD[i]);put(o,...p);return label(o,i===5?'MVP':i+1,'num',30)});walker=pawn(...rp[0],'#d7332a',1.3);sprint=0;toSprint(0,1)},step(i){toSprint([0,2,5,8][i],2600)},n:'Two-week sprints. Next walks to the end of fall, then the MVP, then handover; or click a number. Fall: S1 fixing roles, S2 map fixes and study partners, S3 v1 rollout, join flow and usability test. Spring from Feb 8: S4 pickup games and knowledge base, S5 resource hub, S6 MVP v2 release, S7 AI assistant prototype, S8 hardening and testing, S9 final test and handover. Job: campus map, routing, events map, Campus Life roles and security rules, push. Eldar: study partners, pickup games, resource hub UI and content. Together: AI assistant, GIS groundwork, testing, usability sessions with 20+ users each release.'},
{id:'ask',th:'night',v:{x:20,z:-10,r:900,az:.2,el:.5,sy:.12},spin:.0008,in(){},pick(m,p){if(p)pin(p.x,p.z,['#ffcc33','#fff8e4','#d7332a'][props.length%3])},hov:()=>true,n:'Click anywhere on campus to drop pins while people think of questions.'}];
let idx=-1,step=0;
function show(i,end){if(i<0||i>=SL.length)return;const old=SL[idx];if(old&&old.out)old.out();walkRun++;clear();go=null;idx=i;step=0;const s=SL[i];
 document.querySelectorAll('.sl').forEach(e=>e.classList.toggle('on',e.id===s.id));paint(s.th);fly(s.v);spin=0;tween(1,()=>{},()=>{if(idx===i)spin=s.spin||0},1800);if(s.in)s.in();
 $('ct').textContent=i+1+' / '+SL.length;$('notes').textContent=s.n;$('zoom').hidden=true;if(i||location.hash)try{history.replaceState(null,'','#'+s.id)}catch(e){}}
function next(){const s=SL[idx];if(step<(s.steps||0)){step++;s.step(step)}else show(idx+1)}
function prev(){const s=SL[idx];if(step>0&&s.id!=='game'){step--;s.step(step,true)}else show(step>0?idx:idx-1)}
const full=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})};
const notes=()=>$('notes').hidden=!$('notes').hidden;
$('bx').onclick=next;$('bp').onclick=prev;$('bn').onclick=notes;$('bf').onclick=full;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(!$('zoom').hidden&&['Escape',' ','Enter','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();$('zoom').hidden=true;return}
 if(e.key===' '&&e.target.closest&&e.target.closest('button'))return;const k=e.key;
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(k)){e.preventDefault();next()}else if(['ArrowLeft','ArrowUp','PageUp'].includes(k)){e.preventDefault();prev()}else if(k==='Home')show(0);else if(k==='End')show(SL.length-1);else if(k==='n'||k==='N')notes();else if(k==='f'||k==='F')full()});
document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>b.id!=='zoom'&&b.blur()));
/* look around and pick */
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let dn=null;
function aim(e){ray.setFromCamera(new THREE.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),cam);const h=ray.intersectObjects(hits)[0],p=new THREE.Vector3();return[h&&h.object,ray.ray.intersectPlane(plane,p)]}
cv.onpointerdown=e=>{dn=[e.clientX,e.clientY,drag.az,drag.el,0];cv.setPointerCapture(e.pointerId)};
let hv=null;
cv.onpointermove=e=>{if(dn){const dx=e.clientX-dn[0],dy=e.clientY-dn[1];if(Math.hypot(dx,dy)>6)dn[4]=1;if(dn[4]){drag.az=dn[2]-dx*.005;drag.el=dn[3]+dy*.004;wake(300)}}else if(ok){const s=SL[idx];let m=null,y=false;if(s.hov){m=aim(e)[0];y=s.id==='ask'||m&&s.hov(m)}cv.classList.toggle('hot',!!y);if(s.id==='walk'&&m!==hv){if(hv&&hv.userData.tint==='#e6a800')tint(hv,null);hv=m&&keyOf.has(m)&&!m.userData.tint?m:null;if(hv)tint(hv,'#e6a800')}}};
cv.onpointerup=e=>{if(dn&&!dn[4]&&ok){const s=SL[idx];if(s.pick){const[m,p]=aim(e);if(s.id==='ask'||m)s.pick(m,p)}}dn=null};cv.onpointercancel=()=>dn=null;
cv.onwheel=e=>{e.preventDefault();drag.zm=Math.max(.4,Math.min(1.5,drag.zm*(1+e.deltaY*.001)));wake(300)};cv.addEventListener('wheel',()=>{}, {passive:false});
addEventListener('resize',()=>{size();if(SL[idx].id==='problem')lay(step>0)});
addEventListener('hashchange',()=>{const i=SL.findIndex(s=>s.id===location.hash.slice(1));if(i>=0&&i!==idx)show(i)});
size();show(Math.max(0,SL.findIndex(s=>s.id===location.hash.slice(1))));requestAnimationFrame(frame);
if(!ok)document.body.style.background='var(--gold)';
window.deck={next,show,big:()=>big.length};
}
