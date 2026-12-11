{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C=h=>new THREE.Color(h);
const L=h=>new THREE.Color(h).convertSRGBToLinear();
const DAY={g:'#efeae0',s:'#fff3e0',si:.75,h:.5,t:'#ffffff'},TH={gold:DAY,paper:DAY,lawn:DAY,night:{g:'#10151f',s:'#8fa5dc',si:.16,h:.1,t:'#3a4354'}};
/* ---------- 3D model ---------- */
const cv=$('gl');let R,ok=true;const small=Math.min(screen.width,screen.height)<700;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:!small,alpha:true})}catch(e){ok=false}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;document.body.classList.add('nogl')});cv.addEventListener('webglcontextrestored',()=>location.reload());
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,12,6000);
scene.fog=new THREE.Fog(TH.gold.g,900,2200);
const hemi=new THREE.HemisphereLight(0xdfeaff,0x8d8a6a,.36);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:4096,small?1024:4096);sun.shadow.bias=-.0006;sun.shadow.normalBias=.5;const sunD=new THREE.Vector3(420,700,420);scene.add(sun,sun.target);
if(ok){R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));R.outputEncoding=THREE.sRGBEncoding}
const lam=o=>new THREE.MeshLambertMaterial(o);
const photo=src=>{const i=new Image(),t=new THREE.Texture(i);i.onload=()=>{t.needsUpdate=true;wake(400)};t.encoding=THREE.sRGBEncoding;t.anisotropy=ok?R.capabilities.getMaxAnisotropy():1;i.src=src;return t};
const PH=new THREE.MeshBasicMaterial({map:photo(window.AERIAL_SRC||'aerial.jpg?v=4')});
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
function ribbon(segs,w,y,mat){const v=[];for(const[a,b]of segs){let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz)||1;dx*=w/2/L;dz*=w/2/L;
 const q=[[a[0]-dz-dx,a[1]+dx-dz],[a[0]+dz-dx,a[1]-dx-dz],[b[0]+dz+dx,b[1]-dx+dz],[b[0]-dz+dx,b[1]+dx+dz]];
 for(const i of[0,2,1,0,3,2])v.push(q[i][0],y,q[i][1])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(v.filter((_,i)=>i%3!==1),2));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.frustumCulled=false;return m}
const chain=a=>a.slice(1).map((p,i)=>[a[i],p]);
const N=pairs(MAP.n),adj=N.map(()=>[]),es=[];
for(let i=0;i<MAP.e.length;i+=3){const[a,b,s]=MAP.e.slice(i,i+3),d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);adj[a].push([b,d,s]);adj[b].push([a,d,s]);es.push([N[a],N[b]])}
const shape=a=>new THREE.Shape(a.map(p=>new THREE.Vector2(p[0],-p[1])));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],mid=a=>[a.reduce((q,p)=>q+p[0],0)/a.length,a.reduce((q,p)=>q+p[1],0)/a.length],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* ground: the campus only, as a slab on a plain background */
const CAMPUS=pairs(MAP.o),inside=(x,z)=>{let r=false;CAMPUS.forEach(([a,b],i)=>{const[c,d]=CAMPUS[(i||CAMPUS.length)-1];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r});return r},shown=es.filter(([a,b])=>inside(...a)&&inside(...b)),
skin=g=>{const P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,(P.getX(i)+640)/1280,1-(P.getZ(i)+448)/896);return g};
{const g=new THREE.ExtrudeGeometry(shape(CAMPUS),{depth:14,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(skin(g),[PH,lam({color:L('#7d7261')})]);m.position.y=-14;m.castShadow=true;scene.add(m);
 const t=new THREE.Mesh(new THREE.ShapeGeometry(shape(CAMPUS)).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.26}));t.position.y=.4;t.receiveShadow=true;scene.add(t);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.ShadowMaterial({opacity:.16}));f.rotation.x=-Math.PI/2;f.position.y=-14.5;f.receiveShadow=true;scene.add(f)}
const WALL=['#b98f7a','#c4a78f','#cfc3b2'];
const big=[],hits=[],loose=[],roofs=[],HW=lam({color:L('#c4beb2')}),WC=['#d8d2c4','#bfc4c4','#c9b79c','#aeb9bd','#cfc9bd','#b7a58d'];
const paintG=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=L(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
/* detailed buildings from the Blender campus model (campus3d.js): one mesh per building */
const M3=window.CAMPUS3D,SKIP=new Set(M3?M3.skip:[]);
if(M3){const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,pos=new Int16Array(raw(M3.pos)),mt=new Uint8Array(raw(M3.mat));let o=0;
 for(const[n,c]of M3.b){const P=new Float32Array(c*9),K=new Float32Array(c*9);for(let i=0;i<c;i++){const k=M3.col[mt[o+i]];for(let j=0;j<9;j++){P[i*9+j]=pos[(o+i)*9+j]/50;K[i*9+j]=k[j%3]}}o+=c;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));g.computeVertexNormals();g.computeBoundingBox();
  const B=g.boundingBox,m=new THREE.Mesh(g,lam({vertexColors:true,side:THREE.DoubleSide}));m.material.color.setScalar(1.2);m.castShadow=m.receiveShadow=true;m.userData={c:[(B.min.x+B.max.x)/2,(B.min.z+B.max.z)/2],h:B.max.y,n,m3:1};scene.add(m);if(n){big.push(m);hits.push(m)}}}
