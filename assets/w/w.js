/* Das Wimmer, ein Skript fuer alle Seiten (Fassung 13.12.2026).
   Finder mit anklickbarem Haus, zwei Preisen und Grundriss je Wohnung, Anfrage-Fenster, Satzsuche,
   Karte mit Liste, Vorher und nachher, Kopf, Menue, Dock, Einblenden. Zustand in der Adresse:
   ?zimmer=2&geschoss=EG&zustand=s&top=7 */
(function () {
  var W = window.WIMMER || { einheiten: [], weitere: [] }, S = window.SEITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var lokal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var zeigePreise = W.PREISE_LIVE || lokal;
  var NAME = { s: 'saniert', u: 'unsaniert' };
  var PFEIL = '<svg class="pfeil" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1 11L11 1M3 1h8v8"/></svg>';
  var EBENEN = ['EG', '1. OG', '2. OG', '3. OG'];
  var LEIST = {
    s: { text: 'Schlüsselfertig nach Bau- und Ausstattungsbeschreibung.', liste: ['Fischgrätparkett in Eiche', 'Bad mit bodengleicher Dusche', 'Kassettentüren im Alt-Wiener Stil', 'Eigene Gas-Brennwerttherme'], href: '/saniert' },
    u: { text: 'Übernahme im Bestand, den Ausbau planen Sie selbst.', liste: ['FENSTER', 'Leitungen bis zur Wohnungstür', 'Gasanschluss und Kamin je Wohnung', 'Boden, Bad und Küche nach Ihren Plänen'], href: '/unsaniert' }
  };
  var q = new URLSearchParams(location.search);

  /* Herkunft der Anfrage: Kampagnenangaben aus dem Einstiegslink und die verweisende Seite. Nur im Sitzungsspeicher
     des Tabs, kein Cookie. Geht mit der Anfrage an /api/anfrage und von dort an den UNIO-Lead-Eingang. */
  var HERKUNFT_FELDER = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'campaign_id', 'adset_id', 'ad_id', 'fbclid', 'gclid'];
  var herkunft = (function () {
    var h = {};
    try { h = JSON.parse(sessionStorage.getItem('dw_herkunft') || '{}') || {}; } catch (e) { h = {}; }
    var neu = {};
    HERKUNFT_FELDER.forEach(function (k) { if (q.get(k)) neu[k] = q.get(k).slice(0, 500); });
    var ref = '';
    try { ref = document.referrer && new URL(document.referrer).hostname !== location.hostname ? document.referrer.slice(0, 500) : ''; } catch (e) { ref = ''; }
    if (Object.keys(neu).length || (ref && !h.referrer)) {
      if (Object.keys(neu).length) h = neu;
      if (ref) h.referrer = ref;
      h.einstieg = location.href.slice(0, 500);
      try { sessionStorage.setItem('dw_herkunft', JSON.stringify(h)); } catch (e) { /* ohne Speicher weiter */ }
    }
    return h;
  })();
  function einsendung() { return 'dw-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }

  function euro(n) { return '€ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function qm(n) { return n.toFixed(2).replace('.', ',') + ' m²'; }
  function pr(t) { return t.replace(/\s*\[prüfen\]/g, ''); }
  function preis(n) { return n == null ? '-' : (zeigePreise ? euro(n) : 'auf Anfrage'); }
  function frei(e) { return e.status !== 'reserviert'; }
  function verfuegbar(v) { return W.einheiten.filter(function (e) { return frei(e) && (!v || e[v] != null); }); }
  function ab(v, liste) {
    var l = (liste || verfuegbar(v)).filter(function (e) { return e[v] != null && frei(e); });
    if (!l.length) return '';
    return zeigePreise ? 'ab ' + euro(Math.min.apply(null, l.map(function (e) { return e[v]; }))) : 'Preise auf Anfrage';
  }
  function abGesamt(liste) {
    var l = (liste || verfuegbar()).filter(frei), w = [];
    l.forEach(function (e) { if (e.u != null) w.push(e.u); if (e.s != null) w.push(e.s); });
    return w.length ? (zeigePreise ? 'ab ' + euro(Math.min.apply(null, w)) : 'Preise auf Anfrage') : '';
  }
  function zi(n) { return String(n).replace('.', ','); }
  function wohnungen(n) { return n + (n === 1 ? ' Wohnung' : ' Wohnungen'); }

  /* Platzhalter mit Zahlen fuellen */
  $$('[data-ab]').forEach(function (el) { var v = el.getAttribute('data-ab'); el.textContent = v === 'alle' ? abGesamt() : ab(v); });
  $$('[data-anzahl]').forEach(function (el) { var v = el.getAttribute('data-anzahl'); el.textContent = verfuegbar(v === 'alle' ? null : v).length; });

  requestAnimationFrame(function () { root.classList.add('bereit'); });
  setTimeout(function () { root.classList.add('bereit'); }, 150);

  /* Anzeigen-Varianten der Landingpages (?v=) */
  if (S.varianten) {
    var vKey = q.get('v'), V = (vKey && S.varianten[vKey]) ? S.varianten[vKey] : S.varianten[S.standard];
    root.dataset.anzeige = (vKey && S.varianten[vKey]) ? vKey : S.standard;
    var h1 = $('#h1');
    if (h1 && V.zeilen) h1.innerHTML = V.zeilen.map(function (z, i) { z = z.replace('{ab}', ab(S.zustand)); if (i === V.zeilen.length - 1) z = z.replace(/\.$/, ''); return '<span class="z"><span>' + z + '</span></span>'; }).join('');
    if (V.preset) Object.keys(V.preset).forEach(function (k) { if (!q.get(k)) q.set(k, V.preset[k]); });
  }

  /* Haus: Zonen beschriften und verknuepfen */
  function zonenText(eb) {
    var l = verfuegbar().filter(function (e) { return e.ebene === eb; });
    return eb + ', ' + (l.length ? l.length + ' frei' : 'derzeit vergeben');
  }
  $$('.haus__zone[data-ebene]').forEach(function (z) {
    var eb = z.getAttribute('data-ebene');
    if (eb !== 'DG') { z.setAttribute('data-name', zonenText(eb)); z.setAttribute('aria-label', zonenText(eb)); }
  });
  function heiss(eb, an) {
    $$('[data-ebene="' + eb + '"]').forEach(function (el) { el.classList.toggle('heiss', an); });
  }
  $$('.hausteaser [data-ebene]').forEach(function (el) {
    var eb = el.getAttribute('data-ebene');
    el.addEventListener('mouseenter', function () { heiss(eb, true); });
    el.addEventListener('mouseleave', function () { heiss(eb, false); });
  });
  $$('.hausteaser .geschoss[data-ebene]').forEach(function (a) {
    var eb = a.getAttribute('data-ebene');
    if (eb === 'DG') return;
    var l = verfuegbar().filter(function (e) { return e.ebene === eb; });
    var sp = a.querySelector('span');
    if (sp) sp.textContent = l.length ? wohnungen(l.length) + ', ' + abGesamt(l) : 'derzeit vergeben';
  });
  $$('.hausteaser .haus__zone').forEach(function (z) {
    z.addEventListener('click', function () {
      var eb = z.getAttribute('data-ebene');
      location.href = eb === 'DG' ? '/wohnungen#dachgeschoss' : '/wohnungen?geschoss=' + encodeURIComponent(eb) + '#finder';
    });
  });

  /* Satzsuche */
  var satz = $('#satz');
  if (satz) {
    var ss = { zimmer: 2, zustand: 'u' };
    var zeichneSatz = function () {
      $$('[data-satz-zimmer]', satz).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-satz-zimmer') === ss.zimmer)); });
      $$('[data-satz-zustand]', satz).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-satz-zustand') === ss.zustand)); });
      var l = verfuegbar(ss.zustand).filter(function (e) { return ss.zimmer === 3 ? e.zimmer >= 3 : e.zimmer === ss.zimmer; });
      $('#satz-ergebnis').innerHTML = l.length ? '<b>' + wohnungen(l.length) + '</b> ' + NAME[ss.zustand] + ', ' + ab(ss.zustand, l) : 'Derzeit keine passende Wohnung. Ändern Sie die Auswahl.';
      $('#satz-link').href = '/wohnungen?zimmer=' + ss.zimmer + '&zustand=' + ss.zustand + '#finder';
    };
    $$('[data-satz-zimmer]', satz).forEach(function (b) { b.addEventListener('click', function () { ss.zimmer = +b.getAttribute('data-satz-zimmer'); zeichneSatz(); }); });
    $$('[data-satz-zustand]', satz).forEach(function (b) { b.addEventListener('click', function () { ss.zustand = b.getAttribute('data-satz-zustand'); zeichneSatz(); }); });
    zeichneSatz();
  }

  /* Finder */
  var tb = $('#einheiten');
  var st = {
    zimmer: q.get('zimmer') ? +q.get('zimmer') : 'Alle',
    ebene: EBENEN.indexOf(q.get('geschoss')) > -1 ? q.get('geschoss') : 'Alle',
    sort: 'top', offen: null,
    zustand: S.zustand || (q.get('zustand') === 'u' || q.get('zustand') === 's' ? q.get('zustand') : 's')
  };
  if (st.zimmer !== 'Alle' && [1, 2, 3].indexOf(st.zimmer) < 0) st.zimmer = 'Alle';

  function wahl(gruppe, werte, key, label) {
    var box = $('[data-wahl="' + gruppe + '"]');
    if (!box) return;
    box.innerHTML = '';
    werte.forEach(function (w) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label ? label(w) : w;
      b.setAttribute('aria-pressed', String(st[key] === w));
      b.addEventListener('click', function () { st[key] = w; st.offen = null; zeichne(); adresse(); });
      box.appendChild(b);
    });
  }
  function adresse() {
    var p = new URLSearchParams(location.search);
    ['zimmer', 'geschoss', 'top'].forEach(function (k) { p.delete(k); });
    if (st.zimmer !== 'Alle') p.set('zimmer', st.zimmer);
    if (st.ebene !== 'Alle') p.set('geschoss', st.ebene);
    if (st.offen) p.set('top', st.offen);
    var s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }

  function reihe(e, weitere) {
    var aus = !weitere && !frei(e), offen = st.offen === e.top;
    var frag = document.createDocumentFragment();
    var tr = document.createElement('tr');
    tr.className = 'reihe' + (aus ? ' reihe--aus' : '');
    tr.tabIndex = 0;
    tr.setAttribute('data-ebene', e.ebene);
    tr.setAttribute('aria-expanded', String(offen));
    var marke = weitere ? '' : e.status === 'reserviert' ? '<span class="marke">Reserviert</span>' : e.status === 'muster' ? '<span class="marke marke--muster">Musterwohnung</span>' : '';
    var typ = weitere ? e.typ + ', ' : zi(e.zimmer) + ' Zi., ';
    var pu, ps;
    if (weitere) { pu = '<td class="r nur-gross" colspan="2"><span class="preis preis--leise">auf Anfrage</span></td>'; ps = ''; }
    else if (e.bestand) { pu = '<td class="r nur-gross" colspan="2"><span class="preis">' + (aus ? '-' : 'Preis auf Anfrage') + '</span></td>'; ps = ''; }
    else {
      pu = '<td class="r nur-gross"><span class="preis' + (S.zustand === 's' ? ' preis--leise' : '') + '">' + (aus ? '-' : e.u == null ? 'nur saniert' : preis(e.u)) + '</span></td>';
      ps = '<td class="r nur-gross"><span class="preis' + (S.zustand === 'u' ? ' preis--leise' : '') + '">' + (aus ? '-' : preis(e.s)) + '</span></td>';
    }
    var zp = function (v) { return '<span class="zp"><small>' + NAME[v] + '</small>' + preis(e[v]) + '</span>'; };
    var klein = weitere ? '<span class="zp">auf Anfrage</span>' : (e.bestand && !aus) ? '<span class="zp">Preis auf Anfrage</span>' : aus ? '<span class="zp">reserviert</span>' : (e.u != null ? zp('u') : '') + zp('s');
    tr.innerHTML =
      '<td><span class="top">Top ' + e.top + '</span><span class="neben nur-klein">' + e.ebene + ', ' + typ + qm(e.nfl) + '</span>' + marke + '</td>' +
      '<td class="nur-gross">' + e.ebene + '</td>' +
      '<td class="nur-gross">' + (weitere ? e.typ : zi(e.zimmer)) + '</td>' +
      '<td class="nur-gross">' + qm(e.nfl) + (e.frei.length ? '<span class="neben">' + e.frei.map(function (f) { return f[0]; }).join(', ') + '</span>' : '') + '</td>' +
      pu + ps +
      '<td class="r nur-klein">' + klein + '</td>' +
      '<td class="r"><span class="plus" aria-hidden="true"></span></td>';
    var schalte = function () { st.offen = offen ? null : e.top; zeichne(true); adresse(); };
    tr.addEventListener('click', schalte);
    tr.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); schalte(); } });
    tr.addEventListener('mouseenter', function () { heiss(e.ebene, true); });
    tr.addEventListener('mouseleave', function () { heiss(e.ebene, false); });
    frag.appendChild(tr);
    if (offen) frag.appendChild(weitere ? detailWeitere(e) : e.bestand ? detailBestand(e) : detail(e));
    return frag;
  }

  function detail(e) {
    var tr = document.createElement('tr');
    tr.className = 'detail';
    var hin = [];
    if (e.ohneBad) hin.push('Im Bestand ohne eigenes Bad und WC in der Wohnung.');
    if (e.status === 'muster') hin.push('Musterwohnung, nur saniert erhältlich.');
    if (e.status === 'reserviert') hin.push('Derzeit reserviert. Gerne merken wir Sie vor.');
    var z = e[st.zustand] == null ? 's' : st.zustand;
    var plan = e.plan
      ? '<button type="button" class="plan" data-plan aria-label="Grundriss Top ' + e.top + ' vergrößern"><img src="' + e.plan + '" alt="Verkaufsplan Top ' + e.top + ', ' + e.ebene + '" width="2000" height="1500" loading="lazy"><span class="plan__lupe">Grundriss vergrößern ' + PFEIL + '</span></button><p class="klein" style="margin-top:10px">Verkaufsplan im sanierten Zustand. Möblierung schematisch, maßgeblich ist der Kaufvertrag.</p>'
      : '<div class="plan plan--leer"><span>Verkaufsplan auf Anfrage</span></div>';
    var L = LEIST[z];
    tr.innerHTML = '<td colspan="8"><div class="detail__in">' +
      '<div class="detail__plan">' + plan + '</div>' +
      '<div class="detail__info">' +
        '<div class="zustand" role="group" aria-label="Zustand">' +
          '<button type="button" data-z="s" aria-pressed="' + (z === 's') + '">Saniert</button>' +
          '<button type="button" data-z="u" aria-pressed="' + (z === 'u') + '"' + (e.u == null ? ' disabled' : '') + '>Unsaniert</button>' +
        '</div>' +
        '<div><div class="zustand__preis">' + (frei(e) ? preis(e[z]) : 'Reserviert') + '</div><p class="zustand__text">' + L.text + '</p>' +
          '<ul class="zustand__liste">' + L.liste.map(function (x) { if (x === 'FENSTER') x = e.fensterTuer ? 'Fenster und Eingangstür bereits erneuert' : e.fensterBestand ? 'Fenster und Eingangstür im Bestand' : ''; return x ? '<li>' + pr(x) + '</li>' : ''; }).join('') + '</ul>' +
          (location.pathname !== L.href ? '<p class="zustand__mehr"><a href="' + L.href + '">Mehr zu ' + NAME[z] + '</a></p>' : '') + '</div>' +
        '<dl class="fakt"><dt>Nutzfläche</dt><dd>' + qm(e.nfl) + '</dd><dt>Zimmer</dt><dd>' + e.zimmer + '</dd><dt>Geschoss</dt><dd>' + e.ebene + '</dd><dt>Ausrichtung</dt><dd>' + e.richtung + '</dd><dt>Seite</dt><dd>' + e.lage + '</dd>' +
        (e.frei.length ? '<dt>Freifläche</dt><dd>' + e.frei.map(function (f) { return f[0] + ' ' + qm(f[1]); }).join(', ') + '</dd>' : '') + '</dl>' +
        (hin.length ? '<p class="hinweis">' + pr(hin.join(' ')) + '</p>' : '') +
        '<div class="detail__knoepfe"><button type="button" class="knopf knopf--voll" data-anfrage="' + z + '">' + (frei(e) ? 'Top ' + e.top + ' ' + NAME[z] + ' anfragen' : 'Vormerken lassen') + ' ' + PFEIL + '</button></div>' +
      '</div></div></td>';
    $$('[data-z]', tr).forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); if (b.disabled) return; st.zustand = b.getAttribute('data-z'); if (S.zustand) S.zustandDetail = st.zustand; zeichne(true); });
    });
    $$('[data-anfrage]', tr).forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); oeffneAnfrage(e, b.getAttribute('data-anfrage')); }); });
    $$('[data-plan]', tr).forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); oeffnePlan(e); }); });
    return tr;
  }

  function detailBestand(e) {
    var tr = document.createElement('tr');
    tr.className = 'detail';
    var hin = [];
    if (e.hinweis) hin.push(e.hinweis);
    if (e.ohneBad) hin.push('Im Bestand ohne eigenes Bad und WC in der Wohnung.');
    if (!frei(e)) hin.push('Derzeit reserviert. Gerne merken wir Sie vor.');
    tr.innerHTML = '<td colspan="8"><div class="detail__in"><div class="detail__plan"><div class="plan plan--leer"><span>Unterlagen auf Anfrage</span></div></div><div class="detail__info">' +
      '<div><div class="zustand__preis">' + (frei(e) ? 'Preis auf Anfrage' : 'Reserviert') + '</div><p class="zustand__text">Wohnung im Bestand. Kaufpreis und Unterlagen auf Anfrage.</p></div>' +
      '<dl class="fakt"><dt>Nutzfläche</dt><dd>' + qm(e.nfl) + '</dd><dt>Zimmer</dt><dd>' + zi(e.zimmer) + '</dd><dt>Geschoss</dt><dd>' + e.ebene + '</dd>' + (e.frei.length ? '<dt>Freifläche</dt><dd>' + e.frei.map(function (f) { return f[0] + ' ' + qm(f[1]); }).join(', ') + '</dd>' : '') + '</dl>' +
      (hin.length ? '<p class="hinweis">' + hin.join(' ') + '</p>' : '') +
      '<div class="detail__knoepfe"><button type="button" class="knopf knopf--voll" data-anfrage-frei>' + (frei(e) ? 'Top ' + e.top + ' anfragen' : 'Vormerken lassen') + ' ' + PFEIL + '</button></div></div></div></td>';
    $('[data-anfrage-frei]', tr).addEventListener('click', function (ev) {
      ev.stopPropagation();
      oeffneFrei('Top ' + e.top, 'Wohnung im Bestand, ' + e.ebene + ', ' + qm(e.nfl), 'Top ' + e.top, 'bestand');
    });
    return tr;
  }

  function detailWeitere(e) {
    var tr = document.createElement('tr');
    tr.className = 'detail';
    tr.innerHTML = '<td colspan="8"><div class="detail__in"><div class="detail__plan"><div class="plan plan--leer"><span>Unterlagen auf Anfrage</span></div></div><div class="detail__info">' +
      '<div><div class="zustand__preis">' + (e.hinweis ? e.typ : 'Vermietet') + '</div><p class="zustand__text">' + e.typ + ' im Bestand. Für Anleger, Kaufpreis und Unterlagen auf Anfrage.</p></div>' +
      (e.hinweis ? '<p class="hinweis">' + pr(e.hinweis) + '</p>' : '') + '<dl class="fakt"><dt>Nutzfläche</dt><dd>' + qm(e.nfl) + '</dd><dt>Geschoss</dt><dd>' + e.ebene + '</dd>' + (e.frei.length ? '<dt>Freifläche</dt><dd>' + e.frei.map(function (f) { return f[0] + ' ' + qm(f[1]); }).join(', ') + '</dd>' : '') + '</dl>' +
      '<div class="detail__knoepfe"><button type="button" class="knopf knopf--voll" data-anfrage-frei>Top ' + e.top + ' anfragen ' + PFEIL + '</button></div></div></div></td>';
    $('[data-anfrage-frei]', tr).addEventListener('click', function (ev) {
      ev.stopPropagation();
      oeffneFrei('Top ' + e.top + ', vermietet', e.typ + ', ' + e.ebene + ', ' + qm(e.nfl), 'Top ' + e.top, 'vermietet');
    });
    return tr;
  }

  function zeichne(nurListe) {
    if (!tb) return;
    if (!nurListe) {
      wahl('zimmer', ['Alle', 1, 2, 3], 'zimmer', function (w) { return w === 'Alle' ? 'Alle' : w === 3 ? '3 Zimmer' : w + (w === 1 ? ' Zimmer' : ' Zimmer'); });
      wahl('ebene', ['Alle'].concat(EBENEN), 'ebene');
      $('#sort').value = st.sort;
      $$('.haus__zone[data-ebene]', $('#finder')).forEach(function (z) { z.setAttribute('aria-pressed', String(z.getAttribute('data-ebene') === st.ebene)); });
    }
    var passt = function (e) {
      if (st.zimmer !== 'Alle' && (st.zimmer === 3 ? e.zimmer < 3 : Math.floor(e.zimmer) !== st.zimmer)) return false;
      if (st.ebene !== 'Alle' && e.ebene !== st.ebene) return false;
      return true;
    };
    var l = W.einheiten.filter(passt).slice().sort(function (a, b) {
      if (frei(a) !== frei(b)) return frei(a) ? -1 : 1;
      if (st.sort === 'flaeche') return a.nfl - b.nfl;
      if (st.sort === 'preis') return (a[st.zustand] == null ? 1e9 : a[st.zustand]) - (b[st.zustand] == null ? 1e9 : b[st.zustand]);
      return a.top - b.top;
    });
    tb.innerHTML = '';
    l.forEach(function (e) { tb.appendChild(reihe(e)); });
    var w = (S.vermietet && st.zimmer === 'Alle') ? (W.weitere || []).filter(function (e) { return st.ebene === 'Alle' || e.ebene === st.ebene; }) : [];
    if (w.length) {
      var k = document.createElement('tr');
      k.className = 'gruppe-kopf';
      k.innerHTML = '<td colspan="8"><b>Vermietete Einheiten</b>Für Anleger. Kaufpreise und Unterlagen auf Anfrage.</td>';
      tb.appendChild(k);
      w.forEach(function (e) { tb.appendChild(reihe(e, true)); });
    }
    $('#leer').hidden = (l.length + w.length) > 0;
    var vf = l.filter(frei).length;
    $('#zaehler').innerHTML = '<b>' + vf + '</b> ' + (vf === 1 ? 'Wohnung' : 'Wohnungen') + ' verfügbar' + (l.length > vf ? ', ' + (l.length - vf) + ' reserviert' : '');
  }
  if (tb) {
    $('#sort').addEventListener('change', function (ev) { st.sort = ev.target.value; zeichne(true); });
    $('#zuruecksetzen').addEventListener('click', function () { st.zimmer = 'Alle'; st.ebene = 'Alle'; st.sort = 'top'; st.offen = null; zeichne(); adresse(); });
    $$('#finder .haus__zone').forEach(function (z) {
      z.addEventListener('click', function () {
        var eb = z.getAttribute('data-ebene');
        if (eb === 'DG') { if ($('#dachgeschoss')) $('#dachgeschoss').scrollIntoView({ behavior: 'smooth' }); else location.href = '/wohnungen#dachgeschoss'; return; }
        st.ebene = st.ebene === eb ? 'Alle' : eb; st.offen = null; zeichne(); adresse();
        var r = $('.finder__liste').getBoundingClientRect();
        if (r.top < 0) window.scrollTo({ top: r.top + window.scrollY - 100, behavior: 'smooth' });
      });
    });
    var topParam = +q.get('top');
    if (topParam && W.einheiten.concat(W.weitere || []).some(function (e) { return e.top === topParam; })) st.offen = topParam;
    zeichne();
    if (st.offen) setTimeout(function () {
      var z = $('#einheiten .reihe[aria-expanded="true"]');
      if (z) window.scrollTo({ top: z.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    }, 450);
  }

  /* Fenster */
  var fenster = $('#fenster'), zuletzt = null, form = $('#anfrageform'), fe = form ? form.elements : null;
  function oeffne(modus) {
    zuletzt = document.activeElement;
    fenster.dataset.modus = modus;
    fenster.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { fenster.classList.add('offen'); }); });
    document.body.style.overflow = 'hidden';
    setTimeout(function () { var f = $(modus === 'anfrage' ? '#f-name' : '.fenster__zu', fenster); if (f) f.focus({ preventScroll: true }); }, 450);
  }
  function schliesse() {
    fenster.classList.remove('offen');
    document.body.style.overflow = '';
    setTimeout(function () { fenster.hidden = true; if (zuletzt) zuletzt.focus({ preventScroll: true }); }, 500);
  }
  if (fenster) {
    $$('[data-zu]', fenster).forEach(function (b) { b.addEventListener('click', schliesse); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !fenster.hidden) schliesse(); });
  }
  function oeffnePlan(e) {
    $('#fenster-titel').textContent = 'Top ' + e.top + ', ' + e.ebene;
    $('#fenster-fakten').textContent = qm(e.nfl) + ', ' + e.zimmer + ' Zimmer, ' + e.richtung;
    $('#fenster-plan').innerHTML = '<img src="' + e.plan + '" alt="Verkaufsplan Top ' + e.top + '">';
    $('#fenster-zur-anfrage').onclick = function () { oeffneAnfrage(e, st.zustand); };
    $('#fenster-zur-anfrage').hidden = !frei(e);
    $('#fenster-neben').hidden = true;
    oeffne('plan');
  }
  function formLeer() { $('#meldung').textContent = ''; form.hidden = false; $('#fenster-danke').hidden = true; }
  function oeffneAnfrage(e, v) {
    var n = e[v] == null ? 's' : v;
    $('#fenster-titel').textContent = 'Top ' + e.top + ', ' + NAME[n];
    $('#fenster-fakten').textContent = e.ebene + ', ' + qm(e.nfl) + ', ' + e.zimmer + ' Zimmer' + (frei(e) && e[n] != null && zeigePreise ? ', ' + euro(e[n]) : '');
    fe.top.value = 'Top ' + e.top; fe.variante.value = NAME[n];
    $('#fenster-neben').hidden = !(frei(e) && e[n] != null && zeigePreise);
    formLeer(); oeffne('anfrage');
  }
  function oeffneFrei(titel, fakten, top, variante) {
    $('#fenster-titel').textContent = titel;
    $('#fenster-fakten').textContent = fakten;
    fe.top.value = top; fe.variante.value = variante;
    $('#fenster-neben').hidden = true;
    formLeer(); oeffne('anfrage');
  }
  $$('[data-anfrage-thema]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      oeffneFrei(b.getAttribute('data-titel') || 'Anfrage', b.getAttribute('data-fakten') || '', b.getAttribute('data-anfrage-thema'), '-');
    });
  });
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var m = $('#meldung');
    if (!form.checkValidity()) { m.textContent = 'Bitte Name, E-Mail und Telefon ausfüllen und den Datenschutzhinweis bestätigen.'; return; }
    var daten = { seite: location.pathname, seiteUrl: location.origin + location.pathname, anzeige: root.dataset.anzeige || '', top: fe.top.value, variante: fe.variante.value, name: fe.name.value, email: fe.email.value, telefon: fe.telefon.value, nachricht: fe.nachricht.value, einwilligung: !!fe.datenschutz.checked, website: fe.website ? fe.website.value : '', herkunft: herkunft, einsendung: form.dataset.einsendung || (form.dataset.einsendung = einsendung()) };
    var ziel = form.getAttribute('data-endpoint');
    var knopf = form.querySelector('[type="submit"]');
    function perMail() {
      var betreff = 'Anfrage Das Wimmer' + (daten.top && daten.top !== '-' ? ', ' + daten.top : '') + (daten.variante && daten.variante !== '-' ? ', ' + daten.variante : '');
      var text = [daten.nachricht, '', 'Name: ' + daten.name, 'E-Mail: ' + daten.email, 'Telefon: ' + daten.telefon].join('\n');
      location.href = 'mailto:lara.jonas.ext@unio.at?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
      m.textContent = 'Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Anfrage. Bitte senden Sie die E-Mail ab.';
    }
    if (!ziel) { perMail(); return; }
    knopf.disabled = true; m.textContent = 'Wird gesendet …';
    fetch(ziel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (x) {
        knopf.disabled = false;
        if (x.j && x.j.ok) { m.textContent = ''; form.hidden = true; $('#fenster-danke').hidden = false; form.reset(); delete form.dataset.einsendung; return; }
        if (x.status === 503 && x.j && x.j.code === 'nicht_konfiguriert') { perMail(); return; }
        m.textContent = (x.j && x.j.fehler) || 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an lara.jonas.ext@unio.at.';
      })
      .catch(function () { knopf.disabled = false; m.textContent = 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an lara.jonas.ext@unio.at.'; });
  });

  /* Akkordeon und Register, jeweils exklusiv */
  [['.akk', '.akk__el', '.akk__k'], ['.register__liste', '.reg', '.reg__k']].forEach(function (c) {
    $$(c[0]).forEach(function (box) {
      $$(c[2], box).forEach(function (k) {
        k.addEventListener('click', function () {
          var el = k.parentNode, war = el.classList.contains('offen');
          $$(c[1], box).forEach(function (x) { x.classList.remove('offen'); x.querySelector(c[2]).setAttribute('aria-expanded', 'false'); });
          if (!war) { el.classList.add('offen'); k.setAttribute('aria-expanded', 'true'); }
        });
      });
    });
  });

  /* Einstieg mit wechselnden Bildern, Zaehler mit Fortschrittslinie */
  var bilder = $$('.held__bild img'), zaehler = $('.held__zaehler'), bi = 0, bt;
  function zeigeBild(i) {
    bilder.forEach(function (b, j) { b.classList.toggle('an', j === i); });
    var n = $('#held-nachweis'); if (n && bilder[i]) n.textContent = bilder[i].getAttribute('data-nachweis') || n.textContent;
    if (zaehler) {
      $('[data-bild-nr]', zaehler).textContent = String(i + 1).padStart(2, '0');
      zaehler.classList.remove('laeuft'); void zaehler.offsetWidth; zaehler.classList.add('laeuft');
    }
    bi = i;
  }
  if (bilder.length > 1) {
    var lauf = function () { clearInterval(bt); bt = setInterval(function () { zeigeBild((bi + 1) % bilder.length); }, 6500); };
    zeigeBild(0); lauf();
    if (zaehler) zaehler.addEventListener('click', function () { zeigeBild((bi + 1) % bilder.length); lauf(); });
  }

  /* Vorher und nachher, ziehbar */
  $$('.vergl').forEach(function (v) {
    var zieht = false;
    var setze = function (x) { var r = v.getBoundingClientRect(); var p = Math.min(98, Math.max(2, (x - r.left) / r.width * 100)); v.style.setProperty('--x', p + '%'); };
    v.addEventListener('pointerdown', function (ev) { zieht = true; v.setPointerCapture(ev.pointerId); setze(ev.clientX); });
    v.addEventListener('pointermove', function (ev) { if (zieht) setze(ev.clientX); });
    v.addEventListener('pointerup', function () { zieht = false; });
    v.addEventListener('pointercancel', function () { zieht = false; });
  });

  /* Stilwelten: Raum wechseln */
  $$('.stilwelt').forEach(function (sw) {
    var img = $('.stilwelt__bild img', sw);
    $$('.stilwelt__daumen button', sw).forEach(function (b) {
      b.addEventListener('click', function () {
        img.src = b.getAttribute('data-bild'); img.alt = b.getAttribute('data-alt');
        $$('.stilwelt__daumen button', sw).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  });

  /* Karte und Liste verknuepfen */
  $$('.ziel[data-p]').forEach(function (z) {
    var p = $('.karte__p[data-p="' + z.getAttribute('data-p') + '"]');
    if (!p) return;
    z.addEventListener('mouseenter', function () { p.classList.add('heiss'); z.classList.add('heiss'); });
    z.addEventListener('mouseleave', function () { p.classList.remove('heiss'); z.classList.remove('heiss'); });
  });

  /* Aufstieg (Landingpages) */
  var auf = $('#aufstieg');
  if (auf && S.stile) {
    var stil = auf.getAttribute('data-stil'), raum = 'ecke';
    var nach = $('.aufstieg__nach img', auf), vor = $('.aufstieg__vor img', auf);
    var setzeAuf = function () {
      nach.src = '/assets/lp/img/vis-' + raum + '-' + stil + '.jpg';
      vor.src = '/assets/lp/img/bestand-' + raum + '.jpg';
      $$('[data-stil-btn]', auf).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-stil-btn') === stil)); });
      $$('[data-raum-btn]', auf).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-raum-btn') === raum)); });
      $('#stilname', auf).textContent = S.stile[stil][0];
      $('#stiltext', auf).textContent = S.stile[stil][1];
    };
    $$('[data-stil-btn]', auf).forEach(function (b) { b.addEventListener('click', function () { stil = b.getAttribute('data-stil-btn'); setzeAuf(); }); });
    $$('[data-raum-btn]', auf).forEach(function (b) { b.addEventListener('click', function () { raum = b.getAttribute('data-raum-btn'); setzeAuf(); }); });
    setzeAuf();
  }

  $$('.aussage p').forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  });
  var woerter = $$('.aussage .w');
  $$('[data-zeilen]').forEach(function (h) {
    h.innerHTML = h.innerHTML.split('<br>').map(function (z) { return '<span class="zl"><span>' + z + '</span></span>'; }).join('');
  });

  /* Menue */
  var menue = $('#menue'), mk = $('.kopf__menue');
  function menueSetzen(auf) {
    menue.classList.toggle('offen', auf); root.classList.toggle('menue-offen', auf);
    mk.innerHTML = auf ? 'Schließen <svg class="kopf__x" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>' : 'Menü';
    mk.setAttribute('aria-expanded', String(auf));
    document.body.style.overflow = auf ? 'hidden' : '';
  }
  if (menue && mk) {
    mk.addEventListener('click', function () { menueSetzen(!menue.classList.contains('offen')); });
    $$('a', menue).forEach(function (l) { l.addEventListener('click', function () { menueSetzen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menue.classList.contains('offen')) { menueSetzen(false); mk.focus(); } });
  }

  /* Scroll: Kopf, Aufstieg, Aussage, Dock */
  var kopf = $('.kopf'), held = $('.held'), dock = $('#dock'), finder = $('#finder'), letztY = 0;
  function tick() {
    var y = window.scrollY, h = window.innerHeight;
    var grenze = held ? held.offsetHeight - 90 : 10;
    kopf.classList.toggle('fest', y > grenze);
    kopf.classList.toggle('weg', y > Math.max(grenze, 400) && y > letztY + 4 && !root.classList.contains('menue-offen'));
    if (y < letztY - 4 || y <= grenze) kopf.classList.remove('weg');
    letztY = y;
    var imAuf = false;
    if (auf) {
      var r = auf.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / (auf.offsetHeight - h)));
      var w = Math.min(1, Math.max(0, (p - .12) / .7));
      auf.style.setProperty('--w', (100 - w * 100).toFixed(2) + '%');
      auf.classList.toggle('halb', w > .5);
      imAuf = r.top < h * .5 && r.bottom > h * .5;
    }
    if (woerter.length) {
      var box = woerter[0].parentNode.getBoundingClientRect();
      var qq = Math.min(1, Math.max(0, (h * .85 - box.top) / (box.height + h * .35)));
      var n = Math.round(qq * woerter.length);
      woerter.forEach(function (el, i) { el.classList.toggle('an', i < n); });
    }
    if (dock) {
      var imFinder = false;
      if (finder) { var fr = finder.getBoundingClientRect(); imFinder = fr.top < h * .8 && fr.bottom > h * .2; }
      var fuss = $('.fuss').getBoundingClientRect().top < h;
      var abs = $('.abschluss'); if (abs) { var ar = abs.getBoundingClientRect(); if (ar.top < h && ar.bottom > 0) fuss = true; }
      dock.classList.toggle('zeigen', y > (held ? held.offsetHeight * .7 : 500) && !imFinder && !imAuf && !fuss);
    }
  }
  var laeuft = false;
  window.addEventListener('scroll', function () { if (!laeuft) { laeuft = true; requestAnimationFrame(function () { laeuft = false; tick(); }); } }, { passive: true });
  window.addEventListener('resize', tick);
  tick();

  /* Kennzahlen zaehlen hoch, Material-Collage schwebt in Schichten (nach Harmonie 17) */
  $$('[data-count]').forEach(function (el) {
    var ziel = +el.getAttribute('data-count'), fertig = false;
    if (!('IntersectionObserver' in window)) return;
    var io2 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || fertig) return; fertig = true; var t0 = performance.now();
      (function s(t) { var k = Math.min(1, (t - t0) / 1600); el.textContent = String(Math.round(ziel * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(s); })(t0);
    }, { threshold: .6 });
    el.textContent = '0'; io2.observe(el);
  });
  /* Collage wie am Zimmermannplatz: jedes Teil laeuft mit eigener Geschwindigkeit */
  var mixe = $$('[data-mix]');
  function mixLauf() {
    if (window.innerWidth <= 760) return;
    var h = window.innerHeight;
    mixe.forEach(function (m) {
      var r = m.getBoundingClientRect(); if (r.bottom < -200 || r.top > h + 200) return;
      var p = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
      $$('[data-speed]', m).forEach(function (el) { var s = +el.getAttribute('data-speed'); el.style.transform = 'translate3d(0,' + ((s - 1) * 160 * (1 - 2 * p)).toFixed(1) + 'px,0)'; });
    });
  }
  if (mixe.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { window.addEventListener('scroll', function () { requestAnimationFrame(mixLauf); }, { passive: true }); window.addEventListener('resize', mixLauf); mixLauf(); }

  $$('[data-matindex]').forEach(function (mi) {
    var ix = $$('.ix', mi), im = $$('.matindex__rahmen img', mi), nw = $('[data-nw-text]', mi);
    function zeige(i) {
      ix.forEach(function (x, k) { x.classList.toggle('an', k === i); });
      im.forEach(function (x, k) { if (k === i) x.setAttribute('data-an', ''); else x.removeAttribute('data-an'); });
      if (nw && im[i]) nw.textContent = im[i].getAttribute('data-nw');
    }
    ix.forEach(function (x, i) { x.addEventListener('mouseenter', function () { zeige(i); }); x.addEventListener('click', function () { zeige(i); }); });
    window.addEventListener('scroll', function () {
      var m = window.innerHeight * .5, b = -1;
      ix.forEach(function (x, i) { var r = x.getBoundingClientRect(); if (r.top < m && r.bottom > m) b = i; });
      if (b > -1) zeige(b);
    }, { passive: true });
  });

  /* Ausstattung: Aufklappen, je Spalte eines offen */
  $$('.aus__spalte').forEach(function (sp) {
    $$('.auf__k', sp).forEach(function (k) {
      k.addEventListener('click', function () {
        var el = k.parentNode, war = el.classList.contains('offen');
        $$('.auf', sp).forEach(function (x) { x.classList.remove('offen'); x.querySelector('.auf__k').setAttribute('aria-expanded', 'false'); });
        if (!war) { el.classList.add('offen'); k.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* Unternavigation: aktives Kapitel unterstreichen */
  var un = $('.unternav');
  if (un) {
    var unLinks = $$('a', un), unZiele = unLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var unTick = function () {
      var grenze = window.innerHeight * .35, akt = -1;
      unZiele.forEach(function (z, i) { if (z && z.getBoundingClientRect().top < grenze) akt = i; });
      unLinks.forEach(function (a, i) { a.classList.toggle('an', i === akt); });
    };
    window.addEventListener('scroll', function () { requestAnimationFrame(unTick); }, { passive: true }); unTick();
  }

  /* Bild-Stoerer: das Bild laeuft langsamer als die Seite */
  var stoerer = $$('[data-stoerer]');
  function stoererLauf() {
    var h = window.innerHeight;
    stoerer.forEach(function (s) {
      var r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return;
      var p = (r.top + r.height / 2 - h / 2) / h;
      s.querySelector('img').style.transform = 'translate3d(0,' + (p * -70).toFixed(1) + 'px,0)';
    });
  }
  if (stoerer.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { window.addEventListener('scroll', function () { requestAnimationFrame(stoererLauf); }, { passive: true }); stoererLauf(); }

  /* Bild-Reihe: Pfeile blaettern um ein Bild, Zaehler folgt dem Scrollen */
  $$('[data-reihe]').forEach(function (r) {
    var spur = $('.bildreihe__spur', r), fig = $$('.bildreihe__f', r), nr = $('[data-reihe-nr]', r), zur = $('[data-reihe-zurueck]', r), vor = $('[data-reihe-vor]', r);
    function aktuell() {
      var l = spur.scrollLeft, best = 0, d = 1e9;
      fig.forEach(function (f, i) { var x = Math.abs(f.offsetLeft - spur.offsetLeft - l); if (x < d) { d = x; best = i; } });
      return best;
    }
    function stand() {
      var i = aktuell(), ende = spur.scrollLeft + spur.clientWidth >= spur.scrollWidth - 4;
      if (ende) i = fig.length - 1;
      nr.textContent = String(i + 1).padStart(2, '0');
      zur.disabled = spur.scrollLeft <= 4; vor.disabled = ende;
    }
    var ziel = 0, ruhe;
    function gehe(s) { ziel = Math.max(0, Math.min(fig.length - 1, ziel + s)); spur.scrollTo({ left: fig[ziel].offsetLeft - spur.offsetLeft, behavior: 'smooth' }); }
    zur.addEventListener('click', function () { gehe(-1); });
    vor.addEventListener('click', function () { gehe(1); });
    spur.addEventListener('scroll', function () { requestAnimationFrame(stand); clearTimeout(ruhe); ruhe = setTimeout(function () { ziel = aktuell(); }, 160); }, { passive: true });
    spur.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); gehe(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); gehe(-1); } });
    window.addEventListener('resize', stand); stand();
  });

  /* Einblenden */
  var ziele = $$('[data-rv],[data-zeilen],.bild-in');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    ziele.forEach(function (el) { io.observe(el); });
  } else { ziele.forEach(function (el) { el.classList.add('in'); }); }
})();
