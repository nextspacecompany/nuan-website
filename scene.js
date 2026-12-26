/* ใบหน้า 3 มิติที่หมุนและซูมตามการเลื่อนหน้า (three.js r128) */
{
const cv=document.getElementById('gl'), T=window.THREE, H=window.HEAD, root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let R=null; try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
if(R){
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.outputEncoding=T.LinearEncoding;
const buf=(k,C)=>new C(Uint8Array.from(atob(H[k]),c=>c.charCodeAt(0)).buffer);
const pos=k=>{const a=buf(k,Int16Array),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/8000;return f};
const scene=new T.Scene(), cam=new T.PerspectiveCamera(26,1,.1,40), G=new T.Group(); scene.add(G);
const col=h=>new T.Color(h);

/* one entry per chapter: head turn, head tilt, look-at, distance, focus point, focus radius, background, eyes closed */
const K=[
 {yaw:-.42,tilt:.02, at:[0,-.12,0],   d:5.9, f:[0,.2,.8],    r:.01, in:'#33507f', bg:'#081227', sh:0.8, lx:-0.95, shut:0,  on:0},
 {yaw:-.26,tilt:.0,  at:[.02,.22,.6], d:2.7, f:[.21,.24,.66],r:.27, in:'#4a6796', bg:'#0e1c3a', sh:0.62, lx:-0.55, shut:0,  on:1},
 {yaw:-1.05,tilt:.0, at:[0,.04,.5],   d:3.3, f:[0,.03,.8],   r:.30, in:'#7f99c1', bg:'#1b2f57', sh:0.6, lx:-0.35, shut:0,  on:1},
 {yaw:-.36,tilt:-.03,at:[0,-.18,.65], d:2.5, f:[0,-.23,.8],  r:.26, in:'#a7bbd8', bg:'#2f4a7a', sh:0.42, lx:-0.4, shut:0,  on:1},
 {yaw:-.66,tilt:-.08,at:[0,-.16,.2],  d:3.9, f:[.40,-.30,.36],r:.46,in:'#f3f7fc', bg:'#b4c5dd', sh:0.34, lx:0.75, shut:0,  on:1},
 {yaw:-.14,tilt:.03, at:[0,.02,.1],   d:4.6, f:[.34,.0,.62], r:.58, in:'#ffffff', bg:'#dde6f1', sh:0.1, lx:0, shut:1,  on:1}
].map(k=>({...k,bg:col(k.bg),in:col(k.in)}));

const U={sh:{value:.8},lx:{value:-.9},time:{value:0},shut:{value:1},foc:{value:new T.Vector3()},rad:{value:.1},on:{value:0}};
const tex=k=>{const t=new T.Texture(),i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;ready++;dispatchEvent(new Event('tex'))};i.src=H[k];t.flipY=true;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t};
let ready=0;
const geo=(p,o)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos(p),3));
  if(o.c)g.setAttribute('pc',new T.BufferAttribute(pos(o.c),3));if(o.n)g.setAttribute('normal',new T.BufferAttribute(buf(o.n,Int8Array),3,true));else{g.setIndex(new T.BufferAttribute(buf(o.i,Uint16Array),1));g.computeVertexNormals()}
  if(o.u)g.setAttribute('uv',new T.BufferAttribute(buf(o.u,Uint16Array),2,true));if(o.v)g.setAttribute('vc',new T.BufferAttribute(buf(o.v,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(buf(o.i,Uint16Array),1));return g};
/* moving studio light: one side falls into navy shadow, a thin cool rim keeps the outline */
const fade=`uniform float sh,lx,time;
float melt(vec3 p){return smoothstep(-2.75,-1.85,p.y);}
vec3 stage(vec3 c,vec3 n,vec3 v,mat4 mm){
 vec3 L=normalize(vec3(lx,.42,.78)); float d=dot(n,L),k=smoothstep(-.12,.78,d);
 vec3 dark=c*vec3(.20,.25,.40); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86);c=mix(c,mix(dark,c*1.05,k),sh);
 float rim=pow(1.-max(dot(n,v),0.),3.2)*smoothstep(.0,.8,dot(n,normalize(vec3(-lx*1.2+.001,.35,-.55))));
 return c+vec3(.52,.66,.95)*rim*sh*.75;}`;
const vs=`attribute vec3 pc; uniform float shut; varying vec3 vN,vP,vV,vK; varying vec2 vU;
void main(){vec3 p=mix(position,pc,shut);vP=p;vU=uv;vec4 m=modelMatrix*vec4(p,1.);vN=mat3(modelMatrix)*normal;vK=mat3(modelMatrix)*normalize(vec3(-.30,.36,.90));vV=cameraPosition-m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
/* skin: studio light and subsurface glow are baked into the texture; shine and markings are live */
const skin=map=>new T.ShaderMaterial({uniforms:{...U,map:{value:map}},side:T.DoubleSide,transparent:true,extensions:{derivatives:true},vertexShader:vs,fragmentShader:`
uniform sampler2D map; uniform vec3 foc; uniform float rad,on; varying vec3 vN,vP,vV,vK; varying vec2 vU;
${fade}
float ln(float x,float w){float f=abs(fract(x-.5)-.5)/fwidth(x);return 1.-smoothstep(w-.5,w+.8,f);}
void main(){
 vec3 t=texture2D(map,vU).rgb,c=t; float l=dot(t,vec3(.33)),lb=dot(texture2D(map,vU,3.5).rgb,vec3(.33));
 vec3 n=normalize(vN),v=normalize(vV),k=normalize(vK); if(!gl_FrontFacing)n=-n;
 vec3 dx=-dFdx(vV),dy=-dFdy(vV); float hx=clamp(dFdx(l),-.05,.05),hy=clamp(dFdy(l),-.05,.05); vec3 r1=cross(dy,n),r2=cross(n,dx); float dt=dot(dx,r1);
 n=normalize(abs(dt)*n-sign(dt)*(hx*r1+hy*r2)*.010);
 vec3 h=normalize(k+v),h2=normalize(normalize(vec3(k.x*-1.6,k.y*.4,k.z*.6))+v);
 float lit=smoothstep(.18,.62,lb),f=pow(1.-max(dot(n,v),0.),4.);
 float lip=smoothstep(.10,.26,(t.r-t.g)-(t.g-t.b)*.55)*step(abs(vP.x),.2)*smoothstep(-.36,-.31,vP.y)*(1.-smoothstep(-.17,-.13,vP.y));
 c+=vec3(1.,.96,.92)*lit*(pow(max(dot(n,h),0.),22.)*.13+pow(max(dot(n,h),0.),90.)*(.07+.28*lip)+pow(max(dot(n,h2),0.),30.)*.05)+vec3(.55,.66,.85)*f*.16;
 c=mix(c,c*c*(3.-2.*c),.22); c*=vec3(1.02,1.0,.985);
 c=stage(c,normalize(gl_FrontFacing?vN:-vN),v,mat4(1.));
 float d=distance(vec3(abs(vP.x),vP.yz),vec3(abs(foc.x),foc.yz)),fall=on*(1.-smoothstep(rad*.35,rad,d))*smoothstep(rad*.03,rad*.12,d);
 c=mix(c,vec3(1.),ln(d/rad*7.-time*.3,1.0)*fall*.72);
 gl_FragColor=vec4(c,melt(vP));}`});
const bodyA=geo('p',{c:'c',n:'n',u:'uv',i:'ih'}),bodyB=bodyA.clone();bodyB.setIndex(new T.BufferAttribute(buf('it',Uint16Array),1));
const add=(g,m,o)=>{const x=new T.Mesh(g,m);x.renderOrder=o;x.frustumCulled=false;G.add(x);return x};
add(bodyA,skin(tex('th')),0);add(bodyB,skin(tex('tt')),0);
add(geo('dp',{n:'dn',v:'dc',i:'di'}),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,vertexShader:`attribute vec3 vc;varying vec3 c,vP,vN,vV;void main(){c=vc;vP=position;vec4 m=modelMatrix*vec4(position,1.);vN=mat3(modelMatrix)*normal;vV=cameraPosition-m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,fragmentShader:`varying vec3 c,vP,vN,vV;${fade}void main(){vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;float s=smoothstep(.12,1.,c.r);vec3 k=mix(vec3(.42,.46,.58),vec3(.965,.95,.925),s);k+=.10*pow(max(dot(n,normalize(normalize(vec3(lx,.6,.8))+v)),0.),18.);gl_FragColor=vec4(stage(k,n,v,mat4(1.)),melt(vP));}`}),0);
const eyeM=new T.ShaderMaterial({uniforms:{...U,map:{value:tex('te')}},vertexShader:vs,fragmentShader:`uniform sampler2D map;varying vec3 vN,vP,vV,vK;varying vec2 vU;${fade}
void main(){vec4 t=texture2D(map,vU);if(t.a<.6)discard;vec3 n=normalize(vN),v=normalize(vV),h=normalize(normalize(vK)+v);
 vec3 e0=mix(vec3(dot(t.rgb,vec3(.4,.4,.2))),t.rgb,.62);vec3 c=e0*vec3(1.,.97,.93)*(.62+.42*max(dot(n,normalize(vK)),0.));c*=mix(.34,1.,smoothstep(EYTOP,EYTOP-.055,vP.y));
 vec2 q=vec2(abs(vP.x)-EYX,vP.y-EYY)*vec2(sign(vP.x),1.);
 c+=smoothstep(.013,.008,length(q-vec2(-.017,.020)))*.95+smoothstep(.020,.0,length(q-vec2(.018,-.018)))*.10;
 vec3 fn=normalize(mix(n,normalize(vK),.6));c=mix(c,c*vec3(.34,.40,.55),sh*(1.-smoothstep(-.1,.7,dot(fn,normalize(vec3(lx,.42,.78))))));
 gl_FragColor=vec4(c,1.);}`.replace(/EYTOP/g,'.300').replace(/EYX/g,'.2073').replace(/EYY/g,'.2555')});
