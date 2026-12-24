// Alles wat de zaak zelf kan veranderen staat hier.
// Bron: Google Maps, 24 december 2026. Een lege prijs ('') toont "prijs volgt".
window.GEGEVENS = {
  telefoon: '0487 21 52 78',
  telefoonLink: '+32487215278',
  route: 'https://www.google.com/maps/search/?api=1&query=Figaros+barber+Hoogstraat+22+2800+Mechelen',

  // 0 = zondag, 1 = maandag, ... null = gesloten
  uren: {
    1: ['09:00', '19:00'],
    2: ['09:00', '19:00'],
    3: ['09:00', '19:00'],
    4: ['09:00', '19:00'],
    5: ['09:00', '19:00'],
    6: ['08:30', '19:00'],
    0: null,
  },

  // Op deze dagen vraagt de site om eerst te bellen (maand-dag).
  feestdagen: ['12-24', '12-25', '12-26', '12-31', '01-01'],

  // Voorbeeld: de zaak vult dit zelf aan.
  diensten: [
    { naam: 'Knippen', prijs: '' },
    { naam: 'Baard', prijs: '' },
    { naam: 'Knippen en baard', prijs: '' },
    { naam: 'Kinderen', prijs: '' },
  ],
};
