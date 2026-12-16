/* Datenbank für die Sicherungskopie jeder Anfrage (Neon Postgres über die Vercel-Integration).
   Erwartet DATABASE_URL (Neon) oder POSTGRES_URL. Ohne Variable ist die Datenbank aus, die Anfrage geht dann
   nur an UNIO. Die Tabelle legt sich beim ersten Zugriff selbst an. */

let sql = null;
let bereit = false;

function konfiguriert() { return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL); }

function verbindung() {
  if (!sql) {
    const { neon } = require('@neondatabase/serverless');
    sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);
  }
  return sql;
}

async function schema() {
  if (bereit) return;
  const q = verbindung();
  await q`CREATE TABLE IF NOT EXISTS anfragen (
    id SERIAL PRIMARY KEY,
    erstellt TIMESTAMPTZ NOT NULL DEFAULT now(),
    einsendung TEXT UNIQUE NOT NULL,
    wofuer TEXT,
    name TEXT,
    email TEXT NOT NULL,
    telefon TEXT,
    nachricht TEXT,
    seite TEXT,
    quelle TEXT,
    kampagne TEXT,
    lead JSONB NOT NULL,
    unio_status TEXT NOT NULL DEFAULT 'offen',
    unio_id TEXT,
    unio_info TEXT,
    unio_versuche INTEGER NOT NULL DEFAULT 0,
    unio_zuletzt TIMESTAMPTZ
  )`;
  bereit = true;
}

/* Neue Anfrage sichern. Gibt { id, neu, status } zurück; bei wiederholter Einsendung den bestehenden Datensatz. */
async function speichern(a) {
  await schema();
  const q = verbindung();
  const zeilen = await q`INSERT INTO anfragen (einsendung, wofuer, name, email, telefon, nachricht, seite, quelle, kampagne, lead)
    VALUES (${a.einsendung}, ${a.wofuer}, ${a.name}, ${a.email}, ${a.telefon}, ${a.nachricht}, ${a.seite}, ${a.quelle}, ${a.kampagne}, ${JSON.stringify(a.lead)})
    ON CONFLICT (einsendung) DO NOTHING RETURNING id`;
  if (zeilen.length) return { id: zeilen[0].id, neu: true, status: 'offen' };
  const alt = await q`SELECT id, unio_status FROM anfragen WHERE einsendung = ${a.einsendung}`;
  return { id: alt[0].id, neu: false, status: alt[0].unio_status };
}

async function status(id, s) {
  await schema();
  const q = verbindung();
  await q`UPDATE anfragen SET unio_status = ${s.status}, unio_id = ${s.id || null}, unio_info = ${s.info || null},
    unio_versuche = unio_versuche + 1, unio_zuletzt = now() WHERE id = ${id}`;
}

/* Anfragen, die noch nicht bei UNIO angekommen sind. "unklar" (Zeitüberschreitung) nur auf ausdrücklichen Wunsch,
   weil UNIO sie eventuell doch angelegt hat. */
async function offene(mitUnklar, grenze) {
  await schema();
  const q = verbindung();
  return mitUnklar
    ? q`SELECT id, lead, unio_status FROM anfragen WHERE unio_status IN ('offen', 'fehler', 'unklar') AND unio_versuche < 30 ORDER BY id LIMIT ${grenze}`
    : q`SELECT id, lead, unio_status FROM anfragen WHERE unio_status IN ('offen', 'fehler') AND unio_versuche < 30 ORDER BY id LIMIT ${grenze}`;
}

async function liste(grenze) {
  await schema();
  const q = verbindung();
  return q`SELECT id, erstellt, wofuer, name, email, telefon, nachricht, seite, quelle, kampagne, unio_status, unio_id, unio_info, unio_versuche, unio_zuletzt
    FROM anfragen ORDER BY id DESC LIMIT ${grenze}`;
}

module.exports = { konfiguriert, speichern, status, offene, liste };
