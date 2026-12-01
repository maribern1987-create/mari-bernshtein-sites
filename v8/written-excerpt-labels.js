// Each preview shows six consecutive lines from the original screenshot.
// Geometry is expressed on a 640 × 360 canvas. The full-size viewer uses unmarked originals.
(() => {
  const excerpts = {
    "photo_2024-12-09_23-30-09.webp": {"topic":"Возвращение к своей цели","photo":[592.2,891.57,27.16,-108.04],"crop":[53.29,58.55,587.8,301.45],"ink":[[63.09,176.08,483.29]],"paper":"#ffffff"},
    "photo_2024-12-09_23-30-10.webp": {"topic":"Ощущение после сессии","photo":[685.68,647.32,0.41,-193.16],"crop":[35.27,53.48,605.89,306.52],"ink":[[44.57,262.41,330.46],[277,299.6,504.78]],"paper":"#fefefe"},
    "photo_2024-12-09_23-31-47.webp": {"topic":"Общение после расставания","photo":[584.97,627.34,33.75,-70.63],"crop":[33.75,39.98,618.71,320.02],"ink":[[81.94,192.77,550.58],[81.94,235.15,558.89]],"paper":"#222627"},
    "photo_2024-12-17_16-53-44.webp": {"topic":"Отношение к себе","photo":[721.38,1320.29,-21.27,-923.09],"crop":[19.05,53.48,622.44,306.52],"ink":[[192.3,264.28,586.6],[32.49,306.1,204.25]],"paper":"#fefefe"},
    "photo_2024-12-23_21-38-10.webp": {"topic":"Внимание к себе после расставания","photo":[652.41,1328.55,15.29,-231.57],"crop":[30.12,32.1,611.36,327.9],"ink":[[173.95,196.94,546.12],[41.98,241.43,160.6]],"paper":"#fefef9","src":"photo_2024-12-23_21-38-10 (2).webp"},
    "photo_2025-01-21_16-36-25.webp": {"topic":"Перемены в общении с сыном","photo":[719.52,1218.16,-6.03,-606.42],"crop":[20.42,59.66,620.9,300.34],"ink":[[385.47,126.33,589.16],[31,173.94,441.02],[31,214.94,427.8]],"paper":"#fdfdfd","src":"photo_2025-01-21_16-36-26.webp"},
    "photo_2025-01-24_20-22-47.webp": {"topic":"Спокойствие и самостоятельность","photo":[668.58,1384.32,1.66,-722.41],"crop":[1.66,42.81,640,317.19],"ink":[[46.05,274.91,466.34],[401.15,313.75,595.34]],"paper":"#fdfdfb"},
    "photo_2025-01-27_21-48-57.webp": {"topic":"Внимание к своим потребностям","photo":[657.57,1116.68,-10.77,-177.34],"crop":[47.45,54.94,593.88,305.06],"ink":[[59.35,218.26,581.97],[58.03,260.6,166.52]],"paper":"#fefefe"},
    "photo_2025-01-31_20-16-55.webp": {"topic":"Возможность быть услышанной","photo":[660.4,1116.65,-2.2,-398.72],"crop":[21.16,60.54,620.07,299.46],"ink":[[31,213.71,569.65]],"paper":"#fefefe"},
    "photo_2025-02-10_20-49-31.webp": {"topic":"Понимание собственных переживаний","photo":[630.65,968.45,-1.9,-12.04],"crop":[22.23,56.15,618.87,303.85],"ink":[[142.87,132.74,609]],"paper":"#fefefe"},
    "photo_2025-02-14_21-13-15.webp": {"topic":"Цели и забота о себе","photo":[725.55,1022.31,-8.86,-484.49],"crop":[51.7,54.94,589.51,305.06],"ink":[[269.73,255.6,578.61],[61.39,302.84,141.34]],"paper":"#fefefe"},
    "photo_2025-02-19_17-13-43.webp": {"topic":"Умение проживать чувства","photo":[657.76,828.85,-5.99,-242.62],"crop":[21.75,54.77,619.4,305.23],"ink":[[133.88,175.85,535.02],[32.16,218.62,152.38]],"paper":"#fefdfe"},
    "photo_2025-03-03_21-01-43.webp": {"topic":"Принятие своих эмоций","photo":[669.41,951.81,1.57,-239.07],"crop":[29.46,57.55,611.7,302.45],"ink":[[444.35,216.5,595.43],[38.76,259.5,258.41]],"paper":"#fcfdfd"},
    "photo_2025-03-09_17-21-16.webp": {"topic":"Опора после развода","photo":[604.07,715.98,25.73,-337.14],"crop":[62,57.51,579.04,302.49],"ink":[[71.33,216.16,360.41],[71.33,301.12,485.78]],"paper":"#fefefe"},
    "photo_2025-03-12_20-57-15.webp": {"topic":"Просьба о помощи у близких","photo":[700.61,1487.2,-29.51,-641.73],"crop":[18.26,57.31,623.33,302.69],"ink":[[195.01,176.71,500.72],[32.59,221.29,308.06]],"paper":"#fefefb"},
    "photo_2025-03-27_22-14-07.webp": {"topic":"Самокритика и тревога","photo":[616.82,441.7,8.57,-11.62],"crop":[24.1,57.74,616.76,302.26],"ink":[[293.26,211.82,556.38],[31,259.26,568.45]],"paper":"#fefefe"},
    "photo_2026-02-11_18-14-50.webp": {"topic":"Ощущение целостности","photo":[754.89,1276.35,-14.44,-526.54],"crop":[22.41,53.13,618.95,306.87],"ink":[[453.78,128.7,598.48],[34.7,172.38,285.87]],"paper":"#fefefd"},
    "photo_2026-02-11_18-18-54.webp": {"topic":"Отношение к выбору","photo":[667.02,921.87,-22.65,-104.84],"crop":[21.24,56.58,619.97,303.42],"ink":[[284.64,259.76,609],[33.44,302.44,291.95]],"paper":"#fefefe"},
    "photo_2026-02-11_18-19-01.webp": {"topic":"Поддержка в сложные моменты","photo":[673.88,903.64,10.01,-324.56],"crop":[27.99,54.73,613.3,305.27],"ink":[[175.6,262.04,601.75],[38.25,304.4,355.3]],"paper":"#fdfdfd"},
    "photo_2026-02-11_18-19-09.webp": {"topic":"Впечатление от глубины сессии","photo":[681.06,380.38,-15.75,13.08],"crop":[22.5,55.62,618.56,304.38],"ink":[[161.69,217.08,411.38]],"paper":"#fefefe"},
    "photo_2026-02-11_18-21-26.webp": {"topic":"Право дать себе время","photo":[991.26,1444.29,-31.49,-626.75],"crop":[19.64,60.3,621.78,299.7],"ink":[[384.62,258,545.09],[31,299.19,242.6]],"paper":"#fdfdfd"},
    "photo_2026-02-11_18-21-33.webp": {"topic":"Возможность выговориться","photo":[779.73,755.16,-81.33,-251.75],"crop":[20.23,54.63,621.41,305.37],"ink":[[34.97,218.39,483.81]],"paper":"#fefefe"},
    "photo_2026-02-11_18-26-02.webp": {"topic":"Силы и лёгкость после встречи","photo":[793.83,1229.91,-112.39,-65.49],"crop":[19.17,55.66,622.3,304.34],"ink":[[529.17,213.9,604.57],[32.48,262.68,167]],"paper":"#fefefd"},
    "photo_2026-02-11_18-28-17.webp": {"topic":"Ценность быть собой","photo":[698.94,1043.49,-22.44,-645.62],"crop":[19.75,58.71,621.66,301.29],"ink":[[88.66,257.25,482.43]],"paper":"#ffffff"},
    "photo_2026-02-11_18-28-21.webp": {"topic":"Ощущение внутренней опоры","photo":[812.78,1165.22,-61.1,-659.87],"crop":[24.9,53.57,616.78,306.43],"ink":[[38.39,176.52,475.14]],"paper":"#fafcf9"},
    "photo_2026-02-11_18-28-23.webp": {"topic":"Что открылось за первым запросом","photo":[704.07,852.73,-34.41,-27.64],"crop":[21.49,57.3,619.7,302.7],"ink":[[302.16,220.93,547.16],[32.19,262.55,488.88],[31,301.8,147.55]],"paper":"#fefefe"},
    "photo_2026-02-11_18-31-24.webp": {"topic":"Перемены в отношениях","photo":[687.81,587.98,-19.91,-127.57],"crop":[23.01,57.96,617.98,302.04],"ink":[[32,216.83,502.18]],"paper":"#ffffff"},
    "photo_2026-02-11_18-33-33.webp": {"topic":"Уверенность в работе","photo":[660.05,1003.96,-7.61,-302.17],"crop":[21.35,60.38,619.86,299.62],"ink":[[90.13,256.52,442.48]],"paper":"#fefffe"},
    "photo_2026-05-13_20-18-41.webp": {"topic":"Что изменилось в отношении к чувствам","photo":[889.6,1130.24,-107.52,-296.16],"crop":[20.48,64.8,605.44,295.2],"ink":[[108.8,191.52,508.16],[157.44,223.52,427.52]],"paper":"#f2ede6"}
  };
  const width = 640, height = 360;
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
    const lines = `<svg aria-hidden="true" focusable="false" viewBox="0 0 640 360" fill="${inkColor}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${fragment.ink.map(penStroke).join('')}</svg>`;
    return `<span class="written-excerpt-image" aria-hidden="true" style="position:relative;display:block;width:100%;aspect-ratio:16/9;overflow:hidden;background:${fragment.paper}">
      <span style="position:absolute;inset:0;clip-path:inset(${inset})">
        <img alt="" loading="lazy" decoding="async" src="${original}" style="position:absolute;left:${x(offsetX)};top:${y(offsetY)};width:${x(imageWidth)}!important;height:${y(imageHeight)}!important;max-width:none!important;max-height:none!important;margin:0;padding:0;object-fit:fill!important">
      </span>${lines}</span>`;
  };
})();
