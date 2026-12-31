/* ============ WEDDING CONFIGURATION ============
 * Edit dates, venue, WhatsApp RSVP, music, events, travel hubs, and photo gallery here.
 */
export const WEDDING_CONFIG = {
  // Wedding moment (Muhurtham / Pheras - Pushkara Kalam): Friday 26 Feb 2027, 3:00 AM - 4:00 AM IST
  start: '2027-02-26T03:00:00+05:30',
  // Grand Reception: Thursday 25 Feb 2027, 6:00 PM IST
  reception: '2027-02-25T18:00:00+05:30',
  venueName: 'K.V.C Mahal',
  venueCity: 'Madharapakkam',
  venueCoords: { lat: 13.4471, lon: 80.0046 },
  address: 'K.V.C Mahal, Sathyavedu - Madharapakkam Road, Madharapakkam',
  mapsUrl: 'https://maps.app.goo.gl/ux8zsA4VPV7qWZoPA?g_st=ac',
  // Leave '' to hide the WhatsApp RSVP button, or set e.g. '919876543210'
  whatsapp: '',
  // Google Apps Script Web App endpoint (Stats, Wishes & RSVP)
  googleSheetEndpoint:
    'https://script.google.com/macros/s/AKfycbwV9MyV2iz7DVfZy98ol1hbP_bWZfsqofRO_Momr5Dg20nODRWGp6eAy3xl8IMLeUht/exec',
  // Bulk invites, opened tracking & Chadivimpulu. backend/Code.gs serves these from the SAME
  // script as above. Set VITE_EXTRAS_ENDPOINT only if you run them as a separate script.
  extrasEndpoint:
    import.meta.env.VITE_EXTRAS_ENDPOINT ||
    'https://script.google.com/macros/s/AKfycbwV9MyV2iz7DVfZy98ol1hbP_bWZfsqofRO_Momr5Dg20nODRWGp6eAy3xl8IMLeUht/exec',
  googleSheetUrl:
    'https://docs.google.com/spreadsheets/d/1u5Lji-c4r7syRDw3qC3GBGn1QW22MWjERFDyOz12AKQ/edit?usp=sharing',
  // Admin password lives in the Google Apps Script (server). The offline fallback
  // uses only a salted hash — see src/utils/adminAuth.js. Never put a plaintext password here.
  // Themes rotate on every visit (6 themes). Set e.g. 'pasupu' to lock one colour mood.
  lockTheme: null,
  musicVolume: 0.55,
  song: '/assets/music/song.mp3',
  // Optional real recording (nadaswaram / mangala vadyam / temple bell) played when the doors open.
  // e.g. '/assets/music/mangala-vadyam.mp3' (use a recording you have the rights to)
  openingSound: '',
  heroPhoto: '/assets/photos/p1.webp',
  images: {
    royalCrest: '/images/royal-crest.webp',
    templeDoors: '/images/temple-golden-doors.webp',
    tirumalaTemple: '/images/mandap-palace.webp', // Replace with /images/tirumala-temple.jpg when generated
    stationeryBg: '/images/stationery-bg.webp',
    patrikaBg: '/images/patrika-traditional-bg.webp',
    socialPosterBg: '/images/social-card-royal-bg.webp',
    mandapPalace: '/images/mandap-palace.webp',
    receptionPalace: '/images/reception-palace.webp',
    sacredMandala: '/images/sacred-mandala.webp',
    kalashBlessings: '/images/kalash-blessings.webp',
    floralGarland: '/images/real/garland-bells.webp',
    templeShrine: '/images/temple-toran.webp',
    closingVelvet: '/images/closing-velvet.webp',
    // Realistic cut-outs (transparent WebP)
    real: {
      lampLit: '/images/real/lamp-lit.webp',
      lampUnlit: '/images/real/lamp-unlit.webp',
      roseSpray: '/images/real/rose-jasmine-spray.webp',
    },
    // Artwork to generate (see IMAGE_PROMPTS.md, section "Cinematic artwork A-I").
    // Each one appears automatically as soon as the file exists; until then it is simply skipped.
    generated: {
      parrots: '/images/gen/parrots.webp', // A
      thoranam: '/images/gen/mango-thoranam.webp', // B
      lampLit: '/images/gen/lamp-lit.webp', // C (optional upgrade of the real lamp)
      lampUnlit: '/images/gen/lamp-unlit.webp', // C
      jasmineStrands: '/images/gen/jasmine-strands.webp', // D
      bananaTree: '/images/gen/banana-tree.webp', // E
      templeElephants: '/images/gen/temple-elephants.webp', // G
      purnaKumbham: '/images/gen/purna-kumbham.webp', // H
      silkTexture: '/images/gen/kanchi-silk.jpg', // I
      jeelakarraBellam: '/images/gen/jeelakarra-bellam.webp',
      basikalu: '/images/gen/basikalu.webp',
      uruli: '/images/gen/uruli.webp',
      peacockCorner: '/images/gen/peacock-corner.webp',
      mangalasutram: '/images/gen/mangalasutram.webp',
      pellipeeta: '/images/gen/pellipeeta.webp',
      templeBell: '/images/gen/temple-bell.webp',
    },
    // Optional: shown in a Tanjore gem frame above the Patrika once this file exists (see IMAGE_PROMPTS.md)
    tanjoreKalyanam: '/images/tanjore-kalyanam.webp',
    flowerSprites: [
      '/images/petals/crimson-rose.png',
      '/images/petals/blush-rose.png',
      '/images/petals/jasmine.png',
      '/images/petals/marigold.png',
    ],
  },
  youtubeVideoId: 'V-BvRhfPBN0',
  // Festivities: toggle `on: true/false` to show or hide any ceremony card
  events: [
    {
      id: 'ha',
      on: false,
      iconName: 'Sun',
      image: '/images/mandap-palace.webp',
      date: '2027-02-24T10:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'me',
      on: false,
      iconName: 'Flower2',
      image: '/images/stationery-bg.webp',
      date: '2027-02-24T16:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'sa',
      on: false,
      iconName: 'Music2',
      image: '/images/reception-palace.webp',
      date: '2027-02-24T19:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'rc',
      on: true,
      iconName: 'Sparkles',
      image: '/images/reception-palace.webp',
      date: '2027-02-25T18:00:00+05:30',
      place: 'K.V.C Mahal · Madharapakkam',
      accent: 'from-[#0B1C3D]/35 via-[#07142B]/72 to-[#050D1E]',
    },
    {
      id: 'ph',
      on: true,
      iconName: 'Flame',
      image: '/images/mandap-palace.webp',
      date: '2027-02-26T03:00:00+05:30',
      place: 'K.V.C Mahal · Madharapakkam',
      accent: 'from-[#0B1C3D]/35 via-[#07142B]/72 to-[#050D1E]',
    },
  ],
  // Outstation travel hubs to K.V.C Mahal, Madharapakkam
  travelHubs: [
    {
      id: 'maa',
      iconName: 'Plane',
      dist: '~72 km',
      time: '1 hr 45 min',
      route: 'via NH16 & Periyapalayam',
      lat: 12.9822,
      lon: 80.1636,
    },
    {
      id: 'tir',
      iconName: 'Plane',
      dist: '~75 km',
      time: '1 hr 45 min',
      route: 'via Sathyavedu Main Rd',
      lat: 13.6378,
      lon: 79.5472,
    },
    {
      id: 'gpd',
      iconName: 'Train',
      dist: '~24 km',
      time: '35 min',
      route: 'Nearest major rail hub',
      lat: 13.4096,
      lon: 80.1236,
    },
    {
      id: 'mas',
      iconName: 'Train',
      dist: '~64 km',
      time: '1 hr 35 min',
      route: 'Chennai Central · NH16',
      lat: 13.0825,
      lon: 80.2750,
    },
  ],
  // Story gallery: p1–p7 (p8 removed; shuffled automatically on each visit)
  photos: [
    { src: '/assets/photos/p1.webp', pos: '42% 35%', orientation: 'landscape', captionIdx: 0 },
    { src: '/assets/photos/p2.webp', pos: '50% 25%', orientation: 'portrait', captionIdx: 1 },
    { src: '/assets/photos/p3.webp', pos: '50% 20%', orientation: 'portrait', captionIdx: 2 },
    { src: '/assets/photos/p4.webp', pos: '52% 35%', orientation: 'landscape', captionIdx: 3 },
    { src: '/assets/photos/p5.webp', pos: '50% 30%', orientation: 'portrait', captionIdx: 4 },
    { src: '/assets/photos/p6.webp', pos: '52% 35%', orientation: 'landscape', captionIdx: 5 },
    { src: '/assets/photos/p7.webp', pos: '50% 35%', orientation: 'portrait', captionIdx: 6 },
  ],
};
