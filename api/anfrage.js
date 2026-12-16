/* POST /api/anfrage: Anfragen der Website Das Wimmer.
   Ablauf bei jeder Anfrage, im selben Vorgang:
   1. Sicherungskopie in der Datenbank (wenn DATABASE_URL gesetzt ist), damit nichts verloren geht.
   2. Sofort weiter an den UNIO-Lead-Eingang (siehe _lib/unio.js). Ergebnis steht beim Datensatz.
   Kommt UNIO nicht durch, ist die Anfrage trotzdem gesichert und wird von /api/nachsenden später erneut geschickt.
   Ohne Datenbank und ohne UNIO-Konfiguration antwortet die Funktion 503 "nicht_konfiguriert", die Seite bereitet
   dann eine E-Mail an den Vertrieb vor. */

const { lesen, antwort } = require('./_lib/http');
const db = require('./_lib/db');
const unio = require('./_lib/unio');

const KONTAKT = 'lara.jonas.ext@unio.at';
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clip = (v, n) => (v == null ? undefined : (String(v).trim().slice(0, n) || undefined));
const FEHLER = `Die Anfrage konnte gerade nicht gesendet werden. Bitte versuchen Sie es in Kürze noch einmal oder schreiben Sie an ${KONTAKT}.`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return antwort(res, 405, { ok: false, fehler: 'Nur POST' });
  let b;
  try { b = await lesen(req); } catch (e) { return antwort(res, 400, { ok: false, fehler: 'Ungültige Daten.' }); }
  if (b.website) return antwort(res, 200, { ok: true }); /* Honeypot: Bots stumm abweisen */

  const d = {
    name: clip(b.name, 200), email: clip(b.email, 200), telefon: clip(b.telefon, 60), nachricht: clip(b.nachricht, 3000),
    top: clip(b.top, 60), variante: clip(b.variante, 40), seite: clip(b.seite, 120) || '/', seiteUrl: clip(b.seiteUrl, 500),
    anzeige: clip(b.anzeige, 40), herkunft: b.herkunft,
    einsendung: clip(b.einsendung, 80) || ('dw-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8))
  };
  if (!d.name) return antwort(res, 422, { ok: false, fehler: 'Bitte geben Sie Ihren Namen an.' });
  if (!d.email || !EMAIL.test(d.email)) return antwort(res, 422, { ok: false, fehler: 'Bitte geben Sie eine gültige E-Mail-Adresse an.' });
  if (!d.telefon) return antwort(res, 422, { ok: false, fehler: 'Bitte geben Sie eine Telefonnummer an.' });
  if (b.einwilligung !== true) return antwort(res, 422, { ok: false, fehler: 'Bitte bestätigen Sie den Datenschutzhinweis.' });

  const mitDb = db.konfiguriert();
  const mitUnio = unio.konfiguriert();
  if (!mitDb && !mitUnio) return antwort(res, 503, { ok: false, code: 'nicht_konfiguriert' });

  const { lead, wofuer, quelle, kampagne } = unio.leadBauen(d);

  /* 1. Sicherungskopie */
  let satz = null;
  if (mitDb) {
    try {
      satz = await db.speichern({ einsendung: d.einsendung, wofuer, name: d.name, email: d.email, telefon: d.telefon, nachricht: d.nachricht || null, seite: d.seite, quelle, kampagne, lead });
      if (!satz.neu && (satz.status === 'ok' || satz.status === 'pruefung')) return antwort(res, 200, { ok: true }); /* doppelt abgeschickt */
    } catch (e) {
      console.error('Datenbank nicht erreichbar', e && e.message);
      satz = null;
    }
  }

  /* 2. Sofort an UNIO */
  let u = { status: 'nicht_konfiguriert' };
  if (mitUnio) u = await unio.senden(lead);
  /* Ohne UNIO-Konfiguration bleibt der Datensatz "offen" und geht mit dem nächsten Nachsenden an UNIO */
  if (satz && u.status !== 'nicht_konfiguriert') { try { await db.status(satz.id, u); } catch (e) { console.error('Status nicht gespeichert', e && e.message); } }

  /* Solange UNIO nicht eingerichtet ist, zusätzlich die E-Mail an den Vertrieb auslösen, damit jemand die Anfrage sieht */
  if (!mitUnio) return antwort(res, 503, { ok: false, code: 'nicht_konfiguriert', gesichert: Boolean(satz) });
  const beiUnio = u.status === 'ok' || u.status === 'pruefung' || u.status === 'unklar';
  if (satz || beiUnio) return antwort(res, 200, { ok: true });
  return antwort(res, 502, { ok: false, fehler: FEHLER });
};
