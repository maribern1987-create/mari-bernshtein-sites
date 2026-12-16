/* Isolated credentials rail. Call renderCredentialStrip(SITE_MEDIA.credentials) in both sections. */
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let serial = 0;

  window.renderCredentialStrip = (documents, label = 'Документы об образовании') => {
    const id = `credentials-${++serial}`;
    const docs = documents;
    const cards = docs.map((doc, index) => `
      <button class="cs-card" type="button" data-cs-open="${index}" aria-label="Увеличить: ${esc(doc.label)}">
        <img src="${esc(doc.src)}" alt="${esc(doc.label)}" loading="lazy" draggable="false" decoding="async">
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

;
window.fullAboutProfile = function fullAboutProfile({introductionPlayer, bookButton}) {
  const paragraphs = [
    'Наверное, я немного неправильный психолог. Я не молчу с умным видом и не ограничиваюсь вопросом «А что вы при этом чувствуете?». На сессии я живая, активная и эмоционально включённая. Задаю прямые вопросы, делюсь наблюдениями и говорю о том, что замечаю между строк.',
    'Меня не пугают злость, ревность, зависть, сексуальность, желание денег, власти или внимания. Я назову то, что другие часто обходят, но не буду унижать вас прямотой. Не назову откровенную жесть «этапом личностного роста», если на самом деле это «жопа». Иногда я мягкая и принимающая. А где нужно, могу быть жёстче. Но всегда остаюсь на вашей стороне.',
    'Разговором работа не заканчивается. Мы идём в чувства, тело и образы, потому что головой вы и так многое понимаете. А потом смотрим, что изменилось в жизни. Инсайты, после которых вы живёте по-старому - ещё не результат.',
    'Клиентки ценят во мне живой контакт, прямоту, телесно-образную работу, понятные объяснения и практичный разговор о действиях. Для каждой я подбираю свой способ работы, ведь если у вас есть микроскоп, это ещё не повод забивать им гвозди.',
    'Я много учусь, и у меня богатый арсенал инструментов. В основе - репарационная психология и терапия. Также использую ДПДГ (EMDR), эриксоновский гипноз, кататимно-имагинативную терапию (символдраму), психоаналитические, телесно-ориентированные и образно-проективные техники.',
    'В зависимости от запроса подключаю элементы аналитической психологии, КПТ, схема-терапии, семейной системной терапии, расстановочные и коучинговые методы, психосоматическую кинезиологию, метафорические ассоциативные карты. Для работы с бизнес-запросами использую в том числе инструменты бизнес-коучинга и расстановочные техники.',
    'Я не применяю всё подряд. Метод выбираю под человека и конкретную задачу, а не пытаюсь подогнать клиента под любимую технику.',
    'Я выстраиваю наш процесс через результат, а не через то, чтобы годами держать вас в терапии. На первой встрече определяем нужные изменения, а дальше проверяем результат и при необходимости меняем способ работы. Новую жизнь за три встречи не обещаю. Но бесконечно ходить вокруг одной проблемы - тоже не мой подход. Я могу стать временной опорой, но не пожизненным костылём.',
    'С отдельными конкретными запросами можем ориентироваться на 4-8 встреч. Если за проблемой обнаруживается что-то более масштабное, обсуждаем это, а не растягиваем терапию молча. При необходимости предлагаю задания и инструменты для самостоятельной работы между сессиями. Когда исходная задача решена, мы можем продолжить работу, если у вас появилась новая.',
    'За моей спиной созависимые отношения, онкология, восстановление после финансового краха, сепарация дочери, отказ от курения после 25 лет стажа. Знаю, каково хотеть изменений и не мочь сдвинуться из-за перфекционизма, прокрастинации и страха ошибиться. Свой опыт на вас натягивать не буду. Но рабочие инструменты проверила на собственной шкуре.',
    'Мы подойдём друг другу, если вам нужен живой и говорящий психолог, вы готовы к прямым вопросам и изменениям, но хотите иметь право спорить со мной и говорить: «Нет, это не про меня».',
    'Но если ждёте, что психолог захочет изменений сильнее вас и всё сделает за вас, - я не ваш специалист. Не подойду и тем, кому нужен нейтральный терапевт, который в основном молчит.',
    'Если я вам откликнулась, вам не нужно красиво формулировать запрос. Со мной вообще не нужно быть правильной и удобной. Приходите такой, какая есть.'
  ];

  const article = paragraphs.map((text, index) => {
    const anchor = index === 9 ? ' id="AB03" data-flow-block="AB03"' : '';
    return `<p${anchor}>${text}</p>`;
  });

  return `<div class="about-profile">
    <article class="about-profile-copyflow">
      <figure class="about-profile-photo">
        <img src="../v8/assets/about-session-portrait.webp" width="1024" height="1024" alt="Мари Бернштейн" fetchpriority="high">
      </figure>
      ${article.join('')}
    </article>
    <div class="about-profile-video">
      ${introductionPlayer()}
    </div>
    <div class="actions about-profile-actions">${bookButton('Записаться на сессию')}</div>
  </div>`;
};

;
window.REVIEW_COVERS = {
  "../v8/assets/video-clean/IMG_6970.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6970.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6970.mp4",
    "duration": "1:27",
    "name": "Юля",
    "topic": "О принятии себя и своих желаниях"
  },
  "../v8/assets/video-clean/IMG_6972.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6972.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6972.mp4",
    "duration": "0:24",
    "name": "Ирина",
    "topic": "Помощь ребёнку и поддержка для всей семьи"
  },
  "../v8/assets/video-clean/IMG_6973.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6973.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6973.mp4",
    "duration": "2:26",
    "name": "Саша",
    "topic": "О любимой работе и переменах в личных отношениях"
  },
  "../v8/assets/video-clean/IMG_6977.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6977.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6977.mp4",
    "duration": "1:11",
    "name": "Карина",
    "topic": "Как выражать чувства и находить силы на творчество"
  },
  "../v8/assets/video-clean/unique-20261105.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/unique-20261105.webp",
    "fullSrc": "../v8/assets/review-full/unique-20261105.mp4",
    "duration": "3:18",
    "name": "Саша",
    "topic": "О том, как отпустить контроль и довериться себе"
  },
  "../v8/assets/video-clean/rita.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/rita.webp",
    "fullSrc": "../v8/assets/video-clean/rita.mp4",
    "duration": "0:18",
    "name": "Маргарита",
    "topic": "Как после сессии многое стало понятно"
  },
  "../v8/assets/video-clean/IMG_6979.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6979.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6979.mp4",
    "duration": "0:36",
    "name": "Анна",
    "topic": "Работа с образами в запросе об отношениях"
  },
  "../v8/assets/video-clean/IMG_6980.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6980.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6980.mp4",
    "duration": "0:21",
    "name": "Алина",
    "topic": "О визуализации и мыслях после сессии"
  },
  "../v8/assets/video-clean/IMG_6974.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6974.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6974.mp4",
    "duration": "0:51",
    "name": "Екатерина",
    "topic": "Когда на сессии понимают с полуслова"
  },
  "../v8/assets/video-clean/IMG_6978.mp4": {
    "poster": "../v8/assets/review-covers/rose-gloss/IMG_6978.webp",
    "fullSrc": "../v8/assets/review-full/IMG_6978.mp4",
    "duration": "0:26",
    "name": "Олеся",
    "topic": "О спокойных сессиях, где можно говорить без страха осуждения"
  }
};

;
// One crop per review, in original image pixels.
(() => {
  const excerpts = {
    "photo_2024-12-09_23-30-09.webp": {"topic":"Возвращение к своей цели","size":[544,819],"crop":[27,151,484,228],"paper":"#ffffff","ink":[[29.2,121.6,455.8]]},
    "photo_2024-12-09_23-30-10.webp": {"topic":"Ощущение после сессии","size":[590,557],"crop":[33,210,502,223],"paper":"#fefefe","ink":[[12.0,205.7,290.0],[238.0,241.8,459.5]]},
    "photo_2024-12-09_23-31-47.webp": {"topic":"Общение после расставания","size":[704,755],"crop":[52,132,585,340],"paper":"#222627","ink":[[77.7,137.1,495.7],[77.7,174.9,503.1]]},
    "photo_2024-12-17_16-53-44.webp": {"topic":"Отношение к себе","size":[483,884],"crop":[30,651,397,176],"paper":"#fefefe","ink":[[167.6,206.2,545.6],[14.4,246.3,179.0]]},
    "photo_2024-12-23_21-38-10.webp": {"topic":"Внимание к себе после расставания","src":"photo_2024-12-23_21-38-10 (2).webp","size":[440,896],"crop":[13,233,412,173],"paper":"#fefef9","ink":[[132.3,83.1,485.7],[7.0,125.3,119.7]]},
    "photo_2025-01-21_16-36-25.webp": {"topic":"Перемены в общении с сыном","src":"photo_2025-01-21_16-36-26.webp","size":[544,921],"crop":[23,501,447,188],"paper":"#fdfdfd","ink":[[354.2,72.8,554.0],[6.5,119.5,408.7],[6.5,159.7,395.7]]},
    "photo_2025-01-24_20-22-47.webp": {"topic":"Спокойствие и самостоятельность","size":[482,998],"crop":[26,549,407,204],"paper":"#fdfdfb","ink":[[46.0,210.0,420.3],[362.3,244.6,535.2]]},
    "photo_2025-01-27_21-48-57.webp": {"topic":"Внимание к своим потребностям","size":[497,844],"crop":[47,173,406,195],"paper":"#fefefe","ink":[[35.4,162.8,545.9],[34.1,204.2,140.1]]},
    "photo_2025-01-31_20-16-55.webp": {"topic":"Возможность быть услышанной","size":[537,908],"crop":[22,371,480,200],"paper":"#fefefe","ink":[[6.0,158.6,535.3]]},
    "photo_2025-02-10_20-49-31.webp": {"topic":"Понимание собственных переживаний","size":[575,883],"crop":[25,60,537,231],"paper":"#fefefe","ink":[[115.6,79.0,574.6]]},
    "photo_2025-02-14_21-13-15.webp": {"topic":"Цели и забота о себе","size":[599,844],"crop":[53,443,437,212],"paper":"#fefefe","ink":[[240.7,199.7,543.8],[36.2,246.1,114.7]]},
    "photo_2025-02-19_17-13-43.webp": {"topic":"Умение проживать чувства","size":[569,717],"crop":[27,255,510,222],"paper":"#fefdfe","ink":[[107.2,121.5,501.1],[7.3,163.5,125.4]]},
    "photo_2025-03-03_21-01-43.webp": {"topic":"Принятие своих эмоций","size":[576,819],"crop":[27,253,494,216],"paper":"#fcfdfd","ink":[[414.8,162.2,566.5],[7.7,205.3,228.2]]},
    "photo_2025-03-09_17-21-16.webp": {"topic":"Опора после развода","size":[583,691],"crop":[38,379,492,241],"paper":"#fefefe","ink":[[39.0,162.1,330.8],[39.0,247.8,457.3]]},
    "photo_2025-03-12_20-57-15.webp": {"topic":"Просьба о помощи у близких","size":[440,934],"crop":[33,436,373,161],"paper":"#fefefb","ink":[[167.9,122.1,466.5],[9.3,165.6,278.3]]},
    "photo_2025-03-27_22-14-07.webp": {"topic":"Самокритика и тревога","size":[715,512],"crop":[21,79,680,287],"paper":"#fefefe","ink":[[263.6,157.1,523.7],[4.3,204.0,535.6]]},
    "photo_2026-02-11_18-14-50.webp": {"topic":"Ощущение целостности","size":[553,935],"crop":[30,422,430,192],"paper":"#fefefd","ink":[[418.6,76.1,557.7],[15.7,118.1,257.2]]},
    "photo_2026-02-11_18-18-54.webp": {"topic":"Отношение к выбору","size":[547,756],"crop":[39,130,484,208],"paper":"#fefefe","ink":[[255.2,203.9,574.0],[8.4,245.8,262.4]]},
    "photo_2026-02-11_18-19-01.webp": {"topic":"Поддержка в сложные моменты","size":[525,704],"crop":[17,293,449,201],"paper":"#fdfdfd","ink":[[149.0,205.6,565.2],[14.8,247.0,324.5]]},
    "photo_2026-02-11_18-19-09.webp": {"topic":"Впечатление от глубины сессии","size":[641,358],"crop":[39,38,554,239],"paper":"#fefefe","ink":[[134.0,162.1,380.0]]},
    "photo_2026-02-11_18-21-26.webp": {"topic":"Право дать себе время","size":[698,1017],"crop":[39,481,417,175],"paper":"#fdfdfd","ink":[[353.3,201.8,510.5],[7.0,242.1,214.2]]},
    "photo_2026-02-11_18-21-33.webp": {"topic":"Возможность выговориться","size":[476,461],"crop":[65,184,360,160],"paper":"#fefefe","ink":[[16.0,162.2,447.5]]},
    "photo_2026-02-11_18-26-02.webp": {"topic":"Силы и лёгкость после встречи","size":[537,832],"crop":[92,79,401,175],"paper":"#fefefd","ink":[[493.8,158.4,567.2],[9.9,205.9,141.0]]},
    "photo_2026-02-11_18-28-17.webp": {"topic":"Ценность быть собой","size":[497,742],"crop":[33,498,421,179],"paper":"#ffffff","ink":[[63.4,201.1,449.1]]},
    "photo_2026-02-11_18-28-21.webp": {"topic":"Ощущение внутренней опоры","size":[482,691],"crop":[54,420,344,157],"paper":"#fafcf9","ink":[[21.9,122.0,437.7]]},
    "photo_2026-02-11_18-28-23.webp": {"topic":"Что открылось за первым запросом","size":[592,717],"crop":[50,69,496,212],"paper":"#fefefe","ink":[[272.5,165.8,513.3],[7.0,206.7,456.1],[5.8,245.3,120.4]]},
    "photo_2026-02-11_18-31-24.webp": {"topic":"Перемены в отношениях","size":[689,589],"crop":[46,184,589,249],"paper":"#ffffff","ink":[[5.9,161.9,469.7]]},
    "photo_2026-02-11_18-33-33.webp": {"topic":"Уверенность в работе","size":[547,832],"crop":[27,298,489,204],"paper":"#fefffe","ink":[[64.0,200.7,410.4]]},
    "photo_2026-05-13_20-18-41.webp": {"topic":"Что изменилось в отношении к чувствам","size":[695,883],"crop":[100,274,448,190],"paper":"#f2ede6","ink":[[100,142,495],[149,168,383]]}
  };
  // Two gently varying edges give the pen stroke a change of pressure along the line.
  function penStroke([from, baseline, to]) {
    const length = to - from;
    const tilt = Math.sin(from + baseline) * 2.6;
    const bend = 1.8 + Math.cos(to) * 1.4;
    const thickness = 5.3 + Math.abs(Math.sin(to + baseline));
    const point = (fraction, lift) => (from + length * fraction).toFixed(1) + ' ' +
      (baseline + 1 + fraction * tilt + lift).toFixed(1);
    return '<path d="M' + point(0, .6) +
      ' Q' + point(.13, -.8) + ' ' + point(.35, bend) +
      ' T' + point(.71, 1.1) + ' Q' + point(.9, -.2) + ' ' + point(1, -1.8) +
      ' Q' + point(.91, 1.9) + ' ' + point(.69, thickness - .4) +
      ' T' + point(.34, bend + thickness) + ' Q' + point(.08, 2.7) + ' ' + point(0, .6) + ' Z"/>';
  }
  const names = Object.keys(excerpts);
  window.WRITTEN_EXCERPT_LABELS = Object.fromEntries(
    names.map(name => [name, excerpts[name].topic])
  );

  // Each preview shows one rectangular region of one original screenshot.
  function paint(frame) {
    const name = names[Number(frame.dataset.excerpt)];
    const {size, src, crop, paper, ink} = excerpts[name];
    const [x, y, width, height] = crop;
    const scale = Math.min(580 / width, 252 / height);
    const drawnWidth = width * scale, drawnHeight = height * scale;
    const url = '../v8/assets/reviews/' + encodeURIComponent(src || name);
    const inkColor = paper === '#222627' ? '#ff8177' : '#bd393e';
    frame.innerHTML = `<svg aria-hidden="true" focusable="false" viewBox="0 0 580 252" style="display:block;width:100%;height:100%">
      <rect width="580" height="252" fill="${paper}"/>
      <svg x="${(580-drawnWidth)/2}" y="${(252-drawnHeight)/2}" width="${drawnWidth}" height="${drawnHeight}" viewBox="${x} ${y} ${width} ${height}" overflow="hidden">
        <image href="${url}" width="${size[0]}" height="${size[1]}"/>
      </svg><g fill="${inkColor}">${ink.map(penStroke).join('')}</g></svg>`;
  }
  const nearViewport = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        nearViewport.unobserve(entry.target);
        paint(entry.target);
      }
    }
  }, {rootMargin:'400px'});
  customElements.define('written-excerpt-frame', class extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return;
      if (nearViewport) nearViewport.observe(this);
      else paint(this);
    }
    disconnectedCallback() { if (nearViewport) nearViewport.unobserve(this); }
  });

  window.renderWrittenExcerpt = src => {
    const index = names.indexOf(decodeURIComponent(src.split('/').pop()));
    if (index < 0) return '';
    return `<written-excerpt-frame class="written-excerpt-image" data-excerpt="${index}" aria-hidden="true"></written-excerpt-frame>`;
  };
})();
