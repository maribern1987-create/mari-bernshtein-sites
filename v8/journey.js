document.addEventListener('click', event => {
  const toggle = event.target.closest('#HM04 .compact-steps button[aria-controls]');
  if (toggle) {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  }
});
