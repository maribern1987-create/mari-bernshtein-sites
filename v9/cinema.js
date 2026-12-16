/* Scene, chapter interactions and local video. All motion is optional. */
(() => {
 'use strict';
 const one=(s,root=document)=>root.querySelector(s);
 const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const app=one('#app');
 const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
 const phone=matchMedia('(max-width:760px)');
 const life=new IntersectionObserver(items=>{
   for(const entry of items)if(entry.isIntersecting){
     entry.target.classList.add('reached');
     life.unobserve(entry.target);
   }
 },{threshold:.18});
 let stop=()=>{},chapters=[],frame=0;
 // A family of curves drawn from the three existing method symbols.
 function drawOrbits(){
   const section=one('#HM05 .inside');
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.classList.add('orbits');
   svg.setAttribute('viewBox','-182 -89 364 178');
   svg.setAttribute('aria-hidden','true');
   let group='';
   for(let j=0;j<39;j++){
     const a=j/38, r=a*Math.PI, w=92+53*Math.cos(r);
     const y=30*Math.sin(2*r);
     group+='<ellipse cx="'+(a*72-36)+'" cy="'+y+'" rx="'+w+'" ry="'+(35+29*a)+'" transform="rotate('+(18*Math.sin(r+1)-9)+')" opacity="'+(.25+.49*a)+'"/>';
   }
   svg.innerHTML=group;
   section.append(svg);
   const paths=all('ellipse',svg);
   let current=0;
   function change(index){
     if(index===current)return;
     current=index;
     paths.forEach((shape,j)=>{
       const a=j/38, r=Math.PI*a;
       const offset=index===1?Math.sin(r)*26:index===2?Math.sin(2*r)*46:index===3?32-64*a:0;
       const angle=index===1?55*a-10:index===2?38*Math.sin(2*r):index===3?-12:0;
       if(!index)shape.style.removeProperty('transform');
       else shape.style.transform='translate('+((a-.5)*18)+'px,'+offset+'px) rotate('+angle+'deg) scale('+(index===2?.76:.85)+')';
     });
   }
   all('.method-choice',section).forEach((a,i)=>{
     ['focus','pointerenter'].forEach(ev=>a.addEventListener(ev,()=>change(i+1)));
     ['blur','pointerleave'].forEach(ev=>a.addEventListener(ev,()=>change(0)));
   });
 }
 function onScroll(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     if(motion.matches)return;
     const height=innerHeight;
     app.style.setProperty('--read',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-height)));
     for(const el of chapters){
       const box=el.getBoundingClientRect();
       if(box.top<height && box.bottom>0){
         const travel=clamp((height/2-box.top-box.height/2)/(height+box.height),-.5,.5);
         el.style.setProperty('--drift',(travel*Math.min(74,box.height*.13)).toFixed(1)+'px');
       }
     }
   });
 }
 function init(){
   stop();life.disconnect();chapters=[];
   let hero=one('.cinema');
   if(hero){
     if(!one('.orbits'))drawOrbits();
     all('.principles,.intro-autograph,.therapy-methods,.session-facts').forEach(el=>life.observe(el));
     chapters=all('#HM04,#HM06,.note-scene');
     const cards=all('#HM02 .topic-card');
     const show=el=>cards.forEach(card=>card.classList.toggle('current-plate',card===el));
     for(const card of cards){
       card.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')show(card)});
       card.addEventListener('focus',()=>show(card));
     }
     const closeSet=window.createPassage(one('#HM04')),closeFilm=scene(hero);
     stop=()=>{closeSet();closeFilm()};
   }else{
     const pageId=document.body.dataset.view;
     const data=window.PROTOTYPE_DATA;
     const page=data.pages[pageId];
     const category=page?.presentation_parent || page?.parent || '';
     const mood=['TG_REL','TG_WORK','TG_BODY','TG_PARENT','TG_CHILD','H21','A01','M01','M02','M05','H02'].some(id=>id===category||id===pageId)?'hall':
         ['H23','TP36','TOPICS','A02','A07','TG_EMO','TG_ANX','TG_SELF','REQUEST_GUIDE'].some(id=>id===category||id===pageId)?'projection':'curtain';
     const story=one('.subpage');
     if(story)story.dataset.mood=mood;
   }
   onScroll();
 }
 new MutationObserver(init).observe(app,{childList:true});
 document.addEventListener('scroll',onScroll,{passive:true});
 document.addEventListener('pointermove',ev=>{
   const prices=ev.target.closest?.('#HM06 .home-prices');
   if(prices&&!motion.matches){
     const r=prices.getBoundingClientRect();
     prices.style.setProperty('--light',100*clamp((ev.clientX-r.left+.13*innerWidth)/(r.width+.26*innerWidth))+'%');
   }
 },{passive:true});
 window.addEventListener('resize',onScroll,{passive:true});
 motion.addEventListener('change',()=>{
   chapters.forEach(el=>el.style.removeProperty('--drift'));init();
 });
 const screen=document.createElement('dialog');
 screen.className='film-dialog';
 screen.setAttribute('aria-label','Видео-знакомство с Мари Бернштейн');
 screen.innerHTML='<video controls playsinline preload="none"></video><button class="film-close" aria-label="Закрыть видео">×</button>';
 document.body.append(screen);
 const movie=one('video',screen);
 screen.addEventListener('close',()=>{movie.pause();movie.removeAttribute('src');movie.load()});
 screen.addEventListener('click',e=>{if(e.target.closest('.film-close')||e.target===screen)screen.close()});
 document.addEventListener('click',e=>{
   const film=e.target.closest('[data-film]');
   if(film){
     const intro=one('#HM03 video'); if(!intro)return;
     all('video').forEach(v=>v.pause());
     movie.src=intro.src;movie.poster=intro.poster;
     screen.showModal();movie.play().catch(()=>{});
   }
   if(!e.target.closest('#site-nav,#menu-toggle')&&one('#site-nav.open')){
     one('#site-nav').classList.remove('open');one('#menu-toggle').setAttribute('aria-expanded','false');
   }
 });
 
 let hasEntered=false;
 function scene(root){
   const el=s=>one(s,root), takes=all('.take',root),cues=all('[data-cue]',root);
   const screenBox=root.parentElement,actor=el('.actor'),salon=el('.room'),panel=el('.viewfinder'),film=el('.projection video');
   const set=el('.base-set'),type=el('.credits'),script=el('.script'),machine=el('.machine'),door=el('.door');
   const curtains=el('.velour'),wipe=el('.wipe'),lens=el('.lens'),brush=lens.getContext('2d');
   const controller=new AbortController(), listen=(target,type,fn)=>target.addEventListener(type,fn,{passive:true,signal:controller.signal});
   const score=window.roomScore(el('.soundtrack'));
   const reduced=motion.matches;
   let cloth;
   if(!reduced){try{cloth=window.createVelour(curtains)}catch{curtains.hidden=true}}
   listen(curtains,'webglcontextlost',()=>{curtains.hidden=true;cloth=null});
   let w=0,h=0,run=0,previous=0,loop=0,progress=0,raw=0,shot=0,dest=0,cut=null,visible=true,dialogOpen=false,initial=false;
   let aimX=0,aimY=0,x=0,y=0,seed=27679,begin=performance.now(),carry=0,expected=-1,endBy=0;
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   const smooth=i=>{const a=clamp(i);return a*a*(3-2*a)};
   const ease=i=>1-Math.pow(1-clamp(i),3);
   const dust=Array.from({length:260},()=>[rand(),rand(),rand(),rand()*Math.PI*2]);
   const source=one('#HM03 video')?.getAttribute('src');
   const next=el('.next-take');
   const preview=()=>{
     if(shot!==2||dialogOpen||!visible||document.hidden||reduced||navigator.connection?.saveData||root.getBoundingClientRect().bottom<=0||all('video').some(v=>v!==film&&!v.paused)){
       film.pause();return;
     }
     if(source&&!film.getAttribute('src')){film.src=source;film.muted=true}
     if(film.paused)film.play().catch(()=>{});
   };
   const updateDialogs=()=>{
     const state=!!one('dialog[open]');
     if(state===dialogOpen)return;
     dialogOpen=state;score.fade(state);preview();start();
   };
   listen(screen,'close',preview);
   const watcher=new MutationObserver(updateDialogs);
   for(const d of all('dialog'))watcher.observe(d,{attributes:true,attributeFilter:['open']});
   function setTake(k){
     shot=k;root.dataset.take=String(k);
     for(const [i,take] of takes.entries()){
       if(i!==k && take.contains(document.activeElement))cues[k].focus({preventScroll:true});
       take.inert=i!==k;cues[i].setAttribute('aria-pressed',String(i===k));
     }
     next.setAttribute('aria-label',k===2?'К принципам работы':'Следующий кадр');
     preview();
   }
   function position(){
     const rect=screenBox.getBoundingClientRect();
     run=Math.max(1,rect.height-h);
     raw=clamp(-rect.top/run)*2.22;
     const inFrame=rect.top<=1 && -rect.top<run+8;
     root.classList.toggle('in-gate',inFrame);
     if(!inFrame&&-rect.top>run+30)score.off();
     if(expected>=0 && (performance.now()>endBy||Math.abs(raw-expected)<.04))expected=-1;
     const frameNo=expected>=0?expected:raw;
     dest=frameNo<.53?0:frameNo<1.53?1:2;
     if(!initial||reduced||rect.bottom<0 || document.hidden){
       if(!initial||shot!==dest)setTake(dest);
       progress=raw;cut=null;
     }
     initial=true;
     root.style.setProperty('--exposed',String(clamp(.15+(raw-dest+.22)*.95)));
     if(reduced){drawCamera(0,0,1);return}
     start();
   }
   function cue(n){
     const top=scrollY+screenBox.getBoundingClientRect().top;
     expected=n;dest=n;endBy=performance.now()+1450;
     window.scrollTo({top:top+run*n/2.22,behavior:reduced?'instant':'smooth'});
     if(reduced){progress=n;setTake(n);drawCamera(0,0,1)}
     start();
   }
   for(const [i,c] of cues.entries())listen(c,'click',()=>cue(i));
   listen(next,'click',()=>{
     if(shot===2){one('.principles').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});return}
     cue(shot+1);
   });
   listen(root,'keydown',e=>{
     if(e.target.closest('.chapter-timeline')&&['ArrowRight','ArrowLeft'].includes(e.key)){
       const n=clamp(shot+(e.key==='ArrowRight'?1:-1),0,2);cues[n].focus({preventScroll:true});cue(n);
     }
   });
   for(const type of ['touchstart','wheel'])listen(window,type,()=>{expected=-1});
   listen(root,'pointermove',ev=>{
     if(ev.pointerType==='touch')return;
     const r=root.getBoundingClientRect();aimX=2*(ev.clientX-r.left)/w-1;aimY=2*(ev.clientY-r.top)/h-1;
   });
   listen(root,'pointerleave',()=>{aimX=aimY=0});
   function resize(){
     w=root.clientWidth;h=root.clientHeight;
     const k=Math.min(devicePixelRatio,1.35,1700/w);
     lens.width=Math.round(w*k);lens.height=Math.round(h*k);brush.setTransform(k,0,0,k,0,0);
     cloth?.resize(w,h);position();
   }
   function drawCamera(t,splice,open){
     const drift=reduced?0:Math.sin(.36*t)*.009;
     const local=clamp(progress-shot+.5);
     const dolly=reduced?0:(local-.5)*.16+splice*.12;
     root.style.setProperty('--x',x.toFixed(3));root.style.setProperty('--y',y.toFixed(3));
     if(shot===0){
       const entry=1-open;
       actor.style.transform='translate3d('+(-x*13+entry*12)+'px,'+(y*-5+entry*16)+'px,0) scale('+(1+drift+1.57*dolly-.09*entry)+')';
       set.style.transform='scale('+(1.04+drift*.45+dolly*.36+.052*entry)+') translate('+x*6+'px,'+y*4+'px)';
       type.style.transform='translate3d(0,'+((reduced?0:clamp(progress)*h*.079)+splice*25)+'px,0)';
       type.style.opacity=String(1-.8*splice);
     }else if(shot===1){
       salon.style.transform='scale('+(1.12+dolly*1.05+drift)+') translate('+(-x*9-25*dolly)+'px,'+(-4*y)+'px)';
       door.style.transform='translateX('+(-69-29*local-6*x+32*splice)+'%)';
       script.style.translate=(splice*-3)+'vw 0';script.style.opacity=String(1-.85*splice);
     }else{
       machine.style.transform='scale('+(1.105+dolly+drift)+') translate('+(-8*x)+'px,'+(-7*y)+'px)';
       panel.style.transform='rotateY('+(-6+local*8+x*6-26*splice)+'deg) rotateX('+(-y*4)+'deg) scale('+(1+dolly*.6-.19*splice)+')';
     }
   }
   function photograph(t){
     brush.clearRect(0,0,w,h);
     const startX=shot===2 ? .14 : .94,sunX=startX*w+x*50;
     brush.save();brush.globalCompositeOperation='lighter';
     const sunY=shot===2 ? -.08 : -.036;
     const glow=brush.createRadialGradient(sunX,sunY*h,0,sunX,sunY*h,Math.max(w,h)*.54);
     glow.addColorStop(0,'rgba(255,154,60,.13)');glow.addColorStop(1,'rgba(200,88,40,0)');
     brush.fillStyle=glow;brush.fillRect(0,0,w,h);
     // Light through a moving slatted shutter. Each shaft widens away from its source.
     const length=w*.7;
     for(let i=0;i<5;i++){
       const v=sunY*h+(i-1)*h*.058;
       const dx=shot===2?1:-1;
       const vx=sunX+dx*length,vy=v+h*(.6+.055*i+.025*y)+12*Math.sin(.28*t);
       const g=brush.createLinearGradient(sunX,v,vx,vy);
       g.addColorStop(0,'rgba(255,161,67,.060)');g.addColorStop(.46,'rgba(247,142,58,.024)');g.addColorStop(.87,'rgba(255,145,67,0)');
       brush.fillStyle=g;brush.beginPath();brush.moveTo(sunX,v);brush.lineTo(sunX,v+6);brush.lineTo(vx,vy+h*.125);brush.lineTo(vx,vy);brush.fill();
     }
     for(const [a,b,z,f] of dust){
       const d=1/(.4+z*2.7),px=w*a+(x*22+Math.sin(.31*t+f)*9)*d,py=h*((b+1-t*.006*d%1)%1)+d*(8*Math.cos(.42*t+f)+y*16);
       const edge=Math.abs(px/w-.5);
       if(shot===0 && edge<(w<761?.32:.135)&&py<h*.57)continue;
       const cross=shot===2?1-a:a;
       const intensity=clamp(.05+.92*Math.exp(-10*Math.abs((1-cross)*.93-b+.09)));
       const alpha=intensity*(.28+.28*Math.sin(.72*t+f))+.023;
       const r=d*d*.52+.32;
       brush.beginPath();brush.arc(px,py,r,0,6.284);
       brush.fillStyle='rgba(255,201,125,'+(alpha/(1+.38*d))+')';brush.fill();
       if(d>1.3){
         brush.fillStyle='rgba(255,162,69,'+alpha*.12+')';brush.beginPath();brush.arc(px,py,r*2.2,0,6.284);brush.fill()
       }
     }
     brush.restore();
   }
   function tick(now){
     loop=0;
     if(reduced||!visible||document.hidden||dialogOpen)return;
     start();
     const elapsed=now-previous;
     if(elapsed<(cut||dest!==shot||now-begin<1800?15:(w<761?40:32)))return;
     const dt=clamp(elapsed/1000,.001,.1);previous=now;carry+=dt;
     const k=1-Math.exp(-7.3*dt);
     x+=(aimX-x)*k;y+=(aimY-y)*k;progress+=(raw-progress)*k;
     if(dest!==shot&&!cut)cut={start:now,goal:dest};
     let splice=0;
     if(cut){
       const f=clamp((now-cut.start)/820);
       if(f<.5)cut.goal=dest;
       if(f>=.5&&shot!==cut.goal)setTake(cut.goal);
       splice=smooth(1-Math.abs(2*f-1));
       if(f===1)cut=null;
     }
     const open=hasEntered?1:ease((now-begin)/1620);
     if(open===1)hasEntered=true;
     const aperture=open*(1-splice);
     if(cloth)cloth.draw(carry,aperture,x,y);
     wipe.style.opacity=String(cloth?clamp((splice-.8)*4.9):clamp(splice*1.22));
     drawCamera(carry,splice,open);photograph(carry);
   }
   function start(){if(!loop && !reduced && visible&&!dialogOpen&&!document.hidden)loop=requestAnimationFrame(tick)}
   const io=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting;
     if(!visible){score.off();setTake(dest);cut=null}
     preview();start();
   });
   io.observe(root);
   listen(document,'visibilitychange',()=>{score.fade(document.hidden||dialogOpen);preview();start()});
   listen(document,'scroll',position);
   const ro=new ResizeObserver(resize);ro.observe(root);resize();
   if(reduced){wipe.style.opacity=0;setTake(dest)}
   start();
   return ()=>{
     controller.abort();watcher.disconnect();io.disconnect();ro.disconnect();cancelAnimationFrame(loop);cloth?.end();
     score.dispose();film.pause();brush.clearRect(0,0,w,h);
   }
 }
 init();
})();
