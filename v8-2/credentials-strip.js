/* Isolated credentials rail. Call renderCredentialStrip(SITE_MEDIA.credentials) in both sections. */
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let serial = 0;

  window.renderCredentialStrip = (documents, label = 'Документы об образовании') => {
    const id = `credentials-${++serial}`;
    const docs = documents;
    const cards = docs.map((doc, index) => `
      <button class="cs-card" type="button" data-cs-open="${index}" aria-label="Увеличить: ${esc(doc.label)}">
        <img src="${esc(doc.src)}" alt="${esc(doc.label)}" loading="${index<6?'eager':'lazy'}" draggable="false" decoding="async">
      </button>`).join('');
    return `<section class="cs-widget" data-credentials-strip aria-label="${esc(label)}">
      <div class="cs-controls" aria-label="Перелистывание документов">
        <button type="button" class="cs-arrow" data-cs-step="-1" aria-label="Документы: назад">←</button>
        <button type="button" class="cs-arrow" data-cs-step="1" aria-label="Документы: дальше">→</button>
      </div>
      <div class="cs-track" id="${id}" role="region" tabindex="0" aria-label="${esc(label)}. Лента документов">${cards}</div>
      <div class="cs-dots" role="group" aria-label="Положение в ленте документов">
        <button type="button" class="cs-dot is-active" data-cs-position="0" aria-label="Показать начало ленты" aria-controls="${id}" aria-pressed="true"></button>
        <button type="button" class="cs-dot" data-cs-position="1" aria-label="Показать середину ленты" aria-controls="${id}" aria-pressed="false"></button>
        <button type="button" class="cs-dot" data-cs-position="2" aria-label="Показать конец ленты" aria-controls="${id}" aria-pressed="false"></button>
      </div>
      <dialog class="cs-dialog" aria-label="Просмотр документа">
        <button type="button" class="cs-close" aria-label="Закрыть просмотр">Закрыть <span aria-hidden="true">×</span></button>
        <img class="cs-large" alt="">
        <p class="cs-caption" aria-live="polite"></p>
      </dialog>
    </section>`;
  };

  function bind() {
    document.querySelectorAll('[data-credentials-strip]:not([data-cs-bound])').forEach(widget => {
      widget.dataset.csBound = 'true';
      const track = widget.querySelector('.cs-track');
      const dialog = widget.querySelector('.cs-dialog');
      const large = widget.querySelector('.cs-large');
      const caption = widget.querySelector('.cs-caption');
      const arrows = [...widget.querySelectorAll('[data-cs-step]')];
      const dots = [...widget.querySelectorAll('[data-cs-position]')];
      let opener = null;

      const updateRail = () => {
        const max = Math.max(0, track.scrollWidth - track.clientWidth);
        arrows[0].disabled = track.scrollLeft <= 2;
        arrows[1].disabled = track.scrollLeft >= max - 2;
        const activePosition = max > 2 ? Math.round((track.scrollLeft / max) * 2) : 0;
        dots.forEach((dot, index) => {
          const active = index === activePosition;
          dot.classList.toggle('is-active', active);
          dot.setAttribute('aria-pressed', String(active));
        });
      };
      const sizePreview = () => {
        const ratio = large.naturalWidth / (large.naturalHeight || 1);
        if (!Number.isFinite(ratio) || ratio <= 0) return;
        const viewportW = window.innerWidth, viewportH = window.innerHeight;
        const style = getComputedStyle(dialog);
        const captionStyle = getComputedStyle(caption);
        const sum = (styles, keys) => keys.reduce((n, k) => n + (parseFloat(styles[k]) || 0), 0);
        const frameW = Math.ceil(sum(style, ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth']));
        const frameH = Math.ceil(sum(style, ['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth']) +
          caption.getBoundingClientRect().height + sum(captionStyle, ['marginTop','marginBottom']));
        const maxBoxW = Math.max(220, viewportW - 16);
        const maxBoxH = Math.max(180, viewportH - 16);
        const maxImageW = maxBoxW - frameW;
        const maxImageH = maxBoxH - frameH;
        const maxArea = viewportW * viewportH * .25;
        const linear = frameH + frameW / ratio;
        const discriminant = linear * linear + 4 * (maxArea - frameW * frameH) / ratio;
        const maxAreaImageW = ratio * Math.max(0, Math.sqrt(discriminant) - linear) / 2;
        const imageW = Math.min(maxImageW, maxImageH * ratio, maxAreaImageW, large.naturalWidth);
        const imageH = imageW / ratio;
        large.style.width = `${Math.floor(imageW)}px`;
        large.style.height = `${Math.floor(imageH)}px`;
        dialog.style.width = `${Math.floor(imageW) + frameW}px`;

      };

      widget.addEventListener('click', event => {
        const step = event.target.closest('[data-cs-step]');
        if (step) {
          const card = track.querySelector('.cs-card');
          track.scrollBy({left: Number(step.dataset.csStep) * ((card?.getBoundingClientRect().width || 150) + 12), behavior: 'smooth'});
          return;
        }
        const position = event.target.closest('[data-cs-position]');
        if (position) {
          const max = Math.max(0, track.scrollWidth - track.clientWidth);
          track.scrollTo({left: max * (Number(position.dataset.csPosition) / 2), behavior: 'smooth'});
          return;
        }
        const trigger = event.target.closest('[data-cs-open]');
        if (trigger) {
          const image = trigger.querySelector('img');
          opener = trigger;
          large.src = image.currentSrc || image.src;
          large.alt = image.alt;
          caption.textContent = image.alt;
          dialog.showModal();
          large.decode().then(sizePreview).catch(sizePreview);
          dialog.querySelector('.cs-close').focus();
        }
      });
      widget.querySelector('.cs-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => { large.removeAttribute('src'); opener?.focus(); });
      track.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        track.scrollBy({left:(event.key === 'ArrowRight' ? 1 : -1) * track.clientWidth * .8,behavior:'smooth'});
      });
      track.addEventListener('scroll', updateRail, {passive:true});
      new ResizeObserver(() => { updateRail(); if (dialog.open) sizePreview(); }).observe(track);
      requestAnimationFrame(updateRail);
      // Suppress casual copy/drag only inside this document widget; screenshots remain possible.
      widget.addEventListener('contextmenu', event => { if (event.target.closest('.cs-card,.cs-dialog')) event.preventDefault(); });
      widget.addEventListener('dragstart', event => { if (event.target.closest('img')) event.preventDefault(); });
    });
  }
  const start = () => bind();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
  new MutationObserver(bind).observe(document.documentElement, {childList:true, subtree:true});
})();
