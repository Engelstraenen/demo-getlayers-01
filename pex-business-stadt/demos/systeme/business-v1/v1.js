(function () {
  'use strict';
  var P = window.PEX, V = window.PEXV, f = P.fmt;
  var MODS = [
    { id: 'uebersicht', label: 'Übersicht', short: 'Übersicht', icon: 'grid', sub: 'Kennzahlen aus allen Räumen der Paketstadt, live berechnet.' },
    { id: 'finanzen', label: 'Finanzen', short: 'Finanzen', icon: 'euro', sub: 'Liquidität, offene Posten, GuV-Lite und DATEV-Export. Die Zahlen kommen aus Aufträgen, Personal und Eingangsrechnungen.', neu: 1 },
    { id: 'erechnung', label: 'E-Rechnung', short: 'E-Rechn.', icon: 'inbox', sub: 'Eingang prüfen und freigeben, Ausgang aus dem Auftrag erzeugen. Demo-Ablauf, keine Steuerberatung.', neu: 1 },
    { id: 'kalkulation', label: 'Kalkulation', short: 'Kalkul.', icon: 'spark', sub: 'Vor- und Nachkalkulation je Auftrag, Deckungsbeitrag, Preis- und Margenauswertung.', neu: 1 },
    { id: 'crm', label: 'CRM', short: 'CRM', icon: 'handshake', sub: 'Kunden, Angebote und Pipeline. Ein angenommenes Angebot wird sofort zum Auftrag.' },
    { id: 'auftraege', label: 'Aufträge', short: 'Aufträge', icon: 'file', sub: 'Aufträge reservieren Lagerbestand. Bei Lieferung entsteht die Rechnung.' },
    { id: 'lager', label: 'Lager & Einkauf', short: 'Lager', icon: 'box', sub: 'Ein Bestand für alle: frei, reserviert, bestellt. Wareneingang gibt wartende Aufträge frei.' },
    { id: 'personal', label: 'Personal', short: 'Personal', icon: 'users', sub: 'Schichtplan, Urlaub und Zeiterfassung greifen ineinander. Ist-Stunden fließen in die Nachkalkulation.' },
    { id: 'portal', label: 'Kundenportal', short: 'Portal', icon: 'link', sub: 'So sieht ein Großkunde sein Konto: Angebote, Lieferstatus, Rechnungen und E-Rechnung.' },
    { id: 'ausbau', label: 'Weitere Räume', short: 'Ausbau', icon: 'table', sub: 'Diese Räume sind als Teaser angelegt und docken an dieselbe Datenbasis an.', tz: 1 }
  ];
  var seenKalk = false, mode = 'system', xmlId = null, portalK = 'K-501';
  function cur() { var h = (location.hash || '#uebersicht').slice(1); return MODS.some(function (m) { return m.id === h; }) ? h : 'uebersicht'; }
  function navHtml(cls) {
    var k = P.kpi(), c = cur(), ein = P.s.einbox.filter(function (x) { return x.status === 'neu' || x.status === 'geprüft'; }).length;
    var counts = { finanzen: k.unmahn, personal: k.vconf, lager: k.ordersWait, erechnung: ein };
    return MODS.map(function (m, i) { return (cls !== 'tab' && i === 4 ? '<p class="nav-sep">Bestehende Module</p>' : '') + (cls !== 'tab' && i === 1 ? '<p class="nav-sep">Neu in der Stadt</p>' : '') + '<a class="' + cls + '" href="#' + m.id + '"' + (m.id === c ? ' aria-current="page"' : '') + '>' + V.icon(m.icon) + '<span>' + (cls === 'tab' ? m.short : m.label) + '</span>' + (cls !== 'tab' && counts[m.id] ? '<span class="cnt">' + counts[m.id] + '</span>' : '') + (cls !== 'tab' && m.tz ? '<span class="tz">Teaser</span>' : '') + '</a>'; }).join('');
  }
  function panel(title, body, hint) { return '<section class="panel"><h2>' + title + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</h2>' + body + '</section>'; }
  function probCards(ids, sys) {
    return '<div class="probs">' + P.problems.filter(function (p) { return !ids || ids.indexOf(p.id) >= 0; }).map(function (p) {
      return '<article class="prob' + (sys ? ' prob--sys' : '') + '"><h3>' + V.icon(sys ? 'check' : 'alert') + p.title + '</h3><p>' + f.esc(sys ? p.mit : p.vorher) + '</p>' + (sys ? '' : '<a class="btn btn--sm go" href="#' + p.modul.replace('buchhaltung', 'finanzen') + '" data-mode-go="system">So löst es das System' + V.icon('arrow') + '</a>') + '</article>';
    }).join('') + '</div>';
  }
  function o118() { return P.s.orders.filter(function (x) { return x.offer === 'AN-2026-118'; })[0]; }
  function tour() {
    var s = P.s, o = P.find('offers', 'AN-2026-118'), ord = o118();
    var po = ord && s.purchases.filter(function (p) { return p.fuer === ord.id; })[0];
    var inv = ord && s.invoices.filter(function (i) { return i.order === ord.id; })[0];
    var ei = P.find('einbox', 'EI-3051'), k = P.kpi(), u = P.find('vacations', 'U-14');
    var steps = [
      { done: o.status !== 'offen', t: 'Angebot AN-2026-118 annehmen', d: 'Möbelhaus Brandt, 60 Parkas mit Logo-Stick. Kam über den Telefonbot.', b: V.btn('acceptOffer', 'AN-2026-118', 'Annehmen', 'btn--primary btn--sm') },
      { done: !!po && po.status === 'eingegangen', t: 'Wareneingang buchen', d: po ? 'Bestellung ' + po.id + ' bei Nordtex wurde automatisch angelegt.' : 'Das System bestellt fehlende Parkas selbst nach.', b: po && po.status === 'bestellt' ? V.btn('receive', po.id, 'Wareneingang buchen', 'btn--primary btn--sm') : '' },
      { done: !!inv, t: 'Auftrag liefern', d: inv ? 'Rechnung ' + inv.id + ' steht als offener Posten in den Finanzen.' : 'Bucht den Bestand aus und erzeugt die Rechnung.', b: ord && P.orderStatus(ord) === 'lieferbereit' ? V.btn('deliver', ord.id, 'Liefern', 'btn--primary btn--sm') : '' },
      { done: !!(inv && inv.eout), t: 'E-Rechnung erzeugen', d: 'XRechnung-Vorschau aus denselben Positionen. Demo, nichts wird versendet.', b: inv && !inv.eout ? V.btn('eiOut', inv.id, 'E-Rechnung erzeugen', 'btn--primary btn--sm') : '' },
      { done: !!inv && seenKalk, t: 'Nachkalkulation ansehen', d: 'Ist-Stunden aus der Stempeluhr zeigen: Zielmarge gerissen.', b: inv ? '<a class="btn btn--primary btn--sm" href="#kalkulation">Kalkulation</a>' : '' },
      { done: ei.status === 'freigegeben', t: 'Eingangs-E-Rechnung prüfen und freigeben', d: 'Denimwerk Süd: Pflichtfelder prüfen, Wareneingang abgleichen, an Finanzen.', b: ei.status === 'neu' ? V.btn('eiCheck', 'EI-3051', 'Prüfen', 'btn--primary btn--sm') : ei.status === 'geprüft' ? V.btn('eiApprove', 'EI-3051', 'Freigeben', 'btn--primary btn--sm') : '' },
      { done: k.unmahn === 0, t: 'Mahnlauf starten', d: 'Findet vergessene Rechnungen und setzt die Mahnstufe.', b: k.unmahn ? V.btn('dunning', '', 'Mahnlauf', 'btn--primary btn--sm') : '' },
      { done: u.status !== 'beantragt', t: 'Urlaub von Mehmet Y. prüfen', d: 'Kollidiert mit der Frühschicht. Das System schlägt einen Springer vor.', b: u.status === 'beantragt' ? V.btn('approveVacation', 'U-14', 'Genehmigen + Springer', 'btn--primary btn--sm', '1') : '' }
    ];
    var now = -1; steps.some(function (x, i) { if (!x.done && x.b) { now = i; return true; } });
    return '<ol class="tour">' + steps.map(function (x, i) { return '<li class="' + (x.done ? 'done' : i === now ? 'now' : '') + '"><span class="n">' + (x.done ? V.icon('check') : i + 1) + '</span><span class="t"><strong>' + x.t + '</strong><span>' + f.esc(x.d) + '</span></span>' + (x.done ? '' : x.b) + '</li>'; }).join('') + '</ol>';
  }
  function chain() { return '<p class="chain"><b>Angebot</b>' + V.icon('arrow') + '<b>Lager</b>' + V.icon('arrow') + '<b>Rechnung</b>' + V.icon('arrow') + '<b>E-Rechnung</b>' + V.icon('arrow') + '<b>Finanzen</b>' + V.icon('arrow') + '<b>Kalkulation</b></p>'; }
  var EXCEL = { crm: ['Kunden_alt (2).xlsx'], auftraege: ['Lagerliste_final_v3.xlsx', 'Bestand_Vertrieb_NEU.xlsx'], lager: ['Lagerliste_final_v3.xlsx', 'Bestand_Vertrieb_NEU.xlsx'], personal: ['Urlaub_2026.xlsx', 'Schichtplan_KW_neu.xlsx'], finanzen: ['Rechnungen_offen.xlsx'], erechnung: ['Posteingang: 3 Anhänge'], kalkulation: ['Kalkulation_Brandt.xlsx'], portal: ['Kunden_alt (2).xlsx'], ausbau: null };
  var PROB = { crm: ['doppelt'], auftraege: ['doppelt', 'bestand'], lager: ['listen', 'bestand'], personal: ['urlaub'], finanzen: ['mahnung'], erechnung: ['erechnung'], kalkulation: ['marge'], portal: ['doppelt'] };
  function viewExcel(id) {
    var files = EXCEL[id] ? P.excel.files.filter(function (x) { return EXCEL[id].indexOf(x.name) >= 0; }) : P.excel.files;
    return '<div class="xl-note">' + V.icon('alert') + '<span>So sieht es ohne verbundenes System aus: jede Abteilung pflegt ihre eigene Datei, die Zahlen widersprechen sich, und niemand merkt es rechtzeitig.</span></div>' +
      panel('Die Dateien', '<div class="xl-wall">' + files.map(V.excelFile).join('') + '</div>') + panel('Was dabei schiefgeht', probCards(PROB[id] || null, false));
  }
  function roomLinks(keys) { return '<p class="roomlinks">' + keys.map(function (k) { return V.roomLink(k[0], k[1]); }).join('') + '</p>'; }
  function viewSystem(id) {
    var s = P.s, xml = xmlId ? V.xmlBox(xmlId) : '';
    if (id === 'uebersicht') {
      var F = P.fin();
      return '<div class="pitchwrap">' + V.pitch() + '<div class="swatches swatches--m" role="group" aria-label="Design anpassen"><span>Design ausprobieren:</span><button type="button" data-theme="blau" style="--sw:#0071e3" aria-label="Blau"></button><button type="button" data-theme="gruen" style="--sw:#1f7a4d" aria-label="Grün"></button><button type="button" data-theme="bordeaux" style="--sw:#8e2b3b" aria-label="Bordeaux"></button><button type="button" data-theme="hell" style="--sw:#f4f5f7" aria-label="Helle Seitenleiste"></button></div></div><div class="kpis">' + V.kpiHtml() + '</div>' +
        '<div class="grid2">' + panel('Probieren Sie den verkoppelten Ablauf', chain() + tour(), 'live') + '<div>' + panel('Finanzen auf einen Blick', '<div class="kpi-row kpi-row--2">' + V.finanzen().kpis + '</div><a class="btn btn--sm" href="#finanzen">Zum Finanz-Cockpit' + V.icon('arrow') + '</a>', 'neu') + panel('Typische Probleme, gelöst', probCards(['doppelt', 'erechnung', 'marge', 'bestand'], true)) + '</div></div>';
    }
    if (id === 'finanzen') { var FV = V.finanzen(); return xml + '<div class="kpi-row">' + FV.kpis + '</div><div class="grid2">' + panel('Zahlungsvorschau 30 / 60 / 90 Tage', FV.vorschau) + panel('GuV-Lite, laufender Monat', FV.guv + '<p style="margin:12px 0 0">' + V.datevButton() + '</p><p class="muted small">Übergabe an DATEV Unternehmen online bzw. die Steuerberatung. Demo, verbucht nichts.</p>', 'Beispieldaten') + '</div>' + panel('Offene Posten (Ausgangsrechnungen)', '<p style="margin:0 0 12px">' + V.btn('dunning', '', V.icon('receipt') + '<span>Mahnlauf starten</span>', 'btn--primary btn--sm') + '</p>' + V.invoices() + roomLinks([['shop', 'Aufträge im Shop-Raum zeigen']])) + panel('Verbindlichkeiten (Eingangsrechnungen)', FV.payables, 'Skonto im Blick'); }
    if (id === 'erechnung') return xml + panel('Eingang: E-Rechnungen heute', V.einbox() + V.eNote(), 'Prüfen → Abgleich → Freigabe') + panel('Ausgang: E-Rechnung aus dem Auftrag', V.invoices() + '<p class="muted small">„E-Rechnung erzeugen“ baut aus Auftrag und Rechnung eine XRechnung-Vorschau. Nichts wird versendet.</p>');
    if (id === 'kalkulation') { var ord = o118(), M = V.margen(); return panel('Vor- und Nachkalkulation', (ord ? V.kalk(ord.id) : V.kalk('AN-2026-118') + '<p class="muted small">Nach Annahme und Lieferung erscheint hier die Nachkalkulation mit Ist-Stunden aus der Stempeluhr.</p>') + roomLinks([['personal', 'Stunden im Personal ansehen'], ['lager', 'Material im Lager']])) + '<div class="grid2">' + panel('Preis-Auswertung: Was kostet der Rabatt?', V.preisSim(P.find('offers', 'AN-2026-118').rabatt || 18), 'zum Ausprobieren') + panel('Marge nach Kanal', M.kanal, 'Beispiel-Statistik') + '</div>' + panel('Rohertrag nach Artikel', M.artikel) + panel('Letzter Vergleich', V.kalk('AU-2026-305')); }
    if (id === 'crm') return panel('Angebote', s.offers.some(function (o) { return o.status === 'offen'; }) ? V.offers(function (o) { return o.status === 'offen'; }) : '<p class="empty">Alle Angebote sind bearbeitet. Mit „Zurücksetzen“ startet die Demo neu.</p>', 'Annehmen erzeugt den Auftrag') + panel('Pipeline', V.pipeline() + roomLinks([['bots', 'Herkunft: Telefonbot'], ['social', 'Social-Leads']])) + panel('Kunden', V.customers());
    if (id === 'auftraege') return panel('Aufträge', V.orders() + roomLinks([['shop', 'Shop-Bestellungen im Shop-Raum'], ['stadt', 'Paketreise in der 3D-Stadt']]), 'Liefern erzeugt die Rechnung') + panel('Angebote, erledigt', V.offers(function (o) { return o.status !== 'offen'; }));
    if (id === 'lager') return panel('Artikel und Bestand', V.articles() + roomLinks([['lager', 'Lager in der Paketstadt öffnen']]), 'frei = Bestand − reserviert') + panel('Bestellungen beim Lieferanten', V.purchases());
    if (id === 'personal') return panel('Urlaubsanträge', V.vacations(), 'mit Schichtprüfung') + panel('Schichtplan KW ' + s.kw, V.shifts()) + panel('Zeiterfassung', V.employees() + roomLinks([['personal', 'Ins Personalsystem (Stempeluhr, Lohn & DATEV)']]), 'Kommen / Gehen');
    if (id === 'portal') return xml + panel('Kundenportal-Ansicht', '<p style="margin:0 0 10px"><label class="muted small" for="pk">Als Kunde ansehen: </label><select id="pk" data-portal>' + s.customers.map(function (c) { return '<option value="' + c.id + '"' + (c.id === portalK ? ' selected' : '') + '>' + f.esc(c.name) + '</option>'; }).join('') + '</select></p>' + V.portal(portalK) + '<p class="muted small">Demo-Login ohne echte Anmeldung. Im echten System meldet sich jeder Kunde mit eigenem Zugang an und sieht nur seine Daten.</p>', 'Kunden können rein');
    if (id === 'ausbau') return panel('Räume 4 bis 8, als Teaser angelegt', '<div class="teasers">' + V.TEASER.map(function (t) { return V.teaser(t.id); }).join('') + '</div>', 'Reihenfolge nach Verkaufswirkung') + panel('Schon verkoppelt', roomLinks([['stadt'], ['lager'], ['shop'], ['personal'], ['bots'], ['social']]));
    return '';
  }
  function render() {
    var id = cur(); if (id === 'kalkulation' && o118() && P.s.invoices.some(function (i) { return i.order === o118().id; })) seenKalk = true;
    var m, m = MODS.filter(function (x) { return x.id === id; })[0];
    document.getElementById('nav').innerHTML = navHtml('nav-i');
    document.getElementById('tabbar').innerHTML = navHtml('tab');
    document.getElementById('rooms').innerHTML = ['stadt', 'lager', 'shop', 'personal', 'bots', 'social'].map(function (k) { return V.roomLink(k); }).join('');
    document.getElementById('title').textContent = m.label;
    document.getElementById('subtitle').textContent = mode === 'excel' ? 'Vorher: verteilte Excel-Listen statt einer gemeinsamen Datenbasis.' : m.sub;
    document.getElementById('view').innerHTML = mode === 'excel' ? viewExcel(id) : viewSystem(id);
    document.getElementById('feed').innerHTML = chain() + V.log(14);
    ['excel', 'system'].forEach(function (x) { document.getElementById('mode-' + x).setAttribute('aria-selected', String(mode === x)); });
    document.title = m.label + ' · Business-System Demo · PROJEKT EX';
    var cur2 = document.querySelector('.tabbar [aria-current]'); if (cur2 && cur2.scrollIntoView) cur2.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  var tt;
  function toast(html) { var t = document.getElementById('toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 6500); }
  window.addEventListener('pex:act', function (ev) {
    var d = ev.detail, s = P.s;
    if (d.act === 'acceptOffer' && d.res) {
      var po = s.purchases.filter(function (p) { return p.fuer === d.res.id; })[0];
      toast('<strong>Angebot angenommen. Das ist gerade passiert:</strong><ul><li>Auftrag ' + d.res.id + ' angelegt</li><li>Lagerbestand reserviert</li>' + (po ? '<li>Fehlmenge erkannt, Bestellung ' + po.id + ' angelegt</li>' : '<li>Alles vorrätig, Auftrag ist lieferbereit</li>') + '<li>Vorkalkulation steht</li></ul><div class="t-acts"><a class="btn btn--sm btn--primary" href="#lager">Lager ansehen</a><a class="btn btn--sm" href="#kalkulation">Kalkulation</a></div>');
    } else if (d.act === 'deliver' && d.res) {
      toast('<strong>Geliefert.</strong><ul><li>Bestand ausgebucht</li><li>Rechnung ' + d.res.id + ': ' + f.eur(P.brutto(d.res.netto)) + '</li><li>Offener Posten in den Finanzen, GuV aktualisiert</li><li>Nachkalkulation mit Ist-Stunden</li></ul><div class="t-acts"><a class="btn btn--sm btn--primary" href="#finanzen">Finanzen</a><a class="btn btn--sm" href="#kalkulation">Nachkalkulation</a></div>');
    } else if (d.act === 'receive') { toast('<strong>Wareneingang gebucht.</strong> Wartende Aufträge wurden automatisch bedient.');
    } else if (d.act === 'eiOut' && d.res) { xmlId = d.res.id; render(); toast('<strong>E-Rechnung erzeugt.</strong> XRechnung-Vorschau steht oben. Demo, nicht versendet.');
    } else if (d.act === 'eiApprove' && d.res) { toast('<strong>Freigegeben.</strong> Verbindlichkeit ' + d.res.id + ' steht in den Finanzen, Skonto bis ' + f.date(d.res.skonto) + '.<div class="t-acts"><a class="btn btn--sm btn--primary" href="#finanzen">Finanzen</a></div>');
    } else if (d.act === 'dunning') { toast('<strong>Mahnlauf fertig.</strong> ' + (d.res ? d.res + ' Mahnung(en) erzeugt.' : 'Nichts Neues fällig.'));
    } else if (d.act === 'datev') { render(); toast('<strong>DATEV-Export (Beispiel) erzeugt.</strong> CSV-Datei heruntergeladen, nichts gebucht.');
    } else if (d.act === 'reset') { xmlId = null; toast('<strong>Demo zurückgesetzt.</strong> Alle Beispieldaten sind wieder im Ausgangszustand.'); }
  });
  window.addEventListener('pex:xml', function (ev) { xmlId = ev.detail.id; render(); if (xmlId) window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.addEventListener('change', function (ev) { if (ev.target.matches('[data-portal]')) { portalK = ev.target.value; render(); } });
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-theme]');
    if (t) { var th = t.getAttribute('data-theme'), map = { blau: ['#0071e3', '#0062c4'], gruen: ['#1f7a4d', '#18653f'], bordeaux: ['#8e2b3b', '#76222f'] }; document.body.classList.toggle('th-hell', th === 'hell'); if (map[th]) { document.documentElement.style.setProperty('--accent', map[th][0]); document.documentElement.style.setProperty('--accent-h', map[th][1]); } document.querySelectorAll('[data-theme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); return; }
    var m = ev.target.closest('[data-mode]'); if (m) { mode = m.getAttribute('data-mode'); render(); return; }
    var g = ev.target.closest('[data-go]'); if (g) { location.hash = g.getAttribute('data-go').replace('buchhaltung', 'finanzen'); return; }
    var mg = ev.target.closest('[data-mode-go]'); if (mg) { mode = 'system'; }
  });
  window.addEventListener('hashchange', function () { xmlId = null; render(); window.scrollTo(0, 0); });
  P.on(render); render();
})();