add(geo('ep',{c:'ec',u:'eu',i:'ei'}),eyeM,1);
const card=(k,m,c,o)=>add(geo(k+'p',{c:k+'c',u:k+'u',i:k+'i'}),new T.ShaderMaterial({uniforms:{...U,map:{value:tex(m)}},side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:vs,fragmentShader:`uniform sampler2D map;varying vec2 vU;void main(){float a=texture2D(map,vU).a;gl_FragColor=vec4(${c},a*${o===3?'.72':'.95'});}`}),o);
card('b','tb','.10,.065,.05',2);card('l','tl','.03,.02,.018',3);

/* hair: groomed guides, filled in with strands between neighbouring guides */
{const g0=pos('h'),NK=26,NG=g0.length/3/NK,small=innerWidth<=800,NS=small?9000:17000,near=[];
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,gau=()=>(rnd()+rnd()+rnd()-1.5)*1.15;
 for(let i=0;i<NG;i++){const c=[];for(let j=0;j<NG;j++)if(j!==i){let d=0;for(let a=0;a<3;a++){const x=g0[i*NK*3+a]-g0[j*NK*3+a];d+=x*x}if(c.length<4||d<c[3][0]){c.push([d,j]);c.sort((p,q)=>p[0]-q[0]);c.length=Math.min(4,c.length)}}
  near.push(c.map(x=>x[1]).filter(j=>{for(let k=0;k<NK;k+=5){let d=0;for(let a=0;a<3;a++){const x=g0[(i*NK+k)*3+a]-g0[(j*NK+k)*3+a];d+=x*x}if(d>.12)return false}return true}))}
 const hv=`uniform float time,sh,lx;varying vec4 c;varying float vy;
 vec3 sway(vec3 p,float s,float r){float w=s*s*smoothstep(-.3,-1.2,p.y);p.x+=w*.030*sin(time*.7+p.y*2.+r);p.z+=w*.022*sin(time*.55+p.y*1.7+r*1.3);return p;}
 vec4 shade(vec3 p,vec3 tg,float s,float r){
  vec4 m=modelMatrix*vec4(p,1.);vec3 V=normalize(cameraPosition-m.xyz),K=mat3(modelMatrix)*normalize(vec3(-.30,.62,.72)),T=normalize(mat3(modelMatrix)*tg);
  vec3 ax=vec3(0.,max(p.y,.15),-.05),N=normalize(mat3(modelMatrix)*(p-vec3(0.,min(p.y,.25),-.08)));
  vec3 H=normalize(K+V);float d1=dot(normalize(T+N*(.05+.10*(r-.5))),H),d2=dot(normalize(T-N*(.10+.12*(r-.5))),H);
  float s1=pow(sqrt(max(0.,1.-d1*d1)),60.),s2=pow(sqrt(max(0.,1.-d2*d2)),16.),df=smoothstep(-.35,.9,dot(N,K));
  float ao=mix(.55,1.,r)*mix(.75,1.,smoothstep(-.1,.5,dot(N,V)));
  vec3 b=mix(vec3(.050,.037,.034),vec3(.155,.108,.090),r*r)*(.5+.9*df);
  b+=(vec3(.66,.63,.64)*s1*(.25+.6*r*r)+vec3(.46,.31,.24)*s2*(.18+.42*fract(r*7.3)))*df*ao;
  b+=vec3(.30,.20,.15)*pow(1.-max(dot(N,V),0.),3.)*.22*r;
  b*=ao;float kk=smoothstep(-.25,.75,dot(N,normalize(vec3(lx,.42,.78))));b=mix(b,mix(b*vec3(.38,.44,.62),b*1.12,kk),sh);
  b+=vec3(.36,.48,.78)*pow(1.-max(dot(N,V),0.),2.2)*smoothstep(-.1,.8,dot(N,normalize(vec3(-lx*1.2+.001,.45,-.5))))*sh*(.30+.7*r);
  gl_Position=projectionMatrix*viewMatrix*m;return vec4(b,1.);}`;
 const hf=`varying vec4 c;varying float vy;void main(){gl_FragColor=vec4(c.rgb,c.a*smoothstep(-2.8,-1.9,vy));}`;
 // broad dark ribbons give the hair its body
 {const n=NG*NK*2,P=new Float32Array(n*3),D=new Float32Array(n*3),A=new Float32Array(n*3),ix=[];
  for(let i=0;i<NG;i++){const r=rnd();for(let k=0;k<NK;k++){const j=i*NK+k,a=(k?j-1:j)*3,b=(k<NK-1?j+1:j)*3;for(let e=0;e<2;e++){const o=j*2+e;for(let q=0;q<3;q++){P[o*3+q]=g0[j*3+q];D[o*3+q]=g0[b+q]-g0[a+q]}A[o*3]=k/(NK-1);A[o*3+1]=r;A[o*3+2]=e*2-1}
   if(k<NK-1){const o=j*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('tg',new T.BufferAttribute(D,3));g.setAttribute('a',new T.BufferAttribute(A,3));g.setIndex(ix);
  add(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,vertexShader:`attribute vec3 tg,a;`+hv+`void main(){vec3 p=sway(position,a.x,a.y*6.);vy=p.y;vec3 cw=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-p;vec3 sd=normalize(cross(tg,cw));
   float w=.021*smoothstep(0.,.12,a.x)*(1.-smoothstep(.72,1.,a.x));p+=sd*a.z*w-normalize(cw)*.012;c=shade(p,tg,a.x,a.y*.45);c.rgb*=.8;}`,fragmentShader:hf}),4);}
 {const n=NS*NK,P=new Float32Array(n*3),D=new Int8Array(n*4),A=new Float32Array(n*2),ix=new Uint32Array(NS*(NK-1)*2);let q=0;
  for(let s=0;s<NS;s++){const i=Math.floor(rnd()*NG),nb=near[i],j=nb.length?nb[Math.floor(rnd()*nb.length)]:i,w=rnd(),r=rnd(),o=[gau()*.026,gau()*.026,gau()*.026],fly=rnd()<.02?[gau()*.05,gau()*.03,gau()*.05]:[0,0,0],cut=1-rnd()*.12;
   for(let k=0;k<NK;k++){const u=k/(NK-1),x=k*cut,k0=Math.floor(x),k1=Math.min(NK-1,k0+1),fr=x-k0,f=.35+.65*Math.sin(Math.PI*Math.min(1,u*.9+.1)),e=s*NK+k;
    for(let a=0;a<3;a++){const g=(m,t)=>g0[(m*NK+t)*3+a],v=(g(i,k0)*(1-fr)+g(i,k1)*fr)*(1-w)+(g(j,k0)*(1-fr)+g(j,k1)*fr)*w;P[e*3+a]=v+o[a]*f+fly[a]*u*u}
    A[e*2]=u;A[e*2+1]=r;if(k<NK-1){ix[q++]=e;ix[q++]=e+1}}
   for(let k=0;k<NK;k++){const a=(s*NK+Math.max(0,k-1))*3,b=(s*NK+Math.min(NK-1,k+1))*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.hypot(x,y,z)||1,e=(s*NK+k)*4;D[e]=x/l*127;D[e+1]=y/l*127;D[e+2]=z/l*127}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('tg',new T.BufferAttribute(D,4,true));g.setAttribute('a',new T.BufferAttribute(A,2));g.setIndex(new T.BufferAttribute(ix,1));
  const m=new T.LineSegments(g,new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:`attribute vec4 tg;attribute vec2 a;`+hv+`void main(){vec3 p=sway(position,a.x,a.y*6.);vy=p.y;c=shade(p,tg.xyz,a.x,a.y);c.a=mix(.82,.0,smoothstep(.80,1.,a.x));}`,fragmentShader:hf}));
  m.renderOrder=5;m.frustumCulled=false;G.add(m);}}

