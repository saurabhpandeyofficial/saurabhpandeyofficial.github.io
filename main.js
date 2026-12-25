import * as T from './three170.js';
const $=q=>document.querySelector(q),V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),S=(a,b,x)=>{const p=cl((x-a)/(b-a));return p*p*(3-2*p)},mix=(a,b,p)=>a+(b-a)*p,hz=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)},out=p=>1-Math.pow(1-cl(p),3),back=(p,k=1.4)=>{p=cl(p)-1;return 1+(k+1)*p*p*p+k*p*p};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,Q=new URLSearchParams(location.search),test=Q.has('test');
const secs=[...document.querySelectorAll('section')],N=secs.length;let G=26;
// scene order: the numbers are the names of the worlds below
const ORDER=[0,10,11,14,13,12,16,1,15,4,17,3,6,18,7],IDX=n=>ORDER.indexOf(n);
// every page is a story in three beats: these are the seconds at which beat two and three begin
const T1=.6,T2=1.7,B1=q=>S(T1-.25,T1+.75,q),B2=q=>S(T2-.3,T2+.8,q);let R;try{R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,powerPreference:'high-performance'})}catch(e){}
if(!R){document.body.className='flat';document.querySelectorAll('[data-src]').forEach(i=>i.src=i.dataset.src)}else start();

function start(){
/* ---------- renderer, light, sky ---------- */
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const s=new T.Scene(),c=new T.PerspectiveCamera(36,1,.1,140);s.fog=new T.Fog(0xffffff,30,56);
{const w=256,h=128,d=new Float32Array(w*h*4),b=(u,v,u0,u1,v0,v1,f)=>S(u0-f,u0+f,u)*(1-S(u1-f,u1+f,u))*S(v0-f,v0+f,v)*(1-S(v1-f,v1+f,v));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h,i=(y*w+x)*4,g=mix(.62,.92,S(.35,.8,v)),k=b(u,v,.10,.30,.60,.92,.02)*4.2+b(u,v,.58,.72,.52,.86,.02)*3.2+b(u,v,.35,.52,.9,1.1,.03)*3,q=1-.72*b(u,v,.32,.55,.36,.62,.05)-.6*b(u,v,.78,.97,.34,.66,.05);d.set([g*.93*q+k,g*.97*q+k,g*1.05*q+k*1.02,1],i)}
 const e=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType);e.mapping=T.EquirectangularReflectionMapping;e.minFilter=e.magFilter=T.LinearFilter;e.needsUpdate=true;s.environment=new T.PMREMGenerator(R).fromEquirectangular(e).texture;s.environmentIntensity=.42}
const L=new T.DirectionalLight(0xfff4e4,2.2);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:44});L.shadow.bias=-.0006;L.shadow.normalBias=.03;L.shadow.radius=5;s.add(L,L.target);
const mat=(col,o={})=>new T.MeshPhysicalMaterial({color:col,roughness:.3,clearcoat:.9,clearcoatRoughness:.16,...o});
const gold=o=>mat('#FFBE3C',{metalness:.78,roughness:.22,clearcoat:.6,envMapIntensity:1.75,emissive:'#7a4a00',emissiveIntensity:.35,...o});
const mesh=(g,m,p,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
// sky: the next colour opens from the middle like a door you fly into
const sky={r:{value:0},asp:{value:1},c:{value:new T.Vector2(.5,.5)},a0:{value:new T.Color()},a1:{value:new T.Color()},b0:{value:new T.Color()},b1:{value:new T.Color()}};
const skyS=new T.Scene();{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:sky,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float r,asp;uniform vec2 c;uniform vec3 a0,a1,b0,b1;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 p=(u-c)*vec2(asp,1.);float d=length(p),e=smoothstep(.0,.95,d);vec3 k=mix(a0,a1,e),n=mix(b0,b1,e);float m=1.-smoothstep(r-.45,r,d);k=mix(k,n,r<=0.?0.:m);gl_FragColor=vec4(k+(h(gl_FragCoord.xy)-.5)/160.,1.);}'}));m.frustumCulled=false;skyS.add(m)}
const raw=h=>{const q=parseInt(h.slice(1),16);return new T.Color((q>>16)/255,(q>>8&255)/255,(q&255)/255)};
/* ---------- pictures: his real work, no frames, melts into the sky ---------- */
const jobs=[],late=[],tl=new T.TextureLoader(),vids=[];
const tex=u=>{const t=new T.Texture();t.colorSpace=T.NoColorSpace;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;jobs.push(new Promise(r=>{const i=new Image;i.onload=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{t.image=i;t.needsUpdate=true;R.initTexture(t);r()})};i.onerror=r;i.src=u}));return t};
const vid=(u,i)=>{const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto'});v.setAttribute('muted','');v.setAttribute('playsinline','');const t=new T.VideoTexture(v);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;const o={v,i:IDX(i),on:false};vids.push(o);t.userData.v=v;late.push([o.i,()=>fetch(u).then(r=>r.blob()).then(b=>new Promise(r=>{v.onloadeddata=()=>{R.initTexture(t);if(o.on)v.play().catch(()=>{});r()};v.onerror=r;setTimeout(r,8000);v.src=URL.createObjectURL(b)})).catch(()=>{})]);return t};
const pic=(map,w,h,o={})=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:o.dw||false,side:o.side||T.FrontSide,uniforms:{m:{value:map},r:{value:new T.Vector4(...(o.rect||[0,0,1,1]))},z:{value:new T.Vector2(w,h)},rad:{value:o.rad||0},f:{value:new T.Vector4(...(o.feather||[0,0,0,0]))},op:{value:1},sh:{value:o.shade||0},fade:{value:o.fade||0},rd:{value:map.userData.v?0:1}},
 vertexShader:'varying vec2 u;varying float d;varying vec3 n;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform sampler2D m;uniform vec4 r,f;uniform vec2 z;uniform float rad,op,sh,fade,rd;varying vec2 u;varying float d;varying vec3 n;void main(){vec4 k=texture2D(m,r.xy+(gl_FrontFacing?u:vec2(1.-u.x,u.y))*r.zw);float a=k.a*op*rd;vec2 q=abs((u-.5)*z)-z*.5+rad;if(rad>0.){float e=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;a*=1.-smoothstep(-fwidth(e),0.,e);}if(f.x>0.)a*=smoothstep(0.,f.x,u.x);if(f.y>0.)a*=smoothstep(0.,f.y,1.-u.x);if(f.z>0.)a*=smoothstep(0.,f.z,u.y);if(f.w>0.)a*=smoothstep(0.,f.w,1.-u.y);if(fade>0.)a*=fade*smoothstep(.75,0.,u.y);vec3 g=k.rgb;if(!gl_FrontFacing)g*=.72;g*=1.-sh*(1.-abs(n.z));a*=(1.-smoothstep(30.,54.,d))*smoothstep(.4,3.4,d);if(a<.004)discard;gl_FragColor=vec4(g,a);}'});const o3=new T.Mesh(new T.PlaneGeometry(w,h),m);o3.u=m.uniforms;const vv=map.userData.v;if(vv)o3.onBeforeRender=()=>{const u=m.uniforms.rd;u.value+=((vv.readyState>1?1:0)-u.value)*.12;m.uniformsNeedUpdate=true};return o3};
const dust=(n,box,col,size,streak)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),q=new Float32Array(n);for(let i=0;i<n;i++){p.set([(hz(i)-.5)*box[0],(hz(i+n)-.5)*box[1],(hz(i+2*n)-.5)*box[2]],i*3);q[i]=hz(i+3*n)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},op:{value:0},px:{value:1},c:{value:raw(col)}},vertexShader:`attribute float q;uniform float t,px;varying float a;void main(){vec3 p=position;float H=${box[1].toFixed(1)};p.y=mod(p.y+H*.5${streak?'-t*(9.+6.*q)':'+t*(.12+.3*q)'},H)-H*.5;${streak?'':'p.x+=sin(t*.4+q*40.)*.4;'}vec4 v=modelViewMatrix*vec4(p,1.);a=(${streak?'.5':'.35+.65*abs(sin(t*(.6+q)+q*30.))'})*smoothstep(.5,3.,-v.z)*(1.-smoothstep(26.,44.,-v.z));gl_Position=projectionMatrix*v;gl_PointSize=${size.toFixed(1)}*(.4+q)*px/-v.z;}`,fragmentShader:`uniform float op;uniform vec3 c;varying float a;void main(){vec2 p=gl_PointCoord-.5;float k=${streak?'smoothstep(.035,.0,abs(p.x+p.y*.06))*smoothstep(.5,.1,abs(p.y))':'smoothstep(.5,.0,length(p))'};gl_FragColor=vec4(c,k*k*a*op);}`});const o=new T.Points(g,m);o.frustumCulled=false;o.u=m.uniforms;return o};
const blank=new T.DataTexture(new Uint8Array([16,20,10,255]),1,1);blank.needsUpdate=true;
const ptr={x:0,y:0,tx:0,ty:0,g:V(99,0,99)};let W=1,H=1,port=false,px=1;
const wo=[];const world=(n,o)=>{const i=IDX(n),g=new T.Group();if(i<0)return;g.position.z=-i*G;s.add(g);wo[i]=Object.assign({g},o(g))};
const mt=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),pv=V(0,0,0),sv=V(1,1,1);
const ins=(o,i,x,y,z,k,rx=0,ry=0,rz=0)=>{eu.set(rx,ry,rz);qt.setFromEuler(eu);pv.set(x,y,z);k.length?sv.set(...k):sv.setScalar(k);mt.compose(pv,qt,sv);o.setMatrixAt(i,mt)};

