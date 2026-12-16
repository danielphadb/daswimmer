/* /api/nachsenden: Anfragen, die noch nicht bei UNIO angekommen sind, erneut an UNIO schicken.
   Aufruf durch den Vercel-Cron (vercel.json, Header "Authorization: Bearer CRON_SECRET") oder aus der Übersicht
   /admin nach Anmeldung. Aus der Übersicht können auf Wunsch auch "unklare" Anfragen (Zeitüberschreitung) mit. */

const { lesen, antwort, angemeldet } = require('./_lib/http');
const db = require('./_lib/db');
const unio = require('./_lib/unio');

function vomCron(req) {
  const s = process.env.CRON_SECRET;
  return Boolean(s) && req.headers.authorization === `Bearer ${s}`;
}

module.exports = async (req, res) => {
  const admin = angemeldet(req);
  if (!admin && !vomCron(req)) return antwort(res, 401, { ok: false, fehler: 'Nicht angemeldet' });
  if (!db.konfiguriert()) return antwort(res, 200, { ok: true, gesendet: 0, hinweis: 'Keine Datenbank eingerichtet' });
  if (!unio.konfiguriert()) return antwort(res, 200, { ok: true, gesendet: 0, hinweis: 'UNIO ist noch nicht eingerichtet' });

  let mitUnklar = false;
  if (admin && req.method === 'POST') { try { mitUnklar = (await lesen(req)).unklar === true; } catch (e) { /* Standard */ } }

  const liste = await db.offene(mitUnklar, 25);
  const ergebnis = { ok: true, geprueft: liste.length, angekommen: 0, weiterOffen: 0 };
  for (const a of liste) {
    const lead = typeof a.lead === 'string' ? JSON.parse(a.lead) : a.lead;
    const u = await unio.senden(lead);
    await db.status(a.id, u);
    if (u.status === 'ok' || u.status === 'pruefung') ergebnis.angekommen++; else ergebnis.weiterOffen++;
  }
  return antwort(res, 200, ergebnis);
};