MAP.b.forEach(([nm,h,c,fl],id)=>{const a=pairs(fl);if(a.length<3||SKIP.has(id)||!inside(...mid(a)))return;const hh=c?h*1.2:h*.9,g=new THREE.ExtrudeGeometry(shape(a),{depth:hh,bevelEnabled:false});g.rotateX(-Math.PI/2);
 const P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++)if(Math.abs(Q.getY(i))>.5) U.setXY(i,(P.getX(i)+640)/1280,1-(P.getZ(i)+448)/896);
 if(nm){const mat=[new THREE.MeshBasicMaterial({map:PH.map,color:PH.color}),lam({color:L(WALL[id%3])})];mat[1].userData.c=WALL[id%3];const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.userData={c:mid(a),h:hh,n:nm};big.push(m);hits.push(m);scene.add(m);
  return}
 const m=new THREE.Mesh(g,[PH,HW]);m.castShadow=m.receiveShadow=true;m.frustumCulled=true;scene.add(m);
});
const cat=(arrs)=>{const o=new Float32Array(arrs.reduce((s,a)=>s+a.length,0));let i=0;for(const a of arrs){o.set(a,i);i+=a.length}return new THREE.BufferAttribute(o,3)};
/* link buildings to the app's own place list */
const keyOf=new Map();for(const m of big){let best,bd=45;for(const k in MAP.p){const[,n,x,z]=MAP.p[k],d=Math.hypot(x-m.userData.c[0],z-m.userData.c[1]);if(d<bd){bd=d;best=k}}if(best)keyOf.set(m,best)}
/* pieces */
const anims=new Set();let busy=0;
const wake=(ms=1500)=>busy=Math.max(busy,performance.now()+ms);
function tween(ms,f,done,delay=0){if(calm){ms=1;delay=0}const a={t0:performance.now()+delay,ms,f,done};anims.add(a);wake(ms+delay+200);return a}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,bounce=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
let props=[],labs=[];
const mesh=(g,c,y)=>{const m=new THREE.Mesh(g,lam({color:L(c)}));m.position.y=y;m.castShadow=m.receiveShadow=true;return m};
function put(o,x,z){o.position.set(x,0,z);scene.add(o);props.push(o);wake();return o}
function pin(x,z,c,delay=0,y=0){const g=put(new THREE.Object3D(),x,z);g.position.y=y;g.mk=label(g,'','mk',0);g.mk.el.style.background=c;return g}
function label(o,html,cls,y=46,tag='div',fn){const el=document.createElement(tag);el.className=cls;el.textContent=html;if(fn)el.onclick=fn;$('labels').append(el);const l={o,el,y};labs.push(l);wake();return l}
function clear(){for(const o of props)scene.remove(o);for(const l of labs)l.el.remove();props=[];labs=[];anims.clear();for(const m of big)tint(m,null)}
const at=k=>[MAP.p[k][2],MAP.p[k][3]],door=k=>N[MAP.p[k][1]];
function route(a,b,avoid){const D=N.map(()=>1e9),from=[],done=new Set();D[a]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<D.length;i++)if(!done.has(i)){const f=D[i]+Math.hypot(N[i][0]-N[b][0],N[i][1]-N[b][1]);if(D[i]<1e9&&f<m){m=f;u=i}}if(u<0)return null;if(u===b)break;done.add(u);for(const[v,w,s]of adj[u]){const c=D[u]+w*(avoid&&s?50:1);if(c<D[v]){D[v]=c;from[v]=u}}}
 const p=[b];while(p[0]!==a)p.unshift(from[p[0]]);return p.map(i=>N[i])}
