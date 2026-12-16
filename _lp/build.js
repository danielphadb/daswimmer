// Baut alle Seiten von Das Wimmer aus einem System. Aufruf im Ordner website: node _lp/build.js
// Seiten: index, wohnungen, saniert, unsaniert, das-projekt, lage, bautraeger, rechtliches.
// Bilder: nur echte Fotos, die vom Bauträger geteilten Renderings (assets/w/r, Originale in briefing/),
// Vorher und nachher als Visualisierung sowie Materialbeispiele (Vorgabe Daniel 13.12.2026).
// Textquellen: Website-Texte laut Bauträger (Projektstory, Maßnahmenbasis Dachgeschoss, Produktkatalog 22.07.2026),
// Bau- und Ausstattungsbeschreibung schlüsselfertig (Entwurf 17.11.2026), Preisliste 03.12.2026, Nutzwertgutachten 30.11.2026,
// Lage laut Markus Hudecek 04.09.2026, U2 laut Wiener Linien (Stand Juli 2026).
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
const LOGO = fs.readFileSync(path.join(__dirname, 'logo-header.svg.txt'), 'utf8');
const WORT = fs.readFileSync(path.join(__dirname, 'logo-wort.svg.txt'), 'utf8');
const V = 'v=40';
const PF = '<svg class="pfeil" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1 11L11 1M3 1h8v8"/></svg>';
const PFAB = '<svg class="pfeil pfeil--ab" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1 11L11 1M3 1h8v8"/></svg>';
const OVAL = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M1 11L11 1M3 1h8v8"/></svg>';
const SITE = 'https://daswimmer.unio.at';
const KONTAKT = 'Vermarktung UNIO, Lara Jonas<br><a href="tel:+4367763945424">+43 677 63945424</a><br><a href="mailto:lara.jonas.ext@unio.at">lara.jonas.ext@unio.at</a>';
const PERSON = '<div class="person"><img src="/assets/lp/img/lara-jonas.jpg" alt="Lara Jonas, Vermarktung UNIO" width="320" height="320" loading="lazy"><p>Lara Jonas<br>Vermarktung UNIO<br><a href="tel:+4367763945424">+43 677 63945424</a><br><a href="mailto:lara.jonas.ext@unio.at">lara.jonas.ext@unio.at</a></p></div>';
const RD = 'Rendering, Symbolbild';
const MB = 'Materialbeispiel, kein Foto aus dem Haus';
const SB = 'Symbolbild, Visualisierung';
const FO = 'Foto aus dem Haus, Dezember 2026';
const r = n => '/assets/w/r/' + n + '.jpg';
const F = n => '/assets/lp/img/foto/' + n + '.jpg';

const STILE = {
  klassik: ['Wiener Klassik', 'Helle Wände, feine Profile, Eichenparkett im Fischgrät, Leinen und Bouclé.',
    [['Boden', 'Eiche im Fischgrät'], ['Wände', 'Weiß, feine Profile'], ['Stoffe', 'Leinen und Bouclé'], ['Licht', 'Messing, warm']]],
  walnuss: ['Walnuss und Travertin', 'Dunkles Holz, Naturstein, Cord und verchromtes Stahlrohr unter rund drei Metern Raumhöhe.',
    [['Holz', 'Walnuss, dunkel'], ['Stein', 'Travertin'], ['Stoffe', 'Cord'], ['Metall', 'Stahlrohr verchromt']]],
  bauhaus: ['Bauhaus mit Farbe', 'Freischwinger mit Wiener Geflecht, eine klassische Pendelleuchte, ein roter Akzent.',
    [['Stuhl', 'Freischwinger, Wiener Geflecht'], ['Licht', 'Klassische Pendelleuchte'], ['Farbe', 'Ein roter Akzent'], ['Boden', 'Eiche']]]
};
const RAEUME = [['ecke', 'Eckzimmer'], ['zimmer', 'Zimmer mit zwei Fenstern'], ['durchbruch', 'Zwei Räume, ein Durchgang']];
const ALLTAG = [['Buslinien 12A und 59A', 3], ['Hauptbahnhof', 6], ['U4-Station Pilgramgasse', 10], ['Margaretenplatz', 10], ['Naschmarkt', 10], ['Mariahilfer Straße', 10]];
// Kartenpunkte auf lageplan-wimmergasse.webp (1600 x 1564), Spitze des Markers in Prozent
const PUNKTE = [['Hauptbahnhof', 74.4, 73.8], ['Schloss Belvedere', 82, 53.7], ['Karlskirche', 65.2, 38.2], ['Raimund Theater', 10.1, 53.7], ['Haus des Meeres', 31.5, 40.1], ['Kunsthistorisches Museum', 47.3, 23.1], ['Hofburg', 52.3, 17.9], ['Burggarten', 55.8, 21.1], ['Staatsoper', 60.6, 25.6], ['Stadtpark', 81.1, 22.3]];

function zeilen(arr) { return arr.map(z => `<span class="z"><span>${z}</span></span>`).join(''); }
function nr(n) { return ''; }
function kopfteil(h2, p, extra) { return `<div class="kopfteil g"><h2 data-zeilen>${h2}</h2>${p ? `<p>${p}</p>` : ''}${extra || ''}</div>`; }
function bild(src, alt, w, h) { return `<div class="bild-in"><img src="${src}" alt="${alt}" width="${w}" height="${h}" loading="lazy"></div>`; }

