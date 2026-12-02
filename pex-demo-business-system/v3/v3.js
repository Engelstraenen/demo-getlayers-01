(function () {
  'use strict';
  var P = window.PEX, V = window.PEXV, f = P.fmt, e = f.esc;
  var show = 'after', last = '';
  var CH = [
    { id: 'start', title: 'Überblick', short: 'Überblick', small: 'Kennzahlen und die 5 Probleme' },
    { id: 'doppelt', short: 'Doppelte Eingabe', small: 'CRM → Auftrag → Rechnung', files: [] },
    { id: 'listen', short: 'Excel-Listen', small: 'eine Zahl statt drei', files: [0, 1] },
    { id: 'bestand', short: 'Lager vs. Bestellung', small: 'Reservierung und Einkauf', files: [1] },
    { id: 'urlaub', short: 'Urlaub vs. Schicht', small: 'Personal und Kapazität', files: [3, 4] },
    { id: 'mahnung', short: 'Vergessene Rechnung', small: 'offene Posten und Mahnstufe', files: [5] },
    { id: 'module', short: 'Alle Module', small: 'die komplette Datenbasis' }
  ];
  function prob(id) { return P.problems.filter(function (p) { return p.id === id; })[0]; }
  function cur() { var h = (location.hash || '#start').slice(1); return CH.some(function (c) { return c.id === h; }) ? h : 'start'; }
  function solved(id) {
    var s = P.s, o = P.find('offers', 'AN-2026-118'), ord = s.orders.filter(function (x) { return x.offer === 'AN-2026-118'; })[0];
    if (id === 'doppelt') return o.status !== 'offen';
    if (id === 'listen') return !!ord;
    if (id === 'bestand') return !!ord && s.purchases.filter(function (p) { return p.fuer === ord.id; }).every(function (p) { return p.status === 'eingegangen'; });
    if (id === 'urlaub') return P.find('vacations', 'U-14').status !== 'beantragt';
    if (id === 'mahnung') return P.kpi().unmahn === 0;
    return false;
  }
  function chapNav() {
    var c = cur(), n = 0;
    return '<p class="chap__t">Fünf typische Probleme</p>' + CH.map(function (x) {
      var isP = !!prob(x.id); if (isP) n++;
      var st = isP ? (solved(x.id) ? V.icon('check') : n) : x.id === 'start' ? V.icon('grid') : V.icon('table');
      return '<a href="#' + x.id + '"' + (x.id === c ? ' aria-current="page"' : '') + ' class="' + (isP && solved(x.id) ? 'solved' : '') + '"><span class="st">' + st + '</span><span>' + x.short + '<small>' + x.small + '</small></span></a>';
    }).join('');
  }
  function flowDocs() {
    var s = P.s, o = P.find('offers', 'AN-2026-118'), ord = s.orders.filter(function (x) { return x.offer === o.id; })[0];
    var inv = ord && s.invoices.filter(function (i) { return i.order === ord.id; })[0];
    function d(lbl, id, txt, on, k) { return '<div class="doc' + (on ? '' : ' doc--off') + (k ? V.fl(k) : '') + '"><b>' + lbl + '</b><span class="id">' + (id || 'noch nicht da') + '</span><div class="muted small">' + txt + '</div></div>'; }
    return '<div class="docs">' + d('Angebot (CRM)', o.id, e(P.kunde(o.kunde).name) + ', ' + o.items.length + ' Positionen', true, 'offer:' + o.id) +
      d('Auftrag (Warenwirtschaft)', ord && ord.id, ord ? 'gleiche ' + ord.items.length + ' Positionen, ' + P.orderStatus(ord) : 'entsteht beim Annehmen', !!ord, ord && 'order:' + ord.id) +
      d('Rechnung (Buchhaltung)', inv && inv.id, inv ? f.eur(P.brutto(inv.netto)) + ', fällig ' + f.date(inv.faellig) : 'entsteht bei Lieferung', !!inv, inv && 'inv:' + inv.id) + '</div>';
  }
  function tryBox(label, buttons) { return buttons ? '<div class="try"><span class="lbl">' + label + '</span>' + buttons + '</div>' : ''; }
  function ord118() { return P.s.orders.filter(function (x) { return x.offer === 'AN-2026-118'; })[0]; }
  function afterFor(id) {
    var s = P.s, o = P.find('offers', 'AN-2026-118'), ord = ord118(), h = '';
    if (id === 'doppelt') {
      var pos = ord && s.purchases.filter(function (p) { return p.fuer === ord.id && p.status === 'bestellt'; })[0];
      h = flowDocs() + tryBox('Jetzt ausprobieren', o.status === 'offen' ? V.btn('acceptOffer', o.id, V.icon('check') + '<span>Angebot AN-2026-118 annehmen</span>', 'btn--primary') : pos ? V.btn('receive', pos.id, V.icon('inbox') + '<span>Wareneingang ' + pos.id + ' buchen</span>', 'btn--primary') : ord && P.orderStatus(ord) === 'lieferbereit' ? V.btn('deliver', ord.id, V.icon('truck') + '<span>Auftrag ' + ord.id + ' liefern</span>', 'btn--primary') : '') +
        '<div class="sec"><h2>Positionen, einmal erfasst</h2>' + V.offers(function (x) { return x.id === 'AN-2026-118'; }) + '</div>';
    } else if (id === 'listen') {
      h = '<div class="sec"><h2>Ein Bestand für Vertrieb, Lager und Einkauf</h2>' + V.articles() + '</div>';
    } else if (id === 'bestand') {
      var po = ord && s.purchases.filter(function (p) { return p.fuer === ord.id; })[0];
      h = tryBox('Jetzt ausprobieren', o.status === 'offen' ? V.btn('acceptOffer', o.id, 'Angebot annehmen (30 Ventile, nur 22 frei)', 'btn--primary') : po && po.status === 'bestellt' ? V.btn('receive', po.id, V.icon('inbox') + '<span>Wareneingang ' + po.id + ' buchen</span>', 'btn--primary') : ord && P.orderStatus(ord) === 'lieferbereit' ? V.btn('deliver', ord.id, V.icon('truck') + '<span>Liefern und Rechnung erzeugen</span>', 'btn--primary') : '') +
        '<div class="sec"><h2>Aufträge mit Reservierung</h2>' + V.orders() + '</div><div class="sec"><h2>Bestellungen beim Lieferanten</h2>' + V.purchases() + '</div>';
    } else if (id === 'urlaub') {
      h = '<div class="sec"><h2>Urlaubsanträge mit Schichtprüfung</h2>' + V.vacations() + '</div><div class="sec"><h2>Schichtplan Lager KW ' + s.kw + '</h2>' + V.shifts() + '</div><div class="sec"><h2>Zeiterfassung</h2>' + V.employees() + '</div>';
    } else if (id === 'mahnung') {
      h = tryBox('Jetzt ausprobieren', P.kpi().unmahn ? V.btn('dunning', '', V.icon('receipt') + '<span>Mahnlauf starten</span>', 'btn--primary') : '') + '<div class="sec"><h2>Ausgangsrechnungen und offene Posten</h2>' + V.invoices() + '</div>';
    }
    return h;
  }
  function chapter(id) {
    var p = prob(id), c = CH.filter(function (x) { return x.id === id; })[0], idx = CH.indexOf(c);
    var files = (c.files || []).map(function (i) { return V.excelFile(P.excel.files[i]); }).join('');
    if (id === 'doppelt') files = '<figure class="xl"><figcaption class="xl__bar"><span class="xl__name">' + V.icon('file') + 'Angebot_Behrens.docx → Auftraege.xlsx → Buchhaltung</span></figcaption><table class="xl__grid"><thead><tr><th></th><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><th>1</th><td>Kugelhahn DN25</td><td>40</td><td>Word</td></tr><tr><th>2</th><td>Kugelhahn DN 25</td><td>40</td><td>Excel</td></tr><tr><th>3</th><td>Kugelhahn DN52</td><td>4</td><td class="xl__err">Tippfehler?</td></tr></tbody></table></figure>';
    var prev = CH[idx - 1], next = CH[idx + 1];
    return '<h1>' + p.title + '</h1><p class="lead">' + e(p.mit) + '</p>' +
      '<div class="seg" role="tablist" aria-label="Vergleich"><button type="button" role="tab" data-show="before" aria-selected="' + (show === 'before') + '">Vorher: Excel</button><button type="button" role="tab" data-show="after" aria-selected="' + (show === 'after') + '">Mit System</button></div>' +
      '<div class="split" data-show="' + show + '"><div class="before"><p class="side-h">' + V.icon('table') + 'Vorher: Excel-Chaos</p><p>' + e(p.vorher) + '</p>' + files + '</div><div class="after"><p class="side-h">' + V.icon('check') + 'Mit System, live</p>' + (last ? '<div class="result">' + last + '</div>' : '') + afterFor(id) + '</div></div>' +
      '<div class="next">' + (prev ? '<a class="btn" href="#' + prev.id + '">Zurück: ' + prev.short + '</a>' : '<span></span>') + (next ? '<a class="btn btn--primary" href="#' + next.id + '">Weiter: ' + next.short + V.icon('arrow') + '</a>' : '') + '</div>';
  }
  function start() {
    return '<h1>Fünf Probleme, die fast jede Firma kennt.</h1><p class="lead">So sieht ein verbundenes Business-System aus: CRM, Warenwirtschaft, Personal und Buchhaltung arbeiten auf einer Datenbasis. Wählen Sie ein Problem, vergleichen Sie „Vorher“ mit „Mit System“ und klicken Sie selbst.</p><div class="kpis">' + V.kpiHtml() + '</div><div class="grid-probs">' +
      P.problems.map(function (p, i) { return '<a class="gp" href="#' + p.id + '"><h2>' + (i + 1) + '. ' + p.title + '</h2><p>' + e(p.vorher) + '</p><p class="s ' + (solved(p.id) ? 'ok-t' : '') + '" style="color:' + (solved(p.id) ? 'var(--ok-fg)' : 'var(--accent)') + '">' + (solved(p.id) ? 'Im System gelöst' : 'Ansehen und ausprobieren') + '</p></a>'; }).join('') + '</div>';
  }
  function modules() {
    return '<h1>Alle Module, eine Datenbasis.</h1><p class="lead">Jede Tabelle unten liest aus denselben Daten. Was Sie in einem Kapitel klicken, sehen Sie hier sofort.</p><div class="kpis">' + V.kpiHtml() + '</div><div class="allmods">' +
      '<h2>CRM: Pipeline</h2><section>' + V.pipeline() + '</section><h2>CRM: Kunden</h2><section>' + V.customers() + '</section><h2>Aufträge</h2><section>' + V.orders() + '</section><h2>Lager</h2><section>' + V.articles() + '</section><h2>Einkauf</h2><section>' + V.purchases() + '</section><h2>Buchhaltung</h2><section>' + V.invoices() + '</section><h2>Personal</h2><section>' + V.shifts() + '<div style="height:12px"></div>' + V.employees() + '</section><h2>Verlauf</h2><section>' + V.log(20) + '</section></div>';
  }
  function render() {
    var id = cur();
    document.getElementById('chap').innerHTML = chapNav();
    document.getElementById('stage').innerHTML = id === 'start' ? start() : id === 'module' ? modules() : chapter(id);
  }
  window.addEventListener('pex:act', function (ev) {
    var d = ev.detail, s = P.s;
    if (d.act === 'acceptOffer' && d.res) { var po = s.purchases.filter(function (p) { return p.fuer === d.res.id; })[0]; last = '<strong>Angebot angenommen, ohne neu zu tippen:</strong><ul><li>Auftrag ' + d.res.id + ' mit denselben Positionen</li><li>Bestand reserviert</li>' + (po ? '<li>Fehlmenge erkannt: Bestellung ' + po.id + ' über ' + po.qty + ' Stk</li>' : '') + '</ul>'; }
    else if (d.act === 'receive') last = '<strong>Wareneingang gebucht.</strong> Der wartende Auftrag ist jetzt lieferbereit.';
    else if (d.act === 'deliver' && d.res) last = '<strong>Geliefert.</strong> Rechnung ' + d.res.id + ' über ' + f.eur(P.brutto(d.res.netto)) + ' steht als offener Posten in der Buchhaltung.';
    else if (d.act === 'dunning') last = '<strong>Mahnlauf fertig.</strong> ' + (d.res ? d.res + ' Mahnung(en) erzeugt, inklusive der vergessenen RE-2026-0871.' : 'Nichts Neues fällig.');
    else if (d.act === 'approveVacation') last = '<strong>Urlaub genehmigt.</strong> ' + (P.kpi().filled < P.kpi().slots ? 'Achtung, die Frühschicht ist jetzt unterbesetzt.' : 'Springer eingeplant, der Schichtplan ist voll besetzt.');
    else if (d.act === 'reset') last = '';
    else last = '';
    render();
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-show]'); if (t && t.tagName === 'BUTTON') { show = t.getAttribute('data-show'); render(); return; }
    var g = ev.target.closest('[data-go]'); if (g) { var m = { buchhaltung: 'mahnung', crm: 'doppelt', auftraege: 'bestand', lager: 'listen', personal: 'urlaub' }; location.hash = m[g.getAttribute('data-go')] || 'module'; }
  });
  window.addEventListener('hashchange', function () { last = ''; show = 'after'; render(); window.scrollTo(0, 0); });
  render();
})();