const len=p=>chain(p).reduce((s,[a,b])=>s+Math.hypot(a[0]-b[0],a[1]-b[1]),0);
const along=(p,d)=>{for(const[a,b]of chain(p)){const L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<=L&&L)return[a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L];d-=L}return p[p.length-1]};
function trail(p,c,w=6){const m=ribbon(chain(p),w,1.6,new THREE.MeshBasicMaterial({color:L(c),depthTest:false}));m.renderOrder=2;scene.add(m);props.push(m);return m}
/* ---------- camera ---------- */
const cur={x:0,z:0,r:1500,az:.3,el:.9,sx:0,sy:0},drag={az:0,el:0,zm:1};let go=null,theme='gold',spin=0,nightK=0;
function fly(v,ms=1500){const a={...cur};a.az+=drag.az;a.el+=drag.el;a.r*=drag.zm;drag.az=drag.el=0;drag.zm=1;const b={sx:0,sy:0,...v};if(tall){b.sx=0;b.r*=1.5}if(go)anims.delete(go);go=tween(ms,t=>{const e=ease(t);for(const k in cur)cur[k]=a[k]+(b[k]-a[k])*e;})}
function paint(to){const T=TH[to],A={g:scene.fog.color.clone(),s:sun.color.clone(),i:sun.intensity,h:hemi.intensity,t:PH.color.clone()};theme=to;document.body.className=to+(ok?'':' nogl');tween(800,t=>{scene.fog.color.copy(A.g).lerp(C(T.g),t);sun.color.copy(A.s).lerp(C(T.s),t);sun.intensity=A.i+(T.si-A.i)*t;hemi.intensity=A.h+(T.h-A.h)*t;PH.color.copy(A.t).lerp(L(T.t),t);for(const m of big)if(!m.userData.m3&&!m.userData.tint)m.material[0].color.copy(PH.color)})}
const tint=(m,c)=>{m.userData.tint=c;if(m.userData.m3){m.material.vertexColors=!c;m.material.needsUpdate=true;c?m.material.color.copy(L(c)):m.material.color.setScalar(1.2);wake(200);return}m.material[0].map=c?null:PH.map;m.material[0].needsUpdate=true;m.material[0].color.copy(c?L(c):PH.color);m.material[1].color.copy(L(c||m.material[1].userData.c));wake(200)};
let W,H,S,tall=false,shown3d=false;
function size(){W=innerWidth;H=innerHeight;tall=W/H<1.15;S=tall?W/900:Math.min(H/900,W/1400);const st=$('stage').style;st.width=W/S+'px';st.height=H/S+'px';st.transform=`scale(${S})`;$('stage').classList.toggle('tall',tall);document.documentElement.style.setProperty('--s',Math.max(S,.5));if(ok)R.setSize(W,H,false);cam.aspect=W/H;wake()}
const v3=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);if(!ok)return;if(now>busy)return;
 for(const a of[...anims]){const t=(performance.now()-a.t0)/a.ms;if(t<0)continue;a.f(Math.min(1,t));if(t>=1){anims.delete(a);a.done&&a.done()}}
 const el=Math.max(.3,Math.min(1.5,cur.el+drag.el)),az=cur.az+drag.az,r=cur.r*drag.zm;
 cam.position.set(cur.x+r*Math.cos(el)*Math.sin(az),r*Math.sin(el),cur.z+r*Math.cos(el)*Math.cos(az));cam.lookAt(cur.x,0,cur.z);
 scene.fog.near=Math.max(260,r*1.2);scene.fog.far=Math.max(1000,r*2.3);const q=Math.max(80,Math.min(720,r*.95)),sc=sun.shadow.camera;sun.target.position.set(cur.x,0,cur.z);sun.position.copy(sunD).normalize().multiplyScalar(900).add(sun.target.position);if(Math.abs(sc.right-q)>.5){Object.assign(sc,{left:-q,right:q,top:q,bottom:-q,near:10,far:2200});sc.updateProjectionMatrix()}
 cam.setViewOffset(W,H,-cur.sx*W,-cur.sy*H,W,H);cam.updateMatrixWorld();
 if(SL[idx]&&SL[idx].id==='logo'&&shown3d)return;shown3d=true;
 R.render(scene,cam);
 for(const l of labs){v3.copy(l.o.position);v3.y+=l.y;v3.project(cam);l.el.style.transform=`translate(${(v3.x+1)/2*W}px,${(1-v3.y)/2*H}px) translate(-50%,-100%)`;l.el.style.visibility=v3.z<1&&l.o.visible?'':'hidden'}}
/* ---------- slides ---------- */
let walkRun=0,walker;
/* hub */
const HUB=[['Built',['Clubs + quiz','Events + news','Leader portal','Admin dashboard','3D map','Event pins']],['Improving',['Campus Life access','Verified club data','Skip the stairs','Moderation','Phone app']],['New',['Study partners','Pickup games','Resource hub','Department editors']],['Stretch',['AI assistant','Push notifications','GIS for Facilities']]];
$('hubb').innerHTML=HUB.map((h,i)=>`<div><button data-i="${i}">${h[0]}</button><ul>${h[1].map(f=>`<li>${f}</li>`).join('')}</ul></div>`).join('');
function hub(i){[...$('hubb').children].forEach((d,j)=>{d.classList.toggle('on',i===j);d.firstChild.setAttribute('aria-expanded',i===j)})}
$('hubb').onclick=e=>{const b=e.target.closest('button');if(b){step=+b.dataset.i;hub(step)}};
/* people */
const PPL=[
{n:'Eldar',k:'International student',q:'Find my people. Find my way.',at:'hong_international_hall',pl:'Hong Hall',v:{r:480,az:.2,el:.62},go:['olson_auditorium','mortvedt_library'],
 c:'<h3>Tonight near you</h3><div class="li"><b>6:00</b><span>Pickup basketball<small>Olson</small></span></div><div class="li"><b>7:00</b><span>CSCI 270 study group<small>Mortvedt Library</small></span></div><div class="li"><b>8:00</b><span>International club social<small>AUC</small></span></div>'},
{n:'Daniel',k:'Tennis club president',q:'Fill the courts with new members.',xz:[-136,150],pl:'Tennis courts',v:{r:280,az:.15,el:.6},
 c:'<h3>Tennis club members</h3><div class="bars">'+[['Sep',9],['Oct',13],['Nov',16],['Dec',24]].map(b=>`<div><b>${b[1]}</b><i style="height:${b[1]*8}px"></i>${b[0]}</div>`).join('')+'</div><div class="li"><b>+8</b><span>after posting open practice on the map</span></div>'},
{n:'Rachel',k:'Campus Life',q:'Keep every club official.',at:'anderson_university_center',pl:'Anderson University Center',v:{r:300,az:.5,el:.52},
 c:'<h3>Waiting for approval</h3>'+['Tennis club','Chess club','Film club'].map(x=>`<div class="li"><span>${x}<small>New president</small></span><button class="ok">Approve</button></div>`).join('')},
{n:'Marcus',k:'I&TS Help Desk',q:'Send every question to the right office.',at:'mortvedt_library',pl:'Mortvedt Library',v:{r:500,az:.2,el:.62},go:['hauge_administration','anderson_university_center','harstad_hall'],
 c:'<h3>Where it goes</h3>'+[['Wi-Fi won’t connect','Help Desk'],['Locked out of my room','Residential Life'],['I need a transcript','Registrar']].map(x=>`<div class="li"><span>${x[0]}<small>${x[1]}</small></span></div>`).join('')},
{n:'Troll Tyler',k:'Who we keep out',q:'Fake pins. Spam.',at:'foss_field',xz:[-66,-26],pl:'Fake pin: FREE iPHONE',bad:1,v:{r:340,az:.2,el:.58},
 c:'<h3>Four ways we stop it</h3>'+['PLU sign-in only','Anyone can report','Campus Life reviews','Pins expire'].map(x=>`<div class="li"><x-c></x-c><span>${x}</span></div>`).join('')}];
