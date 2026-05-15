// Hazır düzen şablonları — 12 kolon, 10 satır grid
export const TEMPLATES = [
  {
    id: 'normal',
    label: 'Normal Gün',
    icon: '📅',
    description: 'Günlük standart okul panosu',
    layout: [
      { i: 'calendar',      x: 0,  y: 0,  w: 4, h: 4,  minW: 2, minH: 3 },
      { i: 'ataturk',       x: 4,  y: 0,  w: 4, h: 4,  minW: 2, minH: 2 },
      { i: 'countdown',     x: 8,  y: 0,  w: 4, h: 4,  minW: 2, minH: 2 },
      { i: 'duty',          x: 0,  y: 4,  w: 4, h: 3,  minW: 2, minH: 3 },
      { i: 'birthday',      x: 4,  y: 4,  w: 4, h: 3,  minW: 2, minH: 2 },
      { i: 'announcements', x: 8,  y: 4,  w: 4, h: 3,  minW: 2, minH: 2 },
      { i: 'slideshow',     x: 0,  y: 7,  w: 12, h: 3,  minW: 3, minH: 3 },
    ],
  },
  {
    id: 'exam',
    label: 'Sınav Haftası',
    icon: '⏱',
    description: 'Geri sayım ve duyurular ön planda',
    layout: [
      { i: 'calendar',      x: 0,  y: 0,  w: 3, h: 5,  minW: 2, minH: 3 },
      { i: 'countdown',     x: 3,  y: 0,  w: 6, h: 7,  minW: 3, minH: 4 },
      { i: 'announcements', x: 9,  y: 0,  w: 3, h: 7,  minW: 2, minH: 3 },
      { i: 'ataturk',       x: 0,  y: 5,  w: 4, h: 5,  minW: 2, minH: 2 },
      { i: 'slideshow',     x: 4,  y: 7,  w: 8, h: 3,  minW: 3, minH: 3 },
    ],
  },
  {
    id: 'special',
    label: 'Özel Gün',
    icon: '🎉',
    description: 'Kutlama ve etkinlik odaklı düzen',
    layout: [
      { i: 'calendar',      x: 0,  y: 0,  w: 3, h: 5,  minW: 2, minH: 3 },
      { i: 'slideshow',     x: 3,  y: 0,  w: 6, h: 7,  minW: 3, minH: 4 },
      { i: 'birthday',      x: 9,  y: 0,  w: 3, h: 4,  minW: 2, minH: 2 },
      { i: 'announcements', x: 9,  y: 4,  w: 3, h: 3,  minW: 2, minH: 2 },
      { i: 'ataturk',       x: 0,  y: 5,  w: 9, h: 3,  minW: 2, minH: 2 },
      { i: 'countdown',     x: 9,  y: 7,  w: 3, h: 3,  minW: 2, minH: 2 },
    ],
  },
  {
    id: 'minimal',
    label: 'Sade',
    icon: '🎯',
    description: 'Sadece temel bilgiler, sade görünüm',
    layout: [
      { i: 'calendar',      x: 0,  y: 0,  w: 4, h: 10, minW: 2, minH: 3 },
      { i: 'announcements', x: 4,  y: 0,  w: 8, h: 5,  minW: 2, minH: 2 },
      { i: 'slideshow',     x: 4,  y: 5,  w: 8, h: 5,  minW: 3, minH: 3 },
    ],
  },
];