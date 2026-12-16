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
      if (nearViewport && Array.from(this.closest('#HM07_TEXT')?.querySelectorAll('written-excerpt-frame') || []).indexOf(this) >= 4) nearViewport.observe(this);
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