$('whos').innerHTML=PPL.map((p,i)=>`<button data-i="${i}">${p.n}</button>`).join('');$('whos').onclick=e=>{const b=e.target.closest('button');if(b)person(+b.dataset.i)};
$('pc').onclick=e=>{if(e.target.className==='ok'){e.target.textContent='Approved';e.target.className='ok on'}};
const where=p=>p.xz||at(p.at);
function drop(){for(const o of props)scene.remove(o);for(const l of labs)l.el.remove();props=[];labs=[];for(const m of big)if(m.userData.tint)tint(m,null)}
function cast(){drop();$('people').classList.remove('met');[...$('whos').children].forEach(b=>b.classList.remove('on'));PPL.forEach((p,i)=>{const o=put(new THREE.Object3D(),...where(p));o.position.y=14;label(o,p.n,'tag who up0',0,'button',()=>person(i))})}
function person(i){drop();step=i+1;const p=PPL[i],[x,z]=where(p);$('people').classList.add('met');[...$('whos').children].forEach((b,j)=>b.classList.toggle('on',i===j));
 $('pw').textContent=p.n;$('pn').textContent=p.k;$('pq').textContent=p.q;$('pc').innerHTML=p.c+(i<3?'<small class="smp">Sample data</small>':'');
 for(const k of p.go||[]){const t=route(MAP.p[p.at][1],MAP.p[k][1]);trail(t,'#1d1a1b',6);trail(t,'#ffcc33',3.4);pin(...t[t.length-1],'#231f20')}
 const o=put(new THREE.Object3D(),x,z);o.position.y=p.xz?1:14;const mk=label(o,'','mk',0);mk.el.style.background=p.bad?'#d7332a':'#ffcc33';label(o,p.pl,'tag up '+(p.bad?'':'k'),0);
 fly({x,z,sx:.02,sy:0,...p.v})}
