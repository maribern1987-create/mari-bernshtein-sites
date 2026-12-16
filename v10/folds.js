/* A parametric textile. Two depth-tested surfaces pass behind and in front
   of the original portrait. Each vertex receives the same spring state. */
(() => {
 const vertex = `
 precision highp float;
 attribute vec2 coord;
 uniform float t,layer,aspect,progress,compact;
 uniform vec2 hand;
 uniform vec3 shape;
 varying vec3 normal,position;
 varying vec2 uv;
 const float tau=6.28318530718;
 vec3 centre(float u){
   float p=u*tau;
   float beat=t*.34;
   float drift=sin(beat)*.045;
   float x=u;
   float y;
   float z;
   float m=compact;
   float r=shape.y;
   float k=shape.z;
   if(layer<.5){
     x=.505+(.486-.084*m+.06*sin(3.*p+beat*.55))*cos(p+sin(p*3.+beat*.6)*(.16+.09*r));
     y=.47+(.212-.073*m)*sin(p*2.+.55+drift*2.+.85*r-.75*k)+.067*cos(p+.3+beat*.26)+.035*sin(4.*p+t*.3);
     z=.26*sin(p+.33)+.22*cos(3.*p+beat*.4);
     x+=.042*sin(2.*p+beat)*k;
     y+=progress*.106*cos(p*3.-.75);
   }else{
     x=-.16+u*1.32;
     float f=(x-.45);
     y=.79-.32*f*f-.24*f+(.054+.036*k)*sin(7.*x-2.15+drift*2.+.64*r)+.026*cos(12.*x+t*.26);
     y+=.116*exp(-13.*f*f)-.13-.038*m;
     y+=.12*k*cos(10.*x)+.037*r*sin(13.*x+t*.21);
     z=.17*cos(p+t*.08)+.12*sin(2.*p-1.6)+.13*k*cos(3.*p);
     y+=progress*(.16*cos(6.*x)-.11);
   }
   vec2 delta=vec2(x-.5,y-.47)-hand*.52;
   float nearby=exp(-dot(delta,delta)*6.);
   x+=hand.x*(.048+nearby*.095)+.045*hand.y*cos(2.*p+.5);
   y+=hand.y*(.075+.13*nearby)+hand.x*.064*sin(p*2.);
   return vec3((x-.5)*aspect,y-.5,z);
 }
 vec3 fold(float u,float v){
   float p=u*tau;
   float beat=t*.29;
   float twist=layer<.5 ? p*2.+.73*sin(3.*p-beat*.64)+.5*sin(beat*.8)+.82 : p*1.85+1.15*sin(p*2.+beat*.36)+1.;
   twist+=.32*hand.x+.44*hand.y+.25*sin(beat+p)+shape.y*1.25+shape.z*2.35+progress*(1.9+cos(p));
   vec3 tangent=normalize(centre(u+.001)-centre(u-.001));
   vec3 side=normalize(cross(tangent,vec3(0.,0.,1.)));
   vec3 up=cross(tangent,side);
   float w = layer<.5 ? .161+.036*cos(p*3.+.4) : .146+.064*cos(p*2.+1.8);
   w*=mix(1.,.75,compact)*(1.+shape.z*.16+shape.y*.12);
   float bend=(v*v-.34)*(.53+.28*sin(p*3.+beat))+.11*sin(v*4.+p*3.+beat)+.035*sin(v*11.+p*5.+beat);
   float a=cos(twist)*v-sin(twist)*bend;
   float b=sin(twist)*v+cos(twist)*bend;
   vec3 pos=centre(u)+w*(side*a+up*b);
   return pos;
 }
 void main(){
   float u=coord.x,v=coord.y;
   vec3 pos=fold(u,v);
   vec3 du=fold(u+.00065,v)-fold(u-.00065,v);
   vec3 dv=fold(u,v+.002)-fold(u,v-.002);
   normal=normalize(cross(du,dv));
   position=pos;
   uv=coord;
   float lens=1.+pos.z*.12;
   gl_Position=vec4(2.*pos.x*lens/aspect,-2.*pos.y*lens,-pos.z,1.);
 }`
 const fragment=`
 #extension GL_OES_standard_derivatives : enable
 precision highp float;
 varying vec3 normal,position;
 varying vec2 uv;
 uniform float t,layer,aspect,progress,compact;
 uniform vec2 hand;
 uniform vec3 shape;
 float hat(float x,float at,float width){float a=(x-at)/width;return exp(-a*a);}
 vec3 dye(float x){
   vec3 cold=mix(vec3(.122,.04,.62),vec3(.44,.30,1.),smoothstep(.0,.52,x));
   vec3 hot=mix(vec3(1.,.175,.04),vec3(1.,.51,.25),smoothstep(.65,.97,x));
   vec3 a=mix(cold,hot,smoothstep(.43,.69,x));
   a+=vec3(.22,.06,.10)*hat(x,.54,.11);
   vec3 b=mix(vec3(.02,.31,.40),vec3(.23,.94,.85),smoothstep(.13,.53,x));
   b=mix(b,vec3(.82,.92,.35),smoothstep(.6,.9,x));
   vec3 c=mix(vec3(.27,.025,.17),vec3(.94,.15,.41),smoothstep(.14,.55,x));
   c=mix(c,vec3(1.,.75,.61),smoothstep(.52,.98,x));
   return a*shape.x+b*shape.y+c*shape.z;
 }
 void main(){
   vec3 n=normalize(normal);
   if(n.z<0.)n=-n;
   float v=uv.y, u=uv.x*6.2831853;
   float angle=u*(layer<.5?3.:2.)+1.75*v+.75*sin(t*.24+u);
   float coord=(v*.5+.5)*(77.+17.*layer);
   float aa=1.-smoothstep(.2,.82,fwidth(coord));
   float wave=sin(coord*6.2831853);
   float rib=wave*aa;
   vec3 view=normalize(vec3(-position.xy*.47,1.3));
   float facing=abs(dot(n,view));
   vec3 refl=reflect(-view,n);
   float edge=pow(1.-facing,3.);
   float mixAxis=.52+.28*sin(angle)+.23*n.x+.095*cos(2.*u-v*2.+t*.4)+hand.x*.23;
   vec3 hue=dye(mixAxis);
   float key=dot(n,normalize(vec3(-.25,-.6,.79)));
   float band=dot(refl,normalize(vec3(.25,.82,.54)))+.07*rib;
   float orth=dot(refl,normalize(vec3(-.83,.21,.56)))+.04*rib;
   float dim=.13+.87*smoothstep(-.30,.73,key);
   float silk=.66+.34*cos(angle+v*1.7);
   float grooves=1.-aa*(.19-.19*cos(coord*6.2831853))-.12*aa*hat(fract(coord),.5,.105);
   float sheen=.4*hat(band,.17,.42)+.45*hat(orth,-.05,.32);
   vec3 col=hue*(.14+dim*.76)*silk;
   col+=hue*sheen*.73;
   col*=grooves;
   col+=mix(hue,vec3(1.,.83,.91),.54)*(.55*hat(band,.35,.15)+.25*hat(orth,.23,.09))*grooves;
   col+=vec3(.94,.89,1.)*(.44*hat(band,.42,.045)+.45*hat(orth,.07,.039)+.47*hat(orth,-.74,.07));
   col+=vec3(.66,.65,1.)*edge*.6;
   col+=mix(hue,vec3(1),.6)*aa*hat(fract(coord),.18,.065)*(.2+.43*sheen);
   col+=vec3(1.,.8,.66)*.42*exp(-105.*(1.-abs(v)));
   col*=.76+.29*position.z+.17*cos(3.*u+t*.16)+.09*layer;
   if(layer<.5)col*=.82;
   col=mix(col,vec3(.99,.48,.44)*dot(col,vec3(.3,.55,.15)),.075);
   col+=.013*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
   gl_FragColor=vec4(col,1.);
 }`
 const app=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const sheets=[]
 const parts=['t','layer','aspect','progress','compact','hand','shape']
 function surface(layer){
   const el=document.createElement('canvas'),gl=el.getContext('webgl',{alpha:true,antialias:devicePixelRatio<1.6,premultipliedAlpha:true,powerPreference:'low-power'})
   if(!gl||!gl.getExtension('OES_standard_derivatives'))return null
   const program=gl.createProgram()
   for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const shader=gl.createShader(type)
     gl.shaderSource(shader,src);gl.compileShader(shader)
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
     gl.attachShader(program,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program)
   const columns=196,rows=42,pts=[],tris=[]
   for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
     pts.push(i/columns,j/rows*2-1)
     const a=i+(columns+1)*j,b=a+columns+1
     if(i<columns&&j<rows)tris.push(a,a+1,b,b,a+1,b+1)
   }
   const loc=Object.fromEntries(parts.map(k=>[k,gl.getUniformLocation(program,k)]))
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW)
   const pos=gl.getAttribLocation(program,'coord')
   gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tris),gl.STATIC_DRAW)
   gl.enable(gl.DEPTH_TEST)
   gl.clearColor(0,0,0,0)
   el.addEventListener('webglcontextlost',()=>el.parentNode?.classList.remove('rendered'))
   return {el,draw(w,h,dpr,time,pointer,shape,progress,compact){
     if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
       el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
       gl.viewport(0,0,el.width,el.height)
     }
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     gl.uniform1f(loc.t,time);gl.uniform1f(loc.layer,layer)
     gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.progress,progress)
     gl.uniform2fv(loc.hand,pointer);gl.uniform3fv(loc.shape,shape)
     gl.uniform1f(loc.compact,compact)
     gl.drawElements(gl.TRIANGLES,tris.length,gl.UNSIGNED_SHORT,0)
     el.parentElement?.classList.add('rendered')
   }}
 }
 let stage,active=false,frame=0,last=0,elapsed=0,paused=reduce.matches,observer,sizewatch,index=0
 const hand=[0,0],target=[0,0],velocity=[0,0],state=[1,0,0]
 let travel=0,slow=0,budget=1800000
 function paint(now){
   frame=0
   if(!stage||!active||document.hidden||document.querySelector('dialog[open]'))return
   if(now-last<30&&!paused){schedule();return}
   if(last&&!paused&&now-last>66)slow++
   if(slow>=6&&budget>450000){budget*=.65;slow=0}
   const dt=Math.min(.05,Math.max(0,(now-last)/1000))
   last=now
   if(!paused)elapsed+=dt
   for(let i=0;i<2;i++){
     velocity[i]+=(105*(target[i]-hand[i])-16*velocity[i])*dt
     hand[i]+=velocity[i]*dt
   }
   for(let i=0;i<3;i++)state[i]+=((index===i?1:0)-state[i])*(paused?1:1-Math.exp(-dt*3.4))
   const w=stage.clientWidth,h=stage.clientHeight
   travel+=((paused?0:Math.min(1,scrollY/h))-travel)*.14
   const dpr=Math.min(devicePixelRatio,1.6,Math.sqrt(budget/(w*h)))
   for(const s of sheets)s?.draw(w,h,dpr,elapsed,hand,state,travel,Math.max(0,Math.min(1,(1.02-w/h)*1.75)))
   if(!paused&&sheets[0])schedule()
 }
 function schedule(){if(!frame&&stage&&active&&!document.hidden)frame=requestAnimationFrame(paint)}
 function controls(){
   const pause=stage.querySelector('.still')
   pause.setAttribute('aria-pressed',String(paused))
   pause.setAttribute('aria-label',paused?'Включить движение':'Остановить движение')
   stage.classList.toggle('paused',paused)
   stage.dataset.shape=index
   document.body.dataset.shape=index
   schedule()
 }
 function boot(){
   observer?.disconnect();sizewatch?.disconnect()
   stage=app.querySelector('.exhibit')
   if(!stage){active=false;return}
   const wraps=stage.querySelectorAll('.mesh')
   if(!sheets.length) {
     try{sheets.push(surface(0),surface(1))}catch(e){console.warn('Fallback',e.message);sheets.push(null,null)}
   }
   if(sheets.every(Boolean)) {
     sheets.forEach((s,i)=>wraps[i].replaceChildren(s.el))
     stage.dataset.engine='webgl'
   }else{stage.dataset.engine='fallback';stage.querySelector('.still').hidden=true;paused=true}
   stage.addEventListener('pointermove',e=>{
     if(paused)return
     const r=stage.getBoundingClientRect()
     target[0]=2*((e.clientX-r.left)/r.width-.5);target[1]=2*((e.clientY-r.top)/r.height-.5)
   },{passive:true})
   stage.addEventListener('pointerleave',()=>target.fill(0))
   stage.querySelector('.morph').addEventListener('click',()=>{index=(index+1)%3;controls()})
   stage.querySelector('.still').addEventListener('click',()=>{paused=!paused;controls()})
   observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;schedule()})
   sizewatch=new ResizeObserver(schedule)
   sizewatch.observe(stage);observer.observe(stage)
   controls()
 }
 reduce.addEventListener('change',()=>{paused=reduce.matches;if(stage)controls()})
 document.addEventListener('visibilitychange',schedule)
 document.addEventListener('close',schedule,true)
 new MutationObserver(boot).observe(app,{childList:true})
 boot()
})()
