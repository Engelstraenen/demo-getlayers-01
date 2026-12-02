(function () {
  'use strict';
  var P = window.PEX, V = window.PEXV, f = P.fmt;
  var MODS = [
    { id: 'uebersicht', label: 'Übersicht', short: 'Übersicht', icon: 'grid', sub: 'Kennzahlen aus allen Modulen, live berechnet.' },
    { id: 'crm', label: 'CRM', short: 'CRM', icon: 'handshake', sub: 'Kunden, Angebote und Pipeline. Ein angenommenes Angebot wird sofort zum Auftrag.' },
    { id: 'auftraege', label: 'Aufträge', short: 'Aufträge', icon: 'file', sub: 'Aufträge reservieren Lagerbestand. Bei Lieferung entsteht die Rechnung.' },
    { id: 'lager', label: 'Lager & Einkauf', short: 'Lager', icon: 'box', sub: 'Ein Bestand für alle: frei, reserviert, bestellt. Wareneingang gibt wartende Aufträge frei.' },
    { id: 'personal', label: 'Personal', short: 'Personal', icon: 'users', sub: 'Schichtplan, Urlaub und Zeiterfassung greifen ineinander.' },
    { id: 'buchhaltung', label: 'Buchhaltung', short: 'Buchhalt.', icon: 'receipt', sub: 'Offene Posten entstehen aus Lieferungen. Der Mahnlauf vergisst nichts.' }
  ];
  var mode = 'system';
  function cur() { var h = (location.hash || '#uebersicht').slice(1); return MODS.some(function (m) { return m.id === h; }) ? h : 'uebersicht'; }
  function navHtml(cls) {
    var k = P.kpi(), c = cur();
    var counts = { buchhaltung: k.unmahn, personal: k.vconf, lager: k.ordersWait };
    return MODS.map(function (m) { return '<a class="' + cls + '" href="#' + m.id + '"' + (m.id === c ? ' aria-current="page"' : '') + '>' + V.icon(m.icon) + '<span>' + (cls === 'tab' ? m.short : m.label) + '</span>' + (cls !== 'tab' && counts[m.id] ? '<span class="cnt">' + counts[m.id] + '</span>' : '') + '</a>'; }).join('');
  }
  function panel(title, body, hint) { return '<section class="panel"><h2>' + title + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</h2>' + body + '</section>'; }
  function probCards(ids, sys) {
    return '<div class="probs">' + P.problems.filter(function (p) { return !ids || ids.indexOf(p.id) >= 0; }).map(function (p) {
      return '<article class="prob' + (sys ? ' prob--sys' : '') + '"><h3>' + V.icon(sys ? 'check' : 'alert') + p.title + '</h3><p>' + f.esc(sys ? p.mit : p.vorher) + '</p>' + (sys ? '' : '<a class="btn btn--sm go" href="#' + p.modul + '" data-mode-go="system">So löst es das System' + V.icon('arrow') + '</a>') + '</article>';
    }).join('') + '</div>';
  }
  function tour() {
    var s = P.s, o = P.find('offers', 'AN-2026-118'), ord = s.orders.filter(function (x) { return x.offer === 'AN-2026-118'; })[0];
    var po = ord && s.purchases.filter(function (p) { return p.fuer === ord.id; })[0];
    var inv = ord && s.invoices.filter(function (i) { return i.order === ord.id; })[0];
    var k = P.kpi(), u = P.find('vacations', 'U-14');
    var steps = [
      { done: o.status !== 'offen', t: 'Angebot AN-2026-118 annehmen', d: 'Behrens Haustechnik, 3 Positionen. Achtung: Thermostatventile sind knapp.', b: V.btn('acceptOffer', 'AN-2026-118', 'Annehmen', 'btn--primary btn--sm') },
      { done: !!po && po.status === 'eingegangen', t: 'Wareneingang buchen', d: po ? 'Bestellung ' + po.id + ' wurde automatisch angelegt.' : 'Das System bestellt fehlende Ware selbst nach.', b: po && po.status === 'bestellt' ? V.btn('receive', po.id, 'Wareneingang buchen', 'btn--primary btn--sm') : '' },
      { done: !!inv, t: 'Auftrag liefern', d: inv ? 'Rechnung ' + inv.id + ' ist entstanden, ohne Abtippen.' : 'Die Lieferung bucht den Bestand aus und erzeugt die Rechnung.', b: ord && P.orderStatus(ord) === 'lieferbereit' ? V.btn('deliver', ord.id, 'Liefern', 'btn--primary btn--sm') : '' },
      { done: k.unmahn === 0, t: 'Mahnlauf starten', d: 'Findet vergessene Rechnungen und setzt die Mahnstufe.', b: k.unmahn ? V.btn('dunning', '', 'Mahnlauf', 'btn--primary btn--sm') : '' },
      { done: u.status !== 'beantragt', t: 'Urlaub von Tim Brauer prüfen', d: 'Kollidiert mit der Frühschicht. Das System schlägt einen Springer vor.', b: u.status === 'beantragt' ? V.btn('approveVacation', 'U-14', 'Genehmigen + Springer', 'btn--primary btn--sm', '1') : '' }
    ];
    var now = -1; steps.some(function (x, i) { if (!x.done && x.b) { now = i; return true; } });
    return '<ol class="tour">' + steps.map(function (x, i) { return '<li class="' + (x.done ? 'done' : i === now ? 'now' : '') + '"><span class="n">' + (x.done ? V.icon('check') : i + 1) + '</span><span class="t"><strong>' + x.t + '</strong><span>' + f.esc(x.d) + '</span></span>' + (x.done ? '' : x.b) + '</li>'; }).join('') + '</ol>';
  }
  function chain() { return '<p class="chain"><b>Angebot</b>' + V.icon('arrow') + '<b>Auftrag</b>' + V.icon('arrow') + '<b>Lager</b>' + V.icon('arrow') + '<b>Rechnung</b>' + V.icon('arrow') + '<b>Offener Posten</b></p>'; }

  var EXCEL = { uebersicht: null, crm: ['Kunden_alt (2).xlsx'], auftraege: ['Lagerliste_final_v3.xlsx', 'Bestand_Vertrieb_NEU.xlsx'], lager: ['Lagerliste_final_v3.xlsx', 'Bestand_Vertrieb_NEU.xlsx'], personal: ['Urlaub_2026.xlsx', 'Schichtplan_KW_neu.xlsx'], buchhaltung: ['Rechnungen_offen.xlsx'] };
  var PROB = { crm: ['doppelt'], auftraege: ['doppelt', 'bestand'], lager: ['listen', 'bestand'], personal: ['urlaub'], buchhaltung: ['mahnung'] };

  function viewExcel(id) {
    var files = EXCEL[id] ? P.excel.files.filter(function (x) { return EXCEL[id].indexOf(x.name) >= 0; }) : P.excel.files;
    return '<div class="xl-note">' + V.icon('alert') + '<span>So sieht es ohne verbundenes System aus: jede Abteilung pflegt ihre eigene Datei, die Zahlen widersprechen sich, und niemand merkt es rechtzeitig.</span></div>' +
      panel('Die Dateien', '<div class="xl-wall">' + files.map(V.excelFile).join('') + '</div>') +
      panel('Was dabei schiefgeht', probCards(id === 'uebersicht' ? null : PROB[id], false));
  }
  function viewSystem(id) {
    if (id === 'uebersicht') {
      return '<div class="kpis">' + V.kpiHtml() + '</div>' +
        '<div class="grid2">' + panel('Probieren Sie den verkoppelten Ablauf', chain() + tour(), 'live') + panel('Typische Probleme, gelöst', probCards(null, true)) + '</div>';
    }
    if (id === 'crm') return panel('Angebote', P.s.offers.some(function (o) { return o.status === 'offen'; }) ? V.offers(function (o) { return o.status === 'offen'; }) : '<p class="empty">Alle Angebote sind bearbeitet. Mit „Zurücksetzen“ startet die Demo neu.</p>', 'Annehmen erzeugt den Auftrag') + panel('Pipeline', V.pipeline()) + panel('Kunden', V.customers());
    if (id === 'auftraege') return panel('Aufträge', V.orders(), 'Liefern erzeugt die Rechnung') + panel('Angebote, erledigt', V.offers(function (o) { return o.status !== 'offen'; }));
    if (id === 'lager') return panel('Artikel und Bestand', V.articles(), 'frei = Bestand − reserviert') + panel('Bestellungen beim Lieferanten', V.purchases());
    if (id === 'personal') return panel('Urlaubsanträge', V.vacations(), 'mit Schichtprüfung') + panel('Schichtplan KW ' + P.s.kw, V.shifts()) + panel('Zeiterfassung', V.employees(), 'Kommen / Gehen');
    if (id === 'buchhaltung') return panel('Ausgangsrechnungen und offene Posten', '<p style="margin:0 0 12px">' + V.btn('dunning', '', V.icon('receipt') + '<span>Mahnlauf starten</span>', 'btn--primary btn--sm') + '</p>' + V.invoices());
    return '';
  }
  function render() {
    var id = cur(), m = MODS.filter(function (x) { return x.id === id; })[0];
    document.getElementById('nav').innerHTML = navHtml('nav-i');
    document.getElementById('tabbar').innerHTML = navHtml('tab');
    document.getElementById('title').textContent = m.label;
    document.getElementById('subtitle').textContent = mode === 'excel' ? 'Vorher: verteilte Excel-Listen statt einer gemeinsamen Datenbasis.' : m.sub;
    document.getElementById('view').innerHTML = mode === 'excel' ? viewExcel(id) : viewSystem(id);
    document.getElementById('feed').innerHTML = chain() + V.log(14);
    ['excel', 'system'].forEach(function (x) { document.getElementById('mode-' + x).setAttribute('aria-selected', String(mode === x)); });
    document.title = m.label + ' · Business-System Demo · PROJEKT EX';
  }
  var tt;
  function toast(html) { var t = document.getElementById('toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 6500); }
  window.addEventListener('pex:act', function (ev) {
    var d = ev.detail, s = P.s;
    if (d.act === 'acceptOffer' && d.res) {
      var po = s.purchases.filter(function (p) { return p.fuer === d.res.id; })[0];
      toast('<strong>Angebot angenommen. Das ist gerade passiert:</strong><ul><li>Auftrag ' + d.res.id + ' angelegt</li><li>Lagerbestand reserviert</li>' + (po ? '<li>Fehlmenge erkannt, Bestellung ' + po.id + ' angelegt</li>' : '<li>Alles vorrätig, Auftrag ist lieferbereit</li>') + '</ul><div class="t-acts"><a class="btn btn--sm btn--primary" href="#lager">Lager ansehen</a><a class="btn btn--sm" href="#auftraege">Auftrag ansehen</a></div>');
    } else if (d.act === 'deliver' && d.res) {
      toast('<strong>Geliefert.</strong><ul><li>Bestand ausgebucht</li><li>Rechnung ' + d.res.id + ' erstellt: ' + f.eur(P.brutto(d.res.netto)) + '</li><li>Offener Posten fällig am ' + f.date(d.res.faellig) + '</li></ul><div class="t-acts"><a class="btn btn--sm btn--primary" href="#buchhaltung">Zur Buchhaltung</a></div>');
    } else if (d.act === 'receive') {
      toast('<strong>Wareneingang gebucht.</strong> Wartende Aufträge wurden automatisch bedient.<div class="t-acts"><a class="btn btn--sm btn--primary" href="#auftraege">Aufträge ansehen</a></div>');
    } else if (d.act === 'dunning') {
      toast('<strong>Mahnlauf fertig.</strong> ' + (d.res ? d.res + ' Mahnung(en) erzeugt.' : 'Nichts Neues fällig.'));
    } else if (d.act === 'reset') { toast('<strong>Demo zurückgesetzt.</strong> Alle Beispieldaten sind wieder im Ausgangszustand.'); }
  });
  document.addEventListener('click', function (ev) {
    var m = ev.target.closest('[data-mode]'); if (m) { mode = m.getAttribute('data-mode'); render(); return; }
    var g = ev.target.closest('[data-go]'); if (g) { location.hash = g.getAttribute('data-go'); return; }
    var mg = ev.target.closest('[data-mode-go]'); if (mg) { mode = 'system'; }
  });
  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
  P.on(render); render();
})();
