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
  googleSheetUrl:
    'https://docs.google.com/spreadsheets/d/1u5Lji-c4r7syRDw3qC3GBGn1QW22MWjERFDyOz12AKQ/edit?usp=sharing',
  defaultAdminPassword: 'pavanshalini',
  musicVolume: 0.55,
  song: '/assets/music/song.mp3',
  heroPhoto: '/assets/photos/p1.jpg',
  images: {
    royalCrest: '/images/royal-crest-blue.jpg',
    templeDoors: '/images/temple-golden-doors.jpg',
    tirumalaTemple: '/images/mandap-palace.jpg', // Replace with /images/tirumala-temple.jpg when generated
    stationeryBg: '/images/stationery-bg.jpg',
    patrikaBg: '/images/patrika-traditional-bg.jpg',
    socialPosterBg: '/images/social-card-royal-bg.jpg',
    mandapPalace: '/images/mandap-palace.jpg',
    receptionPalace: '/images/reception-palace.jpg',
    sacredMandala: '/images/sacred-mandala-blue.jpg',
    kalashBlessings: '/images/kalash-blessings-blue.jpg',
    floralGarland: '/images/floral-garland-blue.jpg',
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
      image: '/images/mandap-palace.jpg',
      date: '2027-02-24T10:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'me',
      on: false,
      iconName: 'Flower2',
      image: '/images/stationery-bg.jpg',
      date: '2027-02-24T16:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'sa',
      on: false,
      iconName: 'Music2',
      image: '/images/reception-palace.jpg',
      date: '2027-02-24T19:00:00+05:30',
      place: 'Madharapakkam',
      accent: 'from-[#0B1C3D]/55 via-[#07142B]/80 to-[#050D1E]',
    },
    {
      id: 'rc',
      on: true,
      iconName: 'Sparkles',
      image: '/images/reception-palace.jpg',
      date: '2027-02-25T18:00:00+05:30',
      place: 'K.V.C Mahal · Madharapakkam',
      accent: 'from-[#0B1C3D]/35 via-[#07142B]/72 to-[#050D1E]',
    },
    {
      id: 'ph',
      on: true,
      iconName: 'Flame',
      image: '/images/mandap-palace.jpg',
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
    { src: '/assets/photos/p1.jpg', pos: '42% 35%', orientation: 'landscape', captionIdx: 0 },
    { src: '/assets/photos/p2.jpg', pos: '50% 25%', orientation: 'portrait', captionIdx: 1 },
    { src: '/assets/photos/p3.jpg', pos: '50% 20%', orientation: 'portrait', captionIdx: 2 },
    { src: '/assets/photos/p4.jpg', pos: '52% 35%', orientation: 'landscape', captionIdx: 3 },
    { src: '/assets/photos/p5.jpg', pos: '50% 30%', orientation: 'portrait', captionIdx: 4 },
    { src: '/assets/photos/p6.jpg', pos: '52% 35%', orientation: 'landscape', captionIdx: 5 },
    { src: '/assets/photos/p7.jpg', pos: '50% 35%', orientation: 'portrait', captionIdx: 6 },
  ],
};
