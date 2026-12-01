(() => {
  const app = document.getElementById('app');
  if (!app) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(any-pointer: fine)');
  let activeMain;
  let previousPoint;
  let strokeTime = 0;
  let lastFrame = 0;
  let inkFrame = 0;
  let magnet;
  const canvas = document.createElement('canvas');
  canvas.className = 'paper-ink-layer';
  canvas.setAttribute('aria-hidden', 'true');
  let context, field, image;
  let cols = 0, rows = 0, unit = 1;

  // A low-resolution sheet of water carries two pigments. Allocate it only on first use.
  function prepareInk() {
    if (!activeMain) return false;
    if (!canvas.isConnected) activeMain.append(canvas);
    context ??= canvas.getContext('2d');
    if (!context) return false;
    unit = Math.max(3, innerWidth / 300, innerHeight / 210);
    const w = Math.ceil(innerWidth / unit), h = Math.ceil(innerHeight / unit);
    if (w !== cols || h !== rows) {
      cols = canvas.width = w;
      rows = canvas.height = h;
      image = context.createImageData(w, h);
      field = Array.from({length: 8}, () => new Float32Array(w * h));
    }
    return true;
  }

  function clearInk() {
    cancelAnimationFrame(inkFrame);
    inkFrame = 0;
    previousPoint = null;
    if (field) {
      for (const layer of field) layer.fill(0);
      context.clearRect(0, 0, cols, rows);
    }
    lastFrame = 0;
  }

  // Pull the stroke through the water and roll its edges into a counter-rotating pair.
  function deposit(x, y, dx, dy, mix, amount) {
    const speed = Math.hypot(dx, dy) || 1;
    const nx = dx / speed, ny = dy / speed;
    const radius = Math.max(2.4, Math.min(7, 17 / unit + speed * .07));
    const reach = 3 * radius;
    const [vx, vy, rose, sage] = field;
    for (let j = Math.max(1, Math.floor(y-reach)); j < Math.min(rows-1, y+reach); j++) {
      for (let i = Math.max(1, Math.floor(x-reach)); i < Math.min(cols-1, x+reach); i++) {
        const a = (i-x)/radius, b = (j-y)/radius;
        const along = a*nx + b*ny, across = b*nx - a*ny;
        const wash = Math.exp(-1.9 * along*along - 2.4 * across*across);
        const port = Math.exp(-along*along - (across-1)*(across-1));
        const starboard = Math.exp(-along*along - (across+1)*(across+1));
        const curl = port - starboard;
        const push = wash * 1.15 - (across-1)*port + (across+1)*starboard;
        const turn = along * curl;
        const k = j*cols+i;
        vx[k] += amount * (nx*push - ny*turn);
        vy[k] += amount * (ny*push + nx*turn);
        rose[k] = Math.min(1.7, rose[k] + wash*amount*(1-mix));
        sage[k] = Math.min(1.7, sage[k] + wash*amount*mix);
      }
    }
  }

  function flow(now) {
    if (now - strokeTime > 2400 || !canvas.isConnected) { clearInk(); return; }
    const dt = Math.min(1.7, (now - lastFrame) / 28 || 1);
    if (dt < .72) { inkFrame = requestAnimationFrame(flow); return; }
    lastFrame = now;
    const [vx, vy, rose, sage, nextX, nextY, nextRose, nextSage] = field;
    const drag = Math.pow(.967, dt), fade = Math.pow(.953, dt);
    const rgba = image.data;
    for (let y = 1; y < rows-1; y++) {
      for (let x = 1; x < cols-1; x++) {
        const k = y*cols+x;
        const sx = Math.max(0, Math.min(cols-1.001, x-vx[k]*dt));
        const sy = Math.max(0, Math.min(rows-1.001, y-vy[k]*dt));
        const bx = Math.floor(sx), by = Math.floor(sy), u = sx-bx, v = sy-by;
        const p = by*cols+bx, q = p+cols;
        const a = (1-u)*(1-v), b = u*(1-v), c = (1-u)*v, d = u*v;
        nextX[k] = (vx[p]*a+vx[p+1]*b+vx[q]*c+vx[q+1]*d)*drag;
        nextY[k] = (vy[p]*a+vy[p+1]*b+vy[q]*c+vy[q+1]*d)*drag;
        const r = nextRose[k] = (rose[p]*a+rose[p+1]*b+rose[q]*c+rose[q+1]*d)*fade;
        const s = nextSage[k] = (sage[p]*a+sage[p+1]*b+sage[q]*c+sage[q+1]*d)*fade;
        const total = r+s, blend = s/(total+.00001), offset = k*4;
        rgba[offset] = 151 - 45*blend;
        rgba[offset+1] = 78 + 53*blend;
        rgba[offset+2] = 113 - 12*blend;
        rgba[offset+3] = 124*Math.min(1,total);
      }
    }
    field = [nextX,nextY,nextRose,nextSage,vx,vy,rose,sage];
    context.putImageData(image, 0, 0);
    inkFrame = requestAnimationFrame(flow);
  }

  const foreground = 'header,nav,footer a,dialog,form,a,button,input,textarea,select,label,details,[role="button"],[contenteditable],h1,h2,h3,h4,h5,h6,p,li,blockquote,table,img,svg,video,iframe,figure,picture,.media-rail,.topic-card,.intro-autograph,.intro-media,.session-grid,.article-preview';
  const light = document.createElement('div');
  light.className = 'paper-pigment-light';
  light.setAttribute('aria-hidden', 'true');
  function showPigment(x, y) {
    if (!activeMain.querySelector('#HM01')) return;
    if (light.parentNode !== activeMain) activeMain.prepend(light);
    light.style.left = x + 'px';
    light.style.top = y + 'px';
    light.setAttribute('data-lit', '');
  }

  function paint(event) {
    const {clientX: x, clientY: y, target} = event;
    const hero = target.closest('.mari-hero');
    const box = hero?.getBoundingClientRect();
    if (!activeMain || !activeMain.contains(target) || target.closest(foreground) ||
        (box && x > box.left + box.width*.54) || document.querySelector('dialog[open]')) {
      previousPoint = null;
      light.removeAttribute('data-lit');
      return;
    }
    showPigment(x, y);
    const now = performance.now();
    const previous = previousPoint;
    if (!previous || now - previous.time > 160) {
      previousPoint = {x, y, time: now};
      return;
    }
    const dx = x-previous.x, dy = y-previous.y, distance = Math.hypot(dx,dy);
    if (distance < 3) return;
    previousPoint = {x, y, time: now};
    if (distance > 220 || !prepareInk()) return;
    const samples = Math.min(16, Math.ceil(distance/8));
    const mix = .5 + .48*Math.sin(x/210 + y/310);
    for (let i=1; i<=samples; i++) {
      deposit((previous.x+dx*i/samples)/unit, (previous.y+dy*i/samples)/unit,
              dx/unit, dy/unit, mix, Math.min(.95,distance/samples/9));
    }
    strokeTime = now;
    if (!inkFrame) { lastFrame = now-28; inkFrame = requestAnimationFrame(flow); }
  }

  const buttons = '.header-book,.button.primary,.button.quiet,button.primary,button.quiet,#HM03 .intro-local-play';
  function clearMagnet() {
    if (!magnet) return;
    magnet.style.removeProperty('--magnet-x');
    magnet.style.removeProperty('--magnet-y');
    magnet = null;
  }

  function updateMagnet(event) {
    const button = event.target.closest(buttons);
    if (magnet !== button) clearMagnet();
    if (!button || button.matches(':disabled,[aria-disabled="true"]')) return;
    magnet = button;
    const rect = button.getBoundingClientRect();
    const shift = (position, center) => Math.max(-4, Math.min(4, (position-center)*.14)).toFixed(2)+'px';
    button.style.setProperty('--magnet-x', shift(event.clientX, rect.left + rect.width/2));
    button.style.setProperty('--magnet-y', shift(event.clientY, rect.top + rect.height/2));
  }

  let tilted;
  function clearTilt() {
    if (!tilted) return;
    tilted.style.removeProperty('--tilt-x');
    tilted.style.removeProperty('--tilt-y');
    tilted = null;
  }
  function tiltReview(event) {
    const frame = event.target.closest('#HM07_VIDEO .round-review:not(.is-playing) .round-review-frame');
    if (frame !== tilted) clearTilt();
    if (!frame) return;
    tilted = frame;
    const rect = frame.getBoundingClientRect();
    const offset = (v, size) => Math.max(-1, Math.min(1, 2 * v / size - 1));
    frame.style.setProperty('--tilt-x', (-3.5 * offset(event.clientY - rect.top, rect.height)).toFixed(2) + 'deg');
    frame.style.setProperty('--tilt-y', (4.5 * offset(event.clientX - rect.left, rect.width)).toFixed(2) + 'deg');
  }
  function resetEffects() {
    clearMagnet();
    clearInk();
    clearTilt();
    light.removeAttribute('data-lit');
  }
  document.addEventListener('pointermove', event => {
    if (reduced.matches || !finePointer.matches || event.pointerType !== 'mouse' ||
        event.buttons > 1 || !(event.target instanceof Element)) return;
    updateMagnet(event);
    tiltReview(event);
    paint(event);
  }, {passive: true});
  document.addEventListener('pointerout', e => {
    if (magnet && !magnet.contains(e.relatedTarget)) clearMagnet();
    if (tilted && !tilted.contains(e.relatedTarget)) clearTilt();
    if (!e.relatedTarget) { previousPoint = null; light.removeAttribute('data-lit'); }
  }, {passive: true});
  document.addEventListener('scroll', () => { if (inkFrame || previousPoint || magnet || tilted || light.hasAttribute('data-lit')) resetEffects(); }, {capture:true, passive:true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetEffects(); });
  window.addEventListener('pagehide', resetEffects);
  window.addEventListener('resize', resetEffects);
  finePointer.addEventListener('change', resetEffects);

  let reviewSection;
  let reviewEntered = false;
  let reviewTimer;

  function completeReviewEntry() {
    clearTimeout(reviewTimer);
    reviewSection?.removeAttribute('data-review-entry');
  }

  const reviewObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (reviewEntered || entry.target !== reviewSection || !entry.isIntersecting) continue;
      reviewEntered = true;
      reviewObserver.disconnect();
      if (reduced.matches || reviewSection.contains(document.activeElement)) return;
      reviewSection.setAttribute('data-review-entry', '');
      // The final card has a 192ms delay followed by a 520ms entrance.
      reviewTimer = setTimeout(completeReviewEntry, 740);
    }
  }, { rootMargin: '0px 0px -7% 0px' }) : null;

  let signature;
  const signatureObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.target !== signature) continue;
      signature.dataset.inkReveal = 'show';
      signatureObserver.unobserve(signature);
    }
  }, {threshold: .12}) : null;

  function bindPage() {
    if (activeMain !== app.querySelector('#main')) {
      resetEffects();
      activeMain = app.querySelector('#main');
    }
    const phrase = activeMain?.querySelector('#HM03 .intro-autograph');
    if (signature !== phrase) {
      signatureObserver?.disconnect();
      signature = phrase;
      if (signature && signatureObserver && !reduced.matches) {
        signature.dataset.inkReveal = 'ready';
        signatureObserver.observe(signature);
      }
    }
    const section = app.querySelector('#HM07_VIDEO');
    if (section === reviewSection) return;
    completeReviewEntry();
    reviewObserver?.disconnect();
    reviewSection = section;
    if (section && !reviewEntered) reviewObserver?.observe(section);
  }

  for (const type of ['focusin', 'pointerdown']) {
    app.addEventListener(type, event => {
      if (reviewSection?.contains(event.target)) completeReviewEntry();
      if (type === 'pointerdown') clearTilt();
    });
  }
  reduced.addEventListener('change', () => {
    resetEffects();
    if (reduced.matches && signature) {
      signatureObserver?.disconnect();
      signature.removeAttribute('data-ink-reveal');
    }
    completeReviewEntry();
  });

  bindPage();
  new MutationObserver(bindPage).observe(app, { childList: true });
})();