/* 0 ---------- the 3D film: one gold king, a blue crowd ---------- */
world(0,g=>{
 const P=[[.285,0],[.318,.035],[.312,.10],[.25,.42],[.222,.70],[.262,.96],[.268,1.05],[.225,1.135],[.11,1.185],[.001,1.195]],pr=new T.SplineCurve(P.map(q=>new T.Vector2(...q))).getPoints(26);pr.unshift(new T.Vector2(.001,0));
 const mB=mat('#1D56C9'),n=innerWidth<innerHeight?74:104,b=new T.InstancedMesh(new T.LatheGeometry(pr,28),mB,n),h=new T.InstancedMesh(new T.SphereGeometry(.212,24,16),mB,n);for(const o of[b,h]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o)}
 const K=new T.Group(),q=[[.40,0],[.43,.04],[.43,.12],[.38,.17],[.36,.20],[.375,.25],[.34,.31],[.25,.42],[.195,.62],[.17,.88],[.165,1.10],[.185,1.22],[.27,1.27],[.285,1.305],[.27,1.34],[.20,1.365],[.215,1.40],[.225,1.425],[.20,1.45],[.175,1.48],[.19,1.58],[.235,1.74],[.275,1.86],[.28,1.89],[.262,1.915],[.21,1.945],[.12,1.985],[.06,2.0],[.075,2.03],[.06,2.06],[.001,2.07]].map(q=>new T.Vector2(...q)),c0=new T.SplineCurve(q).getPoints(180);c0.forEach(v=>v.x=Math.max(.001,v.x));c0.unshift(new T.Vector2(.001,0));const mG=gold();mesh(new T.LatheGeometry(c0,72),mG,K);
 const sh=new T.Shape(),a=.032,B=.075,l=.155;sh.moveTo(-B,-l);sh.lineTo(B,-l);sh.quadraticCurveTo(a,-a*1.6,a,-a);sh.quadraticCurveTo(a*1.6,-a,l*.85,-B);sh.lineTo(l*.85,B);sh.quadraticCurveTo(a*1.6,a,a,a);sh.quadraticCurveTo(a,a*1.6,B,l);sh.lineTo(-B,l);sh.quadraticCurveTo(-a,a*1.6,-a,a);sh.quadraticCurveTo(-a*1.6,a,-l*.85,B);sh.lineTo(-l*.85,-B);sh.quadraticCurveTo(-a*1.6,-a,-a,-a);sh.quadraticCurveTo(-a,-a*1.6,-B,-l);
 mesh(new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:4,curveSegments:10}),mG,K).position.set(0,2.2,-.025);K.scale.setScalar(1.5);g.add(K);
 const fl=new T.Mesh(new T.PlaneGeometry(120,60),new T.ShadowMaterial({color:0x17336f,opacity:.3}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
 // the gold cord from the same film
 const cp=[];for(let i=0;i<=40;i++){const t=i/40,a=mix(-2.6,3.6,t),r=mix(9,1.05,S(0,.8,t));cp.push(V(Math.cos(a)*r*1.1,.085,Math.sin(a)*r*.8+.2))}const cord=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cp),360,.07,10),mG,g),CN=360*60;
 const seat=[];{let i=0,ring=0;while(seat.length<n){const r=2.35+ring*1.08,m=Math.floor(TAU*r/1.12);for(let k=0;k<m&&seat.length<n;k++){const a=k/m*TAU+ring*.4;const x=Math.sin(a)*r*1.12,z=-Math.cos(a)*r*.9;if(z>1.9||(z>.3&&Math.abs(x)<1.5))continue;seat.push([x,z,r])}ring++}}
 const hop=new Float32Array(n);
 return{up(d,t,k,sq){const o=S(.0,.24,d),p=S(.02,.2,d);
  K.position.y=Math.max(0,6*(1-back((sq-T1+.1)/.9,.6)));K.rotation.y=Math.sin(t*.5)*.45+ptr.x*.3+o*4;K.rotation.z=ptr.x*-.05;K.position.x=-o*3.4;
  cord.geometry.setDrawRange(0,Math.floor(CN*out((sq-2.9)/1.6)/6)*6);
  for(let i=0;i<n;i++){const[x0,z0,r]=seat[i],h1=hz(i),h2=hz(i+50),e=back((k-.1-r*.075-h1*.25)/.75,1.1),dx=x0-ptr.g.x,dz=z0-ptr.g.z,near=Math.exp(-(dx*dx+dz*dz)*.55);hop[i]+=(near-hop[i])*.12;
   const w=Math.max(0,Math.sin(t*1.5-r*.9))**6*.16,y=w+hop[i]*.55+(1-e)*-2.2,x=x0+Math.sign(x0||1)*o*(5+4*h1),lz=-Math.sign(x0)*.05*Math.sin(t*1.3+h2*6)-dx*hop[i]*.12,lx=.05*Math.sin(t+h1*6);
   ins(b,i,x,y,z0,Math.max(.001,e),lx,0,lz);ins(h,i,x-Math.sin(lz)*1.46,y+1.46*Math.max(.001,e),z0+Math.sin(lx)*1.46,Math.max(.001,e))}b.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=true}}});

/* 1 ---------- the app film: colour ring closes around the running film, then becomes a tunnel ---------- */
world(1,g=>{
 const C=['#F6B40E','#FF8A5B','#58B4FF','#9A7BFF','#35C98B','#FF5C93','#FFA53D','#46B7E8','#6C6CFF','#3CCFA0','#FF7A66','#B79BFF'],n=12,seg=[],A=TAU/n*.80,tg=new T.TorusGeometry(3.05,.27,20,30,A),cg=new T.SphereGeometry(.27,20,14);
 for(let i=0;i<n;i++){const q=new T.Group(),m=mat(C[i],{roughness:.34});mesh(tg,m,q,false);for(const a of[0,A])mesh(cg,m,q,false).position.set(Math.cos(a)*3.05,Math.sin(a)*3.05,0);q.a=i/n*TAU;g.add(q);seg.push(q)}
 const rings=[1,2,3].map(j=>{const r=new T.Group();for(let i=0;i<n;i++){const m=seg[(i+j*3)%n].children[0].material,q=mesh(new T.TorusGeometry(3.05+j*.15,.1,10,20,A*.7),m,r,false);q.rotation.z=i/n*TAU}r.j=j;g.add(r);return r});
 const f=pic(vid('a/app.mp4',1),5.5,5.5,{rad:2.75});g.add(f);
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(.0,.3,d);seg.forEach((q,i)=>{const p=back((e*.5+B1(sq)*.5-.04*(i%6))/.72,.9),k=1-p;q.rotation.set(k*2.5*(hz(i)-.5),k*3*(hz(i+9)-.5),q.a+k*1.6+t*.12+o*2.5);q.position.set(Math.cos(q.a)*k*9,Math.sin(q.a)*k*7,k*(hz(i+4)*10-2)+Math.sin(t*1.4+i)*.05)});g.rotation.set(ptr.y*.12*(1-o),(ptr.x*.22-.18)*(1-o),0);f.u.op.value=S(.4,1,B1(sq))*(1-S(.12,.2,d));f.scale.setScalar(mix(.6,1,out(e)));rings.forEach(r=>{r.visible=d>.0;r.position.z=-r.j*7*S(0,.12,d)-1.5;r.rotation.z=(r.j%2?1:-1)*(t*.3+d*5);r.scale.setScalar(S(0,.1,d)||.001)})}}});

/* 2 ---------- product cut-outs on a turntable ---------- */
world(2,g=>{
 const B=[[54,326],[333,655],[683,967],[1009,1299],[1333,1636],[1653,1977],[1989,2300]],tx=tex('a/bags.webp'),it=B.map(([a,b],i)=>{const w=(b-a+12)/550*4.7,o=pic(tx,w,4.7,{rect:[(a-6)/2310,0,(b-a+12)/2310,1]}),r=pic(tx,w,4.7,{rect:[(a-6)/2310,1,(b-a+12)/2310,-1],fade:.0001});r.u.r.value.set((a-6)/2310,0,(b-a+12)/2310,1);r.scale.y=-1;r.material.side=T.BackSide;r.material.fragmentShader=r.material.fragmentShader.replace('if(!gl_FrontFacing)g*=.72;','').replace('gl_FrontFacing?u:vec2(1.-u.x,u.y)','u').replace('smoothstep(.75,0.,u.y)','smoothstep(.42,0.,u.y)');const h=new T.Group();h.add(o,r);r.position.y=-4.5;g.add(h);h.o=o;h.r=r;return h});
 return{up(d,t,k,sq){const e=S(-.7,0,d),o=S(0,.22,d),R0=port?3.3:5.2,tk=Math.max(0,sq-T2)/2.6,fa=B1(sq),sp=(1-fa)*TAU-(Math.floor(tk)+S(.5,1,tk%1))/7*TAU+(1-e)*-5+o*2.4;it.forEach((h,i)=>{const a=sp+i/7*TAU*fa,r=R0*mix(2.8,1,out(e))*(1+o*1.5),z=Math.cos(a)*r;h.position.set(Math.sin(a)*r*1.12,mix(-5,0,back(e*1.3-i*.04,.7))+Math.sin(t*1.1+i*2)*.08+.25,z);h.rotation.set(0,Math.sin(a)*.22,Math.sin(a)*-.03);const f=mix(.55,1,S(-R0,R0,z));h.scale.setScalar(mix(.82,1,S(-R0,R0,z)));const io=i?S(.05,.5,fa):1;h.r.u.fade.value=.34*(1-o)*io+.0001;h.visible=io>.01;h.o.u.op.value=(1-S(.2,.3,d))*io;h.o.renderOrder=h.r.renderOrder=Math.round(z*10)});g.rotation.x=.02+ptr.y*.03;g.rotation.y=ptr.x*.12}}});

