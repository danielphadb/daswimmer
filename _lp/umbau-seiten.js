// Uebertraegt die Vorgaben vom 13.12.2026 auf die dc-Seiten: keine Kontakt-/Formularwege (alles in den Wohnungsfinder),
// keine Trennpunkte, keine Versal-Labels auf den Abschnittslinien, Saniert/Unsaniert statt "Verkauft wird unsaniert",
// Grundrisse und Preise im Wohnungsfinder. Aufruf im Ordner website: node _lp/umbau-seiten.js
// Idempotent: zweiter Lauf aendert nichts mehr.
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
const SEITEN = ['index', 'das-projekt', 'lage', 'wohnungen', 'bautraeger', 'rechtliches'];
const log = [];
function ers(t, von, nach, name, alle = true) {
  // Zeichenketten als Muster: woertlich suchen und woertlich einsetzen. RegExp als Muster: $1 usw. werden aufgeloest.
  const re = von instanceof RegExp ? von : new RegExp(von.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), alle ? 'g' : '');
  let n = (t.match(re.global ? re : new RegExp(re.source, re.flags + 'g')) || []).length;
  if (!re.global && n > 1) n = 1;
  const neu = typeof von === 'string' ? t.replace(re, () => nach) : t.replace(re, nach);
  log.push(`${name}: ${n}`);
  return neu;
}

for (const s of SEITEN) {
  const f = path.join(R, s + '.html');
  let t = fs.readFileSync(f, 'utf8');
  log.push('== ' + s);
  // 1. Kontakt: Menuepunkt weg, alle Wege in den Wohnungsfinder
  t = ers(t, /<a href="\/?#kontakt"[^>]*>KONTAKT<\/a>\s*/g, '', 'Menuepunkt Kontakt entfernt');
  t = ers(t, /href="\/?#kontakt"/g, 'href="/wohnungen#finder"', 'Kontakt-Links zum Finder');
  t = ers(t, />Kontakt aufnehmen </g, '>Zum Wohnungsfinder ', 'Knopftext');
  // 2. Abschnittslinien: nur noch die Nummer, keine Versal-Bezeichnung
  t = ers(t, /(<div data-rv="1" data-rule="1"[^>]*><span[^>]*>\d\d<\/span>)<span[^>]*>[^<]*<\/span>/g, '$1', 'Label auf Abschnittslinie entfernt');
  // 3. Trennpunkte
  t = ers(t, /(\d\d) · /g, '$1 ', 'Nummer mit Trennpunkt');
  t = ers(t, /Motiv folgt · /g, 'Motiv folgt: ', 'Motiv folgt');
  t = ers(t, /<title>([^<]*?) · /g, '<title>$1 | ', 'Seitentitel');
  t = ers(t, / ·(?=\s*<)/g, '', 'Trennpunkt am Zeilenende');
  t = ers(t, /' · '/g, "', '", 'Trennpunkt im Skript');
  t = ers(t, / · /g, ', ', 'Trennpunkt im Text');
  t = ers(t, /FASSADE, DACH, STIEGENHAUS, LEITUNGEN/g, 'Fassade, Dach, Stiegenhaus, Leitungen', 'Versalzeile 1');
  t = ers(t, /BESTAND, UNSANIERT ÜBERGEBEN/g, 'Saniert oder im Bestand', 'Versalzeile 2');
  t = ers(t, /GRUNDRISS, BAD, KÜCHE, BÖDEN/g, 'Grundriss, Bad, Küche, Böden', 'Versalzeile 3');
  fs.writeFileSync(f, t);
}

// 4. Startseite: Prinzip auf saniert und unsaniert
{
  const f = path.join(R, 'index.html');
  let t = fs.readFileSync(f, 'utf8');
  log.push('== index Prinzip');
  t = ers(t, '>Die Wohnung bleibt im Bestand<', '>Saniert oder unsaniert<', 'Prinzip Titel 2');
  t = ers(t, 'Verkauft wird unsaniert. Holz-Aluminium-Fenster mit Dreifachverglasung in den leerstehenden Wohnungen, erneuerte Leitungen (Wasser, Strom, Internet, Kanal, Gegensprechanlage) bis zur Wohnungstür. Dahinter beginnt Ihr Projekt.',
    'Jede leerstehende Wohnung gibt es schlüsselfertig saniert oder im Bestand. Fenster und Eingangstür sind bereits erneuert, die Leitungen liegen bis zur Wohnungstür. <a href="/saniert" style="border-bottom:1px solid currentColor;">Saniert ansehen</a> oder <a href="/unsaniert" style="border-bottom:1px solid currentColor;">unsaniert ansehen</a>.', 'Prinzip Text 2');
  t = ers(t, '>Sie bauen aus, wie Sie wollen<', '>Im Bestand bauen Sie aus, wie Sie wollen<', 'Prinzip Titel 3');
  fs.writeFileSync(f, t);
}

