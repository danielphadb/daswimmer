/* UNIO-Lead-Eingang (Doku: UNIO Hilfe "API für den Lead-Eingang", Variante Landingpage).
   Vercel-Variablen:
   - UNIO_LANDINGPAGE_TOKEN  Service Token mit der Rolle "Landingpage-Leads", Format tokenId.secret
   - UNIO_PROJEKT_ID         optional, UNIO-Projekt-ID von Das Wimmer, Standard 38 (laut Daniel 24.12.2026, vorher 37)
   - UNIO_EINHEITEN          optional, überschreibt die Tabelle EINHEITEN unten, gleiches Format als JSON
   - UNIO_API_URL            optional, Standard https://api.unio.estate/api/public/landing-page-leads
   - UNIO_PRUEFMODUS         optional, "an" schickt an den Prüf-Eingang (/check), dort wird kein Lead angelegt */

const API_STANDARD = 'https://api.unio.estate/api/public/landing-page-leads';
const PROJEKT_STANDARD = 38;
const projektId = () => Number(process.env.UNIO_PROJEKT_ID) || PROJEKT_STANDARD;
const META_QUELLE = /^(facebook|fb|instagram|ig|meta)$/i;
const clip = (v, n) => (v == null ? undefined : (String(v).trim().slice(0, n) || undefined));

function konfiguriert() { return Boolean(process.env.UNIO_LANDINGPAGE_TOKEN && projektId()); }
function pruefmodus() { return String(process.env.UNIO_PRUEFMODUS || '').toLowerCase() === 'an'; }

/* UNIO-Objekt-IDs je Top im Projekt 38 (Daniel 24.12.2026, Flächen mit dem Finder abgeglichen).
   Seit Projekt 38 eine Einheit je Top, die Variante (saniert, unsaniert) steht in der Nachricht.
   Möglich bleibt auch { s: ID, u: ID } für getrennte Einheiten. Fehlt eine ID, geht die Anfrage an das Projekt. */
const EINHEITEN = {
  '2': 483,
  '5': 484,
  '7': 485,
  '10': 486,
  '11': 487,
  '12': 488,
  '14': 489,
  '17': 490,
  '24': 491,
  '26': 492,
};
function einheiten() {
  try { const m = JSON.parse(process.env.UNIO_EINHEITEN || 'null'); if (m && typeof m === 'object') return m; } catch (e) { /* Tabelle im Code */ }
  return EINHEITEN;
}
function objektId(topNr, variante) {
  const e = einheiten()[topNr];
  if (!e) return 0;
  if (typeof e === 'number') return e;
  const v = /^unsaniert$/i.test(variante || '') ? 'u' : /^saniert$/i.test(variante || '') ? 's' : null;
  return v ? Number(e[v]) || 0 : 0;
}

/* Herkunft: Kampagnenangaben aus dem Einstiegslink und die verweisende Seite */
function herkunft(h) {
  h = h && typeof h === 'object' ? h : {};
  const r = {
    utmSource: clip(h.utm_source, 120), utmMedium: clip(h.utm_medium, 120), utmCampaign: clip(h.utm_campaign, 200),
    utmContent: clip(h.utm_content, 200), utmTerm: clip(h.utm_term, 200),
    fbclid: clip(h.fbclid, 500), gclid: clip(h.gclid, 300), referrer: clip(h.referrer, 500), einstieg: clip(h.einstieg, 500),
    campaignId: clip(h.utm_id || h.campaign_id, 60), adsetId: clip(h.adset_id, 60), adId: clip(h.ad_id, 60)
  };
  let quelle = 'Website direkt';
  if (r.fbclid || (r.utmSource && META_QUELLE.test(r.utmSource))) quelle = 'Meta Ads';
  else if (r.gclid) quelle = 'Google Ads';
  else if (r.utmSource) quelle = r.utmSource;
  else if (r.referrer) quelle = /(^|\.)google\./.test(r.referrer) ? 'Google organisch' : 'Verweis';
  r.sourceName = quelle;
  return r;
}