/* 3 ---------- the anime film: three shots become one evening ---------- */
world(3,g=>{
 const hgt=9.4,w=hgt*640/978,F=.13,dt=innerWidth<innerHeight?[1]:[0,1,2],pl=dt.map(k=>{const o=pic(vid(`a/d${k}.mp4`,3),w,hgt,{feather:dt.length>1?[F,F,.1,.06]:[.03,.03,.08,.05]});o.k=k-1;g.add(o);return o}),rain=dust(420,[22,16,12],'#cfd4ff',240,true),glow=dust(46,[20,9,9],'#ffb45c',420);rain.position.z=5;glow.position.z=3;g.add(rain,glow);
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.24,d);pl.forEach(p=>{const k=p.k,pb=k<0||pl.length<2?1:k?B2(sq):B1(sq),q=1-out(cl(e*1.25-Math.abs(k)*.16)*pb),x=k*w*(1-F);p.position.set(x*mix(1,2.1,q)+k*o*9,(k?k*7:-6)*q,-Math.abs(k)*.02+Math.abs(k)*1.1*(1-q)-q*10+(k?0:o*2));p.rotation.set(0,-k*(.16+q*1.2)-k*o*1.1,k*q*.3);p.u.op.value=S(0,.5,e)*S(0,.3,pb)*(1-S(.1,.2,d))});g.rotation.y=ptr.x*.05;g.rotation.x=ptr.y*.03;rain.u.t.value=glow.u.t.value=t;rain.u.op.value=.55*e*(1-o);glow.u.op.value=.5*e*(1-o);rain.u.px.value=glow.u.px.value=px}}});

/* 4 ---------- shop photo turns, tile by tile, into the catalogue photo ---------- */
world(4,g=>{
 const nx=10,ny=13,w=4.6,h=5.75,cards=[1,2,3].map((k,j)=>{const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(w/nx,h/ny));const c=new Float32Array(nx*ny*4);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)c.set([x,y,hz(x+y*17+j*300),hz(x*7+y*31+j*90)],(y*nx+x)*4);geo.setAttribute('c',new T.InstancedBufferAttribute(c,4));geo.instanceCount=nx*ny;
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{a:{value:tex(`a/raw${k}.webp`)},b:{value:tex(`a/done${k}.webp`)},p:{value:0},x:{value:0},op:{value:1}},vertexShader:`attribute vec4 c;uniform float p,x;varying vec2 u;varying float k,d,l;void main(){vec2 n=vec2(${nx}.,${ny}.),q=(c.xy+.5)/n;float w=clamp(p*1.9-(q.x*.45+(1.-q.y)*.35+c.z*.1),0.,1.);w=w*w*(3.-2.*w);float A=w*3.14159265,B=x*(c.z-.5)*9.,ca=cos(A),sa=sin(A);k=w;l=1.+.22*sin(A);u=(c.xy+uv)/n;vec3 P=position;if(w>.5)P.x=-P.x;P=vec3(P.x*ca,P.y,P.x*sa);float cb=cos(B),sb=sin(B);P=vec3(P.x,P.y*cb-P.z*sb,P.y*sb+P.z*cb);P=vec3(P.x*cb-P.y*sb,P.x*sb+P.y*cb,P.z);vec2 o=(q-.5)*vec2(${w.toFixed(2)},${h.toFixed(2)});P+=vec3(o,sin(A)*1.1);P+=x*vec3(o.x*2.2+(c.z-.5)*13.,o.y*2.+(c.w-.5)*10.,(c.w-.35)*16.);vec4 v=modelViewMatrix*vec4(P,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:'uniform sampler2D a,b;uniform float op;varying vec2 u;varying float k,d,l;void main(){vec3 g=k>.5?texture2D(b,u).rgb:texture2D(a,u).rgb;float o=op*(1.-smoothstep(30.,54.,d))*smoothstep(.4,3.,d);if(o<.01)discard;gl_FragColor=vec4(g*l,o);}'});
  const o=new T.Mesh(geo,m);o.frustumCulled=false;o.u=m.uniforms;o.j=j-1;g.add(o);return o});let clock=0,last=0;
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.24,d),dt=Math.min(.05,t-last);last=t;clock=sq<T1?0:sq-T1+.5;
  cards.forEach(q=>{const j=q.j,pt=port;q.u.x.value=Math.max((1-out(e*1.1-Math.abs(j)*.08))*1.1,o*1.25);q.u.p.value=cl((clock-.7-(j+1)*.55)/1.7);
   if(pt){q.position.set(j*1.15,-j*3.05,-j*.1+(j==0?.5:0));q.scale.setScalar(.62)}else q.position.set(j*4.95,Math.sin(t*.8+j)*.07,Math.abs(j)*1);
   q.rotation.set(0,pt?0:-j*.2+ptr.x*.08,0)});g.rotation.x=ptr.y*.05}}});

/* 5 ---------- a gold box opens ---------- */
world(5,g=>{
 const b=new T.Group(),mg=gold({roughness:.4,emissiveIntensity:0,envMapIntensity:.9,color:'#b57a1c'}),mk=mat('#6e0719',{roughness:.6,clearcoat:.12,envMapIntensity:.2}),w=6.6,h=4.32,D=1.15;g.add(b);
 const box=(x,y,z,W_,H_,Z,m,p=b)=>{const o=mesh(new T.BoxGeometry(W_,H_,Z),m,p);o.position.set(x,y,z);return o};
 box(0,0,-D/2,w+.3,h+.3,.12,mk);for(const k of[-1,1]){box(k*(w/2+.1),0,0,.12,h+.32,D,mk);box(0,k*(h/2+.1),0,w+.3,.12,D,mk);box(k*(w/2+.02),0,.02,.06,h,D+.06,mg);box(0,k*(h/2+.02),.02,w,.06,D+.06,mg)}
 const ph=pic(tex('a/mithai.webp'),w,h,{});ph.position.z=D/2-.12;b.add(ph);
 const lid=new T.Group();lid.position.set(0,h/2+.16,D/2+.04);b.add(lid);const lp=box(0,-h/2-.16,.1,w+.5,h+.5,.16,mk,lid);for(const k of[-1,1]){box(k*(w/2+.2),-h/2-.16,-.12,.1,h+.5,.4,mk,lid);box(k*w*.27,-h/2-.16,.19,.09,h+.5,.03,mg,lid)}box(0,-h/2-.16,.19,w+.5,.09,.03,mg,lid);
 {const m=mg,kn=new T.Group();kn.position.set(-w*.27,-h/2-.16,.28);lid.add(kn);for(const k of[-1,1]){const o=mesh(new T.TorusGeometry(.42,.1,12,36),m,kn);o.scale.set(1.25,.62,1);o.position.set(k*.5,.16,.05);o.rotation.z=k*.5}mesh(new T.SphereGeometry(.17,20,14),m,kn)}
 const n=22,ag=new T.SphereGeometry(.3,20,14);{const p=ag.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.3;p.setXYZ(i,p.getX(i)*(.72-.24*y),p.getY(i)*1.25,p.getZ(i)*(.46-.1*y))}ag.computeVertexNormals()}
 const al=new T.InstancedMesh(ag,mat('#9a4f22',{roughness:.55,clearcoat:.15}),n);al.castShadow=true;al.frustumCulled=false;g.add(al);const du=dust(220,[20,13,12],'#ffcf6b',170);du.position.z=2;g.add(du);
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),op=B1(sq),o=S(0,.24,d);b.rotation.set(mix(-1.35,-.56,out(e))+ptr.y*.08,mix(-1.6,-.2,out(e))+ptr.x*.16+o*.8,mix(.5,.05,e));b.position.set(0,mix(-6,-.35,out(e))+Math.sin(t)*.07-o*6,-o*3);lid.rotation.x=-op*1.95;
  for(let i=0;i<n;i++){const a=hz(i)*TAU,r=(2.8+3.4*hz(i+40))*back(cl(op*1.5-hz(i+7)*.4),.8),sp=t*.1*(i%2?1:-1);ins(al,i,Math.cos(a+sp)*r*1.15,Math.sin(a+sp)*r*.75+.2+Math.sin(t+i)*.12,(hz(i+80)*6-1.5)*op+o*(hz(i+3)*8),(.55+.55*hz(i+20))*Math.max(.001,S(0,.3,op)),t*.4+i,t*.3+i*2,i)}al.instanceMatrix.needsUpdate=true;du.u.t.value=t;du.u.px.value=px;du.u.op.value=op*(1-o)}}});

/* 6 ---------- carousels: a spiral of slides ---------- */
world(6,g=>{let acc=0,la=0;
 const nm=['cricket1','dosa1','nod1','samosa1','cricket2','dosa2','nod2','samosa2','cricket3','dosa3','nod3','samosa3'],cs=nm.map((k,i)=>{const o=pic(tex(`a/c_${k}.webp`),2.72,3.4,{rad:.12,side:T.DoubleSide,shade:.45,dw:true});g.add(o);return o});
 return{up(d,t,k,sq){const e=S(-.72,0,d),o=S(0,.26,d),n=cs.length,R0=port?2.6:4;acc+=cl(t-la,0,.05)*mix(5.5,.12,B2(sq));la=t;cs.forEach((q,i)=>{const u=((i+acc)%n)/n,a=u*TAU*2+(1-e)*-4+o*3,r=R0*mix(.1,1,out(e*1.4-u*.4))+o*7,y=(u-.5)*(port?13:12.5);q.position.set(Math.sin(a)*r,y*mix(.2,1,out(e)),Math.cos(a)*r-(1-e)*6);q.rotation.set(0,a,0);q.rotation.z=.07;q.u.op.value=S(0,.06,u)*(1-S(.94,1,u))*S(.0,.4,e)*(1-S(.17,.27,d))});g.rotation.set(.1+ptr.y*.08,ptr.x*.18,-.1)}}});

/* 7 ---------- him, once ---------- */
world(7,g=>{
 const m=pic(tex('a/me.webp'),5.6,7,{feather:[0,0,.02,0]});g.add(m);
 const cp=[[-16,-3.6,1],[-7,-3.35,1.6],[-3,-3.05,2.3],[0,-2.8,2.6],[2.9,-2.3,1.4],[3.7,-1.2,-1],[1,-.1,-2.4],[-2.5,.5,-2.2],[-3.2,1.9,-2],[-1.6,3.1,-2.2],[1.8,3.1,-2.2],[3.4,2,-2.2],[5.4,2.2,-2.6],[9,4.2,-3],[16,5,-3]].map(q=>V(...q)),N0=420,cord=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cp),N0,.1,14),mat('#1D56C9'),g,false);cord.frustumCulled=false;
 return{up(d,t,k,sq){const e=S(-.86,-.08,d);m.position.set(ptr.x*.12,mix(-9.5,-.55,out(B1(sq))),0);cord.geometry.setDrawRange(0,Math.floor(N0*S(-.4,.02,d))*72);cord.rotation.y=Math.sin(t*.5)*.03+ptr.x*.05;m.renderOrder=0}}});

/* 10 ---------- results: a swarm of balls becomes the real numbers ---------- */
world(10,g=>{
 const N1=innerWidth<innerHeight?700:1000,TX=['146','₹0'],o=new T.InstancedMesh(new T.SphereGeometry(1,12,9),mat('#fff6e8',{roughness:.4,emissive:'#ffd9b8',emissiveIntensity:.22}),N1);o.frustumCulled=false;g.add(o);let sets=null;
 const shape=tx=>{const k=document.createElement('canvas'),x=k.getContext('2d',{willReadFrequently:true});k.width=1200;k.height=460;x.font='900 400px Schibsted,sans-serif';const w=x.measureText(tx).width,z=Math.min(1,1160/w);x.font=`900 ${400*z}px Schibsted,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(tx,600,240);const d=x.getImageData(0,0,1200,460).data,on=(a,b)=>d[((b|0)*1200+(a|0))*4+3]>120;
  let lo=7,hi=40,pts=[];for(let q=0;q<16;q++){const st=(lo+hi)/2,P=[];for(let b=0,row=0;b<460;b+=st*.88,row++)for(let a=(row%2)*st/2;a<1200;a+=st)if(on(a,b))P.push([a,b]);if(P.length>N1)lo=st;else{hi=st;pts=P;pts.st=st}}
  const S1=11/1200;const wd=Math.max(...pts.map(q=>Math.abs(q[0]-600)))*S1;return{k:Math.min(1.15,3.1/wd),p:pts.map(([a,b])=>[(a-600)*S1,(232-b)*S1]),r:pts.st*S1*.53}};
 jobs.push(document.fonts.load('900 100px Schibsted').catch(()=>{}).then(()=>{sets=TX.map(shape)}));
 let clock=0,last=0,cur=-1;const facts=[...document.querySelectorAll('.fact')];
 return{up(d,t,k_,sq){if(!sets)return;const dt=cl(t-last,0,.05);last=t;clock=Math.abs(d)<.05?clock+dt:Math.abs(d)>.5?0:clock;const e=S(-.86,-.08,d),ex=S(0,.24,d),ph=clock/3.6,a=Math.floor(ph)%2,b=(a+1)%2,m=S(.72,1,ph%1),A=sets[a],B=sets[b],k=port?mix(A.k,B.k,m):1,sh=m>.5?b:a;
  if(sh!==cur){cur=sh;facts.forEach((f,i)=>f.classList.toggle('now',i===sh))}
  for(let i=0;i<N1;i++){const h1=hz(i),h2=hz(i+1500),h3=hz(i+3000),pa=A.p[i%A.p.length],pb=B.p[i%B.p.length],q=cl(m*1.5-h1*.5),w=q*q*(3-2*q),bu=Math.sin(w*Math.PI),en=1-out(cl(e*1.5-h2*.5));
   const x=mix(pa[0],pb[0],w),y=mix(pa[1],pb[1],w),wx=x-ptr.x*6.6,wy=y+ptr.y*3.6,pu=Math.exp(-(wx*wx+wy*wy)*.7)*(Math.abs(ptr.x)+Math.abs(ptr.y)>.02?1:0);
   ins(o,i,(x+bu*(h1-.5)*3+en*(h1-.5)*30)*k+ex*(h1-.5)*26,(y+bu*(h2-.5)*3+en*(h2-.5)*22)*k+ex*(h2-.5)*20,bu*(h3-.3)*3+en*(h3-.5)*18+pu*1.3+Math.sin(t*1.6+x)*.06+ex*h3*8,mix(A.r,B.r,w)*k)}
  o.instanceMatrix.needsUpdate=true;g.rotation.set(ptr.y*.1,ptr.x*.22+Math.sin(t*.5)*.08,0)}}});

