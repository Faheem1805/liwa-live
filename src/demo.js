import { saveSeller, saveEvent, FESTIVAL_CENTER, category } from './store.js';
import { demoImage, demoPanorama } from './images.js';

const [LAT, LNG] = FESTIVAL_CENTER;

const DEMO_BOOTHS = [
  {
    id: 'demo-sadu',
    name: 'Demo: Sadu Weaving Stall',
    nameAr: 'تجريبي: ركن السدو',
    category: 'textiles',
    intro: 'DEMO booth. Hand-woven Sadu patterns in wool and camel hair. Watch the loom in action during demonstration times.',
    products: [
      { name: 'Sadu cushion cover', price: '120' },
      { name: 'Woven bag strap', price: '45' },
      { name: 'Small wall hanging', price: '' },
    ],
    colors: ['#1F6F78', '#C8553D'],
    offset: [0.0022, -0.0031],
    pano: true,
  },
  {
    id: 'demo-dates',
    name: 'Demo: Dates & Coffee Corner',
    nameAr: 'تجريبي: ركن التمور والقهوة',
    category: 'food',
    intro: 'DEMO booth. Local date varieties and Arabic coffee with cardamom. Gift boxes available.',
    products: [
      { name: 'Mixed dates box (1 kg)', price: '60' },
      { name: 'Date paste jar', price: '25' },
      { name: 'Arabic coffee blend (250 g)', price: '35' },
    ],
    colors: ['#8A5A2B', '#E9C98F'],
    offset: [-0.0018, 0.0026],
  },
  {
    id: 'demo-oud',
    name: 'Demo: Oud & Bukhoor Tent',
    nameAr: 'تجريبي: خيمة العود والبخور',
    category: 'perfume',
    intro: 'DEMO booth. Home-blended bukhoor and oud oils. Ask for a scent test.',
    products: [
      { name: 'Bukhoor tin', price: '40' },
      { name: 'Oud oil (3 ml)', price: '150' },
    ],
    colors: ['#7A3E6B', '#2A1B2E'],
    offset: [0.0035, 0.0018],
  },
  {
    id: 'demo-khoos',
    name: 'Demo: Palm Frond Crafts',
    nameAr: 'تجريبي: حرف الخوص',
    category: 'crafts',
    intro: 'DEMO booth. Baskets, food covers and mats woven from palm fronds (khoos).',
    products: [
      { name: 'Small basket', price: '30' },
      { name: 'Food cover (makabba)', price: '55' },
    ],
    colors: ['#C8553D', '#E9C98F'],
    offset: [-0.0032, -0.0012],
  },
  {
    id: 'demo-sketch',
    name: 'Demo: Desert Sketch Studio',
    nameAr: 'تجريبي: مرسم الصحراء',
    category: 'art',
    intro: 'DEMO booth. Watercolour sketches of dunes, falcons and camels. Custom name calligraphy on request.',
    products: [
      { name: 'A5 watercolour print', price: '50' },
      { name: 'Name in calligraphy', price: '' },
    ],
    colors: ['#2E5AAC', '#12355B'],
    offset: [0.0004, 0.0042],
  },
  {
    id: 'demo-talli',
    name: 'Demo: Talli Embroidery Stand',
    nameAr: 'تجريبي: ركن التلي',
    category: 'textiles',
    intro: 'DEMO booth. Traditional talli braid embroidery on scarves and accessories.',
    products: [
      { name: 'Talli bookmark', price: '15' },
      { name: 'Embroidered scarf edge', price: '95' },
    ],
    colors: ['#12355B', '#D9A441'],
    offset: [-0.0009, -0.0044],
  },
];

export async function loadDemoData() {
  const now = Date.now();
  let i = 0;
  for (const b of DEMO_BOOTHS) {
    const cat = category(b.category);
    const photos = [
      demoImage(b.name.replace('Demo: ', ''), b.colors[0], b.colors[1], cat.icon),
      demoImage('Products', b.colors[1], b.colors[0], cat.icon),
    ];
    await saveSeller({
      id: b.id,
      demo: true,
      name: b.name,
      nameAr: b.nameAr,
      category: b.category,
      intro: b.intro,
      products: b.products,
      photos,
      panorama: b.pano ? demoPanorama() : null,
      video: null,
      whatsapp: '', // demo booths have no real contact
      instagram: '',
      lat: LAT + b.offset[0],
      lng: LNG + b.offset[1],
      createdAt: now - i++ * 1000,
    });
  }
  const min = 60 * 1000;
  const events = [
    { id: 'demo-ev-1', title: 'Demo: Sadu weaving demonstration', boothId: 'demo-sadu', start: now - 15 * min, duration: 45 },
    { id: 'demo-ev-2', title: 'Demo: Arabic coffee preparation', boothId: 'demo-dates', start: now + 40 * min, duration: 30 },
    { id: 'demo-ev-3', title: 'Demo: Mixing your own bukhoor', boothId: 'demo-oud', start: now + 120 * min, duration: 30 },
  ];
  for (const e of events) await saveEvent({ ...e, demo: true });
}
