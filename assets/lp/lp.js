/* Das Wimmer Landingpages: Finder mit Grundriss je Wohnung und zwei Preisen, Anfrage-Fenster aus dem Finder,
   Anzeigen-Varianten (?v=), Aufstieg vorher und nachher, Aussage mit Wort-Aufhellung, Akkordeon, Kopf und Dock. */
(function () {
  var W = window.WIMMER, LP = window.LP;
  if (!W || !LP) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var lokal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var zeigePreise = W.PREISE_LIVE || lokal;
  var NAME = { s: 'saniert', u: 'unsaniert' };
  var PFEIL = '<svg class="pfeil" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1 11L11 1M3 1h8v8"/></svg>';

  function euro(n) { return '€ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function qm(n) { return n.toFixed(2).replace('.', ',') + ' m²'; }
  function pr(t) { return t.replace(/\[prüfen\]/g, '<span class="pr">[prüfen]</span>'); }
  function preis(n) { return n == null ? 'nur saniert' : (zeigePreise ? euro(n) : 'auf Anfrage'); }
  function frei(e) { return e.status !== 'reserviert'; }
  function verfuegbar(v) { return W.einheiten.filter(function (e) { return frei(e) && e[v] != null; }); }
  function ab(v, liste) {
    var l = (liste || verfuegbar(v)).filter(function (e) { return e[v] != null; });
    if (!l.length) return '';
    return zeigePreise ? 'ab ' + euro(Math.min.apply(null, l.map(function (e) { return e[v]; }))) : 'Preise auf Anfrage';
  }

  /* Anzeigen-Variante */
  var vKey = new URLSearchParams(location.search).get('v');
  var V = (vKey && LP.varianten[vKey]) ? LP.varianten[vKey] : LP.varianten[LP.standard];
  root.dataset.anzeige = (vKey && LP.varianten[vKey]) ? vKey : LP.standard;
  if (V.zeilen) $('#h1').innerHTML = V.zeilen.map(function (z) { return '<span class="z"><span>' + z.replace('{ab}', ab(LP.variante)) + '</span></span>'; }).join('');
  $$('[data-ab]').forEach(function (el) { el.textContent = ab(el.getAttribute('data-ab')); });
  $$('[data-anzahl]').forEach(function (el) { el.textContent = verfuegbar(el.getAttribute('data-anzahl')).length; });
  $$('[data-schnell]').forEach(function (a) {
    var z = +a.getAttribute('data-schnell');
    var l = verfuegbar(LP.variante).filter(function (e) { return z === 0 ? true : z === 3 ? e.zimmer >= 3 : e.zimmer === z; });
    a.querySelector('small').textContent = l.length ? ab(LP.variante, l) + ', ' + l.length + (l.length === 1 ? ' Wohnung' : ' Wohnungen') : 'derzeit keine';
  });

  requestAnimationFrame(function () { root.classList.add('bereit'); });
  setTimeout(function () { root.classList.add('bereit'); }, 120);

  /* Finder */
  var st = { v: LP.variante, zimmer: 'Alle', ebene: 'Alle', sort: 'top', offen: null };
  if (V.preset) Object.keys(V.preset).forEach(function (k) { st[k] = V.preset[k]; });
  var tb = $('#einheiten');

  function seg(gruppe, werte, key, label) {
    var box = $('[data-seg="' + gruppe + '"]');
    box.innerHTML = '';
    werte.forEach(function (w) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label ? label(w) : w;
      b.setAttribute('aria-pressed', String(st[key] === w));
      b.addEventListener('click', function () { st[key] = w; st.offen = null; zeichne(); });
      box.appendChild(b);
    });
  }

  function reihe(e) {
    var aus = !frei(e), offen = st.offen === e.top;
    var frag = document.createDocumentFragment();
    var tr = document.createElement('tr');
    tr.className = 'reihe' + (aus ? ' reihe--aus' : '');
    tr.tabIndex = 0;
    tr.setAttribute('aria-expanded', String(offen));
    var statusTxt = e.status === 'reserviert' ? 'Reserviert' : e.status === 'muster' ? 'Musterwohnung' : 'Verfügbar';
    var mini = e.plan ? '<span class="mini-plan" style="background-image:url(' + e.plan + ')" aria-hidden="true"></span>' : '<span class="mini-plan mini-plan--leer" aria-hidden="true"></span>';
    tr.innerHTML =
      '<td class="zelle-plan">' + mini + '</td>' +
      '<td><span class="top">Top ' + e.top + '</span><span class="neben nur-klein">' + e.ebene + ', ' + e.zimmer + ' Zi., ' + qm(e.nfl) + '</span></td>' +
      '<td class="nur-gross">' + e.ebene + '</td>' +
      '<td class="nur-gross">' + e.zimmer + '</td>' +
      '<td class="nur-gross">' + qm(e.nfl) + '</td>' +
      '<td class="nur-gross nur-breit">' + (e.frei.length ? e.frei.map(function (f) { return f[0]; }).join(', ') : '-') + '</td>' +
      '<td class="r"><span class="preis">' + (aus ? '-' : preis(e[st.v])) + '</span></td>' +
      '<td class="nur-gross"><span class="status status--' + e.status + '">' + statusTxt + '</span></td>' +
      '<td class="r"><span class="plus" aria-hidden="true"></span></td>';
    var schalte = function () { st.offen = offen ? null : e.top; zeichne(true); };
    tr.addEventListener('click', schalte);
    tr.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); schalte(); } });
    frag.appendChild(tr);
    if (offen) frag.appendChild(detail(e));
    return frag;
  }

  function detail(e) {
    var tr = document.createElement('tr');
    tr.className = 'detail';
    var hin = [];
    if (e.zimmerHinweis) hin.push(e.zimmerHinweis);
    if (e.planHinweis) hin.push(e.planHinweis);
    if (e.ohneBad) hin.push('Im Bestand ohne eigenes Bad und WC in der Wohnung, laut Nutzwertgutachten.');
    if (e.status === 'muster') hin.push('Musterwohnung, nur saniert erhältlich.');
    if (e.status === 'reserviert') hin.push('Derzeit reserviert. Gerne merken wir Sie vor.');
    var plan = e.plan
      ? '<button type="button" class="plan" data-plan aria-label="Grundriss Top ' + e.top + ' vergrößern"><img src="' + e.plan + '" alt="Verkaufsplan Top ' + e.top + ', ' + e.ebene + '" width="2000" height="1500" loading="lazy"><span class="plan__lupe">Grundriss vergrößern ' + PFEIL + '</span></button><p class="plan__zeile">Verkaufsplan im sanierten Zustand. Möblierung schematisch, maßgeblich ist der Kaufvertrag.</p>'
      : '<div class="plan plan--leer"><span>Verkaufsplan folgt</span></div>';
    var vs = ['s', 'u'].map(function (v) {
      var name = v === 's' ? 'Saniert' : 'Unsaniert';
      if (e[v] == null) return '<div><span class="var__name">' + name + '</span><span class="var__preis">-</span><p class="var__text">Diese Wohnung gibt es nur saniert.</p></div>';
      var txt = v === 's' ? 'Schlüsselfertig nach Bau- und Ausstattungsbeschreibung.' : 'Übernahme im Bestand, den Ausbau planen Sie selbst.';
      return '<div' + (st.v === v ? ' data-aktiv' : '') + '><span class="var__name">' + name + '</span><span class="var__preis">' + preis(e[v]) + '</span><p class="var__text">' + txt + '</p>' +
        '<button type="button" class="textlink" data-anfrage="' + v + '">' + (frei(e) ? 'Top ' + e.top + ' ' + NAME[v] + ' anfragen' : 'Vormerken lassen') + ' ' + PFEIL + '</button></div>';
    }).join('');
    var diff = (e.u != null && zeigePreise) ? '<div class="differenz">Unterschied zwischen beiden Varianten: ' + euro(e.s - e.u) + '</div>' : '';
    tr.innerHTML = '<td colspan="9"><div class="detail__in">' +
      '<div class="detail__plan">' + plan + '</div>' +
      '<div class="detail__info">' +
        '<dl class="fakt"><dt>Nutzfläche</dt><dd>' + qm(e.nfl) + '</dd><dt>Zimmer</dt><dd>' + e.zimmer + '</dd><dt>Geschoss</dt><dd>' + e.ebene + '</dd><dt>Ausrichtung</dt><dd>' + e.richtung + '</dd><dt>Seite</dt><dd>' + e.lage + '</dd>' +
        (e.frei.length ? '<dt>Freifläche</dt><dd>' + e.frei.map(function (f) { return f[0] + ' ' + qm(f[1]); }).join(', ') + '</dd>' : '') + '</dl>' +
        (hin.length ? '<p class="hinweis">' + pr(hin.join(' ')) + '</p>' : '') +
        '<div class="var">' + vs + diff + '</div>' +
      '</div></div></td>';
    $$('[data-anfrage]', tr).forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); oeffneAnfrage(e, b.getAttribute('data-anfrage')); });
    });
    $$('[data-plan]', tr).forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); oeffnePlan(e); });
    });
    return tr;
  }

  function zeichne(nurListe) {
    if (!nurListe) {
      seg('v', ['s', 'u'], 'v', function (w) { return w === 's' ? 'Saniert' : 'Unsaniert'; });
      seg('zimmer', ['Alle', 1, 2, 3], 'zimmer', function (w) { return w === 'Alle' ? 'Alle' : String(w); });
      seg('ebene', ['Alle', 'EG', '1. OG', '2. OG', '3. OG'], 'ebene');
      $('#sort').value = st.sort;
      $('#preiskopf').textContent = 'Kaufpreis ' + NAME[st.v];
    }
    var l = W.einheiten.filter(function (e) {
      if (st.zimmer !== 'Alle' && (st.zimmer === 3 ? e.zimmer < 3 : e.zimmer !== st.zimmer)) return false;
      if (st.ebene !== 'Alle' && e.ebene !== st.ebene) return false;
      return true;
    }).slice().sort(function (a, b) {
      if (frei(a) !== frei(b)) return frei(a) ? -1 : 1;
      if (st.sort === 'flaeche') return a.nfl - b.nfl;
      if (st.sort === 'preis') return (a[st.v] == null ? 1e9 : a[st.v]) - (b[st.v] == null ? 1e9 : b[st.v]);
      return a.top - b.top;
    });
    tb.innerHTML = '';
    l.forEach(function (e) { tb.appendChild(reihe(e)); });
    $('#leer').hidden = l.length > 0;
    var vf = W.einheiten.filter(frei).length;
    $('#zaehler').innerHTML = '<b>' + vf + '</b> von ' + W.einheiten.length + ' Wohnungen verfügbar, ' + (W.einheiten.length - vf) + ' reserviert';
  }
  $('#sort').addEventListener('change', function (ev) { st.sort = ev.target.value; zeichne(true); });
  $('#zuruecksetzen').addEventListener('click', function () { st.zimmer = 'Alle'; st.ebene = 'Alle'; st.sort = 'top'; st.offen = null; zeichne(); });
  zeichne();

  /* ?top=7 aus dem Wohnungsfinder der Hauptseite: diese Wohnung geoeffnet zeigen */
  var topParam = +new URLSearchParams(location.search).get('top');
  if (topParam && W.einheiten.some(function (e) { return e.top === topParam; })) {
    st.offen = topParam; zeichne(true);
    setTimeout(function () {
      var z = $('#einheiten .reihe[aria-expanded="true"]');
      if (z) window.scrollTo({ top: z.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    }, 400);
  }

  $$('[data-schnell]').forEach(function (a) {
    a.addEventListener('click', function () { var z = +a.getAttribute('data-schnell'); st.zimmer = z || 'Alle'; st.ebene = 'Alle'; st.offen = null; zeichne(); });
  });

  /* Fenster: Grundriss im Vollbild und Anfrage */
  var fenster = $('#fenster'), zuletzt = null;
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
  $$('[data-zu]', fenster).forEach(function (b) { b.addEventListener('click', schliesse); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !fenster.hidden) schliesse(); });
  function oeffnePlan(e) {
    $('#fenster-titel').textContent = 'Top ' + e.top + ', ' + e.ebene;
    $('#fenster-fakten').textContent = qm(e.nfl) + ', ' + e.zimmer + ' Zimmer, ' + e.richtung;
    $('#fenster-plan').innerHTML = '<img src="' + e.plan + '" alt="Verkaufsplan Top ' + e.top + '">';
    $('#fenster-zur-anfrage').onclick = function () { oeffneAnfrage(e, st.v); };
    $('#fenster-zur-anfrage').hidden = !frei(e);
    oeffne('plan');
  }
  var form = $('#anfrageform'), fe = form.elements;
  function oeffneAnfrage(e, v) {
    var name = e[v] == null ? 's' : v;
    $('#fenster-titel').textContent = 'Top ' + e.top + ', ' + NAME[name];
    $('#fenster-fakten').textContent = e.ebene + ', ' + qm(e.nfl) + ', ' + e.zimmer + ' Zimmer' + (frei(e) && e[name] != null && zeigePreise ? ', ' + euro(e[name]) : '');
    fe.top.value = 'Top ' + e.top; fe.variante.value = NAME[name];
    $('#meldung').textContent = '';
    form.hidden = false; $('#fenster-danke').hidden = true;
    oeffne('anfrage');
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var m = $('#meldung');
    if (!form.checkValidity()) { m.textContent = 'Bitte Name, E-Mail und Telefon ausfüllen und den Datenschutzhinweis bestätigen.'; return; }
    var daten = { seite: location.pathname, anzeige: root.dataset.anzeige, top: fe.top.value, variante: fe.variante.value, name: fe.name.value, email: fe.email.value, telefon: fe.telefon.value, nachricht: fe.nachricht.value };
    var ziel = form.getAttribute('data-endpoint');
    if (!ziel) { m.innerHTML = 'Vorschau: Der Versand ist noch nicht angebunden <span class="pr">[prüfen]</span>. Erfasst würden ' + [daten.top, daten.variante, 'Anzeige ' + daten.anzeige].join(', ') + '.'; return; }
    fetch(ziel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) })
      .then(function (r) { if (!r.ok) throw 0; form.hidden = true; $('#fenster-danke').hidden = false; form.reset(); })
      .catch(function () { m.textContent = 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal.'; });
  });

  /* Akkordeon, exklusiv */
  $$('.akk').forEach(function (akk) {
    $$('.akk__k', akk).forEach(function (k) {
      k.addEventListener('click', function () {
        var el = k.parentNode, war = el.classList.contains('offen');
        $$('.akk__el', akk).forEach(function (x) { x.classList.remove('offen'); x.querySelector('.akk__k').setAttribute('aria-expanded', 'false'); });
        if (!war) { el.classList.add('offen'); k.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* Aufstieg: Bild, Stil, Raum */
  var auf = $('#aufstieg');
  if (auf) {
    var stil = auf.getAttribute('data-stil'), raum = 'ecke';
    var nach = $('.aufstieg__nach img', auf), vor = $('.aufstieg__vor img', auf);
    var setze = function () {
      nach.src = '/assets/lp/img/vis-' + raum + '-' + stil + '.jpg';
      vor.src = '/assets/lp/img/bestand-' + raum + '.jpg';
      $$('[data-stil-btn]', auf).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-stil-btn') === stil)); });
      $$('[data-raum-btn]', auf).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-raum-btn') === raum)); });
      $('#stilname', auf).textContent = LP.stile[stil][0];
      $('#stiltext', auf).textContent = LP.stile[stil][1];
    };
    $$('[data-stil-btn]', auf).forEach(function (b) { b.addEventListener('click', function () { stil = b.getAttribute('data-stil-btn'); setze(); }); });
    $$('[data-raum-btn]', auf).forEach(function (b) { b.addEventListener('click', function () { raum = b.getAttribute('data-raum-btn'); setze(); }); });
    setze();
  }

  $$('.aussage p').forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  });
  var woerter = $$('.aussage .w');
  $$('[data-zeilen]').forEach(function (h) {
    h.innerHTML = h.innerHTML.split('<br>').map(function (z) { return '<span class="zl"><span>' + z + '</span></span>'; }).join('');
  });

  /* Scroll: Kopf, Aufstieg, Aussage, Dock */
  var kopf = $('.kopf'), einstieg = $('#einstieg'), dock = $('#dock'), finder = $('#finder');
  function tick() {
    var y = window.scrollY, h = window.innerHeight;
    kopf.classList.toggle('fest', y > einstieg.offsetHeight - 90);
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
      var q = Math.min(1, Math.max(0, (h * .85 - box.top) / (box.height + h * .35)));
      var n = Math.round(q * woerter.length);
      woerter.forEach(function (el, i) { el.classList.toggle('an', i < n); });
    }
    var fr = finder.getBoundingClientRect();
    var imFinder = fr.top < h * .7 && fr.bottom > h * .3;
    dock.classList.toggle('zeigen', y > einstieg.offsetHeight * .7 && !imFinder && !imAuf);
  }
  var laeuft = false;
  window.addEventListener('scroll', function () { if (!laeuft) { laeuft = true; requestAnimationFrame(function () { laeuft = false; tick(); }); } }, { passive: true });
  window.addEventListener('resize', tick);
  tick();

  /* Einblenden, bei jedem Durchscrollen erneut */
  var ziele = $$('[data-rv],[data-zeilen],.bild-in');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); });
    }, { rootMargin: '0px 0px -10% 0px' });
    ziele.forEach(function (el) { io.observe(el); });
  } else { ziele.forEach(function (el) { el.classList.add('in'); }); }
})();
