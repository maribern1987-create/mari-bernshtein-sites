(() => {
  const app = document.querySelector('#app')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const $ = (s, root = app) => root.querySelector(s)
  const all = (s, root = app) => [...root.querySelectorAll(s)]
  let art, chapter, moving = false, intro, lastTopic
  const scene = () => {
    moving = false
    if(reduced.matches) return
    if(art && scrollY < innerHeight*1.65) {
      const travel = Math.max(0,scrollY)
      art.style.setProperty('--lift',travel*.18+'px')
      art.style.setProperty('--person-y',travel*.05+'px')
      art.style.setProperty('--turn',travel*.025+'deg')
    }
    if(chapter) {
      const r=chapter.getBoundingClientRect()
      if(r.bottom>0 && r.top<innerHeight) {
        const distance=(r.top+r.height*.5-innerHeight*.5)/(innerHeight+r.height)
        chapter.style.setProperty('--drift',(-distance*10)+'%')
      }
    }
  }
  function onScroll(){
    if(!moving) {moving=true;requestAnimationFrame(scene)}
  }
  window.addEventListener('scroll',onScroll,{passive:true})
  function chooseTopic(card){
    if(!card||card===lastTopic)return
    const look=$('.topic-look')
    if(!look)return
    lastTopic=card
    all('img',look).forEach(i=>i.classList.toggle('show',i.dataset.for===card.dataset.image))
    $('p',look).textContent=$('.sr-topic-hint',card).textContent
  }
  const viewer=document.createElement('dialog')
  viewer.className='meet-dialog'
  viewer.setAttribute('aria-label','Видео-знакомство с Мари')
  viewer.innerHTML='<button aria-label="Закрыть видео">×</button><video controls playsinline preload="none"></video>'
  const film=$('video',viewer)
  document.body.append(viewer)
  viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.closest('button'))viewer.close()})
  viewer.addEventListener('close',()=>film.pause())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()})
  function illustrate(page,group){
    const sub=$('.subpage')
    const groupArt={TG_REL:'04',TG_ANX:'02',TG_FEAR:'03',TG_SELF:'08-framed',TG_WORK:'05',TG_BODY:'06',TG_EMO:'09'}
    const special={TP36:'01',TP24:'07',TP37:'09',TP38:'09',TP29:'02',TP40:'02',TP43:'04'}
    const scene=special[page]||groupArt[page]||groupArt[group]
    if(scene){
      sub.style.setProperty('--still','url("../v8/assets/topics/scenes/'+scene+'.webp")')
      sub.classList.add('still-life')
    }
    if(['M01','M02','M05','A01','TG_PARENT','TG_CHILD'].includes(page))sub.classList.add('optical')
    if(['TP42','TP45','A07','TG_EMO','REQUEST_GUIDE'].includes(page))sub.classList.add('chroma-page')
    if(page==='TOPICS') {
      for(const row of all('.topic-grid .topic-card',sub)) {
        const id=row.dataset.page
        if(!groupArt[id])continue
        const preview=()=>sub.style.setProperty('--guide','url("../v8/assets/topics/scenes/'+groupArt[id]+'.webp")')
        row.addEventListener('pointerenter',preview)
        row.addEventListener('focus',preview)
      }
    }
  }
  function decorate(){
    if(viewer.open)viewer.close()
    art=$('.exhibit')
    intro=$('#HM03 video')
    chapter=null
    lastTopic=null

    if(art) {
      const process=$('#HM04 h2')
      process.insertAdjacentHTML('afterend','<div class="glass" aria-hidden="true">'+[1,2,3,4].map(i=>'<img data-study="'+i+'" src="art/study-'+i+'.webp" alt="" loading="lazy">').join('')+'</div>')
      chapter=$('.glass')
      chapter.dataset.phase='1'
      const modes=all('.therapy-methods li')
      modes.forEach((mode,i)=>{
        const change=()=>$('#HM05').dataset.method=i
        mode.addEventListener('pointerenter',change)
        mode.addEventListener('focusin',change)
      })
      const statement=$('.hero-story p')
      const sentences=statement.textContent.split('. ')
      if(sentences.length===2){
        const rest=document.createElement('span')
        rest.textContent=sentences[1]
        statement.replaceChildren(sentences[0]+'. ',rest)
      }
      const look=document.createElement('div')
      look.className='topic-look'
      look.setAttribute('aria-hidden','true')
      look.innerHTML='<div class="topic-window"></div><p></p>'
      const heading=$('#HM02 h2'),column=document.createElement('div')
      column.className='topic-column'
      heading.before(column)
      column.append(heading,look)
      const cards=all('#HM02 .topic-card')
      cards.forEach((card,i)=>{
        const image=new Image()
        image.alt=''
        image.loading='lazy'
        image.src=$('source',card).srcset
        image.dataset.for=card.dataset.image=String(i)
        $('.topic-window',look).append(image)
        card.addEventListener('pointerenter',()=>chooseTopic(card))
        card.addEventListener('focus',()=>chooseTopic(card))
      })
      chooseTopic(cards[0])
      const lines=Array.from({length:42},(_,i)=>{
        const n=i/41
        return '<path d="M-40 '+(60+400*n)+' C '+(280+n*75)+' '+(-125+480*n)+', '+(80+n*160)+' '+(650-n*685)+', 600 '+(370+n*132)+' S 990 '+(n*652)+', 1280 '+(400-n*380)+'"/>'
      }).join('')
      $('#HM06').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="pleats" preserveAspectRatio="none" viewBox="0 0 1200 510">'+lines+'</svg>')
      $('#HM06 .inside').insertAdjacentHTML('beforeend','<div class="actions price-links"><a class="button primary" href="#native-contact" data-form="BOOK">Записаться</a><a href="#A02" data-page="A02">Стоимость и форматы</a></div>')
      onScroll()
    }
    if($('.subpage')) {
      const page=document.body.dataset.view
      const group=window.PROTOTYPE_DATA.pages[page]?.parent
      const mode=page==='H21'?'profile':page==='A05'?'voices':page==='SITEMAP'?'directory':group||page.startsWith('TG_')?'topic':'article'
      $('.subpage').dataset.mode=mode
      illustrate(page,group)
    }
    $('.footer').insertAdjacentHTML('beforeend','<div class="footnote"><a data-page="H01" href="#H01" aria-label="На главную, Мари Бернштейн">Мари Бернштейн</a><button type="button" class="rewind" aria-label="Наверх">↑</button></div>')
  }
  app.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduced.matches)return
    if(art && scrollY<innerHeight){
      art.style.setProperty('--mx',((e.clientX/innerWidth-.5)*18)+'px')
      art.style.setProperty('--my',((e.clientY/innerHeight-.5)*14)+'px')
    }
    if(e.target.closest('.glass')&&chapter) {
      const r=chapter.getBoundingClientRect()
      chapter.style.setProperty('--light-x',(e.clientX-r.left)+'px')
      chapter.style.setProperty('--light-y',(e.clientY-r.top)+'px')
    }
  },{passive:true})
  function toggleStep(item,open){
    all('.compact-steps button').forEach(button=>button.setAttribute('aria-expanded',String(button===item&&open)))
    if(item&&open&&chapter)chapter.dataset.phase=item.getAttribute('aria-controls').slice(-1)
  }
  let stepTimer
  app.addEventListener('pointerover',e=>{
    const row=e.target.closest('.compact-steps li')
    if(!row||row.contains(e.relatedTarget)||e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (min-width: 701px)').matches)return
    clearTimeout(stepTimer)
    stepTimer=setTimeout(()=>{
      if(chapter&&row.isConnected)chapter.dataset.phase=$('button',row).getAttribute('aria-controls').slice(-1)
    },120)
  })
  app.addEventListener('pointerout',e=>{
    const row=e.target.closest('.compact-steps li')
    if(row&&!row.contains(e.relatedTarget)){
      clearTimeout(stepTimer)
      const current=$('.compact-steps button[aria-expanded=true]')
      if(current&&chapter)chapter.dataset.phase=current.getAttribute('aria-controls').slice(-1)
    }
  })
  app.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.matches('.rewind')){window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});$('.logo').focus({preventScroll:true})}

    if(button.matches('.meet')&&intro) {
      if(film.src!==intro.src)film.src=intro.src
      viewer.showModal()
      film.play().catch(()=>{})
    }
    if(button.closest('.compact-steps')) {
      clearTimeout(stepTimer)
      toggleStep(button,button.getAttribute('aria-expanded')!=='true')
    }
  })
  function dismissMenu(){
    if(!$('#site-nav.open'))return
    $('#site-nav').classList.remove('open')
    $('#menu-toggle').setAttribute('aria-expanded','false')
  }
  document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))dismissMenu()})
  document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header'))dismissMenu()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){
    toggleStep(null,false)
    if($('#site-nav.open')&&!$('.nav-disclosure[aria-expanded=true]')){dismissMenu();$('#menu-toggle').focus()}
  }},true)
  app.addEventListener('click',e=>{
    const link=e.target.closest('[data-section]')
    if(!link||!art||reduced.matches||!document.getElementById(link.dataset.section))return
    e.preventDefault();e.stopPropagation()
    dismissMenu()
    all('.nav-disclosure').forEach(t=>{t.setAttribute('aria-expanded','false');document.getElementById(t.dataset.menuToggle).hidden=true})
    history.replaceState({page:'H01',scroll:scrollY},'')
    const el=document.getElementById(link.dataset.section)
    history.pushState({page:'H01',anchor:el.id},'','#'+el.id)
    el.tabIndex=-1;el.focus({preventScroll:true})
    el.scrollIntoView({behavior:'smooth',block:'start'})
  })
  new MutationObserver(decorate).observe(app,{childList:true})
  decorate()
})()
