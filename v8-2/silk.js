/* Each fibre follows a twisted band. Sort short sections in depth so folds
   weave over and under each other without compositing the visitor's photos. */
(() => {
 const app=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI}=Math, tau=2*PI, clamp=n=>Math.min(1,Math.max(0,n));
 let paused=false;
 const still=()=>paused||reduce.matches;
 function weave(canvas,kind,signal){
   const ctx=canvas.getContext('2d',{alpha:true}); if(!ctx)return;
   let w,h,frame=0,last=0,visible=false,phase=0,x=0,y=0,tx=0,ty=0,stage=0,target=0;
   const knot=kind==='knot', price=kind==='price';
   const host=canvas.closest('section'), rows=knot?36:24, count=knot?160:120, stride=5;
   const colors=Array.from({length:96},(_,i)=>{
     const v=i/95;
     const c=knot||price?[[128,68,46],[227,142,88],[255,237,196]]:[[116,44,32],[205,111,63],[255,231,173]];
     const a=c[v<.5?0:1],b=c[v<.5?1:2];
     return 'rgb('+a.map((n,j)=>Math.round(n+(b[j]-n)*(v<.5?2*v:2*v-1))).join(',')+')';
   });
   function draw(t){
     if(!w||!h)return;
     ctx.clearRect(0,0,w,h);
     const points=[],segments=[], turn=.20*x+.14*sin(t*.63), tilt=.3*y+.23*cos(t*.52);
     const ct=cos(turn),st=sin(turn),cp=cos(tilt),sp=sin(tilt);
     for(let i=0;i<=count;i++){
       const f=i/count,u=tau*f;let X,Y,Z,twist,r;
       if(knot){
         const a=stage/3;
         const radius=.56+.245*cos(3*u+t*.18)*(1-a);
         const angle=2*u+.22*sin(u*3+t*.23);
         X=radius*cos(angle)*(1-a)+a*.69*cos(u);
         Y=radius*sin(angle)*(1-a)+a*.66*sin(u);
         Z=.38*sin(3*u+t*.18)*(1-a)+.23*a*sin(2*u+t*.26);
         const q=Y*cp-Z*sp;Z=Y*sp+Z*cp;Y=q;
         const z=Z*ct-X*st;X=X*ct+Z*st;Z=z;
         twist=3*u+.86*sin(u+t*.45)+t*.19;
         r=.14+.032*sin(4*u+t);
       }else{
         X=2.15*(f-.5)+.08*sin(2*u+.4+t*.16)*sin(PI*f);
         Y=.24*sin(1.38*u-1.6+t*.17)+.19*sin(2*u+.4+t*.18)+.16*y*sin(PI*f);
         Z=.6*cos(u*2+t*.18)+.24*x;
         twist=1.5*u+t*.31+.8*sin(u*2);
         r=.29+.06*sin(2*u);
       }
       points.push({X,Y,Z,twist,r});
       if(i%stride===0&&i<count)segments.push(i);
     }
     for(let i=0;i<=count;i++){
       const p=points[i],b=points[i===count?(knot?1:i):i+1],a=points[i===0?(knot?count-1:0):i-1];
       const dx=b.X-a.X,dy=b.Y-a.Y,len=Math.hypot(dx,dy)||1;
       p.ax=knot?-dy/len:-.055*dy/len;p.ay=knot?dx/len:1;
       p.light=.42+.17*sin(p.twist)+.18*p.Z+.09*cos(i*.17-t*.55);
     }
     segments.sort((a,b)=>points[a].Z-points[b].Z);
     const sx=w*.5,sy=h*.5;
     ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=knot?1.3:1;
     if(!knot){
       // One stroke per strand avoids seams where translucent parts meet.
       for(let j=0;j<rows;j++){
         const v=2*j/(rows-1)-1,gradient=ctx.createLinearGradient(0,0,w,0);
         ctx.beginPath();
         for(let k=0;k<=count;k++){
           const b=points[k],r=b.r*v*cos(b.twist+.33*v);
           if(k%stride===0){
             const sheen=Math.pow(Math.max(0,cos(b.twist*2+v*3.1+t*.42)),6);
             gradient.addColorStop(clamp((1+b.X)/2),colors[Math.floor(95*clamp(b.light+.45*sheen+.09*v+.06*sin(j*13.7)))]);
           }
           ctx.lineTo(sx*(1+b.X+r*b.ax),sy*(1+b.Y+r*b.ay));
         }
         ctx.strokeStyle=gradient;ctx.globalAlpha=j===0||j===rows-1?.96:price?.60:.68;ctx.stroke();
       }
       return;
     }
     for(const i of segments){
       const a=points[i];
       for(let j=0;j<rows;j++){
         const v=(j/(rows-1)-.5)*2;
         const shine=Math.pow(Math.max(0,cos(a.twist*2+v*3.1+t*.42)),8);
         const l=clamp(a.light+.43*shine+.075*sin(j*13.7)+.09*v);
         ctx.strokeStyle=colors[Math.floor(l*95)];
         ctx.globalAlpha=(j===0||j===rows-1)?.97:.8;
         ctx.beginPath();
         for(let k=i;k<=i+stride;k++){
           const b=points[k],rb=b.r*v*cos(b.twist+.33*v);
           ctx.lineTo(sx*(1+b.X+rb*b.ax),sy*(1+b.Y+rb*b.ay));
         }
         ctx.stroke();
       }
     }
   }
   function tick(now){
     frame=0;if(!visible||signal.aborted||document.hidden)return;
     if(now-last>39||still()){
       if(!still())phase+=Math.min(.07,(now-last)/1000);
       last=now;x+=(tx-x)*.12;y+=(ty-y)*.12;stage+=(target-stage)*(still()?1:.095);
       draw(phase);
     }
     if(!still())frame=requestAnimationFrame(tick);
   }
   function play(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
   const resize=new ResizeObserver(()=>{
     const d=Math.min(devicePixelRatio,1.8);
     w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
     ctx.setTransform(d,0,0,d,0,0);draw(phase);
   });
   resize.observe(canvas);
   const watcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()});
   watcher.observe(canvas);
   host.addEventListener('pointermove',e=>{
     if(still())return;
     const r=host.getBoundingClientRect();tx=2*(e.clientX-r.left)/r.width-1;ty=2*(e.clientY-r.top)/r.height-1;
   },{passive:true,signal});
   host.addEventListener('pointerleave',()=>tx=ty=0,{signal});
   document.addEventListener('visibilitychange',play,{signal});reduce.addEventListener('change',play,{signal});
   host.addEventListener('silkchange',play,{signal});
   signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);watcher.disconnect();resize.disconnect()});
   return i=>{target=i;play()};
 }
 let controller,current;
 function init(){
   if(current===app.querySelector('#main'))return;
   current=app.querySelector('#main');
   controller?.abort();controller=new AbortController();
   const {signal}=controller, hero=app.querySelector('#HM01');
   if(!hero)return;
   const one=s=>app.querySelector(s);
   function art(parent,kind){
     const c=document.createElement('canvas');c.className='silk silk-'+kind;c.setAttribute('aria-hidden','true');
     parent.append(c);return weave(c,kind,signal)||(()=>{});
   }
   art(one('.mari-hero'),'hero');art(one('#HM06'),'price');
   const journey=one('#HM04'), list=journey.querySelector('ol');
   const figure=document.createElement('div');figure.className='sculpture';
   figure.innerHTML='<div class="phase" aria-hidden="true"></div>';
   list.before(figure);const unfold=art(figure,'knot');
   const steps=[...list.children],phase=figure.firstElementChild;
   function select(i){
     steps.forEach((s,j)=>{s.classList.toggle('chosen',i===j);s.querySelector('button').setAttribute('aria-pressed',String(i===j))});
     phase.textContent='0'+(i+1)+'   /   04'; unfold(i);
   }
   steps.forEach((s,i)=>{
     const heading=s.querySelector('h3'),button=document.createElement('button');
     button.type='button';button.textContent=heading.textContent.trim();
     heading.replaceChildren(button);
     button.addEventListener('click',()=>select(i));button.addEventListener('focus',()=>select(i));
     s.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(i)});
   });
   select(0);
   const switches=[one('.mari-hero'),figure].map(parent=>{
     const button=document.createElement('button');
     button.type='button';button.className='silk-control';
     parent.append(button);return button;
   });
   function toggleLabel(){
     for(const b of switches){
       const hint=paused?'Включить движение нитей':'Приостановить движение нитей';
       b.title=hint;b.setAttribute('aria-label',hint);
       b.innerHTML='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="'+(paused?'M5 3L17 10L5 17Z':'M5 3h3v14H5zM12 3h3v14h-3z')+'"/></svg>';
     }
   }
   switches.forEach(b=>b.addEventListener('click',()=>{
     paused=!paused;toggleLabel();
     app.querySelectorAll('.silk').forEach(c=>c.closest('section').dispatchEvent(new Event('silkchange')));
   }));
   toggleLabel();
   const bar=document.createElement('span');bar.className='page-thread';one('.header-inner').append(bar);
   let raf=0;
   function update(){
     raf=0;bar.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
     const box=journey.getBoundingClientRect();
     if(!still()&&box.top<innerHeight&&box.bottom>0&&!journey.matches(':hover,:focus-within')){
       const i=Math.min(3,Math.floor(4*clamp((innerHeight*.72-box.top)/(box.height*.87))));
       if(!steps[i].classList.contains('chosen'))select(i);
     }
   }
   window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update)},{signal,passive:true});update();
   signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
   const reveal=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-light');reveal.unobserve(e.target)}
   },{rootMargin:'0px 0px -3%'});
   app.querySelectorAll('.topic-card,.intro-copy,.method-choice,.article-preview,.support-reasons,.session-facts li,.note-scene').forEach((el,i)=>{
     el.style.setProperty('--delay',(i%3)*65+'ms');reveal.observe(el);
   });
   signal.addEventListener('abort',()=>reveal.disconnect());
 }
 init();new MutationObserver(init).observe(app,{childList:true});
})();
