/* PROJEKT EX – Demo Business-System. Gemeinsame Daten + Logik (nur im Browser, localStorage).
   Alle Firmen, Personen und Zahlen sind erfundene Beispieldaten. */
(function () {
  'use strict';
  var KEY = window.PEX_KEY || 'pex-demo-business-v2';
  var DAY = 86400000;

  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function nextMonday() { var t = today(); var wd = (t.getDay() + 6) % 7; return addDays(t, 7 - wd); }
  function kw(d) { var x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var n = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - n); var y = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)); return Math.ceil(((x - y) / DAY + 1) / 7); }

  function seed() {
    var t = today(), mo = nextMonday();
    var week = [0, 1, 2, 3, 4].map(function (i) { return iso(addDays(mo, i)); });
    var employees = [
      { id: 'ma02', name: 'Mehmet Y.', dept: 'Lager', role: 'Kommissionierer', soll: 40 },
      { id: 'ma03', name: 'Lena B.', dept: 'Lager', role: 'Kommissioniererin', soll: 40 },
      { id: 'ma04', name: 'Jonas S.', dept: 'Lager', role: 'Fachkraft Lagerlogistik', soll: 40 },
      { id: 'ma05', name: 'Aleksandra N.', dept: 'Lager', role: 'Lagermitarbeiterin', soll: 40 },
      { id: 'ma10', name: 'Niklas H.', dept: 'Lager', role: 'Springer / Aushilfe', soll: 30 },
      { id: 'ma01', name: 'Franziska H.', dept: 'Lager', role: 'Schichtleitung Lager', soll: 40 },
      { id: 'ma14', name: 'Daniel S.', dept: 'Einkauf', role: 'Einkauf & Disposition', soll: 40 },
      { id: 'ma11', name: 'Sophie W.', dept: 'Kundenservice', role: 'Kundenservice', soll: 32 },
      { id: 'ma09', name: 'Marie F.', dept: 'Versand', role: 'Versandkoordination', soll: 40 },
      { id: 'ma17', name: 'Markus B.', dept: 'Geschäftsführung', role: 'Geschäftsführung', soll: 40 }
    ];
    var shifts = {};
    week.forEach(function (d) { shifts[d] = { 'Früh': ['ma02', 'ma03'], 'Spät': ['ma04', 'ma05'] }; });
    var hrs = { ma02: 33.5, ma03: 31.0, ma04: 36.0, ma05: 34.5, ma10: 18.0, ma01: 38.5, ma14: 35.5, ma11: 25.0, ma09: 37.0, ma17: 44.5 };
    return {
      v: 2,
      firma: 'Paketstadt',
      created: iso(t),
      week: week,
      kw: kw(mo),
      articles: [
        { sku: 'JK-001', name: 'Parka Nordwind', unit: 'Stk', lager: 'A', grp: 'jacken', bestand: 64, reserviert: 12, min: 40, vk: 89.0, ek: 41.0 },
        { sku: 'JK-002', name: 'Bikerjacke Asphalt', unit: 'Stk', lager: 'A', grp: 'jacken', bestand: 82, reserviert: 0, min: 30, vk: 149.0, ek: 72.0 },
        { sku: 'JK-005', name: 'Daunenjacke Glut', unit: 'Stk', lager: 'A', grp: 'jacken', bestand: 0, reserviert: 0, min: 20, vk: 139.0, ek: 66.0 },
        { sku: 'JK-007', name: 'Regenjacke Senf', unit: 'Stk', lager: 'A', grp: 'jacken', bestand: 45, reserviert: 0, min: 20, vk: 79.0, ek: 33.0 },
        { sku: 'HO-001', name: 'Chino Sand', unit: 'Stk', lager: 'B', grp: 'hosen', bestand: 120, reserviert: 10, min: 60, vk: 59.0, ek: 24.0 },
        { sku: 'HO-002', name: 'Jeans Klassik', unit: 'Stk', lager: 'B', grp: 'hosen', bestand: 140, reserviert: 0, min: 60, vk: 69.0, ek: 27.0 },
        { sku: 'SH-001', name: 'Chelsea Boot', unit: 'Paar', lager: 'C', grp: 'schuhe', bestand: 34, reserviert: 6, min: 30, vk: 129.0, ek: 58.0 },
        { sku: 'SH-002', name: 'Loafer Bordeaux', unit: 'Paar', lager: 'C', grp: 'schuhe', bestand: 22, reserviert: 0, min: 15, vk: 119.0, ek: 52.0 }
      ],
      customers: [
        { id: 'K-501', name: 'Möbelhaus Brandt', city: 'Talheim', contact: 'Petra Brandt', mail: 'einkauf@brandt.example', kanal: 'B2B' },
        { id: 'K-502', name: 'Boutique Lindenhof', city: 'Mühlbach', contact: 'Oliver Lind', mail: 'info@lindenhof.example', kanal: 'B2B' },
        { id: 'K-503', name: 'Modehaus Elster', city: 'Neuweiler', contact: 'Can Elster', mail: 'buero@elster.example', kanal: 'B2B' },
        { id: 'K-504', name: 'Hotel Seeblick', city: 'Mühlbach', contact: 'Sabine Kehr', mail: 'service@seeblick.example', kanal: 'B2B' },
        { id: 'K-505', name: 'Outdoor-Laden Bergwerk', city: 'Birkenau', contact: 'Thomas Voss', mail: 'voss@bergwerk.example', kanal: 'B2B' },
        { id: 'K-506', name: 'Concept Store Kranich', city: 'Talheim', contact: 'Mira Ahrens', mail: 'kontakt@kranich.example', kanal: 'B2B' }
      ],
      offers: [
        { id: 'AN-2026-118', kunde: 'K-501', stage: 'Angebot', status: 'offen', datum: iso(addDays(t, -3)), quelle: 'Telefonbot', rabatt: 18, items: [{ sku: 'JK-001', qty: 60 }, { sku: 'HO-001', qty: 30 }, { sku: 'SH-001', qty: 10 }], veredelung: 60 },
        { id: 'AN-2026-124', kunde: 'K-503', stage: 'Angebot', status: 'offen', datum: iso(addDays(t, -1)), quelle: 'Social-Lead', items: [{ sku: 'JK-002', qty: 8 }, { sku: 'SH-002', qty: 6 }, { sku: 'HO-002', qty: 12 }], veredelung: 0 },
        { id: 'AN-2026-121', kunde: 'K-502', stage: 'Verhandlung', status: 'offen', datum: iso(addDays(t, -6)), quelle: 'Außendienst', items: [{ sku: 'JK-007', qty: 20 }, { sku: 'HO-002', qty: 25 }], veredelung: 0 },
        { id: 'AN-2026-126', kunde: 'K-505', stage: 'Anfrage', status: 'offen', datum: iso(t), quelle: 'Website-Chat', items: [{ sku: 'JK-005', qty: 10 }, { sku: 'JK-007', qty: 10 }], veredelung: 0 },
        { id: 'AN-2026-109', kunde: 'K-504', stage: 'Gewonnen', status: 'angenommen', datum: iso(addDays(t, -9)), quelle: 'Bestandskunde', items: [{ sku: 'JK-001', qty: 12 }, { sku: 'HO-001', qty: 10 }, { sku: 'SH-001', qty: 6 }], veredelung: 12 }
      ],
      orders: [
        { id: 'AU-2026-311', offer: 'AN-2026-109', kunde: 'K-504', datum: iso(addDays(t, -8)), status: 'lieferbereit', items: [{ sku: 'JK-001', qty: 12, res: 12 }, { sku: 'HO-001', qty: 10, res: 10 }, { sku: 'SH-001', qty: 6, res: 6 }], veredelung: 12 },
        { id: 'AU-2026-305', offer: 'AN-2026-101', kunde: 'K-506', datum: iso(addDays(t, -30)), status: 'geliefert', items: [{ sku: 'JK-002', qty: 10, res: 10 }, { sku: 'SH-002', qty: 8, res: 8 }], veredelung: 0, istFaktor: 1.05 }
      ],
      purchases: [
        { id: 'BE-2026-077', sku: 'JK-005', qty: 40, lieferant: 'Nordtex Bekleidung', status: 'bestellt', eta: iso(addDays(t, -1)), fuer: null },
        { id: 'BE-2026-076', sku: 'HO-002', qty: 60, lieferant: 'Denimwerk Süd', status: 'eingegangen', eta: iso(addDays(t, -4)), fuer: null }
      ],
      invoices: [
        { id: 'RE-2026-0871', order: 'AU-2026-305', kunde: 'K-506', netto: 2442.0, datum: iso(addDays(t, -26)), faellig: iso(addDays(t, -12)), status: 'offen', mahn: 0 },
        { id: 'RE-2026-0866', order: 'AU-2026-298', kunde: 'K-505', netto: 1190.0, datum: iso(addDays(t, -49)), faellig: iso(addDays(t, -35)), status: 'offen', mahn: 1 },
        { id: 'RE-2026-0874', order: 'AU-2026-307', kunde: 'K-502', netto: 3707.0, datum: iso(addDays(t, -5)), faellig: iso(addDays(t, 9)), status: 'offen', mahn: 0 },
        { id: 'RE-2026-0860', order: 'AU-2026-290', kunde: 'K-501', netto: 1430.0, datum: iso(addDays(t, -40)), faellig: iso(addDays(t, -26)), status: 'bezahlt', mahn: 0 }
      ],
      fin: {
        bank: 48250.0, kasse: 1180.0,
        payables: [
          { id: 'ER-2026-0412', lieferant: 'Nordtex Bekleidung', netto: 4134.45, faellig: iso(addDays(t, 6)), skonto: iso(addDays(t, 1)), skontoPct: 2, status: 'offen', quelle: 'E-Rechnung' },
          { id: 'ER-2026-0409', lieferant: 'Paketdienst Rheinland', netto: 958.0, faellig: iso(addDays(t, 3)), skonto: null, skontoPct: 0, status: 'offen', quelle: 'E-Rechnung' },
          { id: 'ER-2026-0398', lieferant: 'Lagerhalle Süd Vermietung', netto: 3193.28, faellig: iso(addDays(t, 28)), skonto: null, skontoPct: 0, status: 'offen', quelle: 'Dauerauftrag' }
        ],
        guv: { erloese: 186400, wareneinsatz: 82100, personal: 41300, sonstige: 23900 },
        guvVormonat: { erloese: 171200, wareneinsatz: 77900, personal: 40800, sonstige: 24600 },
        lohnMonat: 41300
      },
      einbox: [
        { id: 'EI-3051', lieferant: 'Denimwerk Süd', format: 'XRechnung (UBL)', nr: 'DS-88412', datum: iso(addDays(t, -1)), netto: 1620.0, bestellung: 'BE-2026-076', status: 'neu', fehler: [] },
        { id: 'EI-3052', lieferant: 'Schuhmanufaktur Weser', format: 'ZUGFeRD (PDF + XML)', nr: 'SW-2026-311', datum: iso(t), netto: 2088.0, bestellung: null, status: 'neu', fehler: ['Leistungsdatum fehlt (BT-72)', 'Keine Bestellnummer, kein Wareneingang zuordenbar'] },
        { id: 'EI-3053', lieferant: 'Lederwaren Harz', format: 'PDF ohne XML', nr: 'LH-1007', datum: iso(t), netto: 412.0, bestellung: null, status: 'neu', fehler: ['Kein strukturiertes Format: nur „sonstige Rechnung“, keine E-Rechnung'] }
      ],
      employees: employees,
      shifts: shifts,
      hours: hrs,
      present: {},
      vacations: [
        { id: 'U-14', emp: 'ma02', von: week[2], bis: week[3], status: 'beantragt' },
        { id: 'U-15', emp: 'ma11', von: week[0], bis: week[1], status: 'beantragt' }
      ],
      calc: { stundensatz: 38, minProStk: 3, minVeredelung: 6, fremdVeredelung: 2.5, gkPct: 12, zielDb: 30 },
      seq: { AU: 312, RE: 875, BE: 78 },
      log: [{ t: Date.now() - 3600e3, m: 'System', text: 'Beispieldaten geladen. Alles, was Sie klicken, bleibt nur in diesem Browser.' }],
      flash: []
    };
  }

  var S, subs = [];
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.v === 2) return s; } } catch (e) { }
    return seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function emit() { save(); subs.forEach(function (f) { try { f(S); } catch (e) { console.error(e); } }); setTimeout(function () { S.flash = []; }, 0); }
  function log(m, text) { S.log.unshift({ t: Date.now(), m: m, text: text }); if (S.log.length > 60) S.log.length = 60; }

  function art(sku) { for (var i = 0; i < S.articles.length; i++) if (S.articles[i].sku === sku) return S.articles[i]; return null; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function kunde(id) { return find(S.customers, id) || { name: id }; }
  function emp(id) { return find(S.employees, id) || { name: id }; }
  function frei(a) { return a.bestand - a.reserviert; }
  function offerValue(o) { return o.items.reduce(function (s, i) { var a = art(i.sku); return s + (a ? a.vk * i.qty : 0); }, 0) * (1 - (o.rabatt || 0) / 100); }
  function orderValue(o) { return o.items.reduce(function (s, i) { var a = art(i.sku); return s + (a ? a.vk * i.qty : 0); }, 0) * (1 - (o.rabatt || 0) / 100); }
  function brutto(n) { return Math.round(n * 119) / 100; }
  function overdueDays(inv) { return Math.round((today() - parse(inv.faellig)) / DAY); }
  function levelFor(days) { return days <= 0 ? 0 : days <= 14 ? 1 : days <= 28 ? 2 : 3; }
  function orderStatus(o) { if (o.status === 'geliefert') return 'geliefert'; return o.items.every(function (i) { return i.res >= i.qty; }) ? 'lieferbereit' : 'wartet auf Ware'; }
  function nid(p) { var n = S.seq[p]++; return p === 'RE' ? 'RE-2026-0' + n : p + '-2026-' + String(n).padStart(3, '0'); }

  var act = {
    acceptOffer: function (id) {
      var o = find(S.offers, id); if (!o || o.status !== 'offen') return null;
      o.status = 'angenommen'; o.stage = 'Gewonnen';
      var ord = { id: nid('AU'), offer: o.id, kunde: o.kunde, datum: iso(today()), status: '', items: [], veredelung: o.veredelung || 0, rabatt: o.rabatt || 0 };
      var flash = ['offer:' + o.id, 'order:' + ord.id];
      log('CRM', 'Angebot ' + o.id + ' (' + kunde(o.kunde).name + ') angenommen.');
      o.items.forEach(function (it) {
        var a = art(it.sku), r = Math.max(0, Math.min(it.qty, frei(a)));
        a.reserviert += r; flash.push('art:' + a.sku);
        ord.items.push({ sku: it.sku, qty: it.qty, res: r });
        if (r < it.qty) {
          var fehl = it.qty - r, menge = fehl + Math.max(0, a.min - (a.bestand - a.reserviert));
          var po = { id: nid('BE'), sku: a.sku, qty: menge, lieferant: { jacken: 'Nordtex Bekleidung', hosen: 'Denimwerk Süd', schuhe: 'Schuhmanufaktur Weser' }[a.grp] || 'Nordtex Bekleidung', status: 'bestellt', eta: iso(addDays(today(), 2)), fuer: ord.id };
          S.purchases.unshift(po); flash.push('po:' + po.id);
          log('Lager', 'Nur ' + r + ' von ' + it.qty + ' × ' + a.name + ' frei. Bestellung ' + po.id + ' über ' + menge + ' Stk automatisch angelegt.');
        }
      });
      ord.status = orderStatus(ord);
      S.orders.unshift(ord);
      log('Auftrag', 'Auftrag ' + ord.id + ' erzeugt, Bestand reserviert (' + ord.status + ').');
      S.flash = flash; emit(); return ord;
    },
    rejectOffer: function (id) { var o = find(S.offers, id); if (!o || o.status !== 'offen') return; o.status = 'verloren'; o.stage = 'Verloren'; log('CRM', 'Angebot ' + id + ' als verloren markiert.'); S.flash = ['offer:' + id]; emit(); },
    moveStage: function (id, stage) { var o = find(S.offers, id); if (!o || o.status !== 'offen') return; o.stage = stage; log('CRM', id + ' → Phase „' + stage + '“.'); S.flash = ['offer:' + id]; emit(); },
    receive: function (id) {
      var po = find(S.purchases, id); if (!po || po.status !== 'bestellt') return;
      po.status = 'eingegangen'; var a = art(po.sku); a.bestand += po.qty;
      var flash = ['po:' + id, 'art:' + a.sku];
      log('Lager', 'Wareneingang ' + id + ': ' + po.qty + ' × ' + a.name + ' gebucht.');
      S.orders.forEach(function (o) {
        if (o.status === 'geliefert') return;
        o.items.forEach(function (it) {
          if (it.sku !== po.sku || it.res >= it.qty) return;
          var r = Math.min(it.qty - it.res, frei(a)); if (r > 0) { it.res += r; a.reserviert += r; flash.push('order:' + o.id); }
        });
        var before = o.status; o.status = orderStatus(o);
        if (before !== o.status) log('Auftrag', 'Auftrag ' + o.id + ' ist jetzt ' + o.status + '.');
      });
      S.flash = flash; emit();
    },
    deliver: function (id) {
      var o = find(S.orders, id); if (!o || orderStatus(o) !== 'lieferbereit') return null;
      o.items.forEach(function (it) { var a = art(it.sku); a.bestand -= it.qty; a.reserviert -= it.qty; });
      o.status = 'geliefert'; o.istFaktor = o.istFaktor || (o.veredelung ? 1.22 : 1.06);
      var inv = { id: nid('RE'), order: o.id, kunde: o.kunde, netto: Math.round(orderValue(o) * 100) / 100, datum: iso(today()), faellig: iso(addDays(today(), 14)), status: 'offen', mahn: 0 };
      S.invoices.unshift(inv);
      var flash = ['order:' + o.id, 'inv:' + inv.id].concat(o.items.map(function (i) { return 'art:' + i.sku; }));
      log('Lager', 'Lieferschein zu ' + o.id + ' gebucht, Bestand ausgebucht.');
      log('Buchhaltung', 'Rechnung ' + inv.id + ' automatisch erstellt, offener Posten bis ' + fmt.date(inv.faellig) + '.');
      var low = o.items.map(function (i) { return art(i.sku); }).filter(function (a) { return frei(a) < a.min; });
      if (low.length) log('Lager', 'Unter Mindestbestand: ' + low.map(function (a) { return a.name; }).join(', ') + '.');
      S.flash = flash; emit(); return inv;
    },
    pay: function (id) { var i = find(S.invoices, id); if (!i || i.status !== 'offen') return; i.status = 'bezahlt'; S.fin.bank += brutto(i.netto); log('Buchhaltung', 'Zahlungseingang ' + id + ' (' + fmt.eur(brutto(i.netto)) + ') verbucht, offener Posten ausgeglichen.'); S.flash = ['inv:' + id]; emit(); },
    dunning: function () {
      var n = 0, flash = [];
      S.invoices.forEach(function (i) {
        if (i.status !== 'offen') return; var l = levelFor(overdueDays(i));
        if (l > i.mahn) { i.mahn = l; n++; flash.push('inv:' + i.id); log('Buchhaltung', 'Mahnung Stufe ' + l + ' für ' + i.id + ' (' + kunde(i.kunde).name + ') erzeugt.'); }
      });
      if (!n) log('Buchhaltung', 'Mahnlauf: nichts Neues fällig.');
      S.flash = flash; emit(); return n;
    },
    approveVacation: function (id, ersatz) {
      var v = find(S.vacations, id); if (!v || v.status !== 'beantragt') return;
      var c = conflicts(v), flash = ['vac:' + id];
      S.week.forEach(function (d) {
        if (d < v.von || d > v.bis) return;
        ['Früh', 'Spät'].forEach(function (sh) {
          var l = S.shifts[d][sh], k = l.indexOf(v.emp);
          if (k >= 0) { l.splice(k, 1); if (ersatz) { l.push('ma10'); } flash.push('shift:' + d + ':' + sh); }
        });
      });
      v.status = 'genehmigt';
      log('Personal', 'Urlaub ' + id + ' (' + emp(v.emp).name + ') genehmigt' + (ersatz && c.length ? ', Springer ' + emp('ma10').name + ' eingeplant.' : '.'));
      if (!ersatz && c.length) log('Personal', 'Achtung: Frühschicht an ' + c.length + ' Tag(en) unterbesetzt.');
      S.flash = flash; emit();
    },
    rejectVacation: function (id) { var v = find(S.vacations, id); if (!v || v.status !== 'beantragt') return; v.status = 'abgelehnt'; log('Personal', 'Urlaub ' + id + ' abgelehnt.'); S.flash = ['vac:' + id]; emit(); },
    clock: function (eid) {
      if (S.present[eid]) { delete S.present[eid]; S.hours[eid] = Math.round((S.hours[eid] + 8.25) * 100) / 100; log('Zeit', emp(eid).name + ' gegangen, 8,25 h gebucht (Demo).'); }
      else { S.present[eid] = Date.now(); log('Zeit', emp(eid).name + ' gekommen.'); }
      S.flash = ['emp:' + eid]; emit();
    },
    eiCheck: function (id) { var e = find(S.einbox, id); if (!e || e.status !== 'neu') return; e.status = eiCheck(e).ok ? 'geprüft' : 'fehlerhaft'; log('E-Rechnung', e.nr + ' von ' + e.lieferant + ' geprüft: ' + (e.status === 'geprüft' ? 'alle Pflichtangaben da, Wareneingang ' + e.bestellung + ' passt.' : 'fehlerhaft.')); S.flash = ['ei:' + id]; emit(); },
    eiApprove: function (id) {
      var e = find(S.einbox, id); if (!e || e.status !== 'geprüft') return;
      e.status = 'freigegeben';
      var p = { id: 'ER-2026-0' + (413 + S.fin.payables.length), lieferant: e.lieferant, netto: e.netto, faellig: iso(addDays(today(), 14)), skonto: iso(addDays(today(), 7)), skontoPct: 2, status: 'offen', quelle: 'E-Rechnung ' + e.nr };
      S.fin.payables.unshift(p);
      log('E-Rechnung', e.nr + ' freigegeben und an die Finanzen übergeben.');
      log('Finanzen', 'Verbindlichkeit ' + p.id + ' (' + fmt.eur(brutto(p.netto)) + ') angelegt, Skonto bis ' + fmt.date(p.skonto) + '.');
      S.flash = ['ei:' + id, 'pay:' + p.id]; emit(); return p;
    },
    eiReject: function (id) { var e = find(S.einbox, id); if (!e || (e.status !== 'fehlerhaft' && e.status !== 'neu')) return; e.status = 'Rückfrage'; log('E-Rechnung', 'Rückfrage an ' + e.lieferant + ' als Entwurf vorbereitet (Demo, nichts versendet).'); S.flash = ['ei:' + id]; emit(); },
    eiOut: function (id) { var i = find(S.invoices, id); if (!i || i.eout) return; i.eout = { format: 'XRechnung (UBL)', at: Date.now() }; log('E-Rechnung', 'E-Rechnung zu ' + id + ' erzeugt (Demo, nicht versendet).'); S.flash = ['inv:' + id]; emit(); return i; },
    payBill: function (id) { var p = find(S.fin.payables, id); if (!p || p.status !== 'offen') return; var sk = p.skonto && p.skonto >= iso(today()) ? p.skontoPct : 0; var amt = brutto(p.netto) * (1 - sk / 100); p.status = 'bezahlt'; S.fin.bank -= amt; log('Finanzen', 'Zahlung ' + p.id + ' an ' + p.lieferant + ': ' + fmt.eur(amt) + (sk ? ' (' + sk + ' % Skonto gesichert)' : '') + '.'); S.flash = ['pay:' + id]; emit(); },
    setCalc: function (k, v) { S.calc[k] = +v; S.flash = []; emit(); },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) { } S = seed(); S.flash = []; emit(); }
  };

  function conflicts(v) {
    var out = [];
    S.week.forEach(function (d) {
      if (d < v.von || d > v.bis) return;
      ['Früh', 'Spät'].forEach(function (sh) {
        var l = S.shifts[d][sh]; if (l.indexOf(v.emp) >= 0 && l.length - 1 < 2) out.push({ day: d, shift: sh, rest: l.length - 1 });
      });
    });
    return out;
  }
  function onVacation(eid, d) { return S.vacations.some(function (v) { return v.emp === eid && v.status === 'genehmigt' && d >= v.von && d <= v.bis; }); }

  function kpi() {
    var open = S.invoices.filter(function (i) { return i.status === 'offen'; });
    var over = open.filter(function (i) { return overdueDays(i) > 0; });
    var unmahn = over.filter(function (i) { return i.mahn < levelFor(overdueDays(i)); });
    var pipe = S.offers.filter(function (o) { return o.status === 'offen'; });
    var low = S.articles.filter(function (a) { return frei(a) < a.min; });
    var slots = 0, filled = 0;
    S.week.forEach(function (d) { ['Früh', 'Spät'].forEach(function (sh) { slots += 2; filled += Math.min(2, S.shifts[d][sh].length); }); });
    var vconf = S.vacations.filter(function (v) { return v.status === 'beantragt' && conflicts(v).length; }).length;
    var lagerStaff = S.employees.filter(function (e) { return e.dept === 'Lager'; });
    var cap = 0; S.week.forEach(function (d) { ['Früh', 'Spät'].forEach(function (sh) { cap += S.shifts[d][sh].length * 8; }); });
    var ueber = S.employees.filter(function (e) { return S.hours[e.id] > e.soll; }).length;
    return {
      opSum: open.reduce(function (s, i) { return s + brutto(i.netto); }, 0), opCount: open.length,
      overSum: over.reduce(function (s, i) { return s + brutto(i.netto); }, 0), overCount: over.length, unmahn: unmahn.length,
      pipeSum: pipe.reduce(function (s, o) { return s + offerValue(o); }, 0), pipeCount: pipe.length,
      ordersReady: S.orders.filter(function (o) { return orderStatus(o) === 'lieferbereit'; }).length,
      ordersWait: S.orders.filter(function (o) { return orderStatus(o) === 'wartet auf Ware'; }).length,
      low: low.length, lowList: low, poOpen: S.purchases.filter(function (p) { return p.status === 'bestellt'; }).length,
      slots: slots, filled: filled, vconf: vconf, capHours: cap, ueber: ueber, lagerStaff: lagerStaff.length
    };
  }

  var fmt = {
    eur: function (n) { return n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }); },
    num: function (n) { return n.toLocaleString('de-DE'); },
    h: function (n) { return n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' h'; },
    date: function (s) { var d = typeof s === 'string' ? parse(s) : s; return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); },
    dshort: function (s) { var d = parse(s); return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()] + ' ' + String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.'; },
    time: function (t) { var d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  };

  /* Typische Probleme: Vorher (Excel) vs. Mit System */
  var problems = [
    { id: 'doppelt', title: 'Doppelte Dateneingabe', modul: 'crm',
      vorher: 'Angebot in Word, Auftrag in Excel, Rechnung im Buchhaltungsprogramm: dieselben Positionen werden dreimal abgetippt. Jeder Tippfehler landet beim Kunden.',
      mit: 'Ein Klick auf „Angebot annehmen“ erzeugt Auftrag, Reservierung und später die Rechnung aus denselben Daten. Nichts wird neu eingegeben.' },
    { id: 'listen', title: 'Widersprüchliche Excel-Listen', modul: 'lager',
      vorher: 'Parka Nordwind: „Lagerliste_final_v3.xlsx“ sagt 71 Stück, „Bestand_Vertrieb_NEU.xlsx“ sagt 58. Welche stimmt? Keiner weiß es.',
      mit: 'Es gibt genau einen Bestand pro Artikel, mit „davon reserviert“ und „frei“. Vertrieb, Lager und Einkauf sehen dieselbe Zahl.' },
    { id: 'bestand', title: 'Lager passt nicht zu Bestellungen', modul: 'lager',
      vorher: 'Der Vertrieb sagt 60 Parkas zu, obwohl 12 schon für das Hotel Seeblick zurückgelegt sind. Der Engpass fällt erst beim Packen auf.',
      mit: 'Beim Annehmen prüft das System den freien Bestand, reserviert, was da ist, und legt für den Rest automatisch eine Bestellung beim Lieferanten an.' },
    { id: 'urlaub', title: 'Urlaub kollidiert mit Schichtplan', modul: 'personal',
      vorher: 'Urlaub steht in „Urlaub_2026.xlsx“, der Schichtplan in einer anderen Datei. Genehmigt wird, ohne zu sehen, dass die Frühschicht dann allein ist.',
      mit: 'Der Antrag zeigt sofort, welche Schicht unterbesetzt wäre, und schlägt einen Springer vor. Kapazität und Plan passen sich automatisch an.' },
    { id: 'mahnung', title: 'Vergessene Rechnungen und Mahnungen', modul: 'buchhaltung',
      vorher: 'Rechnung RE-2026-0871 ist seit 12 Tagen fällig, steht aber in keiner Liste, weil sie von Hand geschrieben wurde. Niemand mahnt.',
      mit: 'Jede Lieferung erzeugt ihre Rechnung als offenen Posten. Der Mahnlauf findet alles Überfällige und setzt die richtige Mahnstufe.' },
    { id: 'erechnung', title: 'E-Rechnungen landen als Anhang im Postfach', modul: 'erechnung',
      vorher: 'XML-Dateien liegen ungeöffnet im Mail-Postfach, Pflichtangaben prüft niemand, Skonto läuft ab, weil die Rechnung keinem Wareneingang zugeordnet wird.',
      mit: 'Der Eingang prüft jede Rechnung auf Pflichtfelder, gleicht sie mit Bestellung und Wareneingang ab und gibt sie mit einem Klick an die Finanzen weiter.' },
    { id: 'marge', title: 'Umsatz ja, aber verdienen wir daran?', modul: 'kalkulation',
      vorher: 'Der Auftrag sah gut aus. Dass das Besticken doppelt so lange dauerte wie geplant, merkt man erst beim Jahresabschluss.',
      mit: 'Vor- und Nachkalkulation stehen nebeneinander. Ist-Stunden kommen aus der Stempeluhr, und das System warnt, wenn die Zielmarge reißt.' }
  ];

  var excel = {
    files: [
      { name: 'Lagerliste_final_v3.xlsx', by: 'Lager', when: 'vor 9 Tagen', rows: [['JK-001', 'Parka Nordwind', '71'], ['SH-001', 'Chelsea Boot', '40'], ['JK-005', 'Daunenjacke', '12']] },
      { name: 'Bestand_Vertrieb_NEU.xlsx', by: 'Vertrieb', when: 'vor 3 Tagen', rows: [['JK-001', 'Parka Nordw.', '58'], ['SH-001', 'Chelsea', '34'], ['JK-005', 'Daune rot', '0 (?)']] },
      { name: 'Kunden_alt (2).xlsx', by: 'Innendienst', when: 'vor 2 Monaten', rows: [['Möbelhaus Brandt', 'Talheim', ''], ['Moebelhaus Brandt GmbH', 'Thalheim', 'doppelt?'], ['brandt möbel', '', '']] },
      { name: 'Urlaub_2026.xlsx', by: 'Personal', when: 'gestern', rows: [['Mehmet Y.', 'Mi–Do', 'genehmigt?'], ['Sophie W.', 'Mo–Di', 'offen']] },
      { name: 'Schichtplan_KW_neu.xlsx', by: 'Schichtleitung', when: 'vor 5 Tagen', rows: [['Mi Früh', 'Mehmet, Lena', ''], ['Do Früh', 'Mehmet, Lena', '']] },
      { name: 'Rechnungen_offen.xlsx', by: 'Buchhaltung', when: 'vor 3 Wochen', rows: [['RE-2026-0866', 'Bergwerk', 'gemahnt 1x'], ['RE-2026-0874', 'Lindenhof', 'offen'], ['', '', 'RE-0871 fehlt']] },
      { name: 'Posteingang: 3 Anhänge', by: 'E-Mail', when: 'heute', rows: [['DS-88412.xml', 'Denimwerk', 'ungeöffnet'], ['SW-2026-311.pdf', 'Weser', 'Leistungsdatum?'], ['LH-1007.pdf', 'Harz', 'nur PDF']] },
      { name: 'Kalkulation_Brandt.xlsx', by: 'Vertrieb', when: 'vor 4 Tagen', rows: [['Stick je Jacke', '6 Min.', 'geschätzt'], ['Marge', '34 %', 'vor Auftrag'], ['Nachkalkulation', '', 'fehlt']] }
    ]
  };

  /* ---------- Finanzen, E-Rechnung, Kalkulation ---------- */
  function sumOpen(list, pred) { return list.filter(pred).reduce(function (s, x) { return s + x; }, 0); }
  function fin() {
    var f = S.fin, t = today();
    var forder = S.invoices.filter(function (i) { return i.status === 'offen'; });
    var verb = f.payables.filter(function (p) { return p.status === 'offen'; });
    var forderSum = forder.reduce(function (s, i) { return s + brutto(i.netto); }, 0);
    var verbSum = verb.reduce(function (s, p) { return s + brutto(p.netto); }, 0);
    var delivered = S.orders.filter(function (o) { return o.status === 'geliefert' && o.datum >= iso(addDays(t, -2)) && o.id !== 'AU-2026-305'; });
    var addErl = 0, addWe = 0;
    delivered.forEach(function (o) { addErl += orderValue(o); addWe += o.items.reduce(function (s, i) { return s + art(i.sku).ek * i.qty; }, 0); });
    var g = { erloese: f.guv.erloese + addErl, wareneinsatz: f.guv.wareneinsatz + addWe, personal: f.guv.personal, sonstige: f.guv.sonstige };
    g.ergebnis = g.erloese - g.wareneinsatz - g.personal - g.sonstige;
    var gv = f.guvVormonat; var ergV = gv.erloese - gv.wareneinsatz - gv.personal - gv.sonstige;
    function windowSum(days) {
      var lim = iso(addDays(t, days));
      var inn = forder.filter(function (i) { return i.faellig <= lim; }).reduce(function (s, i) { return s + brutto(i.netto) * (overdueDays(i) > 28 ? 0.6 : 1); }, 0);
      var out = verb.filter(function (p) { return p.faellig <= lim; }).reduce(function (s, p) { return s + brutto(p.netto); }, 0);
      var lohn = f.lohnMonat * Math.ceil(days / 30);
      var shop = 2200 * days;
      return Math.round((f.bank + f.kasse + inn + shop - out - lohn - (g.sonstige / 30) * days) * 100) / 100;
    }
    var skonto = verb.filter(function (p) { return p.skonto && p.skonto >= iso(t); });
    return { liquid: f.bank + f.kasse, forderSum: forderSum, forderCount: forder.length, verbSum: verbSum, verbCount: verb.length, guv: g, ergV: ergV, vorschau: [30, 60, 90].map(function (d) { return { d: d, v: windowSum(d) }; }), skonto: skonto };
  }
  function calc(o) {
    var c = S.calc, mat = 0, vk = 0, stk = 0;
    o.items.forEach(function (i) { var a = art(i.sku); mat += a.ek * i.qty; vk += a.vk * i.qty; stk += i.qty; }); vk = vk * (1 - (o.rabatt || 0) / 100);
    var ver = o.veredelung || 0;
    var hSoll = (stk * c.minProStk + ver * c.minVeredelung) / 60;
    var fremd = ver * c.fremdVeredelung;
    var gk = mat * c.gkPct / 100;
    var vor = { mat: mat, std: hSoll, lohn: hSoll * c.stundensatz, fremd: fremd, gk: gk, vk: vk };
    vor.db = vk - mat - vor.lohn - fremd - gk; vor.dbPct = vk ? vor.db / vk * 100 : 0;
    var nach = null;
    if (o.status === 'geliefert') {
      var f = o.istFaktor || 1.06, hIst = hSoll * f;
      nach = { mat: mat * 1.01, std: hIst, lohn: hIst * c.stundensatz, fremd: fremd * (ver ? 1.3 : 1), gk: gk, vk: vk };
      nach.db = vk - nach.mat - nach.lohn - nach.fremd - nach.gk; nach.dbPct = vk ? nach.db / vk * 100 : 0;
    }
    return { vor: vor, nach: nach, ziel: c.zielDb };
  }
  function eiCheck(e) {
    var checks = [
      { k: 'Strukturiertes Format (EN 16931)', ok: !/PDF ohne XML/.test(e.format) },
      { k: 'Rechnungsnummer, Datum, Steuernummer', ok: true },
      { k: 'Leistungsdatum', ok: e.fehler.join(' ').indexOf('Leistungsdatum') < 0 && !/PDF ohne XML/.test(e.format) },
      { k: 'Bestellung / Wareneingang zugeordnet', ok: !!e.bestellung }
    ];
    return { checks: checks, ok: checks.every(function (c) { return c.ok; }) };
  }
  function xmlFor(inv) {
    var k = kunde(inv.kunde), o = find(S.orders, inv.order), lines = o ? o.items : [];
    var x = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- DEMO von PROJEKT EX · Beispieldaten · angelehnt an XRechnung (UBL), nicht versendet, nicht validiert -->\n<Invoice>\n  <ID>' + inv.id + '</ID>                       <!-- BT-1 Rechnungsnummer -->\n  <IssueDate>' + inv.datum + '</IssueDate>       <!-- BT-2 -->\n  <DueDate>' + inv.faellig + '</DueDate>         <!-- BT-9 -->\n  <BuyerReference>' + (o ? o.offer : '-') + '</BuyerReference> <!-- BT-10 -->\n  <Seller>Paketstadt (Beispiel)</Seller>       <!-- BT-27 -->\n  <Buyer>' + esc(k.name) + ' (Beispiel)</Buyer> <!-- BT-44 -->\n';
    lines.forEach(function (l, n) { var a = art(l.sku); x += '  <InvoiceLine id="' + (n + 1) + '"><Item>' + esc(a.name) + '</Item><Quantity>' + l.qty + '</Quantity><Net>' + (a.vk * l.qty).toFixed(2) + '</Net></InvoiceLine>\n'; });
    x += '  <TaxExclusiveAmount>' + inv.netto.toFixed(2) + '</TaxExclusiveAmount> <!-- BT-109 -->\n  <TaxAmount rate="19">' + (brutto(inv.netto) - inv.netto).toFixed(2) + '</TaxAmount> <!-- BT-110 -->\n  <PayableAmount>' + brutto(inv.netto).toFixed(2) + '</PayableAmount> <!-- BT-115 -->\n</Invoice>';
    return x;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function datevCsv() {
    var rows = [['Umsatz (Brutto)', 'Soll/Haben', 'Konto', 'Gegenkonto', 'BU', 'Belegdatum', 'Belegfeld 1', 'Buchungstext']];
    S.invoices.forEach(function (i) { var d = parse(i.datum); rows.push([brutto(i.netto).toFixed(2).replace('.', ','), 'S', '1' + i.kunde.slice(2) + '0', '8400', '', String(d.getDate()).padStart(2, '0') + String(d.getMonth() + 1).padStart(2, '0'), i.id, 'Ausgangsrechnung ' + kunde(i.kunde).name]); });
    S.fin.payables.forEach(function (p) { rows.push([brutto(p.netto).toFixed(2).replace('.', ','), 'H', '70001', '3400', '', '', p.id, 'Eingangsrechnung ' + p.lieferant]); });
    return '"DEMO PROJEKT EX · Beispieldaten · angelehnt an DATEV-Buchungsstapel (vereinfachtes Format) · nichts wurde gebucht"\n' + rows.map(function (r) { return r.map(function (c) { return '"' + c + '"'; }).join(';'); }).join('\n');
  }

  S = load(); S.flash = [];
  S = load(); S.flash = [];
  window.PEX = {
    get s() { return S; }, on: function (f) { subs.push(f); }, act: act, kpi: kpi, fmt: fmt, problems: problems, excel: excel,
    art: art, kunde: kunde, emp: emp, frei: frei, offerValue: offerValue, orderValue: orderValue, brutto: brutto,
    overdueDays: overdueDays, levelFor: levelFor, fin: fin, calc: calc, eiCheck: eiCheck, xmlFor: xmlFor, datevCsv: datevCsv, orderStatus: orderStatus, conflicts: conflicts, onVacation: onVacation,
    find: function (list, id) { return find(S[list], id); },
    stages: ['Anfrage', 'Angebot', 'Verhandlung', 'Gewonnen', 'Verloren']
  };
})();
