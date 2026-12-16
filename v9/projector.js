/* A pair of independently gathered velvet legs, modelled in camera space.
   Vertex corrugation, grazing light and view-dependent pile, no image deformation. */
window.createVelour = canvas => {
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',premultipliedAlpha:true});
 if(!gl)return;
 const prog=gl.createProgram();
 function compile(type,src){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(prog,shader);gl.deleteShader(shader);
 }
 compile(gl.VERTEX_SHADER,`
   precision highp float;
   attribute vec3 cloth;
   uniform vec4 action;
   uniform float aspect;
   varying vec3 n;
   varying vec3 eye;
   varying float hollow;
   varying vec2 uv;
   const float PI=3.14159265;
   vec3 clothPoint(float s,float v,float side){
     float t=action.x, q=action.y;
     float sweep=sin(PI*q);
     float slack=(1.-v)*(1.-v);
     float pull=q + sweep*(.12*sin(3.*v+side*.21)-.09*slack);
     float edge=-.032+pull*(.998+.045*sin(v*4.05+.6)+.012*sin(t*.71+v*5.+side));
     edge+=action.z*.032*side*q;
     float phase=43.*s+1.4*side+.47*sin(15.*s+side)+slack*(1.9*sin(.91*t+6.*s)+1.4*sweep)+.5*sin(2.4*v+3.*s);
     float fold=cos(phase)+.27*sin(2.*phase+.3)+.115*cos(3.*phase);
     float swell=.73+.18*cos(15.*s+v)+.15*slack;
     float sidePos=edge+s*(1.42-.89*q)+.018*sin(phase)*swell;
     float z=.047*fold*swell+.027*sin(15.*s+4.*v+side)+.02*slack;
     return vec3(side*(aspect*sidePos-z*.5),v*2.50-1.25,z);
   }
   void main(){
     float side=cloth.z;
     vec3 p=clothPoint(cloth.x,cloth.y,side);
     vec3 dx=clothPoint(cloth.x+.001,cloth.y,side)-p;
     vec3 dy=clothPoint(cloth.x,cloth.y+.002,side)-p;
     n=normalize(side*cross(dx,dy));
     eye=normalize(vec3(action.z*.18,action.w*.18,2.4)-p);
     uv=cloth.xy;hollow=p.z;
     float w=1.-.44*p.z;
     gl_Position=vec4(p.x/aspect,p.y,-p.z,w);
   }`);
 compile(gl.FRAGMENT_SHADER,`
  precision highp float;
  varying vec3 n,eye;
  varying float hollow;
  varying vec2 uv;
  uniform vec4 action;
  float noise(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  void main(){
    vec3 N=normalize(n),V=normalize(eye);
    vec3 L=normalize(vec3(.85+action.z*.6,.69+action.w*.23,.68));
    float diff=max(dot(N,L),0.);
    float pile=pow(1.-abs(dot(N,V)),3.);
    float rim=pow(max(0.,dot(N,normalize(L+V))),12.);
    float ao=smoothstep(-.075,.07,hollow);
    float fleck=noise(uv*vec2(870.,1090.));
    float light=(.3+.7*uv.y)*(.52+.48*ao)*(.92+fleck*.13);
    vec3 col=vec3(.039,.008,.01)+light*(diff*vec3(.43,.025,.037)+pile*vec3(.24,.048,.03)+rim*vec3(.18,.055,.017));
    col*=.88+.12*sin(9.*uv.y+uv.x*13.+action.x*.45);
    col*=mix(1.,.51,action.y);
    gl_FragColor=vec4(col,1.);
  }`);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const pts=[],idx=[],sx=168,sy=36;
 for(const side of [-1,1]){
   const off=pts.length/3;
   for(let j=0;j<=sy;j++)for(let i=0;i<=sx;i++){
    pts.push(i/sx,j/sy,side);
    if(i===sx||j===sy)continue;
    let a=off+j*(sx+1)+i,b=a+sx+1;
    idx.push(a,a+1,b,b,a+1,b+1);
   }
 }
 const vertex=gl.createBuffer(),element=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(prog,'cloth');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
 const act=gl.getUniformLocation(prog,'action'),aspect=gl.getUniformLocation(prog,'aspect');
 gl.enable(gl.DEPTH_TEST);
 return {
   resize(w,h){
    const dpr=Math.min(devicePixelRatio,1.3,1540/w);
    canvas.width=w*dpr;canvas.height=h*dpr;
    gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,w/h);
   },
   draw(t,aperture,x,y){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(act,t,aperture,x,y);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   },
   end(){gl.deleteBuffer(vertex);gl.deleteBuffer(element);gl.deleteProgram(prog);gl.clear(gl.COLOR_BUFFER_BIT)}
 }
};

