window.REVIEW_COVERS = {
  "assets/video-clean/IMG_6970.mp4": {
    "poster": "assets/review-covers/film40/IMG_6970.webp",
    "fullSrc": "assets/review-full/IMG_6970.mp4",
    "duration": "1:27",
    "name": "Юля",
    "topic": "О принятии себя и своих желаниях"
  },
  "assets/video-clean/IMG_6972.mp4": {
    "poster": "assets/review-covers/film40/IMG_6972.webp",
    "fullSrc": "assets/review-full/IMG_6972.mp4",
    "duration": "0:24",
    "name": "Ирина",
    "topic": "Помощь ребёнку и поддержка для всей семьи"
  },
  "assets/video-clean/IMG_6973.mp4": {
    "poster": "assets/review-covers/film40/IMG_6973.webp",
    "fullSrc": "assets/review-full/IMG_6973.mp4",
    "duration": "2:26",
    "name": "Саша",
    "topic": "О любимой работе и переменах в личных отношениях"
  },
  "assets/video-clean/IMG_6974.mp4": {
    "poster": "assets/review-covers/film40/IMG_6974.webp",
    "fullSrc": "assets/review-full/IMG_6974.mp4",
    "duration": "0:51",
    "name": "Екатерина",
    "topic": "Когда на сессии понимают с полуслова"
  },
  "assets/video-clean/IMG_6977.mp4": {
    "poster": "assets/review-covers/film40/IMG_6977.webp",
    "fullSrc": "assets/review-full/IMG_6977.mp4",
    "duration": "1:11",
    "name": "Карина",
    "topic": "Как выражать чувства и находить силы на творчество"
  },
  "assets/video-clean/IMG_6978.mp4": {
    "poster": "assets/review-covers/film40/IMG_6978.webp",
    "fullSrc": "assets/review-full/IMG_6978.mp4",
    "duration": "0:26",
    "name": "Олеся",
    "topic": "О спокойных сессиях, где можно говорить без страха осуждения"
  },
  "assets/video-clean/IMG_6979.mp4": {
    "poster": "assets/review-covers/film40/IMG_6979.webp",
    "fullSrc": "assets/review-full/IMG_6979.mp4",
    "duration": "0:36",
    "name": "Анна",
    "topic": "Работа с образами в запросе об отношениях"
  },
  "assets/video-clean/IMG_6980.mp4": {
    "poster": "assets/review-covers/film40/IMG_6980.webp",
    "fullSrc": "assets/review-full/IMG_6980.mp4",
    "duration": "0:21",
    "name": "Алина",
    "topic": "О визуализации и мыслях после сессии"
  },
  "assets/video-clean/unique-20261105.mp4": {
    "poster": "assets/review-covers/film40/unique-20261105.webp",
    "fullSrc": "assets/review-full/unique-20261105.mp4",
    "duration": "3:18",
    "name": "Александра",
    "topic": "О том, как отпустить контроль и довериться себе"
  },
  "assets/video-clean/rita.mp4": {
    "poster": "assets/review-covers/film40/rita.webp",
    "fullSrc": "assets/video-clean/rita.mp4",
    "duration": "0:18",
    "name": "Маргарита",
    "topic": "Как после разговора многое стало понятнее"
  }
};

// Five output levels per channel, sampled at black, quarter, middle, three-quarter and white.
// Optional chroma keys desaturate a particular garment or wall more than the complexion.
const portraitTones = {
  'IMG_6970': {s: .78, r:[24,79,141,202,251], g:[22,79,140,199,248], b:[24,74,128,187,239], key:[-3,-1,4,-.14], fabric:.32},
  'IMG_6972': {s: .83, r:[27,81,143,198,251], g:[25,82,144,198,248], b:[27,90,153,204,245]},
  'IMG_6973': {s: .78, r:[16,69,137,199,251], g:[14,69,134,194,247], b:[15,72,136,193,240], key:[-2,-1,3,-.08], fabric:.38},
  'IMG_6974': {s: .8, r:[22,82,149,205,252], g:[20,80,144,199,247], b:[22,85,145,198,242]},
  'IMG_6977': {s: .82, r:[24,81,145,200,252], g:[23,78,140,196,248], b:[25,81,140,195,244], key:[3,-7,4,-.46], fabric:.28},
  'IMG_6978': {s: .74, r:[21,75,136,197,250], g:[22,81,141,199,248], b:[28,99,162,210,249]},
  'IMG_6979': {s: .77, r:[34,83,143,201,252], g:[30,82,143,201,248], b:[29,83,142,196,241], key:[6,-6,0,-1.62], fabric:.55},
  'IMG_6980': {s: .85, r:[24,83,148,202,252], g:[22,84,144,198,248], b:[25,91,148,199,243]},
  'unique-20261105': {s: .74, r:[23,76,138,196,250], g:[22,78,142,198,247], b:[26,85,147,200,242]},
  'rita': {s: .71, r:[27,83,146,202,252], g:[23,81,140,196,248], b:[23,80,138,191,240]}
};

for (const cover of Object.values(window.REVIEW_COVERS)) {
  const id = cover.poster.split('/').pop().replace(/\.webp$/, '');
  if (portraitTones[id]) cover.grade = {id, ...portraitTones[id]};
}

window.reviewCoverGradeDefs = function () {
  const definitions = Object.values(window.REVIEW_COVERS).filter(cover => cover.grade).map(({grade}) => {
    const channels = ['r','g','b'].map(channel => {
      const curve = grade[channel].map(level => (level / 255).toFixed(4)).join(' ');
      return '<feFunc' + channel.toUpperCase() + ' type="table" tableValues="' + curve + '"/>';
    }).join('');
    let selective = '';
    if (grade.key) {
      const [r,g,b,bias] = grade.key;
      selective = '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ' + [r,g,b,0,bias].join(' ') + '" result="key"/>' +
        '<feColorMatrix in="portrait" type="saturate" values="' + grade.fabric + '"/>' +
        '<feComposite in2="key" operator="in" result="muted"/>' +
        '<feMerge><feMergeNode in="portrait"/><feMergeNode in="muted"/></feMerge>';
    }
    return '<filter id="cover-grade-' + grade.id + '" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">' +
      '<feComponentTransfer>' + channels + '</feComponentTransfer><feColorMatrix type="saturate" values="' + grade.s + '" result="portrait"/>' + selective + '</filter>';
  }).join('');
  return '<svg aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute;pointer-events:none"><defs>' + definitions + '</defs></svg>';
};
