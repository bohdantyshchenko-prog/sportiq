(() => {
  'use strict';

  const root = document.querySelector('[data-screen="home"]');
  if (!root || root.querySelector('.vw-tactical-lab')) return;

  const copy = {
    en: {
      kicker:'TACTICAL PLAYGROUND · CONCEPT',
      title:'See the shape behind the game.',
      sub:'Explore how a team’s structure changes when building up, pressing high or breaking into transition.',
      demo:'ILLUSTRATIVE TACTICAL MODEL · NOT MATCH DATA',
      tabs:['Build-up','High press','Transition'],
      descriptions:[
        'Build-up: create a free player, stretch the first line and progress through the half-space.',
        'High press: compress the pitch, close the return pass and force play toward the touchline.',
        'Transition: attack the space before the defensive block can recover and reorganize.'
      ],
      legend:['Possession team','Opposition','Ball movement']
    },
    ru: {
      kicker:'ТАКТИЧЕСКАЯ ЛАБОРАТОРИЯ · КОНЦЕПТ',
      title:'Увидь структуру за ходом игры.',
      sub:'Изучи, как меняется форма команды при выходе из обороны, высоком прессинге и быстрой атаке.',
      demo:'ИЛЛЮСТРАТИВНАЯ ТАКТИЧЕСКАЯ МОДЕЛЬ · НЕ ДАННЫЕ МАТЧА',
      tabs:['Выход из обороны','Высокий прессинг','Переход'],
      descriptions:[
        'Выход из обороны: создать свободного игрока, растянуть первую линию и продвинуть мяч через полуфланг.',
        'Высокий прессинг: сжать пространство, закрыть обратную передачу и направить соперника к бровке.',
        'Переход: атаковать свободную зону до того, как оборонительный блок успеет перестроиться.'
      ],
      legend:['Команда с мячом','Соперник','Движение мяча']
    },
    uk: {
      kicker:'ТАКТИЧНА ЛАБОРАТОРІЯ · КОНЦЕПТ',
      title:'Побач структуру за грою.',
      sub:'Досліди, як змінюється форма команди під час виходу з оборони, високого пресингу та швидкої атаки.',
      demo:'ІЛЮСТРАТИВНА ТАКТИЧНА МОДЕЛЬ · НЕ ДАНІ МАТЧУ',
      tabs:['Вихід з оборони','Високий пресинг','Перехід'],
      descriptions:[
        'Вихід з оборони: створити вільного гравця, розтягнути першу лінію та просунути м’яч через напівфланг.',
        'Високий пресинг: стиснути простір, закрити зворотну передачу та спрямувати суперника до бровки.',
        'Перехід: атакувати вільну зону до того, як оборонний блок встигне перебудуватися.'
      ],
      legend:['Команда з м’ячем','Суперник','Рух м’яча']
    }
  };

  const formations = [
    {
      home:[[85,210],[190,80],[190,155],[190,265],[190,340],[340,100],[355,210],[340,320],[520,95],[560,210],[520,325]],
      away:[[690,210],[600,80],[610,155],[610,265],[600,340],[470,90],[470,180],[470,250],[470,330],[360,155],[360,265]],
      path:'M 90 210 C 175 210 215 150 350 210 S 460 135 570 95',
      ball:[570,95],
      label:'build-up'
    },
    {
      home:[[85,210],[180,75],[180,155],[180,265],[180,345],[320,95],[330,190],[320,320],[525,95],[550,210],[525,325]],
      away:[[690,210],[560,95],[575,170],[575,250],[560,325],[430,105],[445,190],[430,315],[320,155],[320,260],[230,210]],
      path:'M 550 210 C 475 205 450 175 400 150 S 325 190 270 210',
      ball:[270,210],
      label:'press'
    },
    {
      home:[[85,210],[185,75],[185,155],[185,265],[185,345],[340,95],[365,180],[365,240],[505,65],[550,210],[505,355]],
      away:[[690,210],[615,75],[615,155],[615,265],[615,345],[520,125],[520,185],[520,235],[520,295],[405,155],[405,265]],
      path:'M 90 210 C 210 210 280 205 375 180 S 510 120 640 105',
      ball:[640,105],
      label:'transition'
    }
  ];

  const language = () => {
    const key = String(document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    return copy[key] ? key : 'en';
  };
  let selected = 0;
  let t = copy[language()];

  const positions = (points, color, label) => points.map((point, index) =>
    '<g class="vw-tactical-player ' + color + '" transform="translate(' + point[0] + ' ' + point[1] + ')">' +
      '<circle r="15"></circle><text y="4">' + (index + 1) + '</text>' +
      '<title>' + label + ' ' + (index + 1) + '</title></g>'
  ).join('');

  const lab = document.createElement('section');
  lab.className = 'vw-tactical-lab';
  lab.innerHTML =
    '<div class="vw-tactical-copy"><p class="kicker">' + t.kicker + '</p><h2>' + t.title + '</h2><p class="vw-tactical-sub">' + t.sub + '</p>' +
    '<span class="vw-tactical-disclaimer">' + t.demo + '</span>' +
    '<div class="vw-tactical-tabs" role="group" aria-label="Tactical concept">' +
      t.tabs.map((label, index) => '<button type="button" data-tactical-tab="' + index + '" aria-pressed="' + (index === selected) + '">' + label + '</button>').join('') +
    '</div><p class="vw-tactical-description" aria-live="polite">' + t.descriptions[selected] + '</p>' +
    '<div class="vw-tactical-legend"><span><i class="home"></i>' + t.legend[0] + '</span><span><i class="away"></i>' + t.legend[1] + '</span><span><i class="ball"></i>' + t.legend[2] + '</span></div></div>' +
    '<figure class="vw-tactical-board" role="img" aria-label="Illustrative football pitch showing a tactical concept">' +
      '<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="vwPitch" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#152f32"/><stop offset="1" stop-color="#0b2228"/></linearGradient>' +
        '<linearGradient id="vwPass" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#bda5ff"/><stop offset="1" stop-color="#c7f36b"/></linearGradient>' +
        '<filter id="vwBallGlow"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<marker id="vwArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#c7f36b"/></marker></defs>' +
        '<rect x="10" y="10" width="780" height="400" rx="18" fill="url(#vwPitch)" stroke="rgba(231,245,239,.48)" stroke-width="2"/>' +
        '<path d="M400 10v400M10 210h780" stroke="rgba(231,245,239,.22)" stroke-width="2" fill="none"/>' +
        '<circle cx="400" cy="210" r="65" stroke="rgba(231,245,239,.25)" stroke-width="2" fill="none"/><circle cx="400" cy="210" r="4" fill="rgba(231,245,239,.7)"/>' +
        '<rect x="10" y="112" width="105" height="196" stroke="rgba(231,245,239,.28)" fill="none" stroke-width="2"/><rect x="685" y="112" width="105" height="196" stroke="rgba(231,245,239,.28)" fill="none" stroke-width="2"/>' +
        '<rect x="10" y="164" width="38" height="92" stroke="rgba(231,245,239,.28)" fill="none"/><rect x="752" y="164" width="38" height="92" stroke="rgba(231,245,239,.28)" fill="none"/>' +
        '<path class="vw-tactical-pass" d="' + formations[selected].path + '" marker-end="url(#vwArrow)"/>' +
        '<g class="vw-tactical-players">' + positions(formations[selected].home,'home','Possession team') + positions(formations[selected].away,'away','Opposition') + '</g>' +
        '<circle class="vw-tactical-ball" cx="' + formations[selected].ball[0] + '" cy="' + formations[selected].ball[1] + '" r="7" filter="url(#vwBallGlow)"/>' +
      '</svg><figcaption>VELQOR TACTICAL PLAYGROUND <span>ILLUSTRATIVE SCENARIO</span></figcaption></figure>';

  const showcase = root.querySelector('.vw-showcase');
  if (showcase) showcase.insertAdjacentElement('afterend', lab);
  else root.append(lab);

  function update() {
    t = copy[language()];
    const tabs = lab.querySelector('.vw-tactical-tabs');
    tabs.innerHTML = t.tabs.map((label, index) => '<button type="button" data-tactical-tab="' + index + '" aria-pressed="' + (index === selected) + '">' + label + '</button>').join('');
    lab.querySelector('.vw-tactical-copy .kicker').textContent = t.kicker;
    lab.querySelector('.vw-tactical-copy h2').textContent = t.title;
    lab.querySelector('.vw-tactical-sub').textContent = t.sub;
    lab.querySelector('.vw-tactical-disclaimer').textContent = t.demo;
    lab.querySelector('.vw-tactical-description').textContent = t.descriptions[selected];
    lab.querySelector('.vw-tactical-legend').innerHTML = '<span><i class="home"></i>' + t.legend[0] + '</span><span><i class="away"></i>' + t.legend[1] + '</span><span><i class="ball"></i>' + t.legend[2] + '</span>';
    draw();
  }

  function draw() {
    const data = formations[selected];
    lab.querySelector('.vw-tactical-pass')?.setAttribute('d', data.path);
    lab.querySelector('.vw-tactical-ball')?.setAttribute('cx', data.ball[0]);
    lab.querySelector('.vw-tactical-ball')?.setAttribute('cy', data.ball[1]);
    lab.querySelector('.vw-tactical-players').innerHTML = positions(data.home,'home','Possession team') + positions(data.away,'away','Opposition');
    lab.querySelectorAll('[data-tactical-tab]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.tacticalTab) === selected));
    });
    lab.querySelector('.vw-tactical-description').textContent = t.descriptions[selected];
  }

  lab.addEventListener('click', event => {
    const button = event.target.closest('[data-tactical-tab]');
    if (!button) return;
    selected = Math.max(0, Math.min(2, Number(button.dataset.tacticalTab) || 0));
    draw();
  });

  const observer = new MutationObserver(() => {
    const next = language();
    if (next !== observer.lastLanguage) {
      observer.lastLanguage = next;
      update();
    }
  });
  observer.lastLanguage = language();
  observer.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
})();