let W=1,Hh=1,mob=false,ch=[];
const size=()=>{const b=cv.parentElement.getBoundingClientRect();W=b.width;Hh=b.height;mob=innerWidth<=800;R.setSize(W,Hh,false);cam.aspect=W/Hh;ch=[...document.querySelectorAll('.ch')]};
addEventListener('relayout',size);addEventListener('tex',()=>window.__ready=ready);new ResizeObserver(size).observe(cv.parentElement);size();

const mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
const goal=()=>{ // chapter position from the text blocks themselves, holding still while one is centred
  const line=innerHeight*(mob?.62:.5);let p=0;
  const m=ch.map(e=>{const r=e.firstElementChild.getBoundingClientRect();return mob?r.top+40:r.top+r.height/2});
  for(let i=0;i<m.length-1;i++) if(line>=m[i]) p=i+Math.min(1,(line-m[i])/(m[i+1]-m[i]));
  const i=Math.floor(p),f=p-i;return i+ease(Math.min(1,Math.max(0,(f-.2)/.6)));
};
const st={p:goal(),mx:0,my:0,tx:0,ty:0,dir:root.dir==='rtl'?-1:1}, v=new T.Vector3(), tmp=new T.Color();
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){st.tx=e.clientX/innerWidth*2-1;st.ty=e.clientY/innerHeight*2-1}},{passive:true});
const pins=[[.21,.24,.66],[0,.0,.85],[.08,-.22,.78],[.34,-.42,.38],[.2,.5,.66]];
let t0=0,last=0,blink=0;

