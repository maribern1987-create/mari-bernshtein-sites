(() => {
  'use strict';
  const qs=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>[...el.querySelectorAll(s)];
  const app=qs('#app'),cinema=qs('.cinema'),film=qs('video',cinema);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const ease='cubic-bezier(.16,.83,.25,1)';
  let returnTo,controller;
  function showIntro(button){
    returnTo=button;
    const source=qs('#HM03 video');if(!source)return;
    all('video').forEach(v=>v.pause());
    if(film.src!==source.src)film.src=source.src;
    cinema.showModal();film.play().catch(()=>{});
  }
  cinema.addEventListener('click',e=>{if(e.target===cinema||e.target.matches('button'))cinema.close()});
  cinema.addEventListener('close',()=>{film.pause();returnTo?.focus({preventScroll:true})});
  document.addEventListener('click',e=>{
    if(e.target.closest('.watch'))showIntro(e.target.closest('.watch'));
    if(!e.target.closest('.site-header')&&qs('.nav.open'))qs('#menu-toggle').click();
  });

  // One contact sheet, three photographs. Keyboard, tap and drag share a single index.
  function cover(){
    const bindery=qs('.frames'),front=qs('.frontispiece');
    if(!bindery)return;
    const photos=all('.frame'),proofs=all('.proof'),pencil=qs('.pencil path');
    let active=0,grab=null,dragged=false,animating=null;
    const mark=document.createElement('span');mark.className='turn-mark';mark.setAttribute('aria-hidden','true');bindery.append(mark);
    const index=n=>(n+photos.length)%photos.length;
    const move=(n,dir=0)=>{
      const next=index(n);
      if(next===active)return;
      const forward=(dir||next-active)>0,prev=active;
      active=next;
      animating?.cancel();
      photos.forEach((frame,i)=>{
        frame.classList.toggle('is-behind',i===prev);
        frame.classList.toggle('is-front',i===active);
        frame.setAttribute('aria-hidden',String(i!==active));
        proofs[i].setAttribute('aria-pressed',String(i===active));
      });
      front.dataset.print=String(active+1);front.style.setProperty('--frame',active);
      qs('.frame-nav b').textContent=String(active+1).padStart(2,'0');
      if(reduce.matches||!bindery.animate)return;
      // The wipe acts on an outer mask. The portrait silhouettes stay intact.
      const sheet=photos[next].firstElementChild;
      animating=sheet.animate([{clipPath:forward?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:630,easing:ease});
      animating.onfinish=()=>photos[prev].classList.remove('is-behind');
      pencil.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:470,easing:ease});
    };
    proofs.forEach((el,i)=>el.addEventListener('click',()=>move(i)));
    all('[data-flip]').forEach(el=>el.addEventListener('click',()=>{const n=Number(el.dataset.flip);move(active+n,n)}));
    bindery.addEventListener('keydown',e=>{
      const dir=({ArrowRight:1,ArrowLeft:-1,Enter:1,' ':1})[e.key];if(!dir)return;
      e.preventDefault();move(active+dir,dir);
    });
    function cursor(e){
      const r=bindery.getBoundingClientRect();
      if(fine.matches&&!reduce.matches){
        mark.textContent=e.clientX<r.left+r.width*.5?'←':'→';
        mark.style.transform='translate3d('+(e.clientX-r.left)+'px,'+(e.clientY-r.top)+'px,0) translate(-50%,-50%)';
        mark.hidden=e.clientY-r.top<r.height*.16;
      }
    }
    bindery.addEventListener('pointermove',e=>{
      cursor(e);
      if(!grab||e.pointerId!==grab.id)return;
      const d=e.clientX-grab.x;
      if(Math.abs(d)>8)dragged=true;
      if(dragged&&!reduce.matches)bindery.style.setProperty('--pull',clamp(d*.13,-20,20)+'px');
    });
    bindery.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      grab={x:e.clientX,y:e.clientY,id:e.pointerId};dragged=false;
      bindery.setPointerCapture(e.pointerId);
    });
    function release(){bindery.style.removeProperty('--pull');grab=null}
    bindery.addEventListener('pointercancel',release);
    bindery.addEventListener('pointerup',e=>{
      if(!grab)return;
      const dx=e.clientX-grab.x,dy=e.clientY-grab.y,r=bindery.getBoundingClientRect();
      if(Math.abs(dx)>Math.max(Math.abs(dy),32)){const dir=dx<0?1:-1;move(active+dir,dir)}
      else if(!dragged&&Math.abs(dy)<14){const dir=e.clientX<r.left+r.width*.5?-1:1;move(active+dir,dir)}
      release();
    });
  }

  function paper(signal){
    const hero=qs('.frontispiece'),subject=qs('.nameplate'),ink=qs('.ink-signature'),note=qs('.note-scene'),quote=qs('.pullquote');
    if(!hero)return;
    const cards=all('#HM02 .topic-card');
    cards.forEach((el,i)=>{
      function choose(){cards.forEach(card=>card.classList.toggle('is-current',card===el))}
      el.addEventListener('pointerenter',choose);el.addEventListener('focus',choose);
      if(!i)choose();
    });
    if(!reduce.matches&&window.IntersectionObserver&&Element.prototype.animate){
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          observer.unobserve(entry.target);
          const el=entry.target;
          if(el.matches('.pullquote')){el.classList.add('underlined');continue}
          const delay=(+el.dataset.order||0)*54;
          el.animate([{clipPath:'inset(0 0 24% 0)',transform:'translateY(22px)'},{clipPath:'inset(0)',transform:'none'}],{duration:790,easing:ease,delay});
        }
      },{threshold:.18});
      all('.pullquote,.intro-media,.review-covers .round-review-frame,.session-media .intro-film,.cs-track .cs-card').forEach((el,i)=>{el.dataset.order=i%5;observer.observe(el)});
      signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
    }
    let timer;
    function scroll(){
      timer=0;
      if(reduce.matches)return;
      const r=hero.getBoundingClientRect(),progress=clamp(-r.top/r.height,0,1);
      if(r.bottom>0){
        subject.style.setProperty('--set',progress*8+'vw');
        ink.style.setProperty('--tilt',progress*9+'deg');
        hero.style.setProperty('--walk',progress*-5+'vw');
      }
      const factor=el=>clamp((el.getBoundingClientRect().top-innerHeight*.54)/innerHeight,-1,1);
      note.style.setProperty('--note',factor(note)*31+'px');
      quote.style.setProperty('--shift',factor(quote)*1.6+'vw');
    }
    window.addEventListener('scroll',()=>{if(!timer)timer=requestAnimationFrame(scroll)},{signal,passive:true});
    signal.addEventListener('abort',()=>cancelAnimationFrame(timer),{once:true});scroll();
  }
  function bind(){
    if(cinema.open)cinema.close();
    controller?.abort();controller=new AbortController();
    const prices=qs('#HM06 .inside');
    if(prices&&!qs('.actions',prices)){
      const row=document.createElement('div');row.className='actions';
      const link=document.createElement('a');link.className='button quiet';link.href='#A02';link.dataset.page='A02';link.textContent='Подробнее о стоимости';
      row.append(link,qs('.header-book').cloneNode(true));row.lastChild.classList.remove('header-book');prices.append(row);
    }
    const sub=qs('.subpage');
    if(sub){
      const heads=all('h2',sub).filter(el=>!el.closest('dialog,details,.article-preview')&&el.textContent.trim().length<110);
      if(heads.length>=2&&heads.length<=12&&!qs('.cs-widget,.mixed-review-grid',sub)){
        const index=document.createElement('nav');
        index.className='reading-index';index.setAttribute('aria-label','В этом разделе');
        sub.classList.add('with-index');
        const items=heads.map((heading,i)=>{
          const a=document.createElement('a');
          if(!heading.id)heading.id='chapter-'+i;
          a.href='#'+document.body.dataset.view+'/'+heading.id;
          a.dataset.anchor=heading.id;
          a.textContent=heading.textContent;
          index.append(a);return a;
        });
        qs('h1',sub)?.after(index);
        function update(){
          let focus=0;
          heads.forEach((head,i)=>{if(head.getBoundingClientRect().top<innerHeight*.42)focus=i});
          items.forEach((a,i)=>a.classList.toggle('current',i===focus));
        }
        window.addEventListener('scroll',update,{passive:true,signal:controller.signal});
        update();
      }
    }
    const footer=qs('.footer');
    if(footer&&!qs('.return',footer)){
      const top=document.createElement('a');top.href='#main';top.className='return';top.setAttribute('aria-label','В начало страницы');
      top.innerHTML='<img loading="lazy" alt="" width="350" height="74" src="../v8/assets/logo-handwritten.png"><svg width="26" height="30" viewBox="0 0 24 28" fill="none" stroke="currentColor"><path d="M12 27V2m-8 8 8-8 8 8"/></svg>';
      top.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});qs('#main').focus({preventScroll:true})});
      footer.append(top);
    }
    if(!reduce.matches&&sub?.animate){
      sub.animate([{opacity:.55,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:470,easing:ease});
      qs('h1',sub)?.animate([{clipPath:'inset(0 0 95% 0)'},{clipPath:'inset(0 0 -10% 0)'}],{duration:550,easing:ease});
    }
    cover();paper(controller.signal);
  }
  window.v11AnchorMotion=el=>!reduce.matches&&Math.abs(el.getBoundingClientRect().top)<innerHeight*2.7?'smooth':'instant';
  new MutationObserver(bind).observe(app,{childList:true});
  bind();
})();
