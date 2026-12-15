/* ============ WEDDING CONFIGURATION ============
 * Edit dates, venue, WhatsApp RSVP, music, events, and photo gallery here.
 */
export const WEDDING_CONFIG = {
  // Wedding moment (Muhurtham / Pheras): Friday 26 Feb 2027, 5:00 AM IST
  start: '2027-02-26T05:00:00+05:30',
  // Grand Reception: Thursday 25 Feb 2027, 6:00 PM IST
  reception: '2027-02-25T18:00:00+05:30',
  venueName: 'K.V.C Mahal',
  venueCity: 'Madharapakkam',
  address: 'K.V.C Mahal, Sathyavedu - Madharapakkam Road, Madharapakkam',
  mapsUrl: 'https://maps.app.goo.gl/ux8zsA4VPV7qWZoPA?g_st=ac',
  // Leave '' to hide the WhatsApp RSVP button, or set e.g. '919876543210'
  whatsapp: '',
  musicVolume: 0.55,
  song: '/assets/music/song.mp3',
  heroPhoto: '/assets/photos/p1.jpg',
  images: {
    royalCrest: '/images/royal-crest.jpg',
    stationeryBg: '/images/stationery-bg.jpg',
    mandapPalace: '/images/mandap-palace.jpg',
    receptionPalace: '/images/reception-palace.jpg',
  },
  // Festivities: toggle `on: true/false` to show or hide any ceremony card
  events: [
    {
      id: 'ha',
      on: false,
      iconName: 'Sun',
      image: '/images/mandap-palace.jpg',
      date: '2027-02-24T10:00:00+05:30',
      place: 'Madharapakkam',
      swatch: '#F2B705',
      accent: 'from-amber-900/60 via-amber-950/80 to-[#2B0610]',
    },
    {
      id: 'me',
      on: false,
      iconName: 'Flower2',
      image: '/images/stationery-bg.jpg',
      date: '2027-02-24T16:00:00+05:30',
      place: 'Madharapakkam',
      swatch: '#2F6B3A',
      accent: 'from-emerald-950/60 via-[#2B0610]/85 to-[#2B0610]',
    },
    {
      id: 'sa',
      on: false,
      iconName: 'Music2',
      image: '/images/reception-palace.jpg',
      date: '2027-02-24T19:00:00+05:30',
      place: 'Madharapakkam',
      swatch: '#8A3FA8',
      accent: 'from-purple-950/60 via-[#2B0610]/85 to-[#2B0610]',
    },
    {
      id: 'rc',
      on: true,
      iconName: 'Sparkles',
      image: '/images/reception-palace.jpg',
      date: '2027-02-25T18:00:00+05:30',
      place: 'K.V.C Mahal · Madharapakkam',
      swatch: '#7A1B32',
      accent: 'from-[#5E1325]/35 via-[#2B0610]/70 to-[#1E040B]',
    },
    {
      id: 'ph',
      on: true,
      iconName: 'Flame',
      image: '/images/mandap-palace.jpg',
      date: '2027-02-26T05:00:00+05:30',
      place: 'K.V.C Mahal · Madharapakkam',
      swatch: '#D4AF5A',
      accent: 'from-[#6B3B0F]/35 via-[#2B0610]/70 to-[#1E040B]',
    },
  ],
  // Engagement / Story gallery with exact orientation + focus point
  photos: [
    { src: '/assets/photos/p1.jpg', pos: '42% 35%', orientation: 'landscape' },
    { src: '/assets/photos/p2.jpg', pos: '50% 25%', orientation: 'portrait' },
    { src: '/assets/photos/p3.jpg', pos: '50% 22%', orientation: 'portrait' },
    { src: '/assets/photos/p4.jpg', pos: '52% 40%', orientation: 'landscape' },
    { src: '/assets/photos/p5.jpg', pos: '50% 35%', orientation: 'portrait' },
    { src: '/assets/photos/p6.jpg', pos: '55% 40%', orientation: 'landscape' },
    { src: '/assets/photos/p7.jpg', pos: '50% 45%', orientation: 'portrait' },
    { src: '/assets/photos/p8.jpg', pos: '50% 25%', orientation: 'portrait' },
  ],
};