/* Aus den Formulardaten den Lead für UNIO bauen (genau ein Ziel: Einheit, wenn zugeordnet, sonst das Projekt) */
function leadBauen(d) {
  const projekt = projektId();
  const topNr = d.top && /^Top\s+(\d+)$/i.test(d.top) ? d.top.replace(/\D/g, '') : null;
  const objekt = topNr ? objektId(topNr, d.variante) : 0;
  const ziel = objekt ? { propertyId: objekt } : { projectId: projekt };
  const wofuer = topNr ? `Top ${topNr}${d.variante && d.variante !== '-' ? ', ' + d.variante : ''}` : (d.top && d.top !== '-' ? d.top : 'Allgemeine Anfrage');
  const h = herkunft(d.herkunft);
  const lead = Object.assign({}, ziel, {
    fullName: d.name,
    email: d.email,
    phone: d.telefon,
    message: `Anfrage zu: ${wofuer}` + (d.nachricht ? `\n\n${d.nachricht}` : ''),
    landingPageId: 'daswimmer',
    landingPageSlug: (d.seite || '/').replace(/^\//, '') || 'startseite',
    landingPageName: 'Das Wimmer, Wimmergasse 20',
    landingPageVariant: d.anzeige,
    submissionId: d.einsendung,
    formId: topNr ? 'wohnungsanfrage' : 'anfrage',
    formName: topNr ? `Wohnungsanfrage ${wofuer}` : `Anfrage ${wofuer}`,
    sourceName: h.sourceName,
    campaignId: h.campaignId,
    campaignName: h.utmCampaign,
    utmSource: h.utmSource, utmMedium: h.utmMedium, utmCampaign: h.utmCampaign, utmContent: h.utmContent, utmTerm: h.utmTerm,
    referrer: h.referrer,
    pageUrl: d.seiteUrl,
    fbclid: h.fbclid,
    gclid: h.gclid,
    submittedAt: new Date().toISOString(),
    rawPayload: { top: d.top || null, variante: d.variante || null, einstieg: h.einstieg || null, adId: h.adId || null, adsetId: h.adsetId || null }
  });
  Object.keys(lead).forEach((k) => { if (lead[k] === undefined) delete lead[k]; });
  return { lead, wofuer, quelle: h.sourceName, kampagne: h.utmCampaign || null };
}

/* An UNIO senden. Ergebnis: status "ok" (angelegt), "pruefung" (Prüf-Eingang ok), "fehler" (abgelehnt oder nicht
   erreichbar, wird nachgesendet), "unklar" (Zeitüberschreitung, eventuell doch angelegt), "nicht_konfiguriert". */
async function senden(lead) {
  if (!konfiguriert()) return { status: 'nicht_konfiguriert' };
  const projekt = projektId();
  if (!lead.propertyId && !lead.projectId) lead = Object.assign({ projectId: projekt }, lead);
  const basis = process.env.UNIO_API_URL || API_STANDARD;
  const pruefen = pruefmodus();
  const url = pruefen ? basis.replace(/\/$/, '') + '/check' : basis;
  const stopp = new AbortController();
  const uhr = setTimeout(() => stopp.abort(), 10000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Service-Token': process.env.UNIO_LANDINGPAGE_TOKEN },
      body: JSON.stringify(lead),
      signal: stopp.signal
    });
    const text = await r.text();
    if (r.ok) {
      let id = null; try { const j = JSON.parse(text); id = j.id != null ? String(j.id) : null; } catch (e) { /* ohne ID weiter */ }
      return { status: pruefen ? 'pruefung' : 'ok', id, info: pruefen ? text.slice(0, 300) : null };
    }
    /* Keine Kontaktdaten ins Log, nur Status und Antwort von UNIO */
    console.error('UNIO Lead-Eingang', r.status, text.slice(0, 300));
    return { status: 'fehler', info: `HTTP ${r.status}: ${text.slice(0, 300)}` };
  } catch (e) {
    if (e && e.name === 'AbortError') return { status: 'unklar', info: 'Zeitüberschreitung nach 10 s, in UNIO unter Inbound E-Mails prüfen' };
    console.error('UNIO Lead-Eingang nicht erreichbar', e && e.name);
    return { status: 'fehler', info: 'nicht erreichbar: ' + String(e && e.message).slice(0, 200) };
  } finally {
    clearTimeout(uhr);
  }
}

module.exports = { konfiguriert, pruefmodus, leadBauen, senden };