/* stories */
const ST=[['C4','Quiz matches','As a new student, I want ranked club matches from a quiz so I know where to start.'],['M2','Walking directions','As a student, I want walking directions across campus so I don’t get lost.'],['L2','Events on the map','As a club leader, I want to post events that show up on the map so students find us.'],['P2','Drop a pin','As a student, I want to drop a pin when something is happening so others can join.'],['S3','Join a study group','As a student, I want to request to join a study group for my course.'],['G3','RSVP to a game','As a student, I want to RSVP to a pickup game and see how many are in.'],['K3','Know who to ask','As a student or staff member, I want to see who to contact on every help article.'],['D2','Approve leaders','As Campus Life staff, I want to approve club leaders so only real officers edit clubs.']];
$('tks').innerHTML=ST.map((s,i)=>`<button class="tk ${i<4?'o':'n'}" data-i="${i}"><i>${s[0]}</i>${s[1]}</button>`).join('');
$('tks').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('tks').children].forEach(x=>x.classList.toggle('on',x===b));$('full').textContent=ST[b.dataset.i][2]};
/* game */
let mine=false,over=false,gpin;
function game(){$('spots').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<7?'f':i===7&&mine?'me':''}"></i>`).join('');$('rsvp').textContent=over?'Game over':mine?'You’re in. Tap to cancel':'I’m in';$('rsvp').classList.toggle('on',mine);$('gt').textContent=over?'Off the map':'Pickup basketball';for(const l of labs)if(l!==gpin.mk)l.el.textContent=(mine?8:7)+' of 10 going'}
function rsvp(){if(over)return;mine=!mine;$('c1').className='ok';if(!mine)$('c0').className='ok';game()}
function expire(){if(over)return;over=true;mine=false;$('c2').className='ok';game();labs.forEach(l=>l.el.remove());labs=[];tween(800,t=>gpin.scale.setScalar(Math.max(.001,1-t)))}
$('rsvp').onclick=rsvp;$('expire').onclick=expire;
/* sketches */
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{$('zoom').hidden=false;const i=$('zoom').firstChild;i.src=b.dataset.z;i.alt=b.firstChild.alt});
$('zoom').onclick=()=>$('zoom').hidden=true;
/* architecture */
const AR=[['Browser','',['React + TypeScript','Query cache','A* router','MapLibre 3D map']],['Firebase','',['Google sign-in','Security rules','Firestore database','File storage']],['Coming next','',['AI assistant','Scheduled jobs','Push alerts']]];
$('cols').innerHTML=AR.map((c,i)=>`<div><h3>${c[0]}</h3>${c[2].map((n,j)=>`<div class="nd ${i>1?'x':''}" id="n${i}${j}">${n}</div>`).join('')}</div>`).join('');
const FL={fr:[['00','Pick a building'],['02','Route found on the phone, no server'],['03','Drawn on the map']],fg:[['00','Fill in the form'],['10','Who are you?'],['11','Are you allowed?'],['12','Saved as a document'],['01','Refreshed every 30 seconds'],['03','On everyone’s map']],fa:[['00','“How do I get on Wi-Fi?”'],['20','Strip names and emails'],['12','Find matching articles'],['20','Write from those only'],['00','Answer, with sources']]};
let flowT=0;
function flow(k){clearTimeout(flowT);$('fr').classList.toggle('on',k==='fr');$('fg').classList.toggle('on',k==='fg');$('fa').classList.toggle('on',k==='fa');document.querySelectorAll('.nd').forEach(n=>n.classList.remove('hit'));$('wire').innerHTML='';$('say').textContent='';if(!k)return;
 const box=id=>{let e=$('n'+id),x=0,y=0,w=e.offsetWidth,h=e.offsetHeight;while(e&&e.id!=='arch'){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x,y,w,h}};let i=0;
 (function hop(){const f=FL[k];if(i>=f.length)return;document.querySelectorAll('.nd').forEach(n=>n.classList.remove('hit'));$('n'+f[i][0]).classList.add('hit');$('say').textContent=f[i][1];
  if(i){const a=box(f[i-1][0]),b=box(f[i][0]);let d;if(Math.abs(a.x-b.x)<9){const x=a.x+a.w,y1=a.y+a.h/2,y2=b.y+b.h/2;d=`M${x} ${y1}C${x+46} ${y1} ${x+46} ${y2} ${x} ${y2}`}else{const r=b.x>a.x,x1=r?a.x+a.w:a.x,x2=r?b.x:b.x+b.w,y1=a.y+a.h/2,y2=b.y+b.h/2,m=(x1+x2)/2;d=`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`}
   $('wire').insertAdjacentHTML('beforeend',`<path d="${d}" fill="none" stroke="#ffcc33" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`);if(!calm)$('wire').lastChild.animate([{strokeDashoffset:1},{strokeDashoffset:0}],500)}
  i++;flowT=setTimeout(hop,1500)})()}
$('fr').onclick=()=>{step=1;flow('fr')};$('fg').onclick=()=>{step=2;flow('fg')};$('fa').onclick=()=>{step=3;flow('fa')};
/* A* : same search as the app's pluCampusGraph.ts, recording the order points are checked */
function search(a,b,avoid,hint=1){const D=N.map(()=>1e9),from=[],done=new Set();D[a]=0;for(;;){let u=-1,m=1e9;for(let i=0;i<N.length;i++)if(!done.has(i)&&D[i]<1e9){const f=D[i]+hint*dist(N[i],N[b]);if(f<m){m=f;u=i}}if(u<0)return null;done.add(u);if(u===b)break;for(const[v,w,s]of adj[u]){const c=D[u]+w*(avoid&&s?50:1);if(c<D[v]){D[v]=c;from[v]=u}}}
 const p=[b];while(p[0]!==a)p.unshift(from[p[0]]);return{path:p.map(i=>N[i]),seen:[...done].slice(1).map(u=>[N[from[u]],N[u]]),n:done.size}}
let starRun=0;
function star(k){const id=++starRun;for(const o of props)scene.remove(o);for(const l of labs)l.el.remove();props=[];labs=[];
 const A=MAP.p.rieke_science_center,B=MAP.p.wang_center,r=search(A[1],B[1]),line=(g,c,w,y)=>{const m=ribbon(g,w,1.6,new THREE.MeshBasicMaterial({color:L(c),depthTest:false}));m.renderOrder=y;put(m,0,0);return m},say=(b,t)=>{$('sb').textContent=b;$('st').textContent=t};
 [[A,'Rieke','k'],[B,'Wang Center','k']].forEach(([q,t])=>{const p=N[q[1]],o=pin(p[0],p[1],'#ffcc33');label(o,t,'tag k up',0)});
 line(shown,'#ffffff',1.6,1);
 if(!k)return say(N.length+' points','Campus paths, traced by hand and saved as GeoJSON');
 const m=line(r.seen,'#4da3ff',6,2);
 if(k===1){const f=$('st');say('1 checked','Try the smallest f first');tween(2600,t=>{if(id!==starRun)return;const n=Math.max(1,Math.round(r.n*t));m.geometry.setDrawRange(0,(n-1)*6);$('sb').textContent=n+' checked';if(t>=1)f.textContent='Without h it would be '+search(A[1],B[1],0,0).n});return}
 const go=(q,c)=>{line(chain(q),'#1d1a1b',11,3);line(chain(q),c,6,4)},min=q=>Math.round(len(q)/1.4/60)+' min';
 if(k===2){go(r.path,'#ffcc33');return say(min(r.path),Math.round(len(r.path))+' m, the shortest way')}
 const q=search(A[1],B[1],1).path;scene.remove(m);go(r.path,'#9b9690');go(q,'#ffcc33');say(min(q),'Avoiding stairs: they count as 50 times longer')}