function frame(now,still){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;const c=calm.matches||still;
  const g=goal();st.p=c?g:mix(st.p,g,1-Math.exp(-dt*5));
  const dir=root.dir==='rtl'?-1:1;st.dir=dir;
  st.mx=mix(st.mx,c?0:st.tx,.05);st.my=mix(st.my,c?0:st.ty,.05);
  const i=Math.min(K.length-2,Math.floor(st.p)),f=Math.min(1,st.p-i),a=K[i],b=K[i+1],m=k=>mix(a[k],b[k],f),mv=k=>a[k].map((x,j)=>mix(x,b[k][j],f));
  const time=c?0:now/1000;U.time.value=time;
  if(!t0)t0=now;
  // eyes open on arrival, then blink now and then
  if(!c&&now-t0>4000&&now>blink+4200+1500*Math.sin(now))blink=now;const bl=c?0:Math.max(0,1-Math.abs(now-blink-110)/110);
  const wake=c?1:ease(Math.min(1,Math.max(0,(now-t0-500)/900)));
  U.shut.value=Math.max(1-wake,m('shut'),blink?bl:0);
  G.scale.x=st.dir;G.rotation.set(m('tilt')+st.my*.05,st.dir*m('yaw')+st.mx*.13+(c?0:.025*Math.sin(time*.5)),0,'XYZ');
  const fo=mv('f');U.foc.value.set(...fo);U.rad.value=m('r');U.on.value=m('on')*(Math.abs(f-.5)*2);
  U.sh.value=m('sh');U.lx.value=m('lx')*st.dir+(c?0:.10*Math.sin(time*.45))+st.mx*.25;R.setClearColor(0,0);
  const inn='#'+tmp.copy(a.in).lerp(b.in,f).getHexString();tmp.copy(a.bg).lerp(b.bg,f);
  const css='#'+tmp.getHexString();if(css+st.dir!==st.css2){st.css=css;st.css2=css+st.dir;const s=document.getElementById('top').style;s.setProperty('--bg',css);s.setProperty('--in',inn);s.setProperty('--gx',(st.dir>0?73:27)+'%');document.getElementById('top').classList.toggle('lt',st.p>3.5);document.getElementById('pins').classList.toggle('lt',st.p>3.5)}
  G.updateMatrixWorld();const at=mv('at');v.set(...at).applyMatrix4(G.matrixWorld);
  let d=m('d');if(mob)d*=Math.max(1.0,.86/cam.aspect*1.02);else d*=Math.max(1,1.35/cam.aspect);
  cam.position.set(v.x,v.y+.04,v.z+d);cam.lookAt(v);
  const ox=mob?0:-W*.235*st.dir, oy=mob?-Hh*.05:-Hh*.02;cam.setViewOffset(W,Hh,ox,oy,W,Hh);
  R.render(scene,cam);
  // labels beside the face on the first screen
  const op=mob?0:Math.max(0,1-st.p*5)*wake, P=document.querySelectorAll('.pin'), wrap=document.getElementById('pins');
  wrap.style.opacity=op;wrap.style.visibility=op?'visible':'hidden';
  if(op){const pr=q=>{const w=v.set(...q).applyMatrix4(G.matrixWorld).project(cam);return[(w.x+1)/2*W,(1-w.y)/2*Hh]};
   const mid=pr([0,0,0])[0],rad=Hh*.30;
   P.forEach((e,n)=>{const q=pins[n],w=e.children[2].offsetWidth+20,[x,y]=pr(q),L=Math.max(20,st.dir>0?Math.min(mid+rad,W-w)-x:x-Math.max(mid-rad,w));
    e.style.flexDirection=st.dir>0?'row':'row-reverse';e.children[1].style.width=L+'px';
    e.style.transform=st.dir>0?`translate(${x-5}px,${y-22}px)`:`translate(${x+6}px,${y-22}px) translateX(-100%)`})}
}
const hd=()=>{ // the header takes the tone of whatever lies under it
  const el=[...document.querySelectorAll('[data-tone]')].reverse().find(e=>{const r=e.getBoundingClientRect();return r.top<=34&&r.bottom>34});
  let t=el?el.dataset.tone:'dark',c='';
  if(el&&el.id==='sl')t=document.querySelectorAll('.sl')[+(document.querySelector('.dots [aria-current=true]')||{dataset:{s:0}}).dataset.s]?.dataset.t||'dark';
  if(el&&el.id==='top')t=st.p>3.5?'light':'dark';
  root.classList.toggle('hl',t==='light')};
let vis=true,raf=0;
const loop=n=>{raf=0;frame(n);hd();if(vis)raf=requestAnimationFrame(loop)};
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf&&!window.__still){last=performance.now();raf=requestAnimationFrame(loop)}}).observe(document.getElementById('top'));
addEventListener('scroll',hd,{passive:true});addEventListener('slide',hd);
window.__frame=()=>{size();frame(performance.now(),true);hd()};
}
}
