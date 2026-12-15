/* Das Wimmer: Wohnungen, die saniert oder unsaniert verkauft werden (Leerstand).
   Quellen: Preisliste "261203 Wimmergasse 20_Verkaufspreise_Abgestimmt" (Stand 03.12.2026, Drive Vertrieb/Verkaufspreise),
   Flaechen und Raumlisten laut Nutzwertgutachten Arch. DI Vera Korab vom 30.11.2026.
   u = Kaufpreis unsaniert (Bestand), s = Kaufpreis saniert laut BAB. Top 17 ist Musterwohnung und nur saniert erhaeltlich.
   Status laut Preisliste: Top 4 und Top 18 reserviert, Top 21 laut Feedback-Termin reserviert. Top 1 haelt der Bautraeger zurueck. Unbefristet vermietete Wohnungen laut Daniel 15.12.2026 im Finder: Top 6 und 13 Preis auf Anfrage, Top 19, 20, 22, 23 reserviert (bestand: true, ohne Kaufpreise). Top 3 (Geschäftslokal) bleibt ausgeblendet. Einlagerungsraeume sind laut NwGa 30.11.2026 Top 20 zugeordnet.
   fensterTuer: Fenstertausch und neue Eingangs- bzw. Brandschutztuer laut Auftrag an die Baufirma vom 23.03.2026 belegt.
   fensterBestand: Bestandsfenster und -tueren bleiben laut Sideletter (Feedback-Termin). */