/* The score only starts with a deliberate press of the sound control. */
window.roomScore = button => {
 let audio,master,echo,interval,playing=false,beat=0,next=0;
 const chords=[[41,48,55,60,64,69],[38,45,53,60,64,69],[34,41,53,60,62,69],[36,43,52,55,62,67]];
 function note(midi,at,level,length,soft){
   const f=440*Math.pow(2,(midi-69)/12);
   for(const [o,g,decay] of (soft?[[1,.68,1],[1.002,.35,.92],[2,.135,.77]]:[[1,.8,1],[2,.3,.62],[3.002,.1,.25],[4.004,.036,.16]])){
     const osc=audio.createOscillator(),gain=audio.createGain();
     osc.frequency.value=f*o;osc.connect(gain);gain.connect(master);
     gain.gain.setValueAtTime(.00001,at);
     gain.gain.exponentialRampToValueAtTime(level*g,at+(soft?1.1:.024));
     gain.gain.exponentialRampToValueAtTime(.00001,at+length*decay);
     osc.start(at);osc.stop(at+length*decay+.05);
     osc.onended=()=>{osc.disconnect();gain.disconnect()};
   }
 }
 function advance(){
   if(!playing||audio.state!=='running')return;
   if(next<audio.currentTime)next=audio.currentTime+.05;
   while(next<audio.currentTime+.4){
     const bar=Math.floor(beat/8)%4,step=beat%8,c=chords[bar];
     if(step===0){note(c[0],next,.15,9,true);note(c[1],next+.2,.08,8,true)}
     const key=[2,4,5,-1,3,-1,4,-1][step];
     if(key>=0)note(c[key]+(Math.floor(beat/32)%2&&step===6?12:0),next,.099,4.2,false);
     beat++;next+=.79;
   }
 }
 function fade(out){
   if(!master)return;
   master.gain.cancelScheduledValues(audio.currentTime);
   master.gain.setTargetAtTime(out ? .00001 : .37,audio.currentTime,.12);
 }
 function off(){
   if(!playing&&!audio)return;
   playing=false;button.setAttribute('aria-pressed','false');clearInterval(interval);fade(true);
   const closing=audio;setTimeout(()=>{if(closing&&closing.state!=='closed')closing.close().catch(()=>{})},700);audio=master=null;
 }
 async function toggle(){
  if(playing){off();return}
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  audio=new Audio();master=audio.createGain();master.gain.value=.001;master.connect(audio.destination);
  echo=audio.createDelay();echo.delayTime.value=.415;const feedback=audio.createGain();feedback.gain.value=.21;
  master.connect(echo);echo.connect(feedback);feedback.connect(echo);feedback.connect(audio.destination);
  const active=audio;
  next=0;beat=0;playing=true;button.setAttribute('aria-pressed','true');
  try{await active.resume()}catch{if(audio===active)off();return}
  if(!playing||audio!==active)return;fade(false);advance();interval=setInterval(advance,140);
 }
 button.addEventListener('click',toggle);
 return {off,fade,dispose(){off();button.removeEventListener('click',toggle)}};
};
/* A perspective set for the four steps. Each threshold is measured in the
   1672 by 941 source plate. Projective UVs stay locked to the walls and
   floor as the viewer crosses the first threshold. */