/* 11 ---------- SEO: the lighthouse from the launch film, in colour ---------- */
world(11,g=>{
 const w=new T.Group();g.add(w);const sea=mesh(new T.CylinderGeometry(4.7,4.35,.7,72),mat('#0a6478',{roughness:.55,clearcoat:.15,envMapIntensity:.5}),w);sea.position.y=-.4;
 const lathe=(p,m,q)=>mesh(new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),48),m,q),wh=mat('#f6f3ea',{roughness:.5,clearcoat:.2}),rd=mat('#ff4d3d',{roughness:.45}),dk=mat('#12303a'),tw=new T.Group();tw.position.set(0,0,-.6);w.add(tw);
 lathe([[.01,0],[1.7,0],[1.5,.3],[1.15,.5],[.01,.5]],mat('#8b9aa0',{roughness:.8,clearcoat:0}),tw);
 const rad=y=>mix(.78,.44,y/3.6);for(let i=0;i<6;i++){const y0=i*.6,y1=y0+.6;lathe([[rad(y0),y0+.45],[rad(y1),y1+.45]],i%2?rd:wh,tw)}
 lathe([[.01,4.05],[.66,4.05],[.7,4.12],[.66,4.2],[.01,4.2]],dk,tw);for(let i=0;i<10;i++){const a=i/10*TAU;mesh(new T.CylinderGeometry(.018,.018,.34,6),dk,tw).position.set(Math.cos(a)*.62,4.36,Math.sin(a)*.62)}const rl=mesh(new T.TorusGeometry(.62,.022,8,40),dk,tw);rl.rotation.x=Math.PI/2;rl.position.y=4.53;
 const lamp=mesh(new T.CylinderGeometry(.3,.3,.55,24),new T.MeshBasicMaterial({color:'#fff1b8'}),tw,false);lamp.position.y=4.5;lathe([[.44,4.8],[.3,5.06],[.05,5.28],[.03,5.5],[.001,5.5]],rd,tw);
 const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{op:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float op;varying vec2 u;void main(){float a=pow(u.y,1.6);gl_FragColor=vec4(vec3(1.,.9,.62),a*.34*op);}'}),bg_=new T.ConeGeometry(1.15,11,40,1,true);bg_.translate(0,-5.5,0);const beam=new T.Group();beam.position.y=4.5;tw.add(beam);const b1=new T.Mesh(bg_,bm);b1.rotation.z=Math.PI/2-.16;beam.add(b1);
 // boats: grey in the dark, gold once the light finds them
 const nb=11,boats=[],hull=new T.LatheGeometry([[.001,0],[.16,.02],[.26,.14],[.28,.2],[.001,.2]].map(v=>new T.Vector2(...v)),24),sail=new T.Shape();sail.moveTo(.03,.24);sail.lineTo(.5,.3);sail.lineTo(.03,1.1);sail.closePath();const sg=new T.ExtrudeGeometry(sail,{depth:.03,bevelEnabled:false});
 for(let i=0;i<nb;i++){const q=new T.Group(),m=mat('#7fa0a8',{roughness:.5,clearcoat:.2}),a=i/nb*TAU+hz(i)*.3,r=2.6+1.2*hz(i+8);const h=mesh(hull,m,q);h.scale.set(1.7,1,.8);mesh(sg,m,q);q.position.set(Math.cos(a)*r,0,-.6+Math.sin(a)*r);q.a=((a%TAU)+TAU)%TAU;q.lit=0;q.scale.setScalar(1.15);w.add(q);q.m=m;boats.push(q)}const gr_=new T.Color('#6f959f'),go_=new T.Color('#ffc23c');
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.26,d),th=t*.75;w.position.set(-o*5.5,mix(-9,-.75,out(e))-o*1.5,0);w.rotation.set(ptr.y*.06,(1-out(e))*-2.4+ptr.x*.25,0);beam.rotation.y=th;const on_=B1(sq);bm.uniforms.op.value=S(.6,1,e)*(1-o)*on_;lamp.material.color.setRGB(.12+.88*on_,.16+.72*on_,.2+.27*on_);const at_=(((-th)%TAU)+TAU+Math.PI)%TAU;
  boats.forEach((b,i)=>{let q=Math.abs(b.a-(at_+Math.PI)%TAU);q=Math.min(q,TAU-q);b.lit=Math.max(b.lit*.992,q<.22&&on_>.6?1:0);b.m.color.copy(gr_).lerp(go_,b.lit);b.m.emissive.copy(go_).multiplyScalar(b.lit*.25);b.position.y=Math.sin(t*1.3+i)*.05+b.lit*.06;b.rotation.set(Math.sin(t*1.1+i)*.06,i*1.3,Math.sin(t*.9+i*2)*.07)})}}});

