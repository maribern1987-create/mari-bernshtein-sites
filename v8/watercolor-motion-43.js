(() => {
  const app = document.getElementById('app');
  if (!app) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(any-pointer: fine)');
  const waveLayer = document.createElement('div');
  waveLayer.className = 'paper-wave-layer';
  waveLayer.setAttribute('aria-hidden', 'true');

  const marks = Array.from({ length: 6 }, () => {
    const element = document.createElement('span');
    element.className = 'paper-wave-mark';
    waveLayer.append(element);
    return { element, animation: null };
  });

  const foreground = [
    'header', 'nav', 'dialog', 'form', 'a', 'button', 'input', 'textarea', 'select',
    'label', 'details', '[role="button"]', '[role="menu"]', '[contenteditable]',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'dt', 'dd', 'blockquote',
    'table', 'img', 'svg', 'video', 'iframe', 'figure', 'canvas', 'picture',
    '.home-scene', '.media-rail', '.topic-card', '.appeal', '.intro-autograph',
    '.intro-media', '.intro-frame', '.session-grid', '.article-preview', '.method'
  ].join(',');

  let markIndex = 0;
  let lastPoint;
  let lastMarkTime = -Infinity;
  function clearWave() {
    for (const mark of marks) {
      mark.animation?.cancel();
      mark.animation = null;
    }
    lastPoint = null;
    lastMarkTime = -Infinity;
  }

  function paintWave(event) {
    if (reduced.matches || !finePointer.matches || !waveLayer.isConnected) return;
    if (event.pointerType !== 'mouse' || event.buttons || !(event.target instanceof Element)) return;
    const { target, clientX: x, clientY: y, timeStamp } = event;
    const hero = target.closest('.mari-hero');
    let overPortrait = false;
    if (hero) {
      const { left, width } = hero.getBoundingClientRect();
      overPortrait = x > left + width * .54;
    }

    if ((!target.closest('#main') && !target.matches('html, body, #app')) ||
        overPortrait || target.closest(foreground) || document.querySelector('dialog[open]')) {
      lastPoint = null;
      return;
    }

    const dx = lastPoint ? x - lastPoint.x : 1;
    const dy = lastPoint ? y - lastPoint.y : 0;
    if (timeStamp - lastMarkTime < 72 || (lastPoint && Math.hypot(dx, dy) < 28)) return;

    const mark = marks[markIndex];
    markIndex = (markIndex + 1) % marks.length;
    lastPoint = { x, y };
    lastMarkTime = timeStamp;
    const turn = Math.atan2(dy, Math.abs(dx)) * .45;
    mark.animation?.cancel();
    mark.element.style.left = `${x}px`;
    mark.element.style.top = `${y}px`;
    mark.animation = mark.element.animate([
      { opacity: 0, transform: `rotate(${turn}rad) scale(.55, .66)` },
      { opacity: .82, offset: .24 },
      { opacity: 0, transform: `rotate(${turn}rad) scale(1.18, 1.03)` }
    ], { duration: 400, easing: 'ease-out' });
  }

  if (typeof Element.prototype.animate === 'function') {
    document.addEventListener('pointermove', paintWave, { passive: true });
    document.addEventListener('scroll', () => {
      if (lastPoint || marks.some(mark => mark.animation)) clearWave();
    }, { capture: true, passive: true });
    window.addEventListener('pagehide', clearWave);
    finePointer.addEventListener('change', clearWave);
  }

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

  function bindPage() {
    const main = app.querySelector('#main');
    if (main && !waveLayer.isConnected) {
      clearWave();
      main.append(waveLayer);
    } else if (!main) {
      clearWave();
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
    });
  }
  reduced.addEventListener('change', () => {
    clearWave();
    completeReviewEntry();
  });

  bindPage();
  new MutationObserver(bindPage).observe(app, { childList: true });
})();