/* Kopf, Menue, Fuss, Dock, Fenster */
const NAV = [['/wohnungen', 'Wohnungen'], ['/lage', 'Lage'], ['/das-projekt', 'Das Projekt'], ['/bautraeger', 'Bauträger']];
function kopf(aktiv, finderHier) {
  const nav = NAV.map(([h, t]) => `<a href="${h}"${h === aktiv ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<header class="kopf"><div class="wrap">
  <a class="kopf__logo" href="/" aria-label="Das Wimmer, Startseite">${LOGO}${WORT}</a>
  <nav class="kopf__nav" aria-label="Hauptnavigation">${nav}</nav>
  <div class="kopf__rechts">
    <a class="kopf__finder" href="${finderHier ? '#finder' : '/wohnungen#finder'}">Wohnungsfinder <small><span data-anzahl="alle"></span> frei</small>${PF}</a>
    <button type="button" class="kopf__menue" aria-expanded="false" aria-controls="menue">Menü</button>
  </div>
</div></header>
<div class="menue" id="menue"><nav aria-label="Menü"><a href="/"${aktiv === '/' ? ' aria-current="page"' : ''}>Startseite</a>${nav}<a href="/saniert">Saniert</a><a href="/unsaniert">Unsaniert</a></nav><p>Das Wimmer, Wimmergasse 20, 1050 Wien<br>${KONTAKT}</p></div>`;
}
function fuss() {
  return `<footer class="fuss"><div class="wrap">
  <div class="fuss__oben g">
    <div class="fuss__kontakt"><p>Das Wimmer<br>Wimmergasse 20, 1050 Wien</p>${PERSON}</div>
    <nav class="fuss__nav" aria-label="Fußnavigation"><a href="/wohnungen">Alle Wohnungen</a><a href="/saniert">Saniert</a><a href="/unsaniert">Unsaniert</a><a href="/lage">Lage</a><a href="/das-projekt">Das Projekt</a><a href="/bautraeger">Bauträger</a></nav>
    <p class="fuss__bt"><a class="fuss__vph" href="/bautraeger"><img src="/assets/logo-vph.webp" alt="Ein Projekt der Venture Property Holding" width="1200" height="379" loading="lazy"></a><b>W20-Development GmbH</b>Ein Unternehmen der Venture Property Holding<br>Markgraf-Rüdiger-Straße 25/26, 1150 Wien</p>
  </div>
  <div class="fuss__wort" aria-hidden="true">${WORT}</div>
  <div class="fuss__unten">
    <span>2026, ein Projekt der Venture Property Holding GmbH. Renderings sind Symbolbilder, Visualisierungen Gestaltungsbeispiele, Änderungen vorbehalten.</span>
    <nav aria-label="Rechtliches"><a href="/rechtliches#impressum">Impressum</a><a href="/rechtliches#datenschutz">Datenschutz</a><a href="https://www.ad.boutique/" target="_blank" rel="noopener">Made by Ad Boutique</a></nav>
  </div>
</div></footer>`;
}
function dock(finderHier, ab, anzahl, text) {
  return `<div class="dock" id="dock">
  <span class="dock__info"><b data-ab="${ab}"></b><span><span data-anzahl="${anzahl}"></span> ${text}</span></span>
  <a href="${finderHier ? '#finder' : '/wohnungen#finder'}">Wohnungsfinder ${PF}</a>
</div>`;
}
const FENSTER = `<div class="fenster" id="fenster" hidden role="dialog" aria-modal="true" aria-labelledby="fenster-titel">
  <div class="fenster__grund" data-zu></div>
  <div class="fenster__panel">
    <button type="button" class="fenster__zu" data-zu aria-label="Schließen"></button>
    <h2 id="fenster-titel"></h2>
    <p class="fenster__fakten" id="fenster-fakten"></p>
    <p class="klein fenster__neben" id="fenster-neben" hidden>Zuzüglich Kaufnebenkosten, siehe unter der Liste, inklusive 3 % Vermittlungsprovision zuzüglich 20 % USt.</p>
    <div id="fenster-plan"></div>
    <button type="button" class="knopf knopf--voll" id="fenster-zur-anfrage">Diese Wohnung anfragen ${PF}</button>
    <form id="anfrageform" novalidate data-endpoint="/api/anfrage">
      <input type="hidden" name="top"><input type="hidden" name="variante">
      <div class="feld-falle" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
      <div class="feld"><input id="f-name" name="name" required autocomplete="name" placeholder=" "><label for="f-name">Name</label></div>
      <div class="feld"><input id="f-mail" name="email" type="email" required autocomplete="email" placeholder=" "><label for="f-mail">E-Mail</label></div>
      <div class="feld"><input id="f-tel" name="telefon" type="tel" required autocomplete="tel" placeholder=" "><label for="f-tel">Telefon</label></div>
      <div class="feld"><textarea id="f-msg" name="nachricht" rows="2" placeholder=" "></textarea><label for="f-msg">Nachricht, optional</label></div>
      <label class="einw"><input type="checkbox" required name="datenschutz"><span>Ich stimme zu, dass meine Angaben zur Bearbeitung der Anfrage gespeichert und an den Vertrieb weitergegeben werden. Details in der <a href="/rechtliches#datenschutz">Datenschutzerklärung</a>.</span></label>
      <button class="knopf knopf--voll" type="submit">Anfrage senden ${PF}</button>
      <p class="meldung" id="meldung" role="status"></p>
    </form>
    <div id="fenster-danke" hidden><p>Danke für Ihre Anfrage. Wir melden uns mit Verkaufsplan und ersten Infos zur Wohnung.</p></div>
    <div class="fenster__kontakt">${PERSON}</div>
  </div>
</div>`;

/* Bausteine */
const ZONEN = [['DG', 0, 39, 'Dachgeschoss'], ['3. OG', 39, 13.8], ['2. OG', 52.8, 12.4], ['1. OG', 65.2, 14], ['EG', 79.2, 20.8]];
function haus() {
  const z = ZONEN.map(([e, t, h, name]) => `<button type="button" class="haus__zone${e === 'DG' ? ' haus__zone--dg' : ''}" data-ebene="${e}"${name ? ` data-name="${name}" aria-label="${name}"` : ''} style="top:${t}%;height:${h}%"></button>`).join('');
  return `<div class="haus"><div class="haus__in"><img src="/assets/fassade-strassenansicht.webp" alt="Straßenansicht Wimmergasse 20 mit neuem Dachgeschoss, Geschosse anklickbar" width="1600" height="1534" loading="lazy">${z}</div></div>`;
}
function tueren(aktuell) {
  const T = {
    u: { href: '/unsaniert', img: '/assets/lp/img/bestand-ecke.jpg', alt: 'Eckzimmer mit vier Fenstern im Ist-Zustand', nw: '', h: 'Unsaniert', p: 'Im Bestand übernehmen und selbst gestalten. Die Leitungen liegen bis zur Wohnungstür, in vielen Wohnungen sind Fenster und Eingangstür bereits erneuert.' },
    s: { href: '/saniert', img: '/assets/lp/img/saniert-ecke.jpg', alt: 'Dasselbe Eckzimmer saniert und leer, Visualisierung', nw: 'Symbolbild', h: 'Saniert', p: 'Schlüsselfertig einziehen: Fischgrätparkett in Eiche, Bad mit bodengleicher Dusche, Kassettentüren im Alt-Wiener Stil, eigene Therme.' }
  };
  return `<div class="tueren">${['u', 's'].map(v => {
    const t = T[v], hier = aktuell === v;
    return `<a class="tuer" href="${hier ? '#finder' : t.href}"${hier ? ' aria-current="page"' : ''}>
      <img src="${t.img}" alt="${t.alt}" width="1600" height="1200" loading="lazy"><div class="tuer__schatten"></div>
      <div class="tuer__oben"><span>${t.nw}</span><span>${hier ? 'Sie sind auf dieser Seite' : `<span data-anzahl="${v}"></span> Wohnungen`}</span></div>
      <div class="tuer__unten"><h3>${t.h}</h3><p>${t.p}</p>
        <div class="tuer__zeile"><span class="tuer__preis" data-ab="${v}"></span><span class="textlink">${hier ? 'Wohnungen ansehen ' + PFAB : t.h + ' ansehen ' + PF}</span></div></div>
    </a>`;
  }).join('')}</div>`;
}
function finder(n, h2, p, zustand, vermietet) {
  const th = v => `<th class="r nur-gross${zustand === v ? ' aktiv' : ''}">${v === 's' ? 'Saniert' : 'Unsaniert'}</th>`;
  return `<section class="abschnitt finder" id="finder"><div class="wrap">
  ${nr(n)}
  ${kopfteil(h2, p)}
  <div class="finder__rahmen g">
    <div class="finder__haus">${haus()}<p class="klein">Ein Klick auf ein Geschoss filtert die Liste.</p>
      <div class="leiste">
        <div class="wahlen"><span>Zimmer</span><span data-wahl="zimmer" style="display:contents"></span></div>
        <div class="wahlen wahlen--geschoss"><span>Geschoss</span><span data-wahl="ebene" style="display:contents"></span></div>
        <div class="wahlen"><label for="sort" style="font-size:12px;color:var(--grau)">Sortierung</label><select id="sort"><option value="top">Nach Top</option><option value="flaeche">Fläche</option><option value="preis">Preis</option></select></div>
        <span class="zaehler" id="zaehler" aria-live="polite"></span>
      </div>

    </div>
    <div class="finder__liste">
      <table class="tab">
        <thead><tr><th>Top</th><th class="nur-gross">Geschoss</th><th class="nur-gross">Zimmer</th><th class="nur-gross">Fläche</th>${th('u')}${th('s')}<th class="nur-klein"></th><th></th></tr></thead>
        <tbody id="einheiten"></tbody>
      </table>
      <p class="leer" id="leer" hidden>Keine Wohnung entspricht dieser Auswahl. <button type="button" class="textlink" id="zuruecksetzen">Filter zurücksetzen</button></p>
      <p class="finder__fuss">Alle Kaufpreise zuzüglich Kaufnebenkosten: Grunderwerbsteuer 3,5 %, Eintragungsgebühr 1,1 %, Vertragserrichtung und Treuhandschaft 1,5 % zuzüglich USt, Vermittlungsprovision 3 % zuzüglich 20 % USt. Der Kaufpreis selbst ist umsatzsteuerfrei. Vorbehaltlich Irrtum und Änderungen. ${vermietet ? 'Das Dachgeschoss ist nicht gelistet, Details weiter unten. Die Top-Nummern 8, 9, 15, 16 und 25 sind durch Zusammenlegungen nicht vergeben.' : 'Das Dachgeschoss finden Sie unter <a href="/wohnungen#dachgeschoss" style="border-bottom:1px solid currentColor">Alle Wohnungen</a>.'}</p>
    </div>
  </div>
</div></section>`;
}
function band(items, href) {
  return `<a class="band" href="${href}" aria-label="Zum Wohnungsfinder"><div class="band__spur">${items.concat(items).map(t => `<span class="band__el">${t}${OVAL}</span>`).join('')}</div></a>`;
}
function abschluss(h2, p, href, knopf) {
  return `<section class="abschluss"><div class="wrap"><h2 data-zeilen>${h2}</h2>${p ? `<p>${p}</p>` : ''}<a class="knopf knopf--voll" href="${href}">${knopf} ${PF}</a></div></section>`;
}
function distanzen(liste) {
  return `<div class="distanzen" data-rv>${liste.map(([t, m]) => `<div class="ziel"><span>${t}</span><b>${m}<small>Min</small></b></div>`).join('')}</div>`;
}
function held(o) {
  const imgs = o.bilder.map((b, i) => `<img src="${b[0]}" alt="${b[1]}" width="2000" height="1333" data-nachweis="${b[2]}"${i === 0 ? ' class="an" fetchpriority="high"' : ' loading="lazy"'}>`).join('');
  const punkte = o.bilder.length > 1 ? `<button type="button" class="held__zaehler" aria-label="Nächstes Bild"><span data-bild-nr>01</span><i><b></b></i><span>${String(o.bilder.length).padStart(2, '0')}</span></button>` : '';
  return `<section class="held" id="held">
  <div class="held__bild">${imgs}</div>
  <div class="held__schatten"></div>
  <span class="nachweis" id="held-nachweis">${o.bilder[0][2]}</span>
  <div class="held__inhalt"><div class="wrap g">
    <h1 id="h1">${zeilen(o.h1)}</h1>
    <div class="held__seite">${o.seite}${punkte}</div>
  </div></div>
</section>`;
}
/* Laut Optionsvertrag und Kaufanbot im Käuferdatenraum (Stand 15.12.2026) */
const KELLER = ['Einlagerungsraum im Keller', 'Zu Ihrer Wohnung können Sie einen Einlagerungsraum im Keller erwerben: als Option zum Fixpreis von € 2.500 zuzüglich Grunderwerbsteuer und Eintragungsgebühr. Die Räume sind bis 31.01.2029 geplant, nach Fertigstellung haben Sie acht Wochen Zeit für die Entscheidung.'];
const NEBENKOSTEN = ['Kaufnebenkosten', 'Der Kaufpreis ist umsatzsteuerfrei. Dazu kommen Grunderwerbsteuer 3,5 %, Eintragungsgebühr 1,1 %, Vertragserrichtung und Treuhandschaft mit 1,5 % zuzüglich USt und Barauslagen sowie die Vermittlungsprovision der UNIO-VERSE GmbH von 3 % zuzüglich 20 % USt. Abgewickelt wird über das elektronische Treuhandbuch der Rechtsanwaltskammer.'];

const AUS = [
  ['Wohnen', [
    ['Boden', 'Fischgrätparkett in Eiche mit Phase, natur, gebürstet und geölt, vollflächig verklebt. Auch in Vorraum, Gang und Küche, sofern der Verkaufsplan dort keinen keramischen Belag vorsieht. Sockelleisten in Eiche, weiß geölt, ca. 6 cm hoch.'],
    ['Innentüren', 'Weiße Kassettentüren in Alt-Wiener Ausführung, gefederte Drücker in Messing matt.'],
    ['Wände und Decken', 'Gespachtelt und in Reinweiß oder Verkehrsweiß gestrichen. Deckenleisten, Deckenrosetten und Pendelleuchten auf Wunsch gegen Aufpreis.'],
    ['Fenster und Eingangstür', 'Holz-Aluminium-Fenster mit Dreifachverglasung und neue Wohnungseingangstür, in vielen Wohnungen bereits eingebaut. Den Stand je Wohnung zeigt der Wohnungsfinder.'],
    ['Küche', 'Wasser- und Abwasseranschluss für Spüle und Geschirrspüler, Elektroanschlüsse für Kochfeld, Backrohr, Geschirrspüler, Kühlschrank und Dunstabzug. Die Einbauküche selbst ist nicht enthalten.']
  ]],
  ['Bad und Technik', [
    ['Bad', 'Großformatiges Feinsteinzeug in heller Zementoptik (Elfenbein), 60 × 60 cm, im Duschbereich raumhoch. Bodengleiche Dusche mit Linienentwässerung und Glasabtrennung, Badewanne sofern im Verkaufsplan vorgesehen. Anschluss für die Waschmaschine.'],
    ['Sanitär', 'Wand-WC spülrandlos mit Absenkautomatik, Waschtisch oder Doppelwaschtisch laut Verkaufsplan in Weiß, Einhebelmischer in Chrom, Handtuchheizkörper in Weiß.'],
    ['Heizung', 'Gas-Brennwert-Kombitherme von Junkers oder Bosch in der Wohnung für Heizung und Warmwasser, vorbehaltlich behördlicher und haustechnischer Genehmigung. Die Gasleitungen sind bis zum Zähler erneuert. Weiße Plattenheizkörper.'],
    ['Elektro', 'Erneuerte Elektroinstallation, soweit möglich unter Putz, Wohnungs- und Medienverteiler unter Putz. Im Wohnbereich mindestens ein TV- und ein Datenanschluss. Schalterprogramm Gira E2 in Reinweiß, Video-Gegensprechanlage Legrand Classe 100 mit Türöffner, soweit mit dem bestehenden Gebäudesystem kompatibel, Rauchwarnmelder mit Langzeitbatterie.'],
    ['Lüftung', 'Mechanische Abluft in Bad und WC über Kamin oder in den Innenhof, mit Nachlauf oder Feuchtefühler, sofern keine ausreichende natürliche Lüftung vorhanden ist.'],
    ['Übergabe', 'Funktionsprüfung aller neuen Installationen, Reinigung, gemeinsame Übergabebegehung mit Protokoll sowie Fertigstellungsmeldung samt Prüfprotokollen und Produktunterlagen.']
  ]]
];
function objekt(n, v) {
  const intro = v === 'u'
    ? 'Ein Gründerzeit-Eckhaus von 1880 in Margareten, die Allgemeinteile umfassend revitalisiert. Die Leitungen liegen bis zur Wohnungstür, in vielen Wohnungen sind Fenster und Eingangstür bereits erneuert. Den Rest planen Sie.'
    : 'Ein Gründerzeit-Eckhaus von 1880 in Margareten, die Allgemeinteile umfassend revitalisiert. Jede leerstehende Wohnung gibt es schlüsselfertig saniert oder im Bestand, die Musterwohnung Top 17 nur saniert.';
  const zahlen = [['1880', '', 'Gebaut, Ecke Wimmergasse und Stolberggasse'], ['3', 'm', 'Raumhöhe, rund'], ['19', '', 'Altbau-Wohnungen im Haus'], ['', '', 'Wohnungen verfügbar, saniert oder unsaniert', 'anzahl'], ['713', 'm²', 'Dachgeschoss, ca., bewilligte gewichtete Nutzfläche'], ['3', 'fach', 'verglaste Holz-Aluminium-Fenster, in vielen Wohnungen bereits eingebaut']];
  const z = zahlen.map(([w, e, l, sp]) => `<div class="kz"><b>${sp ? '<span data-anzahl="alle"></span>' : `<span data-count="${w}">${w}</span>`}${e ? `<small>${e}</small>` : ''}</b><span>${l}</span></div>`).join('');
  return `<section class="abschnitt"><div class="wrap">
  ${nr(n)}
  <div class="objekt g">
    <div class="objekt__text"><h2 data-zeilen>Das Haus<br>in Kürze.</h2><p data-rv>${intro}</p><a class="textlink" href="#finder" data-rv>Wohnungen mit Plan und Preis ${PF}</a></div>
    <div class="kennzahlen" data-rv>${z}</div>
  </div>
${mixAus(v)}</div></section>`;
}
function mixAus(v) {
  return `  <div class="mix" data-mix>
    <figure class="mix__f" style="left:0;top:8%;width:26%;aspect-ratio:3/4" data-speed=".6"><img src="/assets/lp/img/saniert-zimmer.jpg" alt="Zimmer saniert mit Fischgrätparkett in Eiche, Symbolbild" loading="lazy" style="object-position:62% 50%"><figcaption>Fischgrät in Eiche, Symbolbild</figcaption></figure>
    <figure class="mix__f" style="left:30%;top:0;width:20%;aspect-ratio:1/1" data-speed="1.4"><img src="/assets/lp/img/foto/wohnungstuer.jpg" alt="Weiße Wohnungseingangstür mit Kassetten und Messingbeschlag" loading="lazy" style="object-position:50% 55%"><figcaption>Wohnungstür</figcaption></figure>
    <figure class="mix__f" style="right:0;top:4%;width:30%;aspect-ratio:4/3" data-speed=".9"><img src="/assets/lp/img/foto/stiegenhaus-quer.jpg" alt="Stiegenhaus mit Gusseisengeländer und Fliesen im Gang" loading="lazy"><figcaption>Stiegenhaus</figcaption></figure>
    <figure class="mix__f" style="left:12%;bottom:0;width:22%;aspect-ratio:4/5" data-speed="1.2"><img src="/assets/lp/img/foto/bassena.jpg" alt="Bassena am Gang mit Messinghahn" loading="lazy"><figcaption>Bassena</figcaption></figure>
    <figure class="mix__f" style="right:18%;bottom:6%;width:24%;aspect-ratio:1/1" data-speed=".7"><img src="/assets/lp/img/foto/fliesen.jpg" alt="Fliesen im Gang mit Ornament und Bordüre" loading="lazy"><figcaption>Fliesen im Gang</figcaption></figure>
    <div class="mix__linie" style="right:8%;top:36%;width:18%" data-speed="1.6" aria-hidden="true"></div>
    <div class="mix__text"><h3 data-zeilen>Eiche, Feinsteinzeug,<br>Messing und Weiß.</h3><p data-rv>Was Sie im Haus erwartet und was in der sanierten Wohnung verbaut wird.</p></div>
  </div>
  <div class="aus" data-rv>
    <div class="aus__kopf"><h3>${v === 'u' ? 'Wenn Sie saniert kaufen.' : 'Was verbaut wird.'}</h3><p>Richtprodukte oder gleichwertig, maßgeblich ist der Kaufvertrag.</p>${v === 'u' ? `<a class="textlink" href="/saniert">Saniert ansehen ${PF}</a>` : ''}</div>
    ${AUS.map(([gruppe, eintraege], g) => `<div class="aus__spalte"><p class="aus__gruppe">${gruppe}</p>${eintraege.map(([k, p], i) => `<div class="auf"><button type="button" class="auf__k" aria-expanded="false"><span>${String(g * 5 + i + 1).padStart(2, '0')}</span><b>${k}</b><i class="plus" aria-hidden="true"></i></button><div class="auf__p"><div><p>${p}</p></div></div></div>`).join('')}</div>`).join('')}
  </div>
`;
}
function reihe(kopf, text, bilder, hoch, art) {
  const n = String(bilder.length).padStart(2, '0');
  return `<div class="bildreihe${hoch ? ' bildreihe--hoch' : ''}${art ? ' bildreihe--' + art : ''}" data-reihe>
    <div class="bildreihe__kopf"><div><h3 data-zeilen>${kopf}</h3>${text ? `<p data-rv>${text}</p>` : ''}</div>
      <div class="bildreihe__nav"><button type="button" class="bildreihe__btn" data-reihe-zurueck aria-label="Vorheriges Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></button><span class="bildreihe__zahl"><span data-reihe-nr>01</span> / ${n}</span><button type="button" class="bildreihe__btn" data-reihe-vor aria-label="Nächstes Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button></div></div>
    <div class="bildreihe__spur" tabindex="0" aria-label="Bilder, seitlich blättern">${bilder.map(b => `<figure class="bildreihe__f" style="aspect-ratio:${b.w}/${b.h}">${b.href ? `<a class="bildreihe__gross" href="${b.href}" target="_blank" rel="noopener">` : ''}<img src="${b.src}" alt="${b.alt}" width="${b.w}" height="${b.h}" loading="lazy">${b.href ? '</a>' : ''}<figcaption><b>${b.t}</b>${b.nw || ''}</figcaption></figure>`).join('')}</div>
  </div>`;
}
const UMGEBUNG = [
 {
  "src": "/assets/lp/img/umgebung/naschmarkt.jpg",
  "w": 1189,
  "h": 793,
  "t": "Naschmarkt",
  "alt": "Marktstände am Naschmarkt, Foto C.Stadler/Bwag, CC BY-SA 4.0",
  "nw": "Foto: C.Stadler/Bwag, CC BY-SA 4.0, zugeschnitten, Wikimedia Commons",
  "datei": "Wien_-_Naschmarkt.JPG",
  "autor": "C.Stadler/Bwag",
  "lizenz": "CC BY-SA 4.0",
  "lurl": "https://creativecommons.org/licenses/by-sa/4.0/deed.de"
 },
 {
  "src": "/assets/lp/img/umgebung/bacherpark.jpg",
  "w": 1280,
  "h": 720,
  "t": "Bacherpark",
  "alt": "Wege und Beete im Bacherpark, Foto Gugerell, CC0",
  "nw": "Foto: Gugerell, CC0, Wikimedia Commons",
  "datei": "Wien_05_Bacherpark_d.jpg",
  "autor": "Gugerell",
  "lizenz": "CC0",
  "lurl": "https://creativecommons.org/publicdomain/zero/1.0/deed.de"
 },
 {
  "src": "/assets/lp/img/umgebung/wientalterrasse.jpg",
  "w": 1280,
  "h": 859,
  "t": "Wientalterrasse",
  "alt": "Wientalterrasse über dem Wienfluss bei der Pilgramgasse, Foto Herzi Pinki, CC BY-SA 4.0",
  "nw": "Foto: Herzi Pinki, CC BY-SA 4.0, Wikimedia Commons",
  "datei": "Wientalterrasse,_Pilgramgasse.jpg",
  "autor": "Herzi Pinki",
  "lizenz": "CC BY-SA 4.0",
  "lurl": "https://creativecommons.org/licenses/by-sa/4.0/deed.de"
 }
];
const HAUS_REIHE = [
  { src: F('hausflur'), alt: 'Hausflur mit Kugelleuchten, Postkästen und Fliesen', w: 1086, h: 1448, t: 'Hausflur' },
  { src: F('stiegenhaus'), alt: 'Stiegenhaus mit Gusseisengeländer und Holzhandlauf', w: 1086, h: 1448, t: 'Stiegenhaus' },
  { src: F('gang-bassena'), alt: 'Gang im 2. Stock mit Bassena und Fliesen', w: 1086, h: 1448, t: 'Gang mit Bassena' },
  { src: F('wohnungstuer'), alt: 'Weiße Wohnungseingangstür mit Kassetten', w: 1122, h: 1402, t: 'Wohnungstür' },
  { src: F('fenster'), alt: 'Fenster mit Blick auf die Gasse', w: 1122, h: 1402, t: 'Fenster' },
  { src: F('innenhof'), alt: 'Innenhof mit Gräsern', w: 1086, h: 1448, t: 'Innenhof' },
  { src: F('leuchte'), alt: 'Kugelleuchte im Hausflur', w: 1086, h: 1448, t: 'Licht im Hausflur' }
];
const VISU_REIHE = [
  { src: '/assets/lp/img/saniert-ecke.jpg', alt: 'Eckzimmer mit vier Fenstern, saniert und leer, Symbolbild', w: 1600, h: 1200, t: 'Eckzimmer', nw: 'Symbolbild' },
  { src: '/assets/lp/img/saniert-zimmer.jpg', alt: 'Zimmer mit zwei Fenstern, saniert und leer, Symbolbild', w: 1600, h: 1200, t: 'Zimmer mit zwei Fenstern', nw: 'Symbolbild' },
  { src: '/assets/lp/img/saniert-durchbruch.jpg', alt: 'Zwei verbundene Räume, saniert und leer, Symbolbild', w: 1600, h: 1200, t: 'Zwei Räume, ein Durchgang', nw: 'Symbolbild' }
];
/* Bau- und Ausstattungsbeschreibung aus dem Käuferdatenraum, ohne Deckblatt (Entwurfsvermerk) */
const BAB_SEITEN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const f = '/assets/bab/seite-' + String(i).padStart(2, '0') + '.webp'; return { src: f, href: f, alt: 'Bau- und Ausstattungsbeschreibung, Seite ' + i, w: 1400, h: 1980, t: 'Seite ' + i }; });
/* Ausstattungsbeschreibung Allgemeinflächen (Bauträger, Stand 16.12.2026), 8 Seiten quer */
const AUSST_SEITEN = [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ src: '/assets/ausstattung/seite-0' + i + '.webp', alt: 'Ausstattungsbeschreibung Allgemeinflächen, Seite ' + i, w: 1400, h: 990, t: 'Seite ' + i + ' von 8' }));
const DG_SEITEN = [1, 2, 3, 4, 5, 6, 7].map(i => ({ src: '/assets/dg-teaser/seite-0' + i + '.webp', alt: 'Broschüre Dachgeschoss, Seite ' + i, w: 1800, h: 1273, t: 'Seite ' + i + ' von 7' }));
function stoerer(src, alt, w, h, nw) {
  return `<section class="stoerer" data-stoerer><img src="${src}" alt="${alt}" width="${w}" height="${h}" loading="lazy"><span class="nachweis">${nw}</span></section>

`;
}
function titel(h1, p) {
  return `<section class="titel"><div class="wrap g"><h1 data-zeilen>${h1}</h1>${p ? `<p data-rv>${p}</p>` : ''}</div></section>`;
}
function material(liste) {
  return `<div class="material g">${liste.map(m => `<figure class="mat${m.breit ? ' mat--breit' : ''}" data-rv>${bild(m.src, m.alt, m.w || 1120, m.h || 1400)}<div class="mat__kopf"><h3>${m.t}</h3><span class="mat__code">${m.code}</span></div><p>${m.p}</p><figcaption>${m.nw}</figcaption></figure>`).join('')}</div>`;
}
function stilwelten(stilfolge) {
  return stilfolge.map((k, i) => {
    const s = STILE[k];
    const daumen = RAEUME.map(([rm, t], j) => `<button type="button" data-bild="/assets/lp/img/vis-${rm}-${k}.jpg" data-alt="${t}, eingerichtet im Stil ${s[0]}, Visualisierung" aria-pressed="${j === 0}" aria-label="${t}"><img src="/assets/lp/img/vis-${rm}-${k}.jpg" alt="" width="160" height="120" loading="lazy"></button>`).join('');
    return `<div class="stilwelt g${i % 2 ? ' stilwelt--rechts' : ''}">
      <figure class="stilwelt__bild">${bild(`/assets/lp/img/vis-ecke-${k}.jpg`, `Eckzimmer, eingerichtet im Stil ${s[0]}, Visualisierung`, 1600, 1194)}<figcaption>Symbolbild: So könnte der Raum aussehen. Möblierung und Einrichtung sind nicht im Kaufpreis enthalten.</figcaption></figure>
      <div class="stilwelt__text" data-rv><span class="stilwelt__nr">Stil ${i + 1} von 3</span><h3>${s[0]}</h3><p>${s[1]}</p>
        <p class="klein" style="margin-top:24px">Im Symbolbild zu sehen</p><ul class="stilwelt__mat" style="margin-top:6px">${s[2].map(([a, b]) => `<li><span>${a}</span>${b}</li>`).join('')}</ul>
        <div class="stilwelt__daumen" role="group" aria-label="Raum wählen">${daumen}</div></div>
    </div>`;
  }).join('');
}