/* 12 ---------- websites and apps: a laptop opens on his own product ---------- */
world(12,g=>{
 const b=new T.Group();g.add(b);const al=mat('#eceef5',{metalness:.55,roughness:.32,clearcoat:.2}),dk=mat('#17131f',{roughness:.5}),W_=6.2,D=4.1;
 const slab=(w,h,z,r,m,p)=>{const s1=new T.Shape(),x=w/2,y=h/2;s1.moveTo(-x+r,-y);s1.lineTo(x-r,-y);s1.quadraticCurveTo(x,-y,x,-y+r);s1.lineTo(x,y-r);s1.quadraticCurveTo(x,y,x-r,y);s1.lineTo(-x+r,y);s1.quadraticCurveTo(-x,y,-x,y-r);s1.lineTo(-x,-y+r);s1.quadraticCurveTo(-x,-y,-x+r,-y);return mesh(new T.ExtrudeGeometry(s1,{depth:z,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3}),m,p)};
 const base=slab(W_,D,.16,.24,al,b);base.rotation.x=-Math.PI/2;base.position.y=-.2;const kb=new T.InstancedMesh(new T.BoxGeometry(.36,.05,.32),dk,60);b.add(kb);for(let i=0;i<60;i++)ins(kb,i,(i%12-5.5)*.44,.02,-1.35+Math.floor(i/12)*.4,1);const tp=slab(1.9,1.1,.01,.08,mat('#d5d8e4',{metalness:.4,roughness:.4}),b);tp.rotation.x=-Math.PI/2;tp.position.set(0,.0,1.25);
 const lid=new T.Group();lid.position.set(0,0,-D/2);b.add(lid);const pn=slab(W_,D+.35,.1,.22,al,lid);pn.position.set(0,(D+.35)/2,-.1);const bz=slab(W_-.14,D+.2,.01,.16,dk,lid);bz.position.set(0,(D+.35)/2,.03);const sc=pic(tex('a/vaani.webp'),W_-.4,D-.05,{rad:.08,rect:[0,.03,1,.94]});sc.position.set(0,(D+.35)/2,.09);sc.renderOrder=2;lid.add(sc);
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),op=B1(sq),o=S(0,.26,d);lid.rotation.x=mix(Math.PI/2-.02,-.2,op);b.position.set(-o*1.5,mix(7,-1.7,out(e))+Math.sin(t*.9)*.06,o*4);b.rotation.set(.1+ptr.y*.08,mix(2.6,.36,out(e))+ptr.x*.2-o*.36,0);sc.u.op.value=S(.35,.9,op)}}});

/* 13 ---------- follow-ups: every message flies out as a reply ---------- */
world(13,g=>{
 const k=document.createElement('canvas'),x=k.getContext('2d');k.width=600;k.height=1200;const tx=new T.CanvasTexture(k);tx.colorSpace=T.NoColorSpace;tx.anisotropy=4;
 let step_=5;const paint=()=>{x.fillStyle='#efe9df';x.fillRect(0,0,600,1200);x.fillStyle='#0b6b45';x.fillRect(0,0,600,150);x.fillStyle='#fff';x.font='700 38px Schibsted,sans-serif';x.fillText('New enquiry',46,104);x.font='500 28px Schibsted,sans-serif';x.fillText('11:30 pm',440,104);const bub=(y,l,me)=>{x.font='500 34px Schibsted,sans-serif';const w=Math.max(...l.map(q=>x.measureText(q).width))+56,h=l.length*46+42,a=me?600-w-30:30;x.fillStyle=me?'#c9f5b5':'#fff';x.beginPath();x.roundRect(a,y,w,h,26);x.fill();x.fillStyle='#17231c';l.forEach((q,i)=>x.fillText(q,a+28,y+54+i*46));return y+h+26};let y=200;[[['Hi, do you have a','slot this week?'],0],[['Yes. Thursday, 5 pm','is open.'],1],[['Works for me.'],0],[['Booked. The link is','in your email.'],1],[['Reminder set for','Wednesday evening.'],1]].slice(0,step_).forEach(b=>y=bub(y,...b));x.fillStyle='#6c7a72';x.font='500 27px Schibsted,sans-serif';x.fillText('Example chat',220,1150);tx.needsUpdate=true};paint();jobs.push(document.fonts.load('500 34px Schibsted').then(()=>document.fonts.load('700 34px Schibsted')).then(paint).catch(()=>{}));
 const ph=new T.Group();g.add(ph);const s1=new T.Shape(),X=1.62,Y=3.2,r=.34;s1.moveTo(-X+r,-Y);s1.lineTo(X-r,-Y);s1.quadraticCurveTo(X,-Y,X,-Y+r);s1.lineTo(X,Y-r);s1.quadraticCurveTo(X,Y,X-r,Y);s1.lineTo(-X+r,Y);s1.quadraticCurveTo(-X,Y,-X,Y-r);s1.lineTo(-X,-Y+r);s1.quadraticCurveTo(-X,-Y,-X+r,-Y);mesh(new T.ExtrudeGeometry(s1,{depth:.24,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:5}),mat('#10231a',{roughness:.25}),ph).position.z=-.3;const sc=pic(tx,3.02,6.04,{rad:.26});sc.position.z=.02;ph.add(sc);
 const n=innerWidth<innerHeight?60:110,pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute([0,0,.62,-.42,.06,-.45,-.06,0,-.38, 0,0,.62,.06,0,-.38,.42,.06,-.45, 0,0,.62,-.06,0,-.38,0,-.2,-.36, 0,0,.62,0,-.2,-.36,.06,0,-.38],3));pg.computeVertexNormals();const pl=new T.InstancedMesh(pg,new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.8,emissive:'#ffffff',emissiveIntensity:.28,flatShading:true}),n);pl.frustumCulled=false;g.add(pl);const a0=V(0,0,0),a1=V(0,0,0),up=V(0,1,0),mm=new T.Matrix4(),q_=new T.Quaternion(),sc_=V(1,1,1);
 const path=(v,u,i)=>{const h=hz(i),h2=hz(i+200),h3=hz(i+400),a=u*TAU*1.15+h*.5-.4,r=mix(.4,3.3+1.7*h2,S(0,.75,u));return v.set(Math.cos(a)*r*1.05,Math.sin(a)*r*.62+(h3-.5)*1.7*u,-1.5-Math.abs(Math.sin(a*1.3+h*3))*1.8*S(0,.3,u))};
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.26,d);const ns=sq<T2?1:Math.min(5,2+Math.floor((sq-T2)/.7));if(ns!==step_){step_=ns;paint()}ph.position.set(0,mix(-9,0,out(e))+Math.sin(t)*.07+o*9,0);ph.rotation.set(ptr.y*.1,mix(2.8,-.3,out(e))+ptr.x*.28+o*2,.05);
  for(let i=0;i<n;i++){const u=(hz(i+700)+t*.075)%1;path(a0,u,i);path(a1,u+.012,i);const k2=S(0,.08,u)*(1-S(.86,1,u))*S(.35,1,e)*B2(sq);a0.z+=o*14*hz(i+3);a1.z+=o*14*hz(i+3)+o*.6;mm.lookAt(a1,a0,up);q_.setFromRotationMatrix(mm);sc_.setScalar(Math.max(.001,k2*(.5+.5*hz(i+60))));mt.compose(a0,q_,sc_);pl.setMatrixAt(i,mt)}pl.instanceMatrix.needsUpdate=true}}});

/* 14 ---------- LinkedIn: the rocket from the launch film ---------- */
world(14,g=>{
 const w=new T.Group();g.add(w);const L_=(p,m,n=48)=>mesh(new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),n),m,w),wh=mat('#ffffff',{roughness:.32}),bl=mat('#0a66c2'),rd=mat('#ff5a3c');
 L_(new T.SplineCurve([[.62,0],[.86,.9],[.92,1.9],[.8,2.9],[.62,3.5]].map(v=>new T.Vector2(...v))).getPoints(30).map(v=>[v.x,v.y]),wh);L_(new T.SplineCurve([[.62,3.5],[.42,4.05],[.2,4.5],[.001,4.8]].map(v=>new T.Vector2(...v))).getPoints(20).map(v=>[v.x,v.y]),rd);L_([[.001,-.35],[.5,-.35],[.4,0],[.62,0]],mat('#2b3444'));L_([[.875,1.0],[.9,1.05],[.905,1.35],[.89,1.4]],bl);
 const wi=mesh(new T.TorusGeometry(.34,.08,14,40),bl,w);wi.position.set(0,2.45,.84);const gl_=mesh(new T.SphereGeometry(.32,28,18),mat('#7fd0ff',{roughness:.08}),w);gl_.scale.z=.35;gl_.position.set(0,2.45,.8);
 const f=new T.Shape();f.moveTo(0,1.2);f.quadraticCurveTo(.95,.7,.9,-.65);f.quadraticCurveTo(.4,-.15,-.15,.0);f.closePath();const fg=new T.ExtrudeGeometry(f,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});fg.translate(0,0,-.05);for(let i=0;i<4;i++){const h=new T.Group(),m=mesh(fg,rd,h);m.position.x=.68;h.rotation.y=i/4*TAU+.5;w.add(h)}
 const fl=mesh(new T.ConeGeometry(.36,1.7,28,1),new T.MeshBasicMaterial({color:'#ffd34d'}),w,false);fl.rotation.x=Math.PI;const fi=mesh(new T.ConeGeometry(.2,1,20,1),new T.MeshBasicMaterial({color:'#ffffff'}),w,false);fi.rotation.x=Math.PI;
 const n=innerWidth<innerHeight?70:120,sm=new T.InstancedMesh(new T.SphereGeometry(1,18,13),mat('#ffffff',{roughness:.9,clearcoat:0,emissive:'#bfe2fb',emissiveIntensity:.1,envMapIntensity:.8}),n);sm.castShadow=sm.receiveShadow=true;sm.frustumCulled=false;g.add(sm);
 return{up(d,t,k_,sq){const e=S(-.86,-.08,d),o=S(0,.24,d),y=mix(-10,mix(-2.7,-1.1,back((sq-T2+.1)/1.1,1)),back(e,.5))+Math.sin(t*1.2)*.16*B2(sq)+o*o*26,ig=S(T1-.1,T1+.4,sq);w.position.set(Math.sin(t*31)*.012+ptr.x*.3,y,0);w.rotation.set(0,Math.sin(t*.5)*.7,-.14-ptr.x*.08);const k=1+.16*Math.sin(t*37)+o*1.5;fl.visible=fi.visible=ig>.02;w.position.x+=Math.sin(t*47)*.03*ig*(1-B2(sq));fl.scale.set(1,k,1);fl.position.y=-.35-.85*k;fi.scale.set(1,k,1);fi.position.y=-.3-.5*k;
  for(let i=0;i<n;i++){const u=(hz(i)+t*.24)%1,a=hz(i+99)*TAU,r=.25+S(.05,1,u)*(1.3+3.4*hz(i+50)),yy=mix(-2.1,-3.7,S(0,.35,u))+hz(i+31)*.7*u;ins(sm,i,Math.cos(a)*r*(1+o*1.6),mix(yy-7,yy,out(e))-o*2,Math.sin(a)*r*.8+o*2,Math.max(.001,(.2+.62*Math.sin(Math.min(1,u*1.15)*Math.PI*.86))*(.6+.6*hz(i+12))*S(0,.1,u)*(1-S(.88,1,u))*ig))}sm.instanceMatrix.needsUpdate=true}}});

