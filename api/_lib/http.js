/* Helfer für Request-Body, JSON-Antworten und die Anmeldung zur Übersicht. */
const crypto = require('crypto');

function lesen(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    if (typeof req.body === 'string') { try { return resolve(JSON.parse(req.body)); } catch (e) { return reject(e); } }
    let d = '';
    req.on('data', (c) => { d += c; if (d.length > 50000) reject(new Error('zu gross')); });
    req.on('end', () => { try { resolve(d ? JSON.parse(d) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

function antwort(res, status, daten) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(daten));
}

/* Anmeldung: ein Passwort (Vercel-Variable ADMIN_PASSWORT), Sitzung als signiertes Cookie für 12 Stunden */
const COOKIE = 'dw_admin';
const DAUER = 12 * 60 * 60 * 1000;
function geheim() { return 'dw-admin|' + (process.env.ADMIN_PASSWORT || ''); }
function signatur(t) { return crypto.createHmac('sha256', geheim()).update(String(t)).digest('hex'); }
function gleich(a, b) { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }
function passwortOk(p) { const soll = process.env.ADMIN_PASSWORT || ''; return soll.length >= 10 && gleich(p || '', soll); }
function anmelden(res) {
  const bis = Date.now() + DAUER;
  const teile = [`${COOKIE}=${bis}.${signatur(bis)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${DAUER / 1000}`];
  if (process.env.VERCEL) teile.push('Secure');
  res.setHeader('Set-Cookie', teile.join('; '));
}
function abmelden(res) { res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`); }
function angemeldet(req) {
  if (!(process.env.ADMIN_PASSWORT || '').length) return false;
  const c = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(COOKIE + '='));
  if (!c) return false;
  const [bis, sig] = c.slice(COOKIE.length + 1).split('.');
  return Number(bis) > Date.now() && Boolean(sig) && gleich(signatur(bis), sig);
}

module.exports = { lesen, antwort, passwortOk, anmelden, abmelden, angemeldet };
