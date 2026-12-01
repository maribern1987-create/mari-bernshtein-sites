// Each preview shows six consecutive lines from the original screenshot.
// Geometry is expressed on a 580 × 252 canvas. The full-size viewer uses unmarked originals.
(() => {
  const excerpts = {
    "photo_2024-12-09_23-30-09.webp": {"topic":"Возвращение к своей цели","photo":[532.86,802.22,26.51,-131.12],"crop":[26.51,0,559.37,252],"ink":[[58.83,124.53,436.93]],"paper":"#ffffff"},
    "photo_2024-12-09_23-30-10.webp": {"topic":"Ощущение после сессии","photo":[647.5,611.29,-11.8,-221.9],"crop":[0,0,580,252],"ink":[[29.9,208.31,299.88],[249.39,243.43,464.5]],"paper":"#fefefe"},
    "photo_2024-12-09_23-31-47.webp": {"topic":"Общение после расставания","photo":[501.93,538.29,44.38,-85.04],"crop":[44.38,0,546.31,252],"ink":[[85.74,140.97,487.85],[85.74,177.33,494.98]],"paper":"#222627"},
    "photo_2024-12-17_16-53-44.webp": {"topic":"Отношение к себе","photo":[639.23,1169.94,-12.41,-851.38],"crop":[0,0,580,252],"ink":[[176.84,200.78,526.24],[35.23,237.83,187.43]],"paper":"#fefefe"},
    "photo_2024-12-23_21-38-10.webp": {"topic":"Внимание к себе после расставания","photo":[509.7,1037.93,51.95,-194.88],"crop":[51.95,0,561.65,252],"ink":[[175.9,139.9,466.66],[72.8,174.65,165.47]],"paper":"#fefef9","src":"photo_2024-12-23_21-38-10 (2).webp"},
    "photo_2025-01-21_16-36-25.webp": {"topic":"Перемены в общении с сыном","photo":[651.81,1103.52,-5.35,-580.92],"crop":[0,0,580,252],"ink":[[349.31,82.87,533.83],[28.2,126,399.63],[28.2,163.14,387.65]],"paper":"#fdfdfd","src":"photo_2025-01-21_16-36-26.webp"},
    "photo_2025-01-24_20-22-47.webp": {"topic":"Спокойствие и самостоятельность","photo":[546.99,1132.56,29.56,-612.77],"crop":[29.56,0,576.54,252],"ink":[[65.87,203.17,409.72],[356.39,234.94,515.26]],"paper":"#fdfdfb"},
    "photo_2025-01-27_21-48-57.webp": {"topic":"Внимание к своим потребностям","photo":[609.61,1035.23,-16.64,-197.2],"crop":[0,0,580,252],"ink":[[48.36,169.54,532.86],[47.14,208.79,147.72]],"paper":"#fefefe"},
    "photo_2025-01-31_20-16-55.webp": {"topic":"Возможность быть услышанной","photo":[610.01,1031.45,-7.62,-405.06],"crop":[0,0,580,252],"ink":[[23.05,160.65,520.6]],"paper":"#fefefe"},
    "photo_2025-02-10_20-49-31.webp": {"topic":"Понимание собственных переживаний","photo":[587.08,901.55,-7.08,-61.35],"crop":[0,0,580,252],"ink":[[127.69,73.42,561.62]],"paper":"#fefefe"},
    "photo_2025-02-14_21-13-15.webp": {"topic":"Цели и забота о себе","photo":[647.21,911.92,-3.35,-462.86],"crop":[0,0,580,252],"ink":[[245.16,197.31,520.68],[59.32,239.45,130.63]],"paper":"#fefefe"},
    "photo_2025-02-19_17-13-43.webp": {"topic":"Умение проживать чувства","photo":[591.32,745.12,-3.06,-253.83],"crop":[0,0,580,252],"ink":[[122.69,122.36,483.29],[31.23,160.81,139.31]],"paper":"#fefdfe"},
    "photo_2025-03-03_21-01-43.webp": {"topic":"Принятие своих эмоций","photo":[600.74,854.18,0,-247.38],"crop":[0,0,580,252],"ink":[[397.37,161.46,532.95],[33.37,200.05,230.49]],"paper":"#fcfdfd"},
    "photo_2025-03-09_17-21-16.webp": {"topic":"Опора после развода","photo":[544.56,645.44,24.73,-336.83],"crop":[24.73,0,569.28,252],"ink":[[65.83,161.96,326.43],[65.83,238.55,439.45]],"paper":"#fefefe"},
    "photo_2025-03-12_20-57-15.webp": {"topic":"Просьба о помощи у близких","photo":[648.84,1377.31,-33.68,-634.91],"crop":[0,0,580,252],"ink":[[174.24,123.05,457.37],[23.83,164.34,278.94]],"paper":"#fefefb"},
    "photo_2025-03-27_22-14-07.webp": {"topic":"Самокритика и тревога","photo":[571.13,408.98,1.64,-50.93],"crop":[1.64,0,572.77,252],"ink":[[265.24,155.95,508.87],[22.41,199.89,520.05]],"paper":"#fefefe"},
    "photo_2026-02-11_18-14-50.webp": {"topic":"Ощущение целостности","photo":[659.86,1115.68,-2.34,-487.92],"crop":[0,0,580,252],"ink":[[406.94,84.83,533.42],[40.61,123.02,260.17]],"paper":"#fefefd"},
    "photo_2026-02-11_18-18-54.webp": {"topic":"Отношение к выбору","photo":[612.37,846.34,-24.58,-134.84],"crop":[0,0,580,252],"ink":[[257.53,199.89,555.32],[26.92,239.07,264.25]],"paper":"#fefefe"},
    "photo_2026-02-11_18-19-01.webp": {"topic":"Поддержка в сложные моменты","photo":[610.49,818.64,0,-331],"crop":[0,0,580,252],"ink":[[150.01,200.42,536.07],[25.58,238.8,312.81]],"paper":"#fdfdfd"},
    "photo_2026-02-11_18-19-09.webp": {"topic":"Впечатление от глубины сессии","photo":[632.79,353.41,-21.95,-37.38],"crop":[0,0,580,252],"ink":[[142.91,152.16,374.9]],"paper":"#fefefe"},
    "photo_2026-02-11_18-21-26.webp": {"topic":"Право дать себе время","photo":[908.23,1323.3,-32.04,-610.47],"crop":[0,0,580,252],"ink":[[349.2,200.17,496.24],[25.21,237.9,219.09]],"paper":"#fdfdfd"},
    "photo_2026-02-11_18-21-33.webp": {"topic":"Возможность выговориться","photo":[694.07,672.19,-67.24,-260.4],"crop":[0,0,580,252],"ink":[[36.29,158.08,435.81]],"paper":"#fefefe"},
    "photo_2026-02-11_18-26-02.webp": {"topic":"Силы и лёгкость после встречи","photo":[727.22,1126.71,-106.11,-99.48],"crop":[0,0,580,252],"ink":[[481.62,156.47,550.69],[26.6,201.16,149.84]],"paper":"#fefefd"},
    "photo_2026-02-11_18-28-17.webp": {"topic":"Ценность быть собой","photo":[686.12,1024.35,-46.16,-679.53],"crop":[0,0,580,252],"ink":[[62.9,206.76,449.45]],"paper":"#ffffff"},
    "photo_2026-02-11_18-28-21.webp": {"topic":"Ощущение внутренней опоры","photo":[742.31,1064.18,-58.05,-641.72],"crop":[0,0,580,252],"ink":[[32.81,122.15,431.69]],"paper":"#fafcf9"},
    "photo_2026-02-11_18-28-23.webp": {"topic":"Что открылось за первым запросом","photo":[654.4,792.58,-39.41,-68],"crop":[0,0,580,252],"ink":[[273.42,163.03,501.13],[22.49,201.72,446.97],[21.39,238.2,129.72]],"paper":"#fefefe"},
    "photo_2026-02-11_18-31-24.webp": {"topic":"Перемены в отношениях","photo":[631.56,539.9,-22.11,-155.41],"crop":[0,0,580,252],"ink":[[25.55,160.83,457.29]],"paper":"#ffffff"},
    "photo_2026-02-11_18-33-33.webp": {"topic":"Уверенность в работе","photo":[610.36,928.37,-12.95,-316.43],"crop":[0,0,580,252],"ink":[[77.43,200.2,403.26]],"paper":"#fefffe"},
    "photo_2026-05-13_20-18-41.webp": {"topic":"Что изменилось в отношении к чувствам","photo":[871.34,1107.04,-128.75,-342.27],"crop":[0,0,580,252],"ink":[[83.13,135.4,474.3],[130.78,166.75,395.31]],"paper":"#f2ede6"}
  };
  const width = 580, height = 252;
  const x = value => (value / width * 100).toFixed(4) + '%';
  const y = value => (value / height * 100).toFixed(4) + '%';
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
  window.WRITTEN_EXCERPT_LABELS = Object.fromEntries(
    Object.entries(excerpts).map(([name, fragment]) => [name, fragment.topic])
  );
  window.renderWrittenExcerpt = src => {
    const name = decodeURIComponent(src.split('/').pop());
    const fragment = excerpts[name];
    if (!fragment) return '';
    const original = 'assets/reviews/' + encodeURIComponent(fragment.src || name);
    const [imageWidth, imageHeight, offsetX, offsetY] = fragment.photo;
    const [left, top, right, bottom] = fragment.crop;
    const inset = [y(top), x(width-right), y(height-bottom), x(left)].join(' ');
    const inkColor = parseInt(fragment.paper.slice(1,3),16) < 70 ? '#ff8177' : '#bd393e';
    const lines = `<svg aria-hidden="true" focusable="false" viewBox="0 0 580 252" fill="${inkColor}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${fragment.ink.map(penStroke).join('')}</svg>`;
    return `<span class="written-excerpt-image" aria-hidden="true" style="position:relative;display:block;width:100%;aspect-ratio:580/252;overflow:hidden;background:${fragment.paper}">
      <span style="position:absolute;inset:0;clip-path:inset(${inset})">
        <img alt="" loading="lazy" decoding="async" src="${original}" style="position:absolute;left:${x(offsetX)};top:${y(offsetY)};width:${x(imageWidth)}!important;height:${y(imageHeight)}!important;max-width:none!important;max-height:none!important;margin:0;padding:0;object-fit:fill!important">
      </span>${lines}</span>`;
  };
})();
