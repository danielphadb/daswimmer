/* /api/admin: Anmeldung und Daten für die Übersicht /admin.
   POST {aktion:"anmelden", passwort}   meldet an (Vercel-Variable ADMIN_PASSWORT, mindestens 10 Zeichen)
   POST {aktion:"abmelden"}             meldet ab
   GET                                  Liste der letzten 500 Anfragen (JSON)
   GET ?format=csv                      dieselbe Liste als CSV */

const { lesen, antwort, passwortOk, anmelden, abmelden, angemeldet } = require('./_lib/http');
const db = require('./_lib/db');
const unio = require('./_lib/unio');

const SPALTEN = ['id', 'erstellt', 'wofuer', 'name', 'email', 'telefon', 'nachricht', 'seite', 'quelle', 'kampagne', 'unio_status', 'unio_id', 'unio_info', 'unio_versuche', 'unio_zuletzt'];
function csvFeld(v) {
  if (v == null) return '';
  let s = v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; /* keine Formeln in Excel */
  return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

module.exports = async (req, res) => {
  if (req.method === 'POST') {
    let b = {};
    try { b = await lesen(req); } catch (e) { return antwort(res, 400, { ok: false }); }
    if (b.aktion === 'anmelden') {
      if (!passwortOk(b.passwort)) { await new Promise((r) => setTimeout(r, 800)); return antwort(res, 401, { ok: false, fehler: 'Passwort falsch' }); }
      anmelden(res); return antwort(res, 200, { ok: true });
    }
    if (b.aktion === 'abmelden') { abmelden(res); return antwort(res, 200, { ok: true }); }
    return antwort(res, 400, { ok: false });
  }
  if (!angemeldet(req)) return antwort(res, 401, { ok: false, fehler: 'Nicht angemeldet' });
  if (!db.konfiguriert()) return antwort(res, 200, { ok: true, anfragen: [], hinweis: 'Keine Datenbank eingerichtet', unio: unio.konfiguriert(), pruefmodus: unio.pruefmodus() });
  const zeilen = await db.liste(500);
  if ((req.query && req.query.format === 'csv') || /format=csv/.test(req.url || '')) {
    const text = '﻿' + [SPALTEN.join(';')].concat(zeilen.map((z) => SPALTEN.map((k) => csvFeld(z[k])).join(';'))).join('\r\n');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="das-wimmer-anfragen.csv"');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(text);
  }
  return antwort(res, 200, { ok: true, anfragen: zeilen, unio: unio.konfiguriert(), pruefmodus: unio.pruefmodus() });
};