/* 15 ---------- reels: different people, different looks, all playing ---------- */
world(15,g=>{
 const list=innerWidth<innerHeight?['w-b','f-box','g-slow']:['w-b','f-box','g-slow','s-king','f-cook'],n=list.length,it=list.map((k,i)=>{const q=new T.Group(),bd=pic(blank,2.66,4.62,{rad:.3,side:T.DoubleSide,dw:true}),o=pic(vid(`a/r_${k}.mp4`,15),2.5,4.45,{rad:.24,side:T.DoubleSide,dw:true});o.position.z=.02;q.add(bd,o);g.add(q);q.o=o;q.b=bd;return q});
 return{up(d,t,k,sq){const e=S(-.7,0,d),o=S(0,.24,d),tk=Math.max(0,sq-T2)/2.8,fa=out(B1(sq)),sp=-(Math.floor(tk)+S(.55,1,tk%1));it.forEach((q,i)=>{let p=((i+sp)%n+n)%n;if(p>n/2)p-=n;const edge=1-S(n/2-.4,n/2-.05,Math.abs(p)),ap=Math.abs(p),en=1-out(cl(e*1.4-ap*.12));q.position.set(p*(port?2.35:2.85)*fa*(1+o*1.7),(i%2?1:-1)*en*11+Math.sin(t+i)*.05,(port?1:1.4)-Math.min(ap,2.4)*1.15-en*5);q.rotation.set(en*1.4,-p*.26*fa+ptr.x*.06,0);q.o.u.op.value=q.b.u.op.value=edge*S(0,.3,e)*(1-S(.2,.3,d));q.visible=edge>.01;q.o.renderOrder=20-ap*2+.5;q.b.renderOrder=20-ap*2})}}});

/* 16 ---------- the exam product: its launch film on a bent answer sheet, papers fly in, every red block turns green ---------- */
world(16,g=>{
 const F=7.3,FH=F*9/16,f=pic(vid('a/score.mp4',16),F,FH,{rad:.16,dw:true});f.geometry.dispose();f.geometry=new T.PlaneGeometry(F,FH,30,1);{const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getX(i)**2*.05);f.geometry.computeVertexNormals()}const scr=new T.Group();scr.add(f);g.add(scr);
 // answer sheet, drawn once
 const k=document.createElement('canvas'),x=k.getContext('2d');k.width=360;k.height=500;x.fillStyle='#fffdf6';x.fillRect(0,0,360,500);x.strokeStyle='#c9d6ee';x.lineWidth=2;for(let y=70;y<490;y+=36){x.beginPath();x.moveTo(0,y);x.lineTo(360,y);x.stroke()}x.strokeStyle='#f0a49a';x.beginPath();x.moveTo(48,0);x.lineTo(48,500);x.stroke();x.strokeStyle='#27408f';x.lineWidth=4;x.lineCap='round';for(let r=0;r<9;r++){x.beginPath();const e=150+150*hz(r+5);for(let a=64;a<e;a+=5)x.lineTo(a,94+r*36+Math.sin(a*.5+r)*6*(hz(a+r)>.22?1:.1));x.stroke()}x.strokeStyle='#e2442f';x.lineWidth=7;x.beginPath();x.arc(300,48,30,0,7);x.stroke();x.font='800 32px Schibsted,sans-serif';x.fillStyle='#e2442f';x.fillText('1/3',277,59);
 const pt=new T.CanvasTexture(k);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=4;const n=innerWidth<innerHeight?26:44,pg=new T.PlaneGeometry(1.25,1.74,1,6);{const p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getY(i)**2*.12);pg.computeVertexNormals()}
 const pa=new T.InstancedMesh(pg,new T.MeshStandardMaterial({map:pt,side:T.DoubleSide,roughness:.85,emissive:'#ffffff',emissiveMap:pt,emissiveIntensity:.22}),n);pa.frustumCulled=false;pa.castShadow=true;g.add(pa);
 const nx=11,nz=5,cu=new T.InstancedMesh(new T.BoxGeometry(.5,.9,.5),mat('#ffffff',{roughness:.38,clearcoat:.5}),nx*nz);cu.frustumCulled=false;cu.castShadow=cu.receiveShadow=true;const c0=['#ff4a3d','#ffb01f','#ff7a2e'].map(q=>new T.Color(q)),c1=new T.Color('#19c26b'),cc=new T.Color();for(let i=0;i<nx*nz;i++)cu.setColorAt(i,c0[i%3]);g.add(cu);
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.25,d),q=1-out(e);scr.position.set(0,mix(.62,7,q)+Math.sin(t*.9)*.06+o*5,o*3);scr.rotation.set(ptr.y*.07-.04,-.2+ptr.x*.16+q*2.4,o*.3);
  for(let i=0;i<n;i++){const h=hz(i),h2=hz(i+60),h3=hz(i+120),u=(h+t*.035)%1,a=u*TAU,en=1-out(cl(e*1.35-h2*.35)),r=4.6+1.5*h2;ins(pa,i,Math.cos(a)*r*(1+o*1.8)+en*(h-.5)*24,.7+Math.sin(a)*(port?2.5:2.4)*(1+o)+(h3-.5)*1.3+en*(h3-.3)*18,-2.1-1.6*h3+Math.sin(a*2)*.6+en*8*h2+o*12*h2,(.62+.3*h3)*S(0,.25,e),a+t*.25+h*6,t*.3+h2*6,h3*6)}pa.instanceMatrix.needsUpdate=true;
  const wv=sq<T2?0:Math.min(1.25,(sq-T2)*.42);for(let z=0,i=0;z<nz;z++)for(let a=0;a<nx;a++,i++){const u=(a/nx)*.8+(z/nz)*.2,h=hz(i+9),up=S(u,u+.1,wv)*(1-S(1.3,1.45,wv)),b=Math.sin(S(u,u+.16,wv)*Math.PI),dx=(a-5)*.58-ptr.x*6,dz=(z-1)*.58,nr=Math.exp(-(dx*dx+dz*dz)*.5)*(Math.abs(ptr.x)>.02?.35:0),k2=out(cl(e*1.6-u*.5));cu.setColorAt(i,cc.copy(c0[Math.floor(h*3)]).lerp(c1,up));ins(cu,i,(a-5)*.58,-2.75+h*.16+up*.22+b*.6+nr-(1-k2)*7-o*7*(.4+h),(z-1)*.58,[1,1,1],0,0,0)}cu.instanceMatrix.needsUpdate=cu.instanceColor.needsUpdate=true}}});

