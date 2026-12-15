/* ============ EDIT YOUR DETAILS HERE ============ */
window.WED = {
  // Wedding moment (used by countdown + calendar). Friday 26 Feb 2027, 5:00 AM IST
  start: '2027-02-26T05:00:00+05:30',
  // Reception: Thursday 25 Feb 2027, 6:00 PM IST
  reception: '2027-02-25T18:00:00+05:30',
  venueName: 'K.V.C Mahal',
  address: 'K.V.C Mahal, Sathyavedu - Madharapakkam Road, Madharapakkam',
  mapsUrl: 'https://maps.app.goo.gl/ux8zsA4VPV7qWZoPA?g_st=ac',
  whatsapp: '',            // e.g. '919876543210' (country code + number). Leave '' to hide the RSVP button
  musicVolume: 0.55,       // 0 - 1
  // Festivity cards. Set on:true for any function you want to show (fill date/time first).
  events: [
    { id: 'ha', on: false, scene: 'haldi',   icon: '🌼', date: '2027-02-24T10:00:00+05:30', place: 'Madharapakkam', swatch: '#f2b705' },
    { id: 'me', on: false, scene: 'mehendi', icon: '🤲', date: '2027-02-24T16:00:00+05:30', place: 'Madharapakkam', swatch: '#2f6b3a' },
    { id: 'sa', on: false, scene: 'sangeet', icon: '💃', date: '2027-02-24T19:00:00+05:30', place: 'Madharapakkam', swatch: '#8a3fa8' },
    { id: 'rc', on: true,  scene: 'reception', icon: '🥂', date: '2027-02-25T18:00:00+05:30', place: 'Madharapakkam', swatch: '#6e1f2f' },
    { id: 'ph', on: true,  scene: 'mandap',  icon: '🔥', date: '2027-02-26T05:00:00+05:30', place: 'K.V.C Mahal, Madharapakkam', swatch: '#d4a73c' }
  ],
  // Story photos in order (pos = focus point inside the portrait crop)
  photos: [
    { src: 'assets/photos/p1.jpg', pos: '42% 50%' },
    { src: 'assets/photos/p2.jpg', pos: '50% 30%' },
    { src: 'assets/photos/p3.jpg', pos: '50% 25%' },
    { src: 'assets/photos/p4.jpg', pos: '52% 50%' },
    { src: 'assets/photos/p5.jpg', pos: '50% 50%' },
    { src: 'assets/photos/p6.jpg', pos: '55% 50%' },
    { src: 'assets/photos/p7.jpg', pos: '50% 55%' },
    { src: 'assets/photos/p8.jpg', pos: '50% 30%' }
  ],
  heroPhoto: 'assets/photos/p1.jpg',
  song: 'assets/music/song.mp3'
};