window.WIMMER = {
  PREISE_LIVE: true,
  stand: 'Preise laut Preisliste des Bauträgers vom 03.12.2026, Flächen laut Nutzwertgutachten vom 30.11.2026',
  einheiten: [
    { top: 2, fensterTuer: true,  plan: '/assets/lp/plaene/top-02.jpg', ebene: 'EG',    zimmer: 2, nfl: 49.55, frei: [], richtung: 'Süd, West', lage: 'Wimmergasse', u: 239000, s: 349000, status: 'frei',
      raeume: [['Vorraum', 5.76], ['Wohnküche', 28.51], ['Bad mit WC', 5.41], ['Zimmer', 9.87]] },
    { top: 4, fensterTuer: true,  ebene: 'EG',    zimmer: 1, nfl: 23.24, frei: [], richtung: 'Ost', lage: 'Stolberggasse', u: 129000, s: 189000, status: 'reserviert', ohneBad: true,
      raeume: [['Küche', 5.80], ['Zimmer', 17.44]] },
    { top: 5, fensterTuer: true,  plan: '/assets/lp/plaene/top-05.jpg', ebene: 'EG',    zimmer: 2, nfl: 52.45, frei: [['Loggia', 3.33], ['Terrasse', 8.12]], richtung: 'Nord, Ost', lage: 'Stolberggasse und Innenhof', u: 259000, s: 389000, status: 'frei',
      raeume: [['Vorraum', 3.10], ['WC', 1.65], ['Zimmer', 17.93], ['Kochnische', 4.87], ['Zimmer', 17.46], ['Bad', 4.11]] },
    { top: 7, fensterTuer: true,  plan: '/assets/lp/plaene/top-07.jpg', ebene: '1. OG', zimmer: 2, nfl: 47.73, frei: [], richtung: 'Süd, West', lage: 'Wimmergasse', u: 249000, s: 349000, status: 'frei',
      raeume: [['Vorraum', 5.86], ['Wohnküche', 21.76], ['Vorraum', 3.11], ['Zimmer', 10.94], ['Bad mit WC', 6.06]] },
    { top: 10, fensterTuer: true, plan: '/assets/lp/plaene/top-10.jpg', ebene: '1. OG', zimmer: 2, nfl: 55.13, frei: [], richtung: 'Süd, West', lage: 'Wimmergasse', u: 269000, s: 399000, status: 'frei',
      raeume: [['Vorraum', 5.02], ['WC', 1.66], ['Kochnische', 4.21], ['Gang', 2.36], ['Zimmer', 20.44], ['Garderobe', 6.44], ['Zimmer', 11.13], ['Bad', 3.87]] },
    { top: 11, fensterBestand: true, plan: '/assets/lp/plaene/top-11.jpg', ebene: '1. OG', zimmer: 2, nfl: 54.79, frei: [], richtung: 'Ost', lage: 'Stolberggasse', u: 269000, s: 389000, status: 'frei',
      raeume: [['Vorraum', 5.84], ['Wohnküche', 26.77], ['Bad mit WC', 4.67], ['Garderobe', 6.63], ['Zimmer', 10.88]] },
    { top: 12, fensterTuer: true, plan: '/assets/lp/plaene/top-12.jpg', ebene: '1. OG', zimmer: 2, nfl: 53.35, frei: [['Loggia', 3.33]], richtung: 'Nord, Ost', lage: 'Stolberggasse und Innenhof', u: 279000, s: 389000, status: 'frei',
      raeume: [['Zimmer', 19.25], ['WC', 1.93], ['Abstellraum', 1.26], ['Kochnische', 4.88], ['Zimmer', 18.21], ['Bad', 4.49]] },
    { top: 14, fensterTuer: true, plan: '/assets/lp/plaene/top-14.jpg', ebene: '2. OG', zimmer: 2, nfl: 47.73, frei: [], richtung: 'Süd, West', lage: 'Wimmergasse', u: 249000, s: 355000, status: 'frei',
      raeume: [['Vorraum', 5.86], ['Wohnküche', 21.76], ['Vorraum', 3.11], ['Zimmer', 10.94], ['Bad mit WC', 6.06]] },
    { top: 17, fensterBestand: true, plan: '/assets/lp/plaene/top-17.jpg', ebene: '2. OG', zimmer: 2, nfl: 73.11, frei: [], richtung: 'Ost, Süd, West', lage: 'Eckwohnung', u: null, s: 579000, status: 'muster',
      raeume: [['Vorraum', 5.02], ['WC', 1.66], ['Gang', 2.36], ['Kochnische', 4.21], ['Zimmer', 20.44], ['Garderobe', 6.44], ['Zimmer', 11.13], ['Zimmer', 17.98], ['Bad', 3.87]] },
    { top: 18, plan: '/assets/lp/plaene/top-18.jpg', ebene: '2. OG', zimmer: 1, nfl: 36.97, frei: [], richtung: 'Ost', lage: 'Stolberggasse', u: 199000, s: 279000, status: 'reserviert',
      raeume: [['Vorraum', 5.84], ['Bad mit WC', 4.67], ['Wohnküche', 26.46]] },
    { top: 21, fensterBestand: true, plan: '/assets/lp/plaene/top-21.jpg', ebene: '3. OG', zimmer: 1, nfl: 25.64, frei: [], richtung: 'Süd, West', lage: 'Wimmergasse', u: 139000, s: 215000, status: 'reserviert', ohneBad: true,
      raeume: [['Küche', 6.14], ['Zimmer', 19.50]] },
    { top: 24, fensterBestand: true, plan: '/assets/lp/plaene/top-24.jpg', ebene: '3. OG', zimmer: 2, nfl: 76.78, frei: [], richtung: 'Ost, Süd, West', lage: 'Eckwohnung', u: 419000, s: 605000, status: 'frei',
      raeume: [['Vorraum', 3.25], ['WC', 1.85], ['Garderobe', 8.76], ['Bad', 7.35], ['Wohnküche', 41.25], ['Zimmer', 14.32]] },
    { top: 26, fensterBestand: true, plan: '/assets/lp/plaene/top-26.jpg', ebene: '3. OG', zimmer: 3, nfl: 71.86, frei: [['Loggia', 3.33]], richtung: 'Nord, Ost', lage: 'Stolberggasse und Innenhof', u: 385000, s: 559000, status: 'frei',
      raeume: [['Wohnküche', 29.25], ['WC', 2.32], ['Abstellraum', 1.12], ['Zimmer', 17.38], ['Gang', 4.74], ['Zimmer', 9.01], ['Bad', 4.71]] }
    ,
    { top: 6,  bestand: true, ebene: '1. OG', zimmer: 1, nfl: 39.04, frei: [], status: 'anfrage', hinweis: 'Im Bestand ohne eigenes Bad in der Wohnung, WC am Gang als Zubehör.' },
    { top: 13, bestand: true, ebene: '2. OG', zimmer: 1, nfl: 39.29, frei: [], status: 'anfrage', ohneBad: true },
    { top: 19, bestand: true, ebene: '2. OG', zimmer: 2, nfl: 48.95, frei: [['Loggia', 3.33]], status: 'reserviert' },
    { top: 20, bestand: true, ebene: '3. OG', zimmer: 1.5, nfl: 39.80, frei: [], status: 'reserviert' },
    { top: 22, bestand: true, ebene: '3. OG', zimmer: 1, nfl: 25.07, frei: [], status: 'reserviert' },
    { top: 23, bestand: true, ebene: '3. OG', zimmer: 1, nfl: 25.07, frei: [], status: 'reserviert' }
  ],
  /* Vermietete Einheiten im Bestand, Flaechen laut Nutzwertgutachten 30.11.2026. Kaufpreise auf Anfrage, keine Mieterangaben. */
  weitere: [
    { top: 3,  ebene: "EG",    typ: "Geschäftslokal", nfl: 86.35, frei: [] },
  ]
};