window.createPassage = (section) => {
 if(!section || location.protocol==='file:' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 const mobile=matchMedia('(max-width:760px)');
 const canvas=document.createElement('canvas'),photo=new Image();
 canvas.className='corridor';canvas.setAttribute('aria-hidden','true');
 const steps=[...section.querySelectorAll('.compact-steps button')];
 const events=new AbortController();
 let gl,program,buf,tex,view,cam,alive=true,active=false,ready=false,exe=0,before=0,depth=0,choice=0,travel=0,aim=0,side=0,W=0,H=0;
 const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.max(0,Math.min(1,t));
 const projection=`
   precision highp float;
   attribute vec3 plate;
   uniform vec4 view;
   uniform vec3 cam;
   varying vec3 texCoord;
   varying vec3 world;
   void main(){
     float z=plate.z;
     world=vec3((plate.xy-vec2(510.,473.))*z,z);
     vec3 point=world-cam;
     texCoord=vec3(plate.xy/vec2(1672.,941.)*z,z);
     vec2 ndc=point.xy*view.xy + view.zw*point.z;
     gl_Position=vec4(ndc,.985*point.z-.12,point.z);
   }`;
 const develop=`
   precision highp float;
   uniform sampler2D image;
   uniform vec3 cam;
   varying vec3 texCoord;
   varying vec3 world;
   void main(){
     vec2 uv=texCoord.xy/texCoord.z;
     vec3 colour=texture2D(image,uv).rgb;
     float floorLight=smoothstep(42.,192.,world.y);
     float sun=sin(0.021*(world.x+world.z*284.)+cam.z*1.14);
     float lamp=exp(-0.000035*dot(world.xy-vec2(88.,-28.),world.xy-vec2(88.,-28.)));
     vec3 warm=vec3(1.,.54,.20);
     colour+=warm*(.045*floorLight*sun*sun+.1*lamp*cam.z)*colour;
     gl_FragColor=vec4(colour,1.);
   }`;
 function initiate(){
   if(!alive)return;
   gl=canvas.getContext('webgl',{antialias:true,alpha:false,depth:true,powerPreference:'low-power'});
   if(!gl)return;
   program=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,projection],[gl.FRAGMENT_SHADER,develop]]){
     const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
     const ok=gl.getShaderParameter(sh,gl.COMPILE_STATUS);
     if(ok)gl.attachShader(program,sh);
     gl.deleteShader(sh);if(!ok)return;
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
   gl.useProgram(program);
   const coords=[];
   function rect(x,y,r,b,front,back=front){
     return [[x,y,front],[r,y,front],[r,b,back],[x,b,back]];
   }
   let boundary=rect(0,0,1672,941,1,.59);
   function surround(inner){
     for(let i=0;i<4;i++){
       let j=(i+1)%4;
       coords.push(...boundary[i],...boundary[j],...inner[i],...inner[i],...boundary[j],...inner[j]);
     }
     boundary=inner;
   }
   // The flat wall, both leaves of a door, the next room, its jambs, then the back wall.
   surround(rect(241,62,687,751,1));
   surround(rect(292,94,645,721,1.15));
   surround(rect(349,201,620,649,1.60));
   surround(rect(376,229,594,632,1.60));
   surround(rect(386,238,590,616,1.72));
   surround(rect(418,293,578,584,2.38));
   surround(rect(435,311,561,574,2.38));
   surround(rect(440,316,559,564,2.49));
   surround(rect(451,329,556,550,2.83));
   coords.push(...boundary[0],...boundary[1],...boundary[3],...boundary[3],...boundary[1],...boundary[2]);
   buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(program,'plate');
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
   tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo);
   gl.enable(gl.DEPTH_TEST);
   gl.clearColor(.09,.021,.021,1);view=gl.getUniformLocation(program,'view');cam=gl.getUniformLocation(program,'cam');
   drawCount=coords.length/3;
   ready=true;resize();canvas.classList.add('projecting');
 }
 let drawCount=0;
 function resize(){
   if(!ready||!alive)return;
   W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
   let d=Math.min(1.7,devicePixelRatio,1540/W);
   canvas.width=W*d;canvas.height=H*d;
   gl.viewport(0,0,canvas.width,canvas.height);
   const scale=Math.max(W/993,H/935);
   gl.uniform4f(view,2*scale/W,-2*scale/H,mobile.matches?0:-.12,0);
   render();
 }
 function render(){
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform3f(cam,side-6*Math.sin(depth*3.2),-7*depth,depth);
   gl.drawArrays(gl.TRIANGLES,0,drawCount);
 }
 function tick(t){
   exe=0;if(!active||!alive||!ready||document.hidden)return;
   const dt=Math.max(.005,Math.min(.055,(t-before)*.001));before=t;
   const target=travel*.19+[0,.19,.42,.71,1.055][choice];
   depth=mix(depth,target,1-Math.exp(-4.3*dt));side=mix(side,aim,1-Math.exp(-5.3*dt));
   render();
   if(Math.abs(depth-target)>.0005||Math.abs(side-aim)>.02)start();
 }
 function start(){if(!exe&&ready&&active&&alive)exe=requestAnimationFrame(tick)}
 function focus(){
   choice=steps.findIndex(b=>b.getAttribute('aria-expanded')==='true')+1;
   start();
 }
 const watchStep=new MutationObserver(focus);
 steps.forEach(b=>watchStep.observe(b,{attributes:true,attributeFilter:['aria-expanded']}));
 function scroll(){
   if(!active)return;
   const r=section.getBoundingClientRect();
   travel=clamp((innerHeight-r.top)/(innerHeight+r.height));start();
 }
 function listen(el,key,fn){el.addEventListener(key,fn,{passive:true,signal:events.signal})}
 listen(section,'pointermove',ev=>{
   if(ev.pointerType==='touch'||!active)return;
   aim=(ev.clientX/innerWidth-.5)*24;start()
 });
 listen(section,'pointerleave',()=>{aim=0;start()});listen(window,'scroll',scroll);
 listen(canvas,'webglcontextlost',()=>{ready=false;canvas.classList.remove('projecting')});
 listen(document,'visibilitychange',start);
 const io=new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting;
   if(active&&!photo.src){photo.onload=initiate;photo.src='art/passage.webp'}
   if(active){focus();scroll()}
 },{rootMargin:'240px 0px'});
 const ro=new ResizeObserver(resize);
 section.prepend(canvas);io.observe(section);ro.observe(canvas);
 return ()=>{
   alive=false;events.abort();ro.disconnect();io.disconnect();watchStep.disconnect();cancelAnimationFrame(exe);
   if(tex)gl.deleteTexture(tex);if(buf)gl.deleteBuffer(buf);if(program)gl.deleteProgram(program);
   canvas.remove()
 };
};