// 5. Wohnungen: Texte, Vorher/Nachher, Finder mit Grundriss und Preisen
{
  const f = path.join(R, 'wohnungen.html');
  let t = fs.readFileSync(f, 'utf8');
  log.push('== wohnungen Finder');
  t = ers(t, '>Unsaniert, Ausbau nach Ihren Vorstellungen<', '>Saniert oder unsaniert, je Wohnung zwei Preise<', 'Verkauf-Zeile');
  t = ers(t, 'Verkauft wird unsaniert: Der Ist-Stand ist ehrlich dokumentiert, die Visualisierung zeigt, was daraus werden kann.',
    'Jede leerstehende Wohnung gibt es saniert oder unsaniert. Das Foto zeigt den Ist-Stand, die Visualisierung, was daraus werden kann.', 'Vorher-Nachher Text');
  t = ers(t, /<span style="[^"]*">Ist-Stand folgt<\/span>/, '<img src="/assets/lp/img/bestand-ecke.jpg" alt="Eckzimmer im Ist-Zustand, unsaniert" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;">', 'Vorher-Bild');
  t = ers(t, /<span style="[^"]*">Visualisierung folgt<\/span>/, '<img src="/assets/lp/img/vis-ecke-klassik.jpg" alt="Dasselbe Eckzimmer saniert und eingerichtet, Visualisierung" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;">', 'Nachher-Bild');
  t = ers(t, '>Mögliche Wohnwelt, Symbolbild<', '>Gestaltungsbeispiel, Visualisierung<', 'Nachher-Zeile');
  t = ers(t, 'Kaufpreise und Verfügbarkeitsstatus folgen mit Vermarktungsstart 11/2026.', 'Kaufpreise laut Preisliste des Bauträgers vom 03.12.2026, Grundrisse laut Verkaufsplänen.', 'Finder-Hinweis');
  t = ers(t, ' Zimmeranzahlen folgen mit Freigabe der Verkaufspläne.', ' Preise der vermieteten Einheiten auf Anfrage.', 'Finder-Fusszeile');
  t = ers(t, 'Flächen laut Nutzwertgutachten 07/2026, Preise folgen.', 'Flächen laut Nutzwertgutachten vom 30.11.2026.', 'Detail-Hinweis');
  t = ers(t, 'Flächen laut Nutzwertgutachten 07/2026.', 'Flächen laut Nutzwertgutachten vom 30.11.2026.', 'Finder-Flaechen');
  // Flaechen und Einlagerungsraeume laut NwGa 30.11.2026
  t = ers(t, "{ top: 17, ebene: '2. OG', grp: '2. OG', nfl: '55,13', frei: '', freiDetail: '', elr: '2,07' }", "{ top: 17, ebene: '2. OG', grp: '2. OG', nfl: '73,11', frei: '', freiDetail: '', elr: '' }", 'Top 17');
  t = ers(t, "{ top: 18, ebene: '2. OG', grp: '2. OG', nfl: '54,48', frei: '', freiDetail: '', elr: '1,82' }", "{ top: 18, ebene: '2. OG', grp: '2. OG', nfl: '36,97', frei: '', freiDetail: '', elr: '' }", 'Top 18');
  for (const n of [5, 12, 14, 24, 26]) t = ers(t, new RegExp("(\\{ top: " + n + ", [^\\n]*?elr: )'[0-9,]+'"), "$1''", 'ELR Top ' + n);
  t = ers(t, /(\{ top: 20, [^\n]*?elr: )''/, "$1'15,62'", 'ELR Top 20');
  // Preise, Status, Grundriss
  const P = { 2: [239000, 349000, 'frei'], 4: [129000, 189000, 'reserviert'], 5: [259000, 389000, 'frei'], 7: [249000, 349000, 'frei'], 10: [269000, 399000, 'frei'], 11: [269000, 389000, 'frei'], 12: [279000, 389000, 'frei'], 14: [249000, 355000, 'frei'], 17: [null, 579000, 'muster'], 18: [199000, 279000, 'reserviert'], 21: [139000, 215000, 'frei'], 24: [419000, 605000, 'frei'], 26: [385000, 559000, 'frei'] };
  const PLAENE = [2, 5, 7, 10, 11, 12, 14, 17, 18, 21, 24, 26];
  if (!t.includes('static PREISE')) {
    t = ers(t, '  num(s) { return parseFloat(s.replace(\',\', \'.\')); }',
      '  static PREISE = ' + JSON.stringify(P) + ';\n' +
      '  static PLAENE = ' + JSON.stringify(PLAENE) + ';\n' +
      "  euro(n) { return '€ ' + String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.'); }\n" +
      "  preisInfo(u) { const p = Component.PREISE[u.top]; if (!p) return { zeile: 'auf Anfrage', u: 'auf Anfrage', s: 'auf Anfrage', href: '/wohnungen#finder' }; if (p[2] === 'reserviert') return { zeile: 'reserviert', u: 'reserviert', s: 'reserviert', href: '/' + (p[0] ? 'unsaniert' : 'saniert') + '?top=' + u.top + '#finder' }; return { zeile: p[0] ? 'ab ' + this.euro(p[0]) : this.euro(p[1]), u: p[0] ? this.euro(p[0]) : 'nur saniert', s: this.euro(p[1]), href: '/' + (p[0] ? 'unsaniert' : 'saniert') + '?top=' + u.top + '#finder' }; }\n" +
      '  num(s) { return parseFloat(s.replace(\',\', \'.\')); }', 'Preis-Helfer', false);
    t = ers(t, "      open: () => this.setState({ selected: u.top }),",
      "      plan: Component.PLAENE.includes(u.top) ? '/assets/lp/plaene/top-' + String(u.top).padStart(2, '0') + '.jpg' : '',\n" +
      "      hasPlan: Component.PLAENE.includes(u.top), noPlan: !Component.PLAENE.includes(u.top),\n" +
      "      preisU: this.preisInfo(u).u, preisS: this.preisInfo(u).s, anfrageHref: this.preisInfo(u).href,\n" +
      "      open: () => this.setState({ selected: u.top }),", 'Felder je Einheit', false);
    t = ers(t, "        preis: 'auf Anfrage',", "        preis: this.preisInfo(u).zeile,", 'Preis in der Zeile', false);
  }
  t = ers(t, "sel: selUnit ? this.decorate(selUnit) : { top: '', ebene: '', nflStr: '', freiStr: '', freiDetailStr: '', elrStr: '', typ: '', flLabel: 'Wohnfläche' }",
    "sel: selUnit ? this.decorate(selUnit) : { top: '', ebene: '', nflStr: '', freiStr: '', freiDetailStr: '', elrStr: '', typ: '', flLabel: 'Wohnfläche', plan: '', hasPlan: false, noPlan: false, preisU: '', preisS: '', anfrageHref: '/wohnungen#finder' }", 'Leere Auswahl', false);
  // Zeile: Grundriss-Vorschau vor der Top-Nummer, Anfrage in die Landingpage mit geoeffneter Wohnung
  t = ers(t, 'white-space:nowrap;">{{ c.top }}</span>', 'white-space:nowrap;display:flex;align-items:center;gap:16px;"><sc-if value="{{ c.hasPlan }}" hint-placeholder-val="{{ false }}"><span class="wf-plan"><img src="{{ c.plan }}" alt="" loading="lazy"></span></sc-if>{{ c.top }}</span>', 'Grundriss-Vorschau', false);
  t = ers(t, /grid-template-columns:96px minmax\(0,1\.5fr\)/g, 'grid-template-columns:200px minmax(0,1.3fr)', 'Spalte fuer Vorschau');
  t = ers(t, 'href="/wohnungen#finder" onClick="{{ c.stop }}"', 'href="{{ c.anfrageHref }}" onClick="{{ c.stop }}"', 'Anfrage je Zeile');
  // Detail: echter Grundriss statt Platzhalter, beide Preise, Anfrage
  t = ers(t, /<div style="aspect-ratio:4\/3;border:1px solid rgba\(19,35,63,0\.16\);background:#FFFFFF;margin-bottom:36px;">\s*<image-slot id="woh-grundriss-top-\{\{ sel\.top \}\}"[^>]*><\/image-slot>\s*<\/div>/,
    '<sc-if value="{{ sel.hasPlan }}" hint-placeholder-val="{{ false }}"><a href="{{ sel.plan }}" target="_blank" rel="noopener" style="display:block;background:#F1F0EC;margin-bottom:12px;"><img src="{{ sel.plan }}" alt="Verkaufsplan Top {{ sel.top }}" style="width:100%;height:auto;display:block;mix-blend-mode:multiply;"></a><p style="margin:0 2px 32px;font-size:11px;line-height:1.7;color:#5F6A7D;">Verkaufsplan im sanierten Zustand, Klick öffnet den Plan in voller Größe.</p></sc-if>' +
    '<sc-if value="{{ sel.noPlan }}" hint-placeholder-val="{{ false }}"><div style="aspect-ratio:4/3;background:#F1F0EC;margin-bottom:36px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#5F6A7D;">Grundriss auf Anfrage</div></sc-if>', 'Grundriss im Detail');
  t = ers(t, /(<span style="[^"]*">Typ<\/span>\s*<span style="[^"]*">\{\{ sel\.typ \}\}<\/span>\s*<\/div>)/,
    '$1 <div style="display:flex;justify-content:space-between;gap:24px;padding:18px 2px;border-bottom:1px solid rgba(19,35,63,0.16);"> <span style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#5F6A7D;">Kaufpreis unsaniert</span> <span style="font-family:\'Pluto\',\'Outfit\',sans-serif;font-size:24px;color:#13233F;">{{ sel.preisU }}</span> </div> <div style="display:flex;justify-content:space-between;gap:24px;padding:18px 2px;border-bottom:1px solid rgba(19,35,63,0.16);"> <span style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#5F6A7D;">Kaufpreis saniert</span> <span style="font-family:\'Pluto\',\'Outfit\',sans-serif;font-size:24px;color:#13233F;">{{ sel.preisS }}</span> </div>', 'Preise im Detail', false);
  t = ers(t, '<a href="#finder" style="display:inline-flex;align-items:center;gap:18px;background:#13233F;color:#FAF9F6;padding:20px 36px;', '<a href="{{ sel.anfrageHref }}" style="display:inline-flex;align-items:center;gap:18px;background:#13233F;color:#FAF9F6;padding:20px 36px;', 'Anfrage im Detail', false);
  t = ers(t, /<button onClick="\{\{ c\.open \}\}" aria-label="Grundriss Top \{\{ c\.top \}\}"[^>]*>Grundriss<\/button>\s*/, '', 'Grundriss-Knopf entfernt');
  t = ers(t, /grid-template-columns:200px minmax\(0,1\.3fr\)/g, 'grid-template-columns:168px minmax(0,1.1fr)', 'Spalte schmaler');
  t = ers(t, '.wf-plan{display:block;flex:none;width:96px;height:72px;', '.wf-plan{display:block;flex:none;width:80px;height:60px;', 'Vorschau kleiner');
  // Stil fuer die Grundriss-Vorschau
  if (!t.includes('.wf-plan{')) t = ers(t, /<\/style>\s*<\/helmet>/, '.wf-plan{display:block;flex:none;width:96px;height:72px;overflow:hidden;background:#F1F0EC;}.wf-plan img{display:block;width:172%;max-width:none;height:auto;margin:-4% 0 0 -3%;mix-blend-mode:multiply;}@media (max-width:680px){.wf-plan{width:64px;height:48px;}} </style> </helmet>', 'Stil Vorschau', false);
  fs.writeFileSync(f, t);
}
// Eyebrows im Muster Nummer, Strich, Versalbezeichnung auf allen Seiten
for (const s2 of SEITEN) { const f = path.join(R, s2 + '.html'); let t = fs.readFileSync(f, 'utf8'); log.push('== ' + s2 + ' Eyebrows'); t = ers(t, /(<span style="[^"]*text-transform:uppercase[^"]*">\d\d<\/span>)\s*<span style="width:36px;height:1px;[^"]*"><\/span>\s*<span style="[^"]*text-transform:uppercase[^"]*">[^<]*<\/span>/g, '$1', 'Nummer, Strich, Label'); fs.writeFileSync(f, t); }
console.log(log.join('\n'));