/* 17 ---------- the AI film: an eye that follows the visitor, with the film playing inside its pupil ---------- */
world(17,g=>{
 const tx=vid('a/eye.mp4',17),v=tx.image,E=new T.Group(),R0=3.1,u={m:{value:tx},p:{value:.3},op:{value:1},t:{value:0},hole:{value:0}};g.add(E);
 const m=new T.ShaderMaterial({transparent:true,uniforms:u,vertexShader:'varying vec3 o,n,w;void main(){o=normalize(position);n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);w=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',fragmentShader:`uniform sampler2D m;uniform float p,op,t,hole;varying vec3 o,n,w;
 float h(float x){return fract(sin(x*127.1)*43758.5);}float ns(float x,float k){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(mod(i,k)),h(mod(i+1.,k)),f);}
 void main(){float a=acos(clamp(o.z,-1.,1.)),I=.74,g=atan(o.y,o.x)/6.28318+.5;vec3 c;float al=op;
 float q=(a-p)/(I-p);
 if(a<p){vec2 z=o.xy/sin(p)*.5+.5;c=texture2D(m,z).rgb*1.12;c*=1.-.55*smoothstep(.72,1.,a/p);al*=1.-hole;}
 else if(q<1.){float f=ns(g*90.+q*2.,90.)*.6+ns(g*230.-q*3.,230.)*.4,f2=ns(g*40.+sin(q*5.),40.);c=mix(vec3(.02,.22,.34),vec3(.16,.82,.95),f*(.55+.45*f2));c=mix(c,vec3(1.,.72,.22),(1.-smoothstep(.0,.36,q+f*.14))*.85);c*=.55+.75*sin(clamp(q,0.,1.)*3.1);c*=smoothstep(.0,.07,q);c=mix(c,vec3(.01,.05,.09),smoothstep(.8,1.,q));c+=vec3(.3,.95,1.)*exp(-pow((q-fract(t*.22)*1.3)*13.,2.))*.5;}
 else{float ve=pow(1.-abs(ns(g*34.+sin(a*9.)*1.2,34.)-.5)*2.,18.);c=mix(vec3(.93,.95,.97),vec3(.86,.42,.38),ve*.34*smoothstep(.85,1.35,a));c=mix(c,vec3(.01,.05,.09),1.-smoothstep(1.,1.09,q));}
 float fr=max(dot(n,w),0.);if(a>=p)c*=.16+.9*pow(fr,.75);else c*=.75+.25*fr;
 vec3 l=normalize(vec3(-.5,.62,.75)),hh=normalize(l+w);c+=pow(max(dot(n,hh),0.),420.)*1.5+pow(max(dot(n,normalize(normalize(vec3(.6,-.35,.7))+w)),0.),160.)*vec3(.1,.35,.42);
 if(al<.01)discard;gl_FragColor=vec4(c,al);}`});const ball=new T.Mesh(new T.SphereGeometry(R0,96,64),m);E.add(ball);
 const lm=mat('#0d1b24',{metalness:.7,roughness:.3,side:T.DoubleSide,envMapIntensity:.9}),rm=new T.MeshBasicMaterial({color:'#39d8f5'}),lids=[1,-1].map(k=>{const q=new T.Group(),h=mesh(new T.SphereGeometry(R0*1.045,48,30,0,Math.PI,0,Math.PI/2),lm,q,false);const r=mesh(new T.TorusGeometry(R0*1.045,.03,8,90,Math.PI),rm,q,false);r.rotation.x=Math.PI/2;q.scale.y=k;g.add(q);q.k=k;return q});
 const du=dust(260,[24,14,12],'#4fd9ff',120);du.position.z=-3;g.add(du);let bl=0;
 return{up(d,t,k,sq){const e=S(-.86,-.12,d),wk=B1(sq),o=S(0,.3,d),ph=((v&&v.currentTime)||0)%2,cut=Math.max(1-S(0,.16,ph),S(1.86,2,ph));bl=cut*(wk>.95&&o<.02?1:0);
  const id=Math.abs(ptr.x)+Math.abs(ptr.y)<.02,lx=id?Math.sin(t*.7)*.35:ptr.x*.62,ly=id?Math.sin(t*.43)*.12:ptr.y*.42;ball.rotation.set(ly*(1-o),lx*(1-o),0);const z=mix(-9,0,out(e))+o*7,s1=mix(.35,1,out(e));for(const q of[E,...lids]){q.position.set(0,0,z)}E.scale.setScalar(s1);
  const op=mix(.02,.72+ly*.12,wk)*(1-bl*.93)+o*.9;lids.forEach(q=>{q.scale.set(s1,s1*q.k,s1);q.rotation.x=-q.k*op;q.visible=o<.5});
  u.t.value=t;u.p.value=.44+.03*Math.sin(t*1.7)+o*.32;u.hole.value=S(.06,.2,d);u.op.value=1-S(.24,.33,d);du.u.t.value=t;du.u.px.value=px;du.u.op.value=.7*e*(1-o)}}});

/* 18 ---------- his own film: the lights go down and the crowd from page one sits and watches ---------- */
world(18,g=>{
 const W0=9.6,H0=5.4,f=pic(vid('a/film.mp4',18),W0,H0,{rad:.12,dw:true}),bk=mesh(new T.BoxGeometry(W0+.3,H0+.3,.16),mat('#16060d',{roughness:.6,clearcoat:.2}),g,false);bk.position.set(0,2.2,-.12);f.position.set(0,2.2,0);g.add(f);
 const gl_=new T.PointLight('#ffd9a0',0,16,1.4);gl_.position.set(0,1.6,2.2);g.add(gl_);
 const P=[[.001,0],[.285,0],[.318,.035],[.312,.10],[.25,.42],[.222,.70],[.262,.96],[.268,1.05],[.225,1.135],[.11,1.185],[.001,1.195]].map(q=>new T.Vector2(...q)),n=innerWidth<innerHeight?22:29,m=mat('#2a63dd',{roughness:.4}),b=new T.InstancedMesh(new T.LatheGeometry(P,24),m,n),h=new T.InstancedMesh(new T.SphereGeometry(.212,20,14),m,n),mg=gold(),gb=new T.InstancedMesh(new T.LatheGeometry(P,28),mg,1),gh=new T.InstancedMesh(new T.SphereGeometry(.212,24,16),mg,1);for(const o of[b,h,gb,gh]){o.frustumCulled=false;g.add(o)}
 const seat=[];for(let w=0;w<3;w++){const c=innerWidth<innerHeight?[7,8,8][w]:10;for(let i=0;i<c&&seat.length<=n;i++)seat.push([(i-(c-1)/2)*.98+(w%2?.49:0),-2.35-w*.42,2.4+w*1.25,w===1&&i===(c>>1)])}let gi=seat.findIndex(q=>q[3]);const go_=seat.splice(gi,1)[0];
 return{up(d,t,k,sq){const e=S(-.86,-.08,d),o=S(0,.25,d),on=B1(sq);f.position.y=bk.position.y=mix(9,2.2,out(e))+o*6;f.u.op.value=on;gl_.intensity=60*on*(1-o)*(.85+.15*Math.sin(t*5.3)*Math.sin(t*2.1));g.rotation.y=ptr.x*.08;
  const put=(B_,H_,i,q,ph)=>{const en=out(cl(e*1.4-hz(ph)*.35)),y=q[1]-(1-en)*6-o*4+Math.max(0,Math.sin(t*2.2+ph*1.7))**14*.18*on,x=q[0]*(1+o),lz=Math.sin(t*.8+ph)*.05;ins(B_,i,x,y,q[2],1.05,0,0,lz);ins(H_,i,x-Math.sin(lz)*1.5,y+1.53,q[2],1.05)};
  for(let i=0;i<n;i++)if(seat[i])put(b,h,i,seat[i],i);else{ins(b,i,0,-99,0,.001);ins(h,i,0,-99,0,.001)}put(gb,gh,0,go_,77);for(const q of[b,h,gb,gh])q.instanceMatrix.needsUpdate=true}}});

/* ---------- look of each world: sky, camera, where the object sits ---------- */
const C0=[['#f4f8ff','#8fb4f4'],['#fffaf0','#ffe3bd'],['#ff8a2b','#f4500c'],['#6b628f','#2c2a4d'],['#f3e9df','#d9bfae'],['#1c6b49','#062419'],['#3d5cff','#1629c4'],['#ffd35a','#ffb020'],0,0,['#f0385e','#c0123f'],['#0e5a6b','#04212f'],['#e6dcff','#b69cf5'],['#25c274','#0a8249'],['#c4ecff','#5bb8f5'],['#dcf56a','#a6dc2a'],['#2c55b8','#0d1f55'],['#0b2a38','#02070c'],['#6d1539','#1c0410']],C=ORDER.map(n=>C0[n].map(raw)),fogC=C.map(a=>a[0].clone().convertSRGBToLinear());
// [y of eye, y looked at, half-width and half-height that must fit, x shift, y shift] landscape / portrait
const CA=[[3.7,1.75,5.2,3.95,0,-.125],[0,0,3.9,4.35,.19,-.02],[.7,0,5.6,5.3,0,.125],[0,0,0,4.4,0,0],[0,0,8.2,5.8,0,.125],[.2,0,6.2,4.8,-.215,0],[0,0,6,5.1,.225,0],[0,0,5.6,3.55,.25,0],0,0,[0,0,5.9,3.95,0,.085],[2.6,1.7,6.8,4.4,.235,0],[1,.1,7,4.4,-.225,0],[0,0,6.2,4.3,.24,0],[.4,.2,5,4.8,-.21,-.02],[0,0,6.6,5.3,0,.1],[1,-.2,8.4,4.7,.225,0],[0,0,4.4,6.3,0,.13],[1.2,1.05,9.6,4.9,.235,0]],
 CP=[[4.6,1.6,2.7,4.9,0,-.15],[0,0,3.6,5,0,.13],[.8,0,2.9,6.2,0,.1],[0,0,0,4.2,0,0],[0,0,2.7,8.1,0,.125],[.2,0,3.7,5,0,.13],[0,0,2.8,6.2,0,.16],[0,0,2.7,5.7,0,-.235],0,0,[0,0,3.3,5,0,.12],[2.8,1.6,3.9,6.6,0,.13],[1,0,3.6,6,0,.13],[0,0,3,6.2,0,.14],[.4,.2,3,6.4,0,.165],[0,0,2.6,5.6,0,.13],[1.1,-.4,3.85,6.8,0,.17],[0,0,3.4,5.8,0,.15],[1.4,.8,5.05,7,0,.13]];