/* Seite zusammensetzen */
function seite(slug, o) {
  const url = SITE + (slug === 'index' ? '/' : '/' + slug);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Das Wimmer', url: SITE + '/', inLanguage: 'de-AT', creator: { '@id': 'https://www.ad.boutique/#organization' } },
    { '@type': 'WebPage', name: o.title, url, isPartOf: { '@id': SITE + '/#website' }, creator: { '@id': 'https://www.ad.boutique/#organization' } },
    { '@type': 'Organization', '@id': 'https://www.ad.boutique/#organization', name: 'Ad Boutique', legalName: 'Ad Boutique Agency GmbH', url: 'https://www.ad.boutique/', description: 'Digitalagentur in Wien für Performance Marketing, Websites und Content, mit Schwerpunkt Immobilienmarketing.', address: { '@type': 'PostalAddress', streetAddress: 'Tuchlauben 13', postalCode: '1010', addressLocality: 'Wien', addressCountry: 'AT' } }
  ] };
  const finderHier = !!o.finder;
  return `<!DOCTYPE html>
<html lang="de-AT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${o.title}</title>
<meta name="description" content="${o.desc}">
<link rel="canonical" href="${url}">${o.robots ? `\n<meta name="robots" content="${o.robots}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.desc}">
<meta property="og:image" content="${SITE}${o.og}">
<meta name="theme-color" content="#0F1C33">
<link rel="icon" href="/assets/logo-signet.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500&display=swap" rel="stylesheet">
${o.preload ? `<link rel="preload" as="image" href="${o.preload}">\n` : ''}<link rel="stylesheet" href="/assets/w/w.css?${V}">
</head>
<body class="${o.held ? 'hat-held' : ''}${o.stil ? ' stil-' + o.stil : ''}">
${kopf(o.aktiv, finderHier)}
<main>
${o.body}
</main>
${fuss()}
${o.dock || dock(finderHier, 'alle', 'alle', 'Wohnungen verfügbar')}
${FENSTER}
<script>window.SEITE=${JSON.stringify(o.seite || {})};</script>
<script src="/assets/lp/einheiten.js?${V}"></script>
<script src="/assets/w/w.js?${V}"></script>
</body>
</html>
`;
}

const S = {};

/* Startseite */
S.index = {
  title: 'Das Wimmer: Eigentumswohnungen Wimmergasse 20, 1050 Wien',
  desc: 'Das Wimmer, Wimmergasse 20, 1050 Wien: Altbauwohnungen saniert oder unsaniert und ein neues Dachgeschoss in einem Gründerzeit-Eckhaus von 1880. Wohnungsfinder mit Grundrissen und Preisen.',
  og: F('fassade-sommer'), preload: F('fassade-sommer'), aktiv: '/', held: true, stil: 'bw',
  body: `<section class="held held--marke" id="held">
  <div class="held__bild"><img src="${F('fassade-sommer')}" alt="Das Eckhaus Wimmergasse und Stolberggasse" width="1447" height="1087" class="an" fetchpriority="high" data-nachweis=""><img src="${r('dach-neu')}" alt="Das neue Dachgeschoss über dem Eckhaus, Rendering" width="2000" height="1333" loading="lazy" data-nachweis="${RD}"></div>
  <div class="held__schatten"></div>
  <span class="nachweis" id="held-nachweis"></span>
  <h1 class="held__marke"><span class="unsichtbar">Das Wimmer, Eigentumswohnungen in der Wimmergasse 20, 1050 Wien</span>${WORT}</h1>
  <button type="button" class="held__zaehler" aria-label="Nächstes Bild"><span data-bild-nr>01</span><i><b></b></i><span>02</span></button>
</section>

<section class="kapitel" id="konzept"><div class="wrap">
  <div class="aussage-b g">
    <span class="aussage-b__form" aria-hidden="true">${LOGO}</span>
    <p data-rv>An der Ecke Wimmergasse und Stolberggasse steht seit 1880 ein Haus, das seine Zeit gut getragen hat. Jetzt wird es <a href="/das-projekt#massnahmen">sorgfältig instand gesetzt</a>. Fast jede leerstehende Wohnung gibt es <a href="#wohnungen">saniert oder unsaniert</a>, und über dem Bestand ist <a href="/wohnungen#dachgeschoss">ein neues Dachgeschoss</a> baubewilligt.</p>
  </div>
  <div class="bildpaar g">
    <figure class="bildpaar__gross">${bild(F('stiegenhaus-quer'), 'Stiegenhaus mit Gusseisengeländer und neuen Fliesen im Gang', 1086, 724)}</figure>
    <figure class="bildpaar__klein">${bild(F('wohnungstuer'), 'Weiße Wohnungseingangstür mit Kassetten und Messingbeschlag', 1122, 1402)}<p class="bildpaar__marke">Verkaufsstart<br>12/2026</p></figure>
  </div>
</div></section>

