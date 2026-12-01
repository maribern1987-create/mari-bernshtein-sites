(() => {
  const selector = '#HM04 .compact-steps li';
  const trigger = item => item?.querySelector('h3 button[aria-expanded]');
  function setOpen(item, open) {
    if (open) closeOthers(item);
    trigger(item)?.setAttribute('aria-expanded', String(open));
  }
  function closeOthers(current) {
    document.querySelectorAll(selector).forEach(item => {
      if (item !== current) trigger(item)?.setAttribute('aria-expanded', 'false');
    });
  }
  const wide = matchMedia('(min-width:701px)');
  function itemAt(node) {
    return node instanceof Element ? node.closest(selector) : null;
  }

  for (const [type, open] of [['pointerover', true], ['pointerout', false]]) {
    document.addEventListener(type, event => {
      if (!wide.matches || event.pointerType !== 'mouse') return;
      const item = itemAt(event.target);
      if (item && !item.contains(event.relatedTarget)) setOpen(item, open);
    });
  }
  document.addEventListener('focusin', event => {
    if (wide.matches && event.target.matches('button:focus-visible')) setOpen(itemAt(event.target), true);
  });
  document.addEventListener('focusout', event => {
    const item = itemAt(event.target);
    if (wide.matches && item && !item.contains(event.relatedTarget)) setOpen(item, false);
  });
  document.addEventListener('click', event => {
    const item = itemAt(event.target);
    if (!item) { closeOthers(); return; }
    if (event.target.closest('p')) return;
    if (wide.matches && event.pointerType === 'mouse') { setOpen(item, true); return; }
    setOpen(item, trigger(item).getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeOthers();
    }
  });
})();
