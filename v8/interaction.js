(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!reduced.matches) entry.target.classList.add(
        entry.target.matches('.route-finish') ? 'is-visible' : 'revision-arrive'
      );
    }
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  function bind() {
    for (const section of document.querySelectorAll('#main .section:not(#HM02), #HM04 .route-finish')) {
      if (seen.has(section)) continue;
      seen.add(section); observer.observe(section);
    }
  }
  bind();
  const app = document.getElementById('app');
  if (app) new MutationObserver(bind).observe(app, {childList:true});
})();