<section class="kapitel kapitel--eng"><div class="wrap">
  <h2 class="titel-b" data-zeilen>Das Wimmer im Überblick.</h2>
  <div class="ueberblick g">
    ${[[F('innenhof-quer'), 'Innenhof mit Gräsern', 'Haus', ['Gründerzeit-Eckhaus von 1880', 'Ecke Wimmergasse und Stolberggasse', 'Allgemeinteile umfassend revitalisiert', 'Grünstreifen im Innenhof']],
       ['/assets/lp/img/saniert-ecke.jpg', 'Eckzimmer saniert und leer, Symbolbild', 'Wohnungen', ['19 Altbau-Wohnungen, ca. 23 bis 77 m²', 'Saniert oder unsaniert, zwei Preise', 'Raumhöhe rund 3 m', 'Leitungen bis zur Wohnungstür erneuert']],
       [r('dach-neu'), 'Das neue Dachgeschoss, Rendering', 'Dachgeschoss', ['Drei baubewilligte Ebenen', 'Ca. 713 m² bewilligte gewichtete Nutzfläche', 'Als Gesamtprojekt, Preis auf Anfrage']],
       [F('fassade-winter'), 'Das Eckhaus an der Wimmergasse und Stolberggasse', 'Lage', ['Margareten, 1050 Wien', 'Buslinien 12A und 59A, 3 Min', 'Künftige U2-Station in wenigen Gehminuten', 'Naschmarkt, 10 Min']]].map(([src, alt, t, li]) => `<div class="ueberblick__el" data-rv>${bild(src, alt, 2000, 1333)}<h3>${t}</h3><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
  </div>
</div></section>

${stoerer(F('fliesen'), 'Fliesen im Gang mit Ornament und Bordüre', 1448, 1086, '')}<section class="kapitel"><div class="wrap">
  <div class="g konzept-b">
    <div class="konzept-b__text"><h2 class="titel-b" data-zeilen>Bestand,<br>neu gedacht.</h2><p data-rv>Stuck, Gusseisengeländer und historische Türen werden sorgfältig aufgearbeitet, die Gänge erhalten neue Fliesen im Jugendstil. Fassade, Stiegenhaus, Innenhof und Leitungen setzt der Bauträger instand, Position für Position dokumentiert.</p><a class="textlink" href="/das-projekt" data-rv>Zum Projekt ${PF}</a></div>
    <figure class="konzept-b__skizze" data-rv><img src="/assets/fassade-strassenansicht.webp" alt="Straßenansicht der Fassade mit neuem Dachgeschoss, Zeichnung Büro Buschina" width="1600" height="1534" loading="lazy"></figure>
  </div>
</div></section>

<p class="wortbild" aria-hidden="true">Seit 1880</p>

<section class="kapitel" id="ausstattung"><div class="wrap">
  <div class="aussage-b g"><p data-rv>Fischgrät in Eiche, Kassettentüren im Alt-Wiener Stil, ein Bad mit bodengleicher Dusche. <a href="/saniert">Die sanierte Variante</a> ist fertig, wenn Sie kommen, <a href="/unsaniert">die unsanierte</a> planen Sie selbst.</p></div>
  ${mixAus('s')}
</div></section>

<p class="wortbild" aria-hidden="true">Wohnungen</p>

<section class="kapitel" id="wohnungen"><div class="wrap">
  <h2 class="titel-b" data-zeilen>Saniert oder unsaniert.</h2>
  ${tueren(null)}
</div></section>

<section class="satz" id="satz"><div class="wrap">
  <p class="satz__zeile">Ich suche eine Wohnung mit <button type="button" data-satz-zimmer="1">1 Zimmer</button>, <button type="button" data-satz-zimmer="2">2 Zimmern</button> <span class="satz__oder">oder</span> <button type="button" data-satz-zimmer="3">3 Zimmern</button>, <button type="button" data-satz-zustand="s">saniert</button> <span class="satz__oder">oder</span> <span style="white-space:nowrap"><button type="button" data-satz-zustand="u">unsaniert</button>.</span></p>
  <div class="satz__fuss"><p class="satz__ergebnis" id="satz-ergebnis" aria-live="polite"></p><a class="knopf knopf--voll" id="satz-link" href="/wohnungen#finder">Passende Wohnungen ansehen ${PF}</a></div>
</div></section>

<section class="kapitel kapitel--eng"><div class="wrap">
  <div class="hausteaser g">
    ${haus()}
    <div class="hausteaser__liste" data-rv>
      <a class="geschoss" href="/wohnungen#dachgeschoss" data-ebene="DG"><b>Dach</b><span>Drei Ebenen, baubewilligt</span>${PF}</a>
      ${['3. OG', '2. OG', '1. OG', 'EG'].map(e => `<a class="geschoss" href="/wohnungen?geschoss=${encodeURIComponent(e)}#finder" data-ebene="${e}"><b>${e}</b><span></span>${PF}</a>`).join('')}
    </div>
  </div>
</div></section>

<section class="kapitel" id="lage"><div class="wrap">
  <h2 class="titel-b" data-zeilen>Margareten, mitten in der Stadt.</h2>
  <div class="aussage-b g"><p data-rv>Die Wimmergasse ist eine Seitengasse abseits der großen Achsen. Buslinien liegen vor der Tür, die <a href="/lage">künftige U2-Station</a> in wenigen Gehminuten, Naschmarkt und Hauptbahnhof sind rasch erreichbar.</p></div>
  <div class="bildpaar bildpaar--um g">
    <figure class="bildpaar__gross">${bild(r('luftbild'), 'Das Eckhaus und die Dächer von Margareten von oben, Rendering', 2000, 1333)}<figcaption>${RD}</figcaption></figure>
    <div class="bildpaar__klein">${distanzen(ALLTAG)}<a class="textlink" href="/lage" style="margin-top:24px">Zur Lage ${PF}</a></div>
  </div>
</div></section>

<section class="kapitel" id="projektstatus"><div class="wrap">
  <h2 class="titel-b" data-zeilen>Die Instandsetzung läuft.</h2>
  <p class="status__unter" data-rv>Stand Dezember 2026.</p>
  <div class="status g">
    <div class="status__bilder">
      <figure>${bild(F('gang-quer'), 'Gang mit Bassena, Fliesen und Stiege', 1086, 724)}</figure>
      <figure class="status__klein">${bild(F('gelaender'), 'Gusseisengeländer mit Holzhandlauf', 1122, 1402)}</figure>
    </div>
    <ol class="meilen" data-rv>
      <li><b>1880</b>Errichtet, Gründerzeit-Eckhaus</li>
      <li><b>11/2026</b>Fassade erneuert, Allgemeinflächen und Innenhof saniert</li>
      <li><b>12/2026</b>Verkaufsstart, saniert oder unsaniert</li>
      <li class="heute"><b>Heute</b>In Umsetzung: Kellerabteile, Kinderwagen- und Fahrradraum, Bodenplatte im Keller</li>
      <li class="spaeter"><b>Danach</b>Dachgeschoss, drei baubewilligte Ebenen</li>
    </ol>
  </div>
</div></section>

<section class="abschluss" id="kontakt"><div class="wrap"><h2 data-zeilen>Alle Wohnungen<br>mit Grundriss.</h2><p>Saniert oder unsaniert, jede Wohnung mit Verkaufsplan und Preis. Anfragen direkt aus dem Wohnungsfinder.</p><a class="knopf knopf--voll" href="/wohnungen#finder">Zum Wohnungsfinder ${PF}</a></div></section>`
};

/* Wohnungen */
S.wohnungen = {
  title: 'Wohnungen: Altbau saniert oder unsaniert | Das Wimmer, 1050 Wien',
  desc: 'Wohnungsfinder Das Wimmer: Altbauwohnungen von ca. 23 bis 77 m² saniert oder unsaniert, mit Grundriss und Preis je Wohnung, und das Dachgeschoss als Gesamtprojekt.',
  og: '/assets/lp/img/saniert-ecke.jpg', aktiv: '/wohnungen', finder: true,
  seite: { vermietet: false },
  body: `${titel('Vom Altbau-Original<br>bis zum Dach über Wien.', '19 Altbau-Wohnungen, ca. 23 bis 77 m², dazu Atelier und Geschäftslokal. Jede leerstehende Wohnung gibt es saniert oder unsaniert, mit zwei Preisen, die Musterwohnung Top 17 nur saniert. Darüber das Dachgeschoss, drei Ebenen, ein Projekt.')}

${objekt(1, '')}

<section class="abschnitt abschnitt--eng"><div class="wrap">${tueren(null)}</div></section>

${finder(2, 'Finden Sie<br>Ihre Wohnung.', 'Wählen Sie ein Geschoss am Haus oder filtern Sie nach Zimmern. Ein Klick auf eine Wohnung öffnet Grundriss, Preise, Ausstattung und Anfrage.', null, true)}

${stoerer(F('fassade-winter'), 'Das Eckhaus Wimmergasse 20', 1447, 1087, '')}<section class="abschnitt stein"><div class="wrap">
  ${nr(3)}
  ${kopfteil('Was saniert<br>dazukommt.', 'Dieselbe Wohnung, zwei Ausgangslagen. Ziehen Sie über das Bild: links das Eckzimmer heute, rechts dasselbe Zimmer saniert, als Symbolbild ohne Möbel.')}
  <div class="dazu g">
    <div class="dazu__bild">
      <div class="vergl" aria-label="Vorher und nachher, ziehbar">
        <img src="/assets/lp/img/bestand-ecke.jpg" alt="Eckzimmer im Ist-Zustand" width="1600" height="1200" loading="lazy">
        <img class="vergl__nach" src="/assets/lp/img/saniert-ecke.jpg" alt="Dasselbe Eckzimmer saniert und leer, Symbolbild" width="1600" height="1200" loading="lazy">
        <span class="vergl__griff" aria-hidden="true"></span>
        <span class="vergl__marke vergl__marke--vor">Heute</span><span class="vergl__marke vergl__marke--nach">Saniert, Symbolbild</span>
      </div>
      <div class="dazu__wege"><a class="textlink" href="/unsaniert">Unsaniert <span data-ab="u"></span> ${PF}</a><a class="textlink" href="/saniert">Saniert <span data-ab="s"></span> ${PF}</a></div>
    </div>
    <div class="dazu__liste" data-rv>
      <p class="dazu__basis">In beiden Varianten: Leitungen bis zur Wohnungstür, in vielen Wohnungen bereits neue Holz-Aluminium-Fenster mit Dreifachverglasung und Wohnungseingangstür, Stand je Wohnung im Wohnungsfinder. Unsaniert planen Sie alles Weitere selbst, saniert kommt hinzu:</p>
      <div class="dazu__el"><span>01</span><div><small>Boden</small><b>Fischgrät in Eiche</b><p>Natur, mit Phase, gebürstet und geölt. Auch in Vorraum, Gang und Küche, sofern der Verkaufsplan dort keinen keramischen Belag vorsieht.</p></div></div>
      <div class="dazu__el"><span>02</span><div><small>Bad</small><b>Feinsteinzeug und bodengleiche Dusche</b><p>Helle Zementoptik in Elfenbein, im Duschbereich raumhoch. Glasabtrennung, Wand-WC, Handtuchheizkörper, Waschtisch oder Doppelwaschtisch und Badewanne sofern im Verkaufsplan vorgesehen.</p></div></div>
      <div class="dazu__el"><span>03</span><div><small>Innentüren</small><b>Kassettentüren im Alt-Wiener Stil</b><p>Weiß, Drücker in Messing matt.</p></div></div>
      <div class="dazu__el"><span>04</span><div><small>Heizung</small><b>Eigene Gas-Brennwerttherme</b><p>Gasleitungen bis zum Zähler erneuert. Weiße Plattenheizkörper. Vorbehaltlich behördlicher und haustechnischer Genehmigung.</p></div></div>
      <div class="dazu__el"><span>05</span><div><small>Elektro</small><b>Neue Elektroinstallation</b><p>Schalterprogramm Gira E2 in Reinweiß, Video-Gegensprechanlage Legrand Classe 100 soweit mit dem Gebäudesystem kompatibel, Rauchwarnmelder.</p></div></div>
      <div class="dazu__el"><span>06</span><div><small>Küche</small><b>Alle Anschlüsse</b><p>Für Kochfeld, Backrohr, Geschirrspüler, Kühlschrank und Dunstabzug. Die Einbauküche ist nicht enthalten.</p></div></div>
      <div class="dazu__el"><span>07</span><div><small>Wände und Decken</small><b>Gespachtelt und gestrichen</b><p>Reinweiß oder Verkehrsweiß. Deckenleisten und Rosetten auf Wunsch gegen Aufpreis.</p></div></div>
      <p class="klein" style="margin-top:28px">Richtprodukte oder gleichwertig, maßgeblich ist der Kaufvertrag.</p>
    </div>
  </div>
</div></section>

<section class="abschnitt dunkel" id="dachgeschoss"><div class="wrap">
  ${nr(4)}
  <div class="paar g">
    <figure class="paar__bild">${bild(r('dach-neu'), 'Das neue Dachgeschoss über dem Eckhaus, Rendering', 2000, 1333)}<figcaption>${RD}</figcaption></figure>
    <div class="paar__text" data-rv>
      <h2>Drei Ebenen,<br>ein Projekt.</h2>
      <p>Über dem Bestand liegt ein Rohdachboden mit Baubewilligung für drei neue Ebenen und ca. 713 m² bewilligte gewichtete Nutzfläche. Er wird als Ganzes abgegeben.</p>
      <dl class="fakt"><dt>Ebenen</dt><dd>1. bis 3. Dachgeschoss</dd><dt>Nutzfläche</dt><dd>ca. 713 m² bewilligte gewichtete Nutzfläche</dd><dt>Status</dt><dd>Baubewilligt, MA 37/656289-2020-1</dd><dt>Planung</dt><dd>10 Wohnungen</dd><dt>Freiflächen</dt><dd>Dachterrassen laut Planung</dd><dt>Vorleistungen</dt><dd>Mauerwerksverpressungen, Aufzugsschacht bis Oberkante Hofniveau, Installationsschächte bis Oberkante Dachboden, Heizraum, Steigleitungen, Blitzschutzanlage hofseitig. Bodenplatte im Keller in Umsetzung.</dd><dt>Verkauf</dt><dd>Als Gesamtprojekt</dd><dt>Preis</dt><dd>Auf Anfrage</dd></dl>
      <div style="display:flex;gap:28px;flex-wrap:wrap;align-items:center;margin-top:32px"><button type="button" class="knopf" data-anfrage-thema="Dachgeschoss" data-titel="Dachgeschoss" data-fakten="Gesamtprojekt, ca. 713 m² bewilligte gewichtete Nutzfläche">Unterlagen anfragen ${PF}</button><a class="textlink" href="/das-projekt#massnahmen">Alle Vorleistungen ${PF}</a></div>
      <p class="klein" style="margin-top:28px">Energieausweis Bestand (EG bis 3. OG) vom 10.07.2026, gültig bis 09.07.2036: HWB 110,1 kWh/m²a, fGEE 1,99, Klasse D. Energieausweis Dachgeschoss auf Anfrage.</p>
    </div>
  </div>
</div></section>

<section class="abschnitt stein" id="dg-broschuere"><div class="wrap">
  ${reihe('Das Dachgeschoss<br>zum Durchblättern.', 'Die Broschüre zum baubewilligten Dachgeschoss. Preis auf Anfrage.', DG_SEITEN, false, 'buch')}
  <button type="button" class="knopf knopf--voll" data-anfrage-thema="Dachgeschoss" data-titel="Dachgeschoss" data-fakten="Gesamtprojekt, Preis auf Anfrage">Preis und Unterlagen anfragen ${PF}</button>
</div></section>`
};

/* Landingpages */
const LP = {
  saniert: {
    v: 's', name: 'saniert',
    title: 'Saniert kaufen: Altbauwohnungen in 1050 Wien | Das Wimmer',
    desc: 'Altbauwohnungen in der Wimmergasse 20, schlüsselfertig saniert: Fischgrätparkett in Eiche, Alt-Wiener Kassettentüren, Bad mit bodengleicher Dusche. Margareten, 1050 Wien.',
    standard: 'einziehen',
    varianten: { einziehen: { zeilen: ['Altbau.', 'Fertig zum', 'Einziehen.'] }, kompakt: { zeilen: ['Die eigene', 'Altbauwohnung,', 'fertig saniert.'], preset: { zimmer: 1 } }, dreizimmer: { zeilen: ['Drei Zimmer.', 'Altbau.', 'Schlüsselfertig.'], preset: { zimmer: 3 } } },
    bild: ['/assets/lp/img/saniert-ecke.jpg', 'Eckzimmer mit vier Fenstern, saniert und leer, Symbolbild', 'Symbolbild'],
    band: ['Fischgrät in Eiche', 'Kassettentüren im Alt-Wiener Stil', 'Bad mit bodengleicher Dusche', 'Eigene Therme', 'Saniert <span data-ab="s"></span>'],
    aussage: 'Ein Eckhaus von 1880, rund drei Meter Raumhöhe und eine Wohnung, die fertig ist, wenn Sie kommen: Fischgrät in Eiche, Kassettentüren im Alt-Wiener Stil, ein Bad mit bodengleicher Dusche.',
    auf: { stil: 'klassik', titel: 'Vom Bestand zur fertigen Wohnung.', hinweis: 'Links Fotos der Wohnungen im Ist-Zustand, rechts Symbolbilder, wie es aussehen könnte. Möblierung nicht enthalten, Deckenleisten und Rosetten laut Bau- und Ausstattungsbeschreibung gegen Aufpreis.' },
    wort: 'Schlüssel-<br>fertig.', wortUnter: 'Was in der sanierten Wohnung enthalten ist, laut Bau- und Ausstattungsbeschreibung.',
    akk: [
      ['Fischgrätparkett in Eiche', 'Eiche im Fischgrät mit Phase, natur, gebürstet und geölt, vollflächig verklebt. Auch in Vorraum, Gang und Küche, sofern der Verkaufsplan dort keinen keramischen Belag vorsieht. Sockelleisten in Eiche, weiß geölt, ca. 6 cm hoch.'],
      ['Bad mit bodengleicher Dusche', 'Großformatiges Feinsteinzeug in heller Zementoptik (Elfenbein), 60 × 60 cm, im Duschbereich raumhoch verfliest. Bodengleiche Dusche mit Linienentwässerung und Glasabtrennung, Badewanne sofern im Verkaufsplan vorgesehen. Waschtisch oder Doppelwaschtisch laut Verkaufsplan, Wand-WC spülrandlos, Handtuchheizkörper, Armaturen in Chrom, Anschluss für die Waschmaschine. Mechanische Abluft, wo keine ausreichende natürliche Lüftung vorhanden ist.'],
      ['Kassettentüren im Alt-Wiener Stil', 'Weiße Innentüren in Alt-Wiener Ausführung, gefederte Drücker in Messing matt.'],
      ['Eigene Therme, Radiatoren', 'Gas-Brennwert-Kombitherme von Junkers oder Bosch in der Wohnung für Heizung und Warmwasser, vorbehaltlich behördlicher und haustechnischer Genehmigung. Die Gasleitungen sind bis zum Zähler erneuert. Weiße Plattenheizkörper.'],
      ['Elektro, Licht und Sicherheit', 'Erneuerte Elektroinstallation, soweit möglich unter Putz, im Wohnbereich mindestens ein TV- und ein Datenanschluss. Schalterprogramm Gira E2 in Reinweiß, Video-Gegensprechanlage Legrand Classe 100 mit Türöffner, soweit mit dem bestehenden Gebäudesystem kompatibel, Rauchwarnmelder mit Langzeitbatterie.'],
      ['Küche', 'Wasser- und Abwasseranschluss für Spüle und Geschirrspüler, Elektroanschlüsse für Kochfeld, Backrohr, Geschirrspüler, Kühlschrank und Dunstabzug. Die Einbauküche selbst ist nicht enthalten.'],
      ['Wände und Decken', 'Gespachtelt und in Reinweiß oder Verkehrsweiß gestrichen. Deckenleisten, Deckenrosetten und Pendelleuchten auf Wunsch gegen Aufpreis.'],
      ['Ablauf und Sicherheit', 'Die Sanierung erfolgt rund 2 bis 3 Monate nach Kaufvertrag. Der Kaufpreis liegt auf dem Treuhandkonto der GIBEL ZIRM Rechtsanwälte GmbH und wird erst nach Fertigstellungsanzeige und Übergabe mit gemeinsamem Protokoll ausbezahlt. Als Musterwohnung dient Top 17.'],
      KELLER,
      NEBENKOSTEN
    ],
    quelle: 'Richtprodukte oder gleichwertig, maßgeblich ist der Kaufvertrag.',
    stilTitel: 'So kann es<br>aussehen.', stilText: 'Symbolbilder, damit Sie sich die Räume besser vorstellen können: drei Einrichtungsideen für dieselben Räume, als Visualisierung auf Basis echter Fotos der leeren Wohnungen. Möblierung und Einrichtung sind nicht im Kaufpreis enthalten.',
    material: { h2: 'Die Materialien.', p: 'Was in jeder sanierten Wohnung verbaut wird, laut Bau- und Ausstattungsbeschreibung. Die Bilder zeigen Look and Feel der Materialien, die Bemusterung erfolgt mit dem Bauträger.', liste: [
      { src: '/assets/lp/img/material/parkett.jpg', alt: 'Eichenparkett im Fischgrät, gebürstet und geölt, Materialbeispiel', t: 'Fischgrät in Eiche', code: 'Boden', p: 'Natur, mit Phase, gebürstet und geölt. Sockelleisten in Eiche, weiß geölt.', nw: MB },
      { src: '/assets/lp/img/material/bad.jpg', alt: 'Bad mit großformatigem Feinsteinzeug in Zementoptik und bodengleicher Dusche, Materialbeispiel', t: 'Feinsteinzeug, Zementoptik', code: 'Bad', p: 'Großformatig, helle Zementoptik in Elfenbein, im Duschbereich raumhoch. Bodengleiche Dusche mit Glasabtrennung, Armaturen in Chrom.', nw: MB },
      { src: '/assets/lp/img/material/tuer-ausschnitt.jpg', alt: 'Weiße Kassettentür im Alt-Wiener Stil mit Drücker in Messing matt, Materialbeispiel', t: 'Kassettentür', code: 'Innentüren', p: 'Weiß, in Alt-Wiener Ausführung, Drücker in Messing matt.', nw: MB }
    ] },
    wechsel: { href: '/unsaniert', bild: '/assets/lp/img/bestand-durchbruch.jpg', alt: 'Zwei verbundene Räume im Ist-Zustand', h2: 'Lieber selbst<br>gestalten?', p: 'Bis auf die Musterwohnung Top 17 gibt es jede Wohnung auch unsaniert: Leitungen bis zur Tür, den Rest planen Sie.', ab: 'u', link: 'Unsaniert ansehen', nw: '' }
  },
  unsaniert: {
    v: 'u', name: 'unsaniert',
    title: 'Unsaniert kaufen: Altbauwohnungen in 1050 Wien | Das Wimmer',
    desc: 'Altbauwohnungen in der Wimmergasse 20 im Bestand übernehmen und selbst gestalten, Leitungen bis zur Wohnungstür. Margareten, 1050 Wien.',
    standard: 'gestalten',
    varianten: { gestalten: { zeilen: ['Ihr Altbau.', 'Ihr Plan.'] }, preis: { zeilen: ['Altbau in', 'Margareten,', '{ab}.'] }, kompakt: { zeilen: ['Klein', 'anfangen.', 'Im Altbau.'], preset: { zimmer: 1 } }, vorher: { zeilen: ['Sehen, was', 'daraus', 'werden kann.'] } },
    bild: ['/assets/lp/img/bestand-ecke.jpg', 'Eckzimmer mit vier Fenstern im Ist-Zustand, unsaniert', ''],
    band: ['Leitungen bis zur Tür', 'Gasanschluss und Kamin je Wohnung', 'Rund drei Meter Raumhöhe', 'Unsaniert <span data-ab="u"></span>'],
    aussage: 'Die Leitungen liegen bis zur Wohnungstür, in vielen Wohnungen sind Fenster und Eingangstür schon neu. Was dahinter entsteht, entscheiden Sie: Boden, Bad, Küche und jedes Detail.',
    auf: { stil: 'walnuss', titel: 'Heute. Und was daraus werden kann.', hinweis: 'Links Fotos der Wohnungen im Ist-Zustand, rechts Symbolbilder, wie es aussehen könnte. Möblierung und Ausbau sind nicht im Kaufpreis enthalten.' },
    wort: 'Im<br>Bestand.', wortUnter: 'Was Sie übernehmen und was Sie selbst gestalten.',
    akk: [
      ['Fenster', 'Holz-Aluminium-Fenster mit Dreifachverglasung sind in vielen Wohnungen bereits eingebaut. Den Stand je Wohnung zeigt der Wohnungsfinder.'],
      ['Wohnungseingangstür', 'In vielen Wohnungen ist die Wohnungseingangstür bereits erneuert, den Stand je Wohnung zeigt der Wohnungsfinder.'],
      ['Leitungen bis zur Wohnungstür', 'Strom, Internet und Gegensprechanlage sind bis ins Vorzimmer verlegt, die Wasserleitung bis vor die Wohnungstür. Die Einführung in die Wohnung per Kernbohrung übernehmen Sie, neue Abwasserstränge liegen in den Gängen.'],
      ['Gas und Kamine', 'Gasanschluss je Wohnung, die Gasleitungen sind bis zum Zähler erneuert. Eine Brennwerttherme ist möglich. Laut Kaminplan ist den Wohnungen ein Bestandskamin für die Therme zugeordnet, den Sie auf eigene Kosten anschließen.'],
      ['Grundriss und Bad', 'Die Architektur hat erste Überlegungen zur Planung von Bad und WC angestellt. Den Verkaufsplan sehen Sie im Wohnungsfinder.'],
      ['Das Haus', 'Fassade, Stiegenhaus, Gänge und Innenhof hat der Bauträger bereits saniert.'],
      ['Umbau und Behörde', 'Ihre Sanierung reichen Sie über eine Bauanzeige ein. Bauanzeigen und Fertigstellungsanzeigen laufen bis zur Fertigstellung des Dachgeschosses, längstens bis 31.12.2032, über Buschina & Partner. Die statische Abnahme erfolgt durch einen Prüfingenieur. Alle Baumaßnahmen sind bis 30.06.2029 abzuschließen, die Fertigstellungsanzeige folgt binnen sechs Monaten. Erneuern Sie den Stromzähler, kommt er an den vorgesehenen Zählerplatz im Keller. Details regelt der Kaufvertrag.'],
      KELLER,
      NEBENKOSTEN
    ],
    quelle: 'Maßgeblich ist der Kaufvertrag.',
    stilTitel: 'Was daraus<br>werden kann.', stilText: 'Symbolbilder als Anregung für Ihre eigene Planung: drei Einrichtungsideen für dieselben leeren Räume, als Visualisierung auf Basis echter Fotos. Ausbau, Möblierung und Einrichtung sind nicht im Kaufpreis enthalten.',
    wechsel: { href: '/saniert', bild: '/assets/lp/img/saniert-durchbruch.jpg', alt: 'Zwei verbundene Räume, saniert und leer, Visualisierung', h2: 'Lieber fertig<br>einziehen?', p: 'Jede leerstehende Wohnung gibt es auch schlüsselfertig saniert, mit Fischgrätparkett, neuem Bad und eigener Therme.', ab: 's', link: 'Saniert ansehen', nw: 'Symbolbild' }
  }
};
for (const [slug, L] of Object.entries(LP)) {
  const stilfolge = L.v === 's' ? ['klassik', 'walnuss', 'bauhaus'] : ['walnuss', 'bauhaus', 'klassik'];
  const akk = L.akk.map(([k, t], i) => `<div class="akk__el${i === 0 ? ' offen' : ''}"><button type="button" class="akk__k" aria-expanded="${i === 0}">${k}<span class="plus" aria-hidden="true"></span></button><div class="akk__p"><div><p>${t}</p></div></div></div>`).join('');
  const stile = Object.keys(STILE).map(k => `<button type="button" data-stil-btn="${k}" aria-pressed="false">${STILE[k][0]}</button>`).join('');
  const raeume = RAEUME.map(([k, t], i) => `<button type="button" data-raum-btn="${k}" aria-pressed="false"><span>0${i + 1}</span>${t}</button>`).join('');
  let n = 1;
  S[slug] = {
    title: L.title, desc: L.desc, og: L.bild[0], preload: L.bild[0], aktiv: '/wohnungen', held: true, finder: true,
    seite: { zustand: L.v, standard: L.standard, varianten: L.varianten, stile: Object.fromEntries(Object.entries(STILE).map(([k, s]) => [k, [s[0], s[1]]])) },
    dock: dock(true, L.v, L.v, 'Wohnungen ' + L.name),
    body: `${held({ bilder: [L.bild], h1: L.varianten[L.standard].zeilen,
      seite: `<b data-ab="${L.v}"></b><span data-anzahl="${L.v}"></span> Wohnungen ${L.name}, ca. 23 bis 77 m², Wimmergasse 20, 1050 Wien.<br><a class="textlink" href="#finder">Wohnungen ansehen ${PFAB}</a>` })}

${objekt(n++, L.v)}

${finder(n++, 'Finden Sie<br>Ihre Wohnung.', `Alle Wohnungen, ${L.name} hervorgehoben. Ein Klick auf eine Wohnung öffnet Grundriss, Preise, Ausstattung und Anfrage.`, L.v, false)}

${band(L.band, '#finder')}

<section class="aussage"><div class="wrap"><p>${L.aussage}</p></div></section>

<section class="aufstieg" id="aufstieg" data-stil="${L.auf.stil}">
  <div class="aufstieg__buehne">
    <div class="aufstieg__bild aufstieg__vor"><img alt="Raum heute, im Ist-Zustand" width="1600" height="1200" loading="lazy"></div>
    <div class="aufstieg__bild aufstieg__nach"><img alt="Derselbe Raum eingerichtet, Visualisierung" width="1600" height="1194" loading="lazy"></div>
    <span class="aufstieg__strich" aria-hidden="true"></span>
    <span class="aufstieg__marke aufstieg__marke--vor">Heute, Foto</span>
    <span class="aufstieg__marke aufstieg__marke--nach">Symbolbild, so könnte es aussehen</span>
    <div class="aufstieg__fuss"><div class="wrap g">
      <div><div class="aufstieg__titel">${L.auf.titel}</div><p class="aufstieg__text"><span id="stilname"></span>: <span id="stiltext"></span></p></div>
      <div class="waehler"><div class="stile" role="group" aria-label="Stil">${stile}</div><div class="raumwahl" role="group" aria-label="Raum">${raeume}</div></div>
      <p class="aufstieg__hinweis">${L.auf.hinweis}</p>
    </div></div>
  </div>
</section>

<section class="abschnitt dunkel"><div class="wrap">
  ${nr(n++)}
  <div class="wortteil g">
    <div><div class="wortteil__wort" data-zeilen>${L.wort}</div><p class="wortteil__unter">${L.wortUnter}</p></div>
    <div><div class="akk">${akk}</div><p class="quelle">${L.quelle}</p></div>
  </div>
</div></section>

<section class="abschnitt"><div class="wrap">
  ${L.v === 's' ? reihe('So wird übergeben.', 'Drei Räume nach der Bau- und Ausstattungsbeschreibung, saniert und ohne Möbel. Symbolbilder.', VISU_REIHE) : ''}
  ${L.v === 's' ? reihe('Die Ausstattung<br>zum Durchblättern.', 'Die Bau- und Ausstattungsbeschreibung der schlüsselfertigen Sanierung, Seite für Seite. Ein Klick öffnet die Seite in voller Größe.', BAB_SEITEN, false, 'blatt') : ''}
  ${reihe('Das Haus.', 'Hausflur, Stiegenhaus, Gänge und Innenhof.', HAUS_REIHE, true)}
</div></section>



<section class="abschnitt stein"><div class="wrap">
  ${nr(n++)}
  ${kopfteil(L.stilTitel, L.stilText)}
  ${stilwelten(stilfolge)}
</div></section>



<section class="abschnitt abschnitt--eng"><div class="wrap">
  ${nr(n++)}
  <div class="wortteil g">
    <div><div class="wortteil__wort" data-zeilen>Lage.</div><p class="wortteil__unter" style="color:var(--grau)">Margareten, Ecke Wimmergasse und Stolberggasse, zwischen Naschmarkt und Hauptbahnhof. <a href="/lage" style="color:var(--ink);border-bottom:1px solid currentColor">Mehr zur Lage</a></p></div>
    <div>${distanzen(ALLTAG)}</div>
  </div>
</div></section>

<a class="wechsel" href="${L.wechsel.href}">
  <img src="${L.wechsel.bild}" alt="${L.wechsel.alt}" width="1600" height="1200" loading="lazy">
  <div class="wechsel__schatten"></div>
  <span class="nachweis">${L.wechsel.nw}</span>
  <div class="wechsel__inhalt"><div class="wrap g">
    <h2>${L.wechsel.h2}</h2>
    <div class="wechsel__text"><p>${L.wechsel.p}</p><span class="preiszeile" data-ab="${L.wechsel.ab}"></span><span class="textlink">${L.wechsel.link} ${PF}</span></div>
  </div></div>
</a>

${abschluss('Alle Wohnungen<br>mit Grundriss.', '', '#finder', 'Zum Wohnungsfinder')}`
  };
}

/* Das Projekt */
const ALLG = [
  ['Fassade und Gebäudehülle', 'Schadhafte Fassadenflächen instandgesetzt, Verblechungen erneuert oder angepasst. Kordongesimse, Fassadenprofile, Fensterfaschen und Verdachungen nach dem historischen Bestand wiederhergestellt oder ergänzt. Die Außenwände der neuen Loggien sind gedämmt.'],
  ['Fenster, Türen und Zugänge', 'Holz-Aluminium-Fenster mit Dreifachverglasung eines österreichischen Herstellers in vielen leerstehenden Wohnungen, äußere Fensterbänke erneuert, die übrigen Fenster und die Stiegenhausfenster vom Tischler saniert. Haustor in Massivholz nach dem historischen Original, Hoftor in Aluminium und Verbundsicherheitsglas. Erhaltene Wohnungseingangs-, Schacht- und Gang-WC-Türen instandgesetzt, an neuen Wohnungszugängen Brandschutztüren mit Schall- und Einbruchsschutz, 2,50 m Durchgangshöhe.'],
  ['Kanal und Entwässerung', 'Kanalleitungen im Hof- und Einfahrtsbereich neu hergestellt oder angepasst, Schmutz- und Regenwasser im Innenhof getrennt bis zur Grundgrenze geführt. Putzschächte, Regensinkkästen, Hofabläufe und Gullys hergestellt, die Abwasserleitungen im Keller eingebunden.'],
  ['Innenhof und Loggien', 'Neuer Bodenaufbau mit Pflaster und Gefälle zu den Hofabläufen. Bepflanzter Grünstreifen entlang der Grenzmauer, Wasseranschluss zur Bewässerung, Abmauerung zum Bereich der Erdgeschoßwohnung. Loggien bei Top 5, 12, 19 und 26.'],
  ['Müllraum und Nebenräume', 'Müllraum in der Einfahrt mit Brandschutztür, Bodenablauf, Rammschutz und mechanischer Entlüftung über Dach. Heiz- und Zählerraum im Keller für die Anlagentechnik und die Zählergerüste vorbereitet.'],
  ['Stiegenhaus und Gänge', 'Neuer Bodenaufbau und Fliesen im Stil der Bauzeit in Eingang, Durchgang, Gängen und Stiegenhaus, Fußabstreifer im Eingang, Stufen grundgereinigt. Putz ausgebessert, gespachtelt und gestrichen, Stuck und Sockel überarbeitet, abgehängte Decken mit Revisionsöffnungen. Geländer gereinigt, Holzhandläufe geschliffen und geölt, neue Beschilderung und Postkästen, neue Bassenas mit Zu- und Ablauf.'],
  ['Elektro und Beleuchtung', 'Elektroinstallation der Allgemeinflächen erneuert, neuer Allgemeinverteiler, Leerverrohrung zu den Wohnungen. Neue Leuchten mit Bewegungsmeldern in Eingang, Gängen, Stiegenhaus und Innenhof, Erdspießleuchten im Grünstreifen.']
];
const DGV = [
  ['Statische Ertüchtigung', 'Mauerwerksverpressungen in sämtlichen Geschossen nach statischen Vorgaben für den geplanten Dachgeschossausbau.'],
  ['Aufzugsschacht vorbereitet', 'Aushub, Fundamentierung, Unterfangungen und Stahlbetonschacht bis Oberkante Hofniveau hergestellt; Weiterführung in die oberen Geschoße vorbereitet.'],
  ['Installationsschächte bis Oberkante Dachboden', 'Neue Installationsschächte vom Keller bis zur Oberkante des Dachbodens, dafür wurden ehemalige Gang-WCs aufgelassen. Weitere Schachtführungen für das Dachgeschoss im Bereich des Stiegenhauses vorgesehen.'],
  ['Heizraum und Technikflächen', 'Heizraum im Keller baulich hergestellt bzw. vorbereitet; Flächen, Leitungswege und Anschlusspunkte für Zählergerüste und technische Einrichtungen vorgesehen.'],
  ['Steigleitungen und Medien', 'Zentrale Leitungen für Wasser, Strom, Internet und Gegensprechanlage geführt, allgemeine Sanitäranschlüsse und Steigleitungen vom Keller bis in die oberen Geschoße hergestellt und für Leerstands- und Dachgeschosswohnungen vorbereitet.'],
  ['Elektro und Kommunikation', 'Gegensprechanlage erneuert und für den Anschluss der Dachgeschosswohnungen mit Videofunktion vorbereitet, Stromanschluss des Dachgeschosses vorbereitet.'],
  ['Blitzschutzanlage', 'Hofseitig Blitzschutzfahnen für das Dachgeschoss errichtet, der Anschluss an den künftigen Blitzschutz ist vorbereitet.']
];
function register(titel, text, liste, umsetzung) {
  return `<div class="register g">
    <div class="register__kopf"><h3>${titel}</h3><p>${text}</p></div>
    <div class="register__liste">${liste.map(([k, t], i) => `<div class="reg${i === 0 ? ' offen' : ''}"><button type="button" class="reg__k" aria-expanded="${i === 0}"><span>${String(i + 1).padStart(2, '0')}</span><b>${k}</b><span class="plus" aria-hidden="true"></span></button><div class="reg__p"><div><p>${t}</p></div></div></div>`).join('')}
      <p class="umsetzung"><b>In Umsetzung</b>${umsetzung}</p></div>
  </div>`;
}
S['das-projekt'] = {
  title: 'Das Projekt: Gründerzeithaus von 1880 | Das Wimmer, 1050 Wien',
  desc: 'Gebaut 1880, gedacht für die nächsten hundert Jahre: Instandsetzung nach historischem Vorbild, dokumentiert Position für Position, Farb- und Materialkonzept, Ausstattungsbeschreibung und neues Dachgeschoss.',
  og: F('fassade-winter'), preload: F('fassade-winter'), aktiv: '/das-projekt', held: true,
  body: `${held({ bilder: [[F('fassade-winter'), 'Das Eckhaus Wimmergasse und Stolberggasse', '']], h1: ['Gebaut 1880.', 'Gedacht für die', 'nächsten hundert Jahre.'],
    seite: `Instandsetzung nach historischem Vorbild, Position für Position dokumentiert, dazu ein neues Dachgeschoss.<br><a class="textlink" href="#massnahmen">Alle Maßnahmen ${PFAB}</a>` })}

<section class="abschnitt"><div class="wrap">
  ${nr(1)}
  ${kopfteil('Ein Haus mit Geschichte.<br>Ein Zuhause mit Zukunft.', 'Seit 1880 prägt das Haus an der Ecke Wimmergasse und Stolberggasse das Wiener Stadtbild. Historische Details wie Stuck, Gusseisengeländer und alte Türen verleihen ihm bis heute seinen besonderen Charakter. Sie werden sorgfältig aufgearbeitet, die Gänge erhalten neue Fliesen im Jugendstil, und zeitgemäßes Wohnen kommt hinzu.')}
  <div class="zeit__spur" aria-hidden="true"></div>
  <div class="zeit" data-rv>
    <div class="zeit__el"><span class="zeit__jahr">1880</span><span class="zeit__titel">Errichtet</span><p>Gründerzeit-Eckhaus an der Wimmergasse und Stolberggasse.</p></div>
    <div class="zeit__el"><span class="zeit__jahr">11/2026</span><span class="zeit__titel">Instandsetzung</span><p>Fassade bis zum Hauptgesims samt Verblechungen erneuert, dazu große Teile der Fenster und Portale, Kanal, Innenhof, Stiegenhaus und Elektro der Allgemeinteile.</p></div>
    <div class="zeit__el"><span class="zeit__jahr">12/2026</span><span class="zeit__titel">Verkaufsstart</span><p>Leerstehende Wohnungen saniert oder unsaniert, die Musterwohnung Top 17 nur saniert.</p></div>
    <div class="zeit__el heute"><span class="zeit__jahr">Heute</span><span class="zeit__titel">In Umsetzung</span><p>Kellerabteile, Kinderwagen- und Fahrradraum, Bodenplatte im Keller.</p><span class="zeit__marke">Stand Dezember 2026</span></div>
    <div class="zeit__el"><span class="zeit__jahr">Danach</span><span class="zeit__titel">Dachgeschoss</span><p>Drei baubewilligte Ebenen, als Gesamtprojekt abgegeben.</p></div>
  </div>
</div></section>

<section class="abschnitt stein"><div class="wrap">
  ${nr(2)}
  ${kopfteil('Das Haus heute.', 'Hausflur, Stiegenhaus und Bassena. Stuck, Gusseisengeländer und die erhaltenen Türen wurden aufgearbeitet, Gänge und Stiegenhaus haben neue Fliesen im Stil der Bauzeit.')}
  <div class="tafeln g">
    <figure>${bild(F('hausflur'), 'Hausflur mit Kugelleuchten, Postkästen und Fliesen', 1086, 1448)}<figcaption><b>Hausflur</b>Kugelleuchten, Kassettentür und Fliesen mit Bordüre</figcaption></figure>
    <figure>${bild(F('stiegenhaus'), 'Stiegenhaus mit Gusseisengeländer und Holzhandlauf', 1086, 1448)}<figcaption><b>Stiege</b>Steinstufen, Gusseisengeländer und Holzhandlauf</figcaption></figure>
    <figure>${bild(F('bassena'), 'Bassena am Gang mit Messinghahn', 1122, 1402)}<figcaption><b>Bassena</b>Die Wasserstelle am Gang, neu mit Zu- und Ablauf</figcaption></figure>
  </div>
</div></section>

${stoerer(F('stockschild'), 'Stockschild in Messing auf Schwarz', 1448, 1086, '')}<section class="abschnitt"><div class="wrap">
  ${nr(3)}
  <div class="paar g">
    <figure class="paar__bild"><img src="/assets/fassade-strassenansicht.webp" alt="Straßenansicht der Fassade mit neuem Dachgeschoss, Planung Büro Buschina" width="1600" height="1534" loading="lazy" style="mix-blend-mode:multiply"></figure>
    <div class="paar__text" data-rv><h2>Die Fassade,<br>gezeichnet.</h2><p>Die Straßenansicht des Büros Buschina zeigt den Bestand mit dem neuen Dachgeschoss. Die Fassadengliederung mit Kordongesimsen, Pilastern und Verdachungen folgt dem historischen Vorbild, die Fenster außen in RAL 9010 Reinweiß.</p><a class="textlink" href="/wohnungen#finder">Geschoss im Wohnungsfinder wählen ${PF}</a></div>
  </div>
</div></section>

<section class="abschnitt stein" id="massnahmen"><div class="wrap">
  ${nr(4)}
  ${kopfteil('Werte, die bereits<br>geschaffen wurden.', 'Die allgemeinen Teile der Liegenschaft wurden umfassend revitalisiert und technisch für die weitere Entwicklung vorbereitet.')}
  ${register('Allgemeinteile und Infrastruktur', 'Sieben Gewerke, die allen Wohnungen zugutekommen, saniert wie unsaniert.', ALLG, '3. Planwechsel: Kinderwagenraum, Fahrradabstellraum, Kellerabteile für die Bestandsgeschosse sowie Brandschutztüren.')}
  ${register('Vorleistungen für das Dachgeschoss', 'Was für den Ausbau der drei Dachebenen bereits hergestellt ist.', DGV, 'Bodenplatte im Keller für den Ausbau des Dachgeschosses.')}
  <p class="klein" style="margin-top:48px">Ausstattungen einzelner Wohnungseigentumsobjekte sind nicht Gegenstand dieser Übersicht.</p>
</div></section>

<section class="abschnitt" id="material"><div class="wrap">
  ${nr(5)}
  ${kopfteil('Farb- und<br>Materialkonzept.', 'Farben und Materialien der Allgemeinbereiche sind auf den historischen Charakter des Hauses abgestimmt. Drei Farbtöne tragen Fassade, Fenster und Stiegenhaus.')}
  <div class="farben" data-rv>
    <div class="farbe"><div class="farbe__feld" style="background:#E9DECC"></div><b>Curcuma 60</b><span>Fassade, Stiegenhaus</span><small>Caparol 3D-System</small></div>
    <div class="farbe"><div class="farbe__feld" style="background:#F1ECE1"></div><b>RAL 9010</b><span>Fenster außen, Stiegenhaus</span><small>Reinweiß</small></div>
    <div class="farbe"><div class="farbe__feld" style="background:#F1F0EA"></div><b>RAL 9016</b><span>Wohnungseingangstüren, Fenster innen, Postkästen</span><small>Verkehrsweiß</small></div>
  </div>
  <div class="spec" data-rv>
    <div class="spec__z"><b>Thermo-Kiefer</b><span>Loggien- und Terrassenbelag</span><em>Holz</em></div>
    <div class="spec__z"><b>Mérida</b><span>Stiegenhausfliese, Dekor G9CA19</span><em>L'argilla</em></div>
    <div class="spec__z"><b>Baumit 0019</b><span>Putz Hoffassade</span><em>Putz</em></div>
  </div>
  <p class="klein" style="margin-top:24px">Bildschirmwerte: RAL 9010 #F1ECE1 und RAL 9016 #F1F0EA nach RAL-Referenz, Curcuma 60 #E9DECC nach Caparol 3D-System. Maßgeblich sind Farbfächer und Bemusterung.</p>
  <div style="margin-top:clamp(72px,8vw,120px)">${material([
    { breit: true, src: F('fliesen'), alt: 'Fliesen im Gang mit Ornament und Bordüre', w: 1448, h: 1086, t: 'Fliesen im Gang', code: "L'argilla", p: 'Mérida, Dekor G9CA19, mit Ornament und Bordüre in Grau und Blaugrau.', nw: '' },
    { breit: true, src: F('tuerschild'), alt: 'Türschild in Messing auf Schwarz', w: 1448, h: 1086, t: 'Beschilderung', code: 'Messing', p: 'Geschoße, Wohnungstüren und allgemeine Räume neu beschildert, in Messing auf Schwarz. Dazu neue Postkästen.', nw: '' },
    { src: F('fenster'), alt: 'Holz-Aluminium-Fenster, innen weiß', w: 1122, h: 1402, t: 'Fenster', code: 'RAL 9016', p: 'Holz-Aluminium-Fenster mit Dreifachverglasung, innen in Verkehrsweiß.', nw: '' },
    { src: F('gelaender'), alt: 'Gusseisengeländer mit Holzhandlauf', w: 1122, h: 1402, t: 'Geländer', code: 'Gusseisen', p: 'Die gusseisernen Geländer wurden gereinigt, die Holzhandläufe feingeschliffen und geölt.', nw: '' },
    { src: F('leuchte'), alt: 'Kugelleuchte im Hausflur', w: 1086, h: 1448, t: 'Licht', code: 'Hausflur', p: 'Große Kugelleuchten im Hausflur, warmes Licht auf Stuck und Kassetten.', nw: '' }
  ])}</div>
</div></section>

<section class="abschnitt stein" id="unterlagen"><div class="wrap">
  ${nr(6)}
  ${reihe('Zum Durchblättern<br>und Mitnehmen.', 'Die Ausstattungsbeschreibung der Allgemeinflächen: Fassade, Fenster und Tore, Stiegenhaus, Innenhof, Nebenräume und Gebäudetechnik, mit Fotos aus dem Haus.', AUSST_SEITEN, false, 'buch')}
  <div class="liste" style="margin-top:clamp(56px,6vw,88px)" data-rv>
    <a class="liste__z" href="/assets/das-wimmer-ausstattung-allgemeinflaechen.pdf" target="_blank" rel="noopener"><b>Ausstattungsbeschreibung</b><span>Allgemeinflächen, 8 Seiten</span><em>PDF, 1,4 MB ${PF}</em></a>
    <button type="button" class="liste__z" data-anfrage-thema="Maßnahmen Dachgeschoss" data-titel="Maßnahmen Dachgeschoss" data-fakten="Gesetzte Maßnahmen und Vorleistungen für den Dachgeschossausbau"><b>Maßnahmen Dachgeschoss</b><span>Gesetzte Maßnahmen und Vorleistungen für den Dachgeschossausbau</span><em>Auf Anfrage ${PF}</em></button>
    <button type="button" class="liste__z" data-anfrage-thema="Kaufunterlagen" data-titel="Kaufunterlagen" data-fakten="Kaufvertragsentwurf, Wohnungseigentumsvertrag, Nutzwertgutachten, Gutachten nach § 37 WEG, Energieausweise, Hausordnung"><b>Kaufunterlagen</b><span>Kaufvertragsentwurf, Wohnungseigentumsvertrag, Nutzwertgutachten, Gutachten nach § 37 WEG, Energieausweise und Hausordnung</span><em>Auf Anfrage ${PF}</em></button>
  </div>
</div></section>

<section class="abschnitt"><div class="wrap">
  ${nr(7)}
  ${kopfteil('Gemeinsam<br>umgesetzt.', 'Gemeinsam mit ausgewählten Partnern wird die Wimmergasse 20 mit Respekt vor ihrer Geschichte weiterentwickelt.', `<a class="textlink" href="/bautraeger">Mehr zum Bauträger ${PF}</a>`)}
  <div class="partner" data-rv>${[['Bauträger', 'W20-Development GmbH (VPH)'], ['Architektur', 'Büro Buschina'], ['Licht', 'Belighted'], ['Fliesen', "L'argilla"], ['Fenster', 'Fenster Ludwig'], ['Türen', 'Holz Expert'], ['Vermarktung', 'UNIO']].map(([rl, nme]) => `<div><span>${rl}</span><b>${nme}</b></div>`).join('')}</div>
</div></section>

${abschluss('Jetzt die passende<br>Wohnung finden.', 'Saniert oder unsaniert, jede Wohnung mit Grundriss und Preis.', '/wohnungen#finder', 'Zum Wohnungsfinder')}`
};

/* Lage */
S.lage = {
  title: 'Lage: Margareten, 1050 Wien | Das Wimmer',
  desc: 'Bestens angebunden, mitten im Leben: Das Wimmer in Margareten. Buslinien, U4 und die künftige U2-Station in wenigen Gehminuten, Naschmarkt und Hauptbahnhof in der Nähe.',
  og: F('lage-drohne'), preload: F('lage-drohne'), aktiv: '/lage', held: true,
  body: `${held({ bilder: [[F('lage-drohne'), 'Blick über die Dächer von Margareten bis zum Wienerwald', '']], h1: ['Bestens angebunden.', 'Mitten im Leben.'],
    seite: `Margareten, Ecke Wimmergasse und Stolberggasse, zwischen Naschmarkt und Hauptbahnhof.<br><a class="textlink" href="#wege">Wege ansehen ${PFAB}</a>` })}

<section class="abschnitt" id="wege"><div class="wrap">
  ${nr(1)}
  ${kopfteil('Urban<br>verbunden.', 'Die Wimmergasse 20 verbindet urbanes Wohnen mit kurzen Wegen und einer guten Anbindung. Buslinien, U-Bahn und wichtige Ziele des täglichen Lebens sind rasch erreichbar.')}
  <div class="g">
    <figure class="karte"><div class="karte__in"><img src="/assets/lageplan-wimmergasse.webp" alt="Schematischer Lageplan mit dem Haus und zehn Zielen in der Stadt" width="1600" height="1564" loading="lazy">${PUNKTE.map(([t, x, y], i) => `<span class="karte__p" data-p="${i + 1}" style="left:${x}%;top:${y}%" aria-hidden="true"></span>`).join('')}</div><figcaption>Schematische Darstellung, nicht maßstäblich</figcaption></figure>
    <div class="ziele" data-rv>
      <p class="ziele__titel">Im Alltag</p>
      ${ALLTAG.map(([t, m]) => `<div class="ziel"><i></i><span>${t}</span><b>${m}<small>Min</small></b></div>`).join('')}
      <p class="ziele__titel">Auf der Karte</p>
      ${PUNKTE.map(([t], i) => `<div class="ziel" data-p="${i + 1}"><i>${i + 1}</i><span>${t}</span><b></b></div>`).join('')}
    </div>
  </div>
  <div style="margin-top:clamp(72px,8vw,120px)">${reihe('Rund ums Haus.', 'Impressionen aus der Umgebung: Naschmarkt, Bacherpark und Wientalterrasse.', UMGEBUNG.map(u => Object.assign({}, u, { nw: '' })))}</div>
</div></section>

${stoerer(r('luftbild'), 'Das Eckhaus und die Dächer von Margareten von oben, Rendering', 2000, 1333, RD)}<section class="abschnitt dunkel"><div class="wrap">
  ${nr(2)}
  <div class="g" style="align-items:end;row-gap:40px">
    <div class="zahl" style="grid-column:1/7" data-rv><b>2030</b><span>soll die Verlängerung der U2 bis zum Matzleinsdorfer Platz in Betrieb gehen.</span></div>
    <div style="grid-column:7/13" data-rv><h2 style="font-size:var(--h2);margin-bottom:26px">Der Fünfte,<br>in der Stadt.</h2><p style="color:rgba(250,249,246,.72)">Margareten liegt innerstädtisch. Die künftige U2-Station Reinprechtsdorfer Straße mit Zugängen bei Siebenbrunnengasse und Bacherplatz liegt in wenigen Gehminuten. Schlossquadrat, Margaretenplatz, Naschmarkt und Hauptbahnhof sind rasch erreichbar.</p></div>
  </div>
</div></section>

<section class="abschnitt"><div class="wrap">
  ${nr(3)}
  ${kopfteil('Das Grätzl.', 'Urban leben und trotzdem Raum für eine Auszeit finden: der Bacherpark, die Wientalterrasse und weitere Grün- und Freiräume in Margareten.')}
  <div class="orte g" data-rv>
    <div class="ort"><b>Bacherpark</b><span>Grün- und Freiraum</span><p>Für Spaziergänge, Bewegung und Erholung vom Stadtalltag. Beim Bacherplatz liegt ein Zugang der künftigen U2-Station.</p></div>
    <div class="ort"><b>Wientalterrasse</b><span>Grün- und Freiraum</span><p>Für Spaziergänge, Bewegung und Erholung vom Stadtalltag.</p></div>
    <div class="ort"><b>Margaretenplatz</b><span>10 Min</span></div>
    <div class="ort"><b>Naschmarkt</b><span>10 Min</span></div>
    <div class="ort"><b>Mariahilfer Straße</b><span>10 Min</span></div>
    <div class="ort"><b>Hauptbahnhof</b><span>6 Min</span></div>
  </div>
</div></section>

<section class="abschnitt abschnitt--eng"><div class="wrap">
  <div class="paar g">
    <figure class="paar__bild">${bild(F('fassade-sommer'), 'Das Eckhaus an der Wimmergasse und Stolberggasse', 1447, 1087)}</figure>
    <div class="paar__text" data-rv><h2>Abseits der Achsen.</h2><p>Die Wimmergasse ist eine Seitengasse abseits der großen Durchzugsstraßen, mitten in Margareten.</p><p class="klein" style="margin-top:16px">Eckhaus an zwei Seitengassen</p></div>
  </div>
</div></section>

${abschluss('Das Grätzl<br>kennenlernen?', 'Alle Wohnungen mit Grundriss, saniert oder unsaniert.', '/wohnungen#finder', 'Zum Wohnungsfinder')}`
};

/* Bauträger */
S.bautraeger = {
  title: 'Bauträger: W20-Development GmbH (VPH) | Das Wimmer',
  desc: 'Der Bauträger hinter dem Wimmer: W20-Development GmbH, ein Unternehmen der Venture Property Holding (VPH), familiengeführt seit 1993. Kennzahlen und Referenzen.',
  og: F('fassade-sommer'), aktiv: '/bautraeger',
  body: `${titel('Eine gemeinsame<br>Vision.', 'Hinter Das Wimmer steht die W20-Development GmbH, ein Unternehmen der Venture Property Holding (VPH).')}

<section class="abschnitt abschnitt--eng"><div class="wrap">
  <div class="g" style="row-gap:40px">
    <div class="fliess" data-rv><p>Die Gruppe wurde 1993 von Gerhard Hudecek gegründet und ist bis heute familiengeführt. 2021 wurde die operative Geschäftsführung an Markus Hudecek übergeben und damit in die nächste Generation geführt.</p><p>Transparenz, Nachhaltigkeit und Innovation bleiben die Grundprinzipien der Unternehmensgruppe. Der Schwerpunkt liegt auf der langfristigen Entwicklung und Bewirtschaftung von Wohnimmobilien sowie auf ausgewählten Projektentwicklungen in sehr guten Lagen, an den Standorten Wien und Tschechien.</p><p>Gemeinsam mit ausgewählten Partnern wird die Wimmergasse 20 mit Respekt vor ihrer Geschichte weiterentwickelt, historische Qualitäten werden bewahrt, zeitgemäße Standards ergänzt und neuer Wohnraum geschaffen.</p></div>
    <p class="gross" style="grid-column:7/13;align-self:end" data-rv>„Wir geben Visionen Raum.“</p>
  </div>
</div></section>

<section class="abschnitt stein"><div class="wrap">
  ${nr(1)}
  <div class="zahlen g" data-rv>
    <div class="zahl"><b>1993</b><span>Gegründet, familiengeführt</span></div>
    <div class="zahl"><b>27</b><span>Gesellschaften in der Gruppe</span></div>
    <div class="zahl"><b>52.000<small>m²</small></b><span>Vermietete Nutzfläche</span></div>
    <div class="zahl"><b>6.036<small>m²</small></b><span>In Projektentwicklung, Wiener Bestlagen</span></div>
  </div>
  <p class="klein" style="margin-top:40px">Unternehmensgruppe VPH, Stand 2026, zusätzlich rund 4.160 m² in Projektentwicklung in Tschechien.</p>
</div></section>

${stoerer(F('fassade-sommer'), 'Das Eckhaus Wimmergasse und Stolberggasse', 1447, 1087, '')}<section class="abschnitt"><div class="wrap">
  ${nr(2)}
  ${kopfteil('Dachgeschosse sind<br>bekanntes Terrain.', 'Eine Auswahl aus dem Portfolio der Unternehmensgruppe in Wien und Tschechien.')}
  <div class="liste" data-rv>${[['Märzstraße 135', 'Dachgeschossausbau', '350 m²'], ['Schönbrunner Straße 219', 'Dachgeschossausbau', '450 m²'], ['Wallrißstraße 10', 'Neubau', '380 m²'], ['Paul-Ehrlich-Gasse 4', 'Projektentwicklung', '920 m²']].map(([a, b, c]) => `<div class="liste__z"><b>${a}</b><span>${b}</span><em>${c}</em></div>`).join('')}</div>
</div></section>

<section class="abschnitt abschnitt--eng"><div class="wrap">
  <div class="g" style="align-items:start;row-gap:40px">
    <div style="grid-column:1/7" data-rv><img src="/assets/logo-vph.webp" alt="Logo Venture Property Holding" width="1200" height="379" loading="lazy" style="max-width:260px;height:auto"></div>
    <dl class="fakt" style="grid-column:7/13;font-size:15px" data-rv><dt>Gesellschaft</dt><dd>W20-Development GmbH, ein Unternehmen der Venture Property Holding</dd><dt>Adresse</dt><dd>Markgraf-Rüdiger-Straße 25/26, 1150 Wien</dd><dt>Firmenbuch</dt><dd>FN 651740 t, UID ATU81988725</dd><dt>Geschäftsführer</dt><dd>Markus Hudecek</dd><dt>Kontakt</dt><dd>+43 1 481 65 99, office@vph-wien.at</dd><dt>Web</dt><dd><a href="https://www.vph-wien.at" target="_blank" rel="noopener" style="border-bottom:1px solid currentColor">www.vph-wien.at</a></dd></dl>
  </div>
</div></section>

${abschluss('Die Wohnungen<br>im Wimmer.', 'Saniert oder unsaniert, jede Wohnung mit Grundriss und Preis.', '/wohnungen#finder', 'Zum Wohnungsfinder')}`
};

/* Rechtliches */
S.rechtliches = {
  title: 'Impressum und Datenschutz | Das Wimmer',
  desc: 'Impressum und Datenschutzerklärung der Projekt-Website Das Wimmer, Wimmergasse 20, 1050 Wien.',
  og: F('fassade-sommer'), aktiv: '',
  body: `${titel('Impressum und<br>Datenschutz.', '')}
<section class="abschnitt abschnitt--eng"><div class="wrap g"><div class="recht">
  <h2 id="impressum">Impressum</h2>
  <p><b>Medieninhaber und Vermarktung</b><br>UNIO-VERSE GmbH<br>Kärntner Straße 12/6-9, 1010 Wien<br>Rechtsform: Gesellschaft mit beschränkter Haftung<br>Firmenbuch: FN 678047 d, Registergericht Wien<br>Geschäftsführung: Philipp Puhr, Daniel Hayden, Nikita Neznamov, Johannes Lindner<br><a href="mailto:office@unio.at">office@unio.at</a>, <a href="https://www.unio.at/" target="_blank" rel="noopener">www.unio.at</a></p>
  <p>Unternehmensgegenstand: Entwicklung und Go-To-Market der Immobilienplattform UNIO. Marketing Setup und Betreuung von Bauträgerprojekten. Akquise, Vertriebssteuerung und Abverkauf von Bauträgerprojekten. Aufbau einer Makler Community. Immobilienvermittlung. Immobilienhandel. Immobilienverwertung.<br>Mitglied der WKÖ, Fachgruppe Werbung und Marktkommunikation. Zugang zu den Rechtsvorschriften: <a href="https://www.ris.bka.gv.at/" target="_blank" rel="noopener">www.ris.bka.gv.at</a></p>
  <p><b>Bauträger und Verkäufer</b><br>W20-Development GmbH<br>Markgraf-Rüdiger-Straße 25/26, 1150 Wien<br>FN 651740 t, Handelsgericht Wien, UID ATU81988725<br>Geschäftsführer: Markus Hudecek<br>+43 1 481 65 99, office@vph-wien.at</p>
  <p>Inhalte dieser Website dienen der Vorabinformation und stellen kein Angebot im rechtlichen Sinn dar. Renderings sind Symbolbilder, Visualisierungen Gestaltungsbeispiele, Änderungen vorbehalten. Maßgeblich sind Kaufvertrag und Ausführungsplanung.</p>
  <p>Online-Streitbeilegung: Die Europäische Kommission stellt unter <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener">ec.europa.eu/consumers/odr</a> eine Plattform bereit. Zur Teilnahme an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle sind wir weder bereit noch verpflichtet.</p>
  <h2 id="datenschutz">Datenschutzerklärung</h2>
  <p><b>Verantwortlicher</b><br>UNIO-VERSE GmbH, Kärntner Straße 12/6-9, 1010 Wien, <a href="mailto:office@unio.at">office@unio.at</a></p>
  <p><b>Anfragen</b><br>Wenn Sie über das Anfrageformular oder per E-Mail Kontakt aufnehmen, verarbeiten wir Name, E-Mail-Adresse, Telefonnummer, Ihre Nachricht und die gewählte Wohnung, um Ihre Anfrage zu beantworten und den Verkauf zu begleiten. Ihre Anfrage wird dazu in der Vertriebssoftware von UNIO gespeichert und bearbeitet und als Sicherungskopie in einer Datenbank bei Neon Inc. (Rechenzentrum in Frankfurt am Main) abgelegt. Rechtsgrundlage ist Ihre Einwilligung sowie die Durchführung vorvertraglicher Maßnahmen (Art. 6 Abs. 1 lit. a und b DSGVO). Soweit es für Ihre Anfrage oder den Kauf erforderlich ist, geben wir Ihre Angaben an den Bauträger W20-Development GmbH weiter. Wir speichern die Daten, solange es für die Bearbeitung und einen allfälligen Kauf erforderlich ist, darüber hinaus nur im Rahmen gesetzlicher Aufbewahrungspflichten. Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen.</p>
  <p><b>Herkunft der Anfrage</b><br>Kommen Sie über einen Link mit Kampagnenangaben auf diese Website, etwa aus einer Anzeige, halten wir diese Angaben (zum Beispiel utm-Parameter, die Klick-Kennung von Meta oder Google und die verweisende Seite) bis zum Schließen des Browser-Tabs im Sitzungsspeicher Ihres Browsers. Mit Ihrer Anfrage übermitteln wir sie an uns, um nachvollziehen zu können, über welchen Weg Anfragen entstehen (Art. 6 Abs. 1 lit. f DSGVO). Es werden dafür keine Cookies gesetzt und keine Daten an Werbeplattformen gesendet.</p>
  <p><b>Hosting und Server-Logfiles</b><br>Die Website wird bei Vercel Inc. gehostet. Beim Aufruf werden technisch notwendige Daten verarbeitet (IP-Adresse, Datum und Uhrzeit, abgerufene Seite, Browser und Betriebssystem), um die Website sicher und stabil bereitzustellen (Art. 6 Abs. 1 lit. f DSGVO). Eine Übermittlung in die USA erfolgt auf Grundlage des EU-US Data Privacy Framework beziehungsweise von Standardvertragsklauseln.</p>
  <p><b>Schriften</b><br>Die Schrift Outfit wird von Google Fonts (Google Ireland Limited) geladen. Dabei wird Ihre IP-Adresse an Google übermittelt (Art. 6 Abs. 1 lit. f DSGVO, einheitliche und schnelle Darstellung der Website).</p>
  <p><b>Cookies und Analyse</b><br>Diese Website setzt keine Cookies und keine Analyse- oder Werbewerkzeuge ein.</p>
  <p><b>Ihre Rechte</b><br>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Wenden Sie sich dazu an <a href="mailto:office@unio.at">office@unio.at</a>. Sie können sich außerdem bei der österreichischen Datenschutzbehörde beschweren, Barichgasse 40-42, 1030 Wien, <a href="https://www.dsb.gv.at/" target="_blank" rel="noopener">www.dsb.gv.at</a>.</p>
  <h2 id="bildnachweis">Bildnachweise</h2>
  <p>Umgebungsfotos auf der Seite Lage von Wikimedia Commons: ${UMGEBUNG.map(u => `${u.t}: <a href="https://commons.wikimedia.org/wiki/File:${encodeURI(u.datei)}" target="_blank" rel="noopener">${u.autor}</a>, <a href="${u.lurl}" target="_blank" rel="noopener">${u.lizenz}</a>${u.nw.includes('zugeschnitten') ? ', zugeschnitten' : ''}`).join('; ')}. Renderings und Visualisierungen sind Symbolbilder.</p>
  <h2>Wer diese Website gemacht hat.</h2>
  <p>Webdesign und Entwicklung. Diese Website wurde von <a href="https://www.ad.boutique/" target="_blank" rel="noopener">Ad Boutique</a> konzipiert, gestaltet und entwickelt, einer Digitalagentur in Wien mit Schwerpunkt Immobilienmarketing.</p>
  <p>Performance Marketing. Auch die digitale Vermarktung von Das Wimmer liegt bei Ad Boutique: <a href="https://www.ad.boutique/services/performance-marketing" target="_blank" rel="noopener">Performance Marketing von Ad Boutique</a>.</p>
  <p>Ad Boutique Agency GmbH, Tuchlauben 13, 1010 Wien</p>
</div></div></section>`
};

let fehler = 0;
for (const [slug, o] of Object.entries(S)) {
  let html = seite(slug, o).replace(/\.((?:<\/span>)*)(<\/h[1-3]>)/g, '$1$2');
  if (/[–—·]/.test(html)) { console.error('Gedankenstrich oder Trennpunkt in ' + slug); fehler++; }
  if (/\.((?:<\/span>)*)<\/h[1-3]>/.test(html)) { console.error('Titel mit Schlusspunkt in ' + slug); fehler++; }
  if (/\/assets\/stage\//.test(html)) { console.error('Bild aus stage/ (Herkunft unklar) in ' + slug); fehler++; }
  fs.writeFileSync(path.join(R, slug + '.html'), html);
  console.log(slug + '.html', html.length);
}
if (fehler) process.exit(1);
