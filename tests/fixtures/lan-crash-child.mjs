import { LanStore } from '../../lan/store.mjs';
const store = new LanStore(process.argv[2]);
store.mutate('Slide', 'create', { image_url: 'data:image/png;base64,' + 'A'.repeat(65536), title: 'Ani kapanma öncesi kayıt' }, 0);
store.write('layout', { layout: [{ i: 'slideshow', x: 0, y: 0, w: 24, h: 20 }], templateId: 'custom' }, 0);
process.stdout.write('saved\n');
setInterval(() => {}, 1000);