/* system sketch: [group, x, y, w, title, small text, explanation] */
const ND={who:['ui',0,160,140,'PLU','everyone','Students, club leaders and admins open it in any browser.'],
router:['ui',215,45,200,'React Router','pages','React Router swaps pages without reloading.'],react:['ui',435,45,200,'React 19','screens','React builds every screen, in TypeScript.'],tw:['ui',655,45,200,'Tailwind 4','styling','Tailwind holds the PLU look.'],
forms:['ui',215,160,200,'Zod forms','check input','React Hook Form and Zod catch mistakes before anything is sent.'],quiz:['ui',435,160,200,'Quiz matcher','ranks clubs','Our own scoring code. It runs in the browser.'],charts:['ui',655,160,200,'Recharts','analytics','Recharts draws the leader and admin charts.'],
query:['db',215,285,640,'TanStack Query','keeps a copy of the data, so screens load fast','One place for all shared data. Pins refresh every 30 seconds.'],
geo:['map',215,425,200,'GPS','where you are','The browser shares your location, if you say yes.'],astar:['map',435,425,200,'A* router','campus paths','Finds the shortest walk on our own path map.'],map:['map',655,425,200,'MapLibre GL','3D map','Draws campus, pins and routes in 3D.'],
auth:['db',1065,45,390,'Firebase Auth','Google, @plu.edu only','Proves who you are.'],rules:['db',1065,142,390,'Security rules','who can read and write','Checks every request on Google’s servers.'],fs:['db',1065,239,230,'Firestore','clubs, events, pins','Our database. Each club or pin is one document.'],pics:['db',1309,239,146,'Storage','images','Club, event and news pictures.'],
tiles:['map',1065,395,390,'Map tiles','OpenFreeMap + Esri satellite','Free map drawings and satellite photos.'],osrm:['map',1065,483,390,'OSRM','street directions','The backup router, when you start off campus.'],
ts:['ship',215,606,200,'TypeScript','our code','Catches type errors before we ship.'],vite:['ship',435,606,200,'Vite 7','builds it','Packs the code, and the offline app.'],nl:['ship',655,606,200,'Netlify','hosts it','Serves the finished files over HTTPS.'],
next:['next',1040,606,440,'Coming next','AI assistant, push alerts, scheduled jobs','Planned: Cloud Functions, with no server to run ourselves.']},
FR=[['app',190,0,690,560,'Browser app'],['',1040,0,440,335,'Firebase'],['',1040,352,440,208,'Map services']],
WR=[['who','react','M140 198H190'],['router','react','M415 83H435'],['tw','react','M655 83H635'],['react','forms','M500 121C500 145 315 130 315 160'],['react','quiz','M535 121V160'],['react','charts','M570 121C570 145 755 130 755 160'],
['forms','query','M315 236V285','save',346,268],['query','quiz','M535 285V236','read',566,268],['query','charts','M755 285V236','read',786,268],
['query','map','M755 361V425','pins',786,400],['geo','astar','M415 463H435'],['astar','map','M635 463H655'],
['react','auth','M880 83H1065','sign in',960,70],['auth','rules','M1260 121V142'],['rules','fs','M1180 218V239'],['rules','pics','M1382 218V239'],['query','rules','M855 323C960 323 950 180 1065 180','read + write',960,160],
['map','tiles','M855 445C960 445 960 433 1065 433','map images',960,420],['astar','osrm','M535 501C535 548 860 521 1065 521','off campus',960,508],
['ts','vite','M415 644H435'],['vite','nl','M635 644H655'],['nl','react','M755 606V560','HTTPS',800,590]],
LY=[null,['ui','What people see'],['db','Where the data lives'],['map','How the map works'],['ship','How it gets online']];
$('sysv').innerHTML='<defs><filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter><marker id="hd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>'+
 FR.map(f=>`<rect class="fr" filter="url(#wob)" x="${f[1]}" y="${f[2]}" width="${f[3]}" height="${f[4]}" rx="18"/><text class="ft" x="${f[1]+24}" y="${f[2]+31}">${f[5]}</text>`).join('')+
 WR.map(w=>`<g class="wr" data-a="${w[0]}" data-b="${w[1]}"><path d="${w[2]}" marker-end="url(#hd)"/>${w[3]?`<text x="${w[4]}" y="${w[5]}" text-anchor="middle">${w[3]}</text>`:''}</g>`).join('')+
 Object.entries(ND).map(([k,n])=>`<g class="bx ${n[0]}" data-k="${k}" tabindex="0" role="button"><rect filter="url(#wob)" x="${n[1]}" y="${n[2]}" width="${n[3]}" height="76" rx="12"/><text x="${n[1]+n[3]/2}" y="${n[2]+34}" text-anchor="middle"><tspan class="t1">${n[4]}</tspan><tspan class="t2" x="${n[1]+n[3]/2}" dy="26">${n[5]}</tspan></text></g>`).join('');
function lit(on,text,both){const v=$('sysv');v.classList.toggle('dim',!!on);v.querySelectorAll('.bx').forEach(g=>g.classList.toggle('hi',!!on&&on.has(g.dataset.k)));v.querySelectorAll('.wr').forEach(g=>g.classList.toggle('hi',!!on&&both(g.dataset.a,g.dataset.b)));$('sysc').textContent=text}
function layer(i){const l=LY[i];if(!l)return lit(null,'Click any part');const on=new Set(Object.keys(ND).filter(k=>ND[k][0]===l[0]));lit(on,l[1],(a,b)=>on.has(a)&&on.has(b)||l[0]==='ship'&&a==='nl')}
function part(k){const on=new Set([k]);for(const w of WR){if(w[0]===k)on.add(w[1]);if(w[1]===k)on.add(w[0])}lit(on,ND[k][6],(a,b)=>a===k||b===k)}
$('sysv').onclick=e=>{const g=e.target.closest('.bx');g?part(g.dataset.k):layer(0)};
$('sysv').onkeydown=e=>{const g=e.target.closest('.bx');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();part(g.dataset.k)}};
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
const V={x:10,z:-40,r:760,az:.2,el:.58};
const MID=mix(door('rieke_science_center'),door('wang_center'),.5);
const SL=[
{id:'cover',th:'gold',v:{x:60,z:-60,r:640,az:.3,el:.52,sx:.22},in(){['anderson_university_center','rieke_science_center','olson_auditorium','mortvedt_library','tinglestad_hall'].forEach((k,i)=>pin(...door(k),['#d7332a','#231f20'][i%2],900+i*160))},n:'Lute Club Finder is a campus engagement and resource hub for PLU. This is an aerial photo of our campus with 3D models of the real buildings, made in Blender, and our app’s own walking paths. Drag to look around.'},
{id:'problem',th:'night',v:{...V},steps:1,in(){lay(false)},step(i){lay(i>0)},n:'You can drag the papers. Press next to sort them. Clubs and events live in emails, flyers, Instagram and an outdated web page. The campus map is paper only, and Google Maps misses campus paths and entrances. Help articles are hard to search and people don’t know which office to contact. New and transfer students feel this most, and engagement is tied to retention.'},
{id:'built',th:'gold',v:{x:60,z:-40,r:800,az:-.2,el:.6},steps:1,in(){$('lapi').src='map-desktop.jpg?v=3'},step(i){$('lapi').src=i?'home.jpg':'map-desktop.jpg?v=3'},n:'Press next to switch the laptop to the home page. 55+ clubs with search, filters and pages. Five-question matching quiz with ranked results. 3D campus map with walking directions and event pins. Also built: events and news, leader portal, admin dashboard.'},
{id:'hub',th:'gold',v:{...V,r:780,sx:.14,sy:.04},steps:3,in(){hub(0)},step:hub,n:'Built: club discovery and quiz, events and announcements, leader portal, admin dashboard, 3D map and directions, events map pins. Improving: Campus Life admin access, club data verified with Campus Life, routing accuracy and avoiding stairs, moderation and pin expiry, the mobile PWA. New: study partner finder, pickup games, resource hub (knowledge base), department editor role. Stretch: AI chat assistant (RAG), push notifications, GIS layer for Facilities and I&TS.'},
{id:'people',th:'lawn',v:{x:-20,z:-20,r:820,az:.2,el:.62,sx:.02,sy:.06},steps:5,in(){cast()},step(i){if(i)person(i-1);else{cast();fly(this.v)}},n:'Click a name or press next. Primary: Eldar, international student: find people, events tonight, a study group, and the way around campus. Secondary: Daniel, tennis club president: recruit members and see if outreach works. Rachel, Campus Life: manages the official club list and moderates posts. Marcus, I&TS Help Desk: routing throughout campus. Negative persona: Troll Tyler, fake pins and spam; stopped by PLU-only sign-in, reports, a moderation queue and auto-expiry. Cards show sample data.'},
{id:'stories',th:'paper',v:{x:40,z:-60,r:720,az:.12,el:.55},in(){},n:'Click any ticket for the full story. Green is built and kept stable; gold is new this year. 70+ stories are in the design doc, each with measurable acceptance criteria. G3 is the one we play next.'},
{id:'game',th:'gold',v:{x:-185,z:75,r:380,az:.35,el:.58,sx:-.04},steps:3,in(){mine=over=false;['c0','c1','c2'].forEach(c=>$(c).className='');gpin=pin(-197,69,'#d7332a',600,22);label(gpin,'','tag k up',0);gpin.mk.el.textContent='';for(const m of big)if(/Olson/.test(m.userData.n))tint(m,'#ffcc33');game()},step(i,back){if(!back)[,rsvp,rsvp,expire][i]()},n:'Story G3: as a student, I want to RSVP to a pickup game and see how many are in. Tap I’m in, then cancel, then skip to 8:00; or press next three times. One RSVP per user is enforced by security rules, not just the button. The count uses a Firestore real-time listener. A scheduled Cloud Function expires the game. Built in sprint 4, tested with 20+ users. This card is a demo.'},
{id:'sketch',th:'paper',v:{x:0,z:0,r:1500,az:.4,el:1.1},n:'Click a sketch to enlarge it. Study partners: post a group by course; the owner approves join requests. Pickup games: post a game, RSVP, and it appears on the map. Resource hub: search help articles; each lists the responsible office.'},
{id:'arch',th:'night',v:{x:0,z:0,r:1500,az:-.4,el:.95},steps:3,in(){flow()},out(){flow()},step(i){flow([null,'fr','fg','fa'][i])},n:'Press next for each flow. There is no server of our own: the React 19 and TypeScript app talks straight to Firebase, so the security rules are our backend. Find my way: if you start off campus, the app falls back to the public OSRM street router. Post a pin: the client checks the plu.edu address, then the rules check it again. TanStack Query caches pins and refetches every 30 seconds. Dashed is planned: Cloud Functions for scheduled clean-up, push alerts (stretch), and the RAG assistant (stretch).'},
{id:'system',th:'paper',v:{x:0,z:0,r:1500,az:-.4,el:.95},steps:4,in(){layer(0)},step:layer,n:'Press next to light up one layer at a time, or click any box to see what it connects to. What people see: React 19 in TypeScript, with React Router and Tailwind. Data: TanStack Query asks Firebase and keeps a copy. Firebase Auth proves who you are; the security rules check every request; Firestore stores it. There is no server of our own. Map: MapLibre draws, A* routes on campus, OSRM covers street routes when you start off campus. Online: TypeScript is built by Vite into static files plus a service worker, and Netlify hosts them. Coming next is planned work, not built.'},
{id:'astar',th:'gold',v:{x:MID[0]+55,z:MID[1],r:520,az:.2,el:.85,sx:.14,sy:.06},steps:3,in(){star(0)},out(){starRun++},step:star,n:'From pluCampusGraph.ts. 1: lines in a GeoJSON file become a graph; points closer than 1.5 m merge, and each door joins its nearest path. 2: A* always expands the point with the smallest f = g + h. g is metres walked so far; h is the straight-line distance left. A straight line is never longer than the real walk, so h never overestimates and the route is the shortest. Blue is every point this search really checked. With h = 0 this is Dijkstra, which checks more. 3: the route, at 1.4 m/s. For a building with several doors, the app runs A* to each door and keeps the best. 4: avoiding stairs multiplies the cost of stair edges by 50, so they are used only if there is no other way. The open set is a linear scan; a heap would be the next upgrade, but the graph is small.'},
{id:'ask',th:'night',v:{x:0,z:-20,r:720,az:.2,el:.55,sy:.1},in(){},pick(m,p){if(p&&inside(p.x,p.z))pin(p.x,p.z,['#ffcc33','#fff8e4','#d7332a'][props.length%3])},hov:()=>true,n:'Click anywhere on campus to drop pins while people think of questions.'}];
if(window.LOGO)SL.unshift(window.LOGO);
let idx=-1,step=0;
function show(i,end){if(i<0||i>=SL.length)return;const old=SL[idx];if(old&&old.out)old.out();walkRun++;clear();go=null;idx=i;step=0;const s=SL[i];
 document.querySelectorAll('.sl').forEach(e=>e.classList.toggle('on',e.id===s.id));paint(s.th);fly(s.v);if(s.in)s.in();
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
cv.onpointermove=e=>{if(dn){const dx=e.clientX-dn[0],dy=e.clientY-dn[1];if(Math.hypot(dx,dy)>6)dn[4]=1;if(dn[4]){drag.az=dn[2]-dx*.005;drag.el=dn[3]+dy*.004;wake(300)}}else if(ok){const s=SL[idx];let m=null,y=false;if(s.hov){m=aim(e)[0];y=s.id==='ask'||m&&s.hov(m)}cv.classList.toggle('hot',!!y)}};
cv.onpointerup=e=>{if(dn&&!dn[4]&&ok){const s=SL[idx];if(s.pick){const[m,p]=aim(e);if(s.id==='ask'||m)s.pick(m,p)}}dn=null};cv.onpointercancel=()=>dn=null;
cv.onwheel=e=>{e.preventDefault();drag.zm=Math.max(.4,Math.min(1.5,drag.zm*(1+e.deltaY*.001)));wake(300)};cv.addEventListener('wheel',()=>{}, {passive:false});
addEventListener('resize',()=>{size();if(SL[idx].id==='problem')lay(step>0)});
addEventListener('hashchange',()=>{const i=SL.findIndex(s=>s.id===location.hash.slice(1));if(i>=0&&i!==idx)show(i)});
document.querySelectorAll('#built h2,#hub h2,#people h2,#stories h2,#game h2,#astar h2').forEach(h=>h.innerHTML='<span class="pl">'+h.innerHTML+'</span>');
size();show(Math.max(0,SL.findIndex(s=>s.id===location.hash.slice(1))));requestAnimationFrame(frame);

window.deck={next,show,big:()=>big.length};
}