let cam=[];const sc=ORDER.map(()=>0),seen=ORDER.map(()=>calm);
function size(){W=innerWidth;H=innerHeight;port=W<H*.85;R.setPixelRatio(q*Math.min(devicePixelRatio||1,port?1.75:1.6));R.setSize(W,H,false);px=R.getPixelRatio()*H/900;const tn=Math.tan(18*Math.PI/180);cam=ORDER.map(n=>(port?CP:CA)[n]).map(([y,l,w,h,x,sy])=>[y,l,Math.max(w/(tn*W/H),h/tn),x,sy]);sky.asp.value=W/H;G=port?34:26;wo.forEach((w,i)=>w.g.position.z=-i*G)}
let q=1,at=0,mid=0,pos=0,drag=0,go=false,t0=0,last=0,shown=-1,lockT=0;const T0={t:0,k:0};
const ray=new T.Raycaster,flr=new T.Plane(V(0,1,0),0);
function draw(t,dt){
 const i=cl(Math.floor(pos),0,N-2),f=cl(pos-i,0,1),A=cam[i],B=cam[i+1],e=f,b=Math.sin(f*Math.PI);
 ptr.x+=(ptr.tx-ptr.x)*(1-Math.exp(-dt*5));ptr.y+=(ptr.ty-ptr.y)*(1-Math.exp(-dt*5));
 const z=mix(-i*G+A[2],-(i+1)*G+B[2],e),sw=i%2?-1:1;
 c.fov=36+22*b*b;c.position.set(sw*b*1.6+Math.sin(t*.4)*.06+ptr.x*.25*(1-b),mix(A[0],B[0],S(0,.8,f))+b*b*.5+Math.sin(t*.55)*.05-ptr.y*.15*(1-b),z);
 const ly=mix(A[1],B[1],f),D=mix(A[2],B[2],f);c.up.set(Math.sin(sw*b*b*.22),Math.cos(sw*b*b*.22),0);c.lookAt(sw*b*.5,ly,z-D);
 const sx=mix(A[3],B[3],S(.1,.9,f))*(1-b*b*.9),sy=mix(A[4],B[4],S(.1,.9,f))*(1-b*b*.9);c.aspect=W/H;c.setViewOffset(W,H,-sx*W,sy*H,W,H);c.updateMatrixWorld();
 sky.a0.value.copy(C[i][0]);sky.a1.value.copy(C[i][1]);sky.b0.value.copy(C[i+1][0]);sky.b1.value.copy(C[i+1][1]);sky.r.value=f<=.0005?0:f>=.9995?9:S(.12,.78,f)*2.3;sky.c.value.set(.5+sx,.5+sy);
 s.fog.color.copy(fogC[i]).lerp(fogC[i+1],S(.2,.6,f));
 const n=f<.5?i:i+1;L.target.position.set(0,0,-n*G);L.position.set(-6,13,-n*G+8);
 wo.forEach((w,j)=>{const d=pos-j,on=d>-.92&&d<.86;w.g.visible=on;if(on)w.up(d>0?d*.42:d,t,j?9:T0.k,sc[j])});
 for(const v of vids){const on=Math.abs(pos-v.i)<.75;if(on!==v.on){v.on=on;on?v.v.play().catch(()=>{}):v.v.pause()}}
 R.clear();R.render(skyS,c);R.render(s,c);
}
/* ---------- one scroll, one scene ---------- */
const ink=secs.map(x=>x.dataset.ink),bar=$('#bar');
secs.forEach((x,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',x.querySelector('h1,h2').textContent);b.onclick=()=>to(i);bar.append(b);const nb=x.querySelector('.nx');if(nb)nb.onclick=()=>to(i+1);x.querySelectorAll('h1,h2').forEach(h=>{let k=0;const w=h.textContent.trim().split(' ');h.setAttribute('aria-label',h.textContent.trim());h.innerHTML=w.map(a=>`<span class="m" aria-hidden="true"><span style="--k:${k++}">${a}</span></span>`).join(' ');})});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>to(IDX(+b.dataset.go)));
const CH=[1,5,7],chs=[...document.querySelectorAll('#ch button')];chs.forEach((b,j)=>b.onclick=()=>to(CH[j]));
function show(i){if(i===shown)return;shown=i;secs.forEach((x,j)=>{x.classList.toggle('on',j===i);x.inert=j!==i;if(i>=0&&j<3)chs[j].className=i>=CH[j]&&i<(CH[j+1]||N-1)?'on':'';if(i>=0)bar.children[j].className=j<=i?'on':''});document.body.style.setProperty('--ink',ink[at])}
function to(i){i=cl(i,0,N-1);if(!go||i===at)return;at=i;if(calm){$('canvas').style.opacity=0;setTimeout(()=>{pos=mid=at;$('canvas').style.opacity=1},260)}}
let wa=0,wl=0,wm=0;addEventListener('wheel',e=>{if(film.open)return;e.preventDefault();const n=e.timeStamp||performance.now(),d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY*(e.deltaMode?30:1):e.deltaX,a=Math.abs(d);if(n-wl>160){wa=0;wm=0}const fresh=n-wl>160||a>wm*1.6+12;wl=n;wm=wm*.86+a*.14;if(n-lockT<820||(n-lockT<1700&&!fresh))return;wa+=d;if(Math.abs(wa)>24){lockT=n;to(at+Math.sign(wa));wa=0}},{passive:false});
addEventListener('keydown',e=>{if(film.open||e.target.closest('a,button')&&(e.key===' '||e.key==='Enter'))return;const k={ArrowDown:1,ArrowRight:1,PageDown:1,' ':1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(k){e.preventDefault();if(!e.repeat)to(at+k)}else if(e.key==='Home')to(0);else if(e.key==='End')to(N-1)});
let ty=null;addEventListener('touchstart',e=>{if(!film.open)ty=e.touches[0].clientY},{passive:true});addEventListener('touchmove',e=>{if(ty===null||film.open)return;e.preventDefault();drag=cl((ty-e.touches[0].clientY)/H*.22,at?-.09:-.01,at<N-1?.09:.01)},{passive:false});
const end=e=>{if(ty===null)return;const d=ty-e.changedTouches[0].clientY;ty=null;drag=0;if(Math.abs(d)>34)to(at+Math.sign(d))};addEventListener('touchend',end);addEventListener('touchcancel',()=>{ty=null;drag=0});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ptr.tx=e.clientX/W*2-1;ptr.ty=e.clientY/H*2-1;hover(e.clientX,e.clientY)});addEventListener('pointerdown',e=>hover(e.clientX,e.clientY));
function hover(x,y){if(pos>.1)return;ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),c);if(!ray.ray.intersectPlane(flr,ptr.g))ptr.g.set(99,0,99);else ptr.g.z-=.6}
addEventListener('resize',()=>{size()});
/* ---------- film ---------- */
const film=$('dialog'),fv=film.querySelector('video'); let SRC='';
document.querySelectorAll('.play').forEach(b=>b.onclick=()=>{film.showModal();const nu=b.dataset.film||'film/launch-film.mp4';if(nu!==SRC){SRC=nu;fv.src=SRC;fv.onerror=()=>{fv.onerror=null;fetch(SRC).then(r=>r.blob()).then(b=>{fv.src=URL.createObjectURL(b);fv.play()})}}fv.play().catch(()=>{})});film.addEventListener('close',()=>fv.pause());film.querySelector('.x').onclick=()=>film.close();
/* ---------- loop: time based, quality steps down before smoothness does ---------- */
let sum=0,cnt=0;
function step(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(film.open||document.hidden){requestAnimationFrame(step);return}
 T0.t+=dt;if(go)T0.k+=dt;const n=4,h=dt/n,tg=at+drag;for(let k=0;k<n;k++){mid+=(tg-mid)*(1-Math.exp(-h*5.2));pos+=(mid-pos)*(1-Math.exp(-h*5.2))}if(Math.abs(tg-pos)<.0004&&Math.abs(tg-mid)<.0004)pos=mid=tg;
 if(go)show(Math.abs(at-pos)<.3?at:-1);
 if(go)for(let j=0;j<N;j++){const a=Math.abs(pos-j);if(a>.6)sc[j]=seen[j]?99:0;else if(a<.22&&(sc[j]+=dt)>T2+1)seen[j]=true}
 draw(T0.t,dt);
 if(go&&T0.k>1){sum+=now-(step.p||now);cnt++;if(cnt===45){const a=sum/45;if(a>21&&q>.5){q*=.82;size()}sum=cnt=0}}step.p=now;requestAnimationFrame(step)}
size();
const ready=async()=>{await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,12000))]);
 // build every program and upload every picture now, so nothing stalls in the middle of a move
 wo.forEach(w=>w.g.visible=true);await(R.compileAsync?R.compileAsync(s,c).catch(()=>{}):0);const sv_=pos;sc.fill(99);for(let j=0;j<N;j++){pos=j;draw(0,0)}sc.fill(calm?99:0);pos=sv_;
 go=true;document.body.classList.add('go');
 // the films arrive in the background, nearest scene first, two at a time
 {const next=()=>{if(!late.length)return;late.sort((a,b)=>Math.abs(a[0]-at)-Math.abs(b[0]-at));late.shift()[1]().then(next)};next();next()}
 if(test){window.shot=(p,t=3,k=5,q=99)=>{sc.fill(q);pos=p;at=Math.round(p);T0.k=k;for(let i=0;i<40;i++)wo.forEach((w,j)=>{const d=p-j;if(d>-.92&&d<.86)w.up(d>0?d*.42:d,t-2+i*.05,k,q)});draw(t,.04);const i=Math.round(p);shown=-2;show(Math.abs(p-i)<.3?i:-1)};window.st={wo,vids};window.api={to,ORDER,get:()=>[at,pos,q],info:()=>({...R.info.render})};if(!Q.has('run'))return}
 last=performance.now();requestAnimationFrame(step)};
ready()}
