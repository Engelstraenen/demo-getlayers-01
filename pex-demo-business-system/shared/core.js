/* PROJEKT EX – Demo Business-System. Gemeinsame Daten + Logik (nur im Browser, localStorage).
   Alle Firmen, Personen und Zahlen sind erfundene Beispieldaten. */
(function () {
  'use strict';
  var KEY = window.PEX_KEY || 'pex-demo-business-v1';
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
      { id: 'M01', name: 'Tim Brauer', dept: 'Lager', role: 'Lagerist', soll: 40 },
      { id: 'M02', name: 'Sevgi Arslan', dept: 'Lager', role: 'Lagerleitung', soll: 40 },
      { id: 'M03', name: 'Jonas Riedel', dept: 'Lager', role: 'Kommissionierer', soll: 40 },
      { id: 'M04', name: 'Marta Nowak', dept: 'Lager', role: 'Kommissioniererin', soll: 40 },
      { id: 'M05', name: 'Paul Kessler', dept: 'Lager', role: 'Springer', soll: 30 },
      { id: 'M06', name: 'Lea Hartmann', dept: 'Vertrieb', role: 'Innendienst', soll: 40 },
      { id: 'M07', name: 'Daniel Vogt', dept: 'Vertrieb', role: 'Außendienst', soll: 40 },
      { id: 'M08', name: 'Ines Kaya', dept: 'Buchhaltung', role: 'Buchhalterin', soll: 32 },
      { id: 'M09', name: 'Frank Lindner', dept: 'Versand', role: 'Fahrer', soll: 40 },
      { id: 'M10', name: 'Nina Brandt', dept: 'Personal', role: 'Personalreferentin', soll: 30 }
    ];
    var shifts = {};
    week.forEach(function (d) { shifts[d] = { 'Früh': ['M01', 'M03'], 'Spät': ['M02', 'M04'] }; });
    var hrs = { M01: 33.5, M02: 36.0, M03: 31.0, M04: 34.5, M05: 18.0, M06: 32.0, M07: 35.5, M08: 25.0, M09: 37.0, M10: 22.5 };
    return {
      v: 1,
      firma: 'Lindtal Technik-Großhandel GmbH',
      created: iso(t),
      week: week,
      kw: kw(mo),
      articles: [
        { sku: 'A-1001', name: 'Kugelhahn DN25 Messing', unit: 'Stk', lager: 'Nord', bestand: 140, reserviert: 20, min: 60, vk: 18.4 },
        { sku: 'A-1002', name: 'Pressfitting 22 mm (10er)', unit: 'Pck', lager: 'Nord', bestand: 85, reserviert: 0, min: 50, vk: 24.9 },
        { sku: 'A-1003', name: 'Thermostatventil Heizkörper', unit: 'Stk', lager: 'Süd', bestand: 32, reserviert: 10, min: 40, vk: 12.7 },
        { sku: 'A-1004', name: 'Edelstahlrohr 28 mm, 5 m', unit: 'Stk', lager: 'Süd', bestand: 60, reserviert: 0, min: 30, vk: 46.0 },
        { sku: 'A-1005', name: 'Umwälzpumpe Effizienzklasse A', unit: 'Stk', lager: 'Nord', bestand: 9, reserviert: 4, min: 8, vk: 289.0 },
        { sku: 'A-1006', name: 'Ausdehnungsgefäß 50 l', unit: 'Stk', lager: 'Süd', bestand: 14, reserviert: 0, min: 6, vk: 74.5 },
        { sku: 'A-1007', name: 'Dämmschlauch 22 mm, 2 m', unit: 'Stk', lager: 'Nord', bestand: 400, reserviert: 0, min: 150, vk: 3.2 },
        { sku: 'A-1008', name: 'Wärmemengenzähler', unit: 'Stk', lager: 'Süd', bestand: 6, reserviert: 0, min: 5, vk: 162.0 }
      ],
      customers: [
        { id: 'K-501', name: 'Behrens Haustechnik', city: 'Mühlbach', contact: 'Petra Behrens', mail: 'einkauf@behrens.example' },
        { id: 'K-502', name: 'Wärmebau Kranz', city: 'Talheim', contact: 'Oliver Kranz', mail: 'info@kranz.example' },
        { id: 'K-503', name: 'Sanitär Özdemir & Co.', city: 'Neuweiler', contact: 'Can Özdemir', mail: 'buero@oezdemir.example' },
        { id: 'K-504', name: 'Gebäudeservice Lorenz', city: 'Mühlbach', contact: 'Sabine Lorenz', mail: 'service@lorenz.example' },
        { id: 'K-505', name: 'Heizung Voss', city: 'Birkenau', contact: 'Thomas Voss', mail: 'voss@heizung.example' },
        { id: 'K-506', name: 'Kälte & Klima Ahrens', city: 'Talheim', contact: 'Mira Ahrens', mail: 'kontakt@ahrens.example' }
      ],
      offers: [
        { id: 'AN-2026-118', kunde: 'K-501', stage: 'Angebot', status: 'offen', datum: iso(addDays(t, -3)), items: [{ sku: 'A-1001', qty: 40 }, { sku: 'A-1003', qty: 30 }, { sku: 'A-1005', qty: 3 }] },
        { id: 'AN-2026-124', kunde: 'K-503', stage: 'Angebot', status: 'offen', datum: iso(addDays(t, -1)), items: [{ sku: 'A-1006', qty: 4 }, { sku: 'A-1008', qty: 2 }, { sku: 'A-1002', qty: 12 }] },
        { id: 'AN-2026-121', kunde: 'K-502', stage: 'Verhandlung', status: 'offen', datum: iso(addDays(t, -6)), items: [{ sku: 'A-1004', qty: 20 }, { sku: 'A-1007', qty: 100 }] },
        { id: 'AN-2026-126', kunde: 'K-505', stage: 'Anfrage', status: 'offen', datum: iso(t), items: [{ sku: 'A-1005', qty: 2 }, { sku: 'A-1001', qty: 10 }] },
        { id: 'AN-2026-109', kunde: 'K-504', stage: 'Gewonnen', status: 'angenommen', datum: iso(addDays(t, -9)), items: [{ sku: 'A-1001', qty: 20 }, { sku: 'A-1003', qty: 10 }, { sku: 'A-1005', qty: 4 }] }
      ],
      orders: [
        { id: 'AU-2026-311', offer: 'AN-2026-109', kunde: 'K-504', datum: iso(addDays(t, -8)), status: 'lieferbereit', items: [{ sku: 'A-1001', qty: 20, res: 20 }, { sku: 'A-1003', qty: 10, res: 10 }, { sku: 'A-1005', qty: 4, res: 4 }] },
        { id: 'AU-2026-305', offer: 'AN-2026-101', kunde: 'K-506', datum: iso(addDays(t, -30)), status: 'geliefert', items: [{ sku: 'A-1004', qty: 30, res: 30 }, { sku: 'A-1006', qty: 8, res: 8 }] }
      ],
      purchases: [
        { id: 'BE-2026-077', sku: 'A-1005', qty: 10, lieferant: 'Armaturenwerk Süd', status: 'bestellt', eta: iso(addDays(t, 3)), fuer: null }
      ],
      invoices: [
        { id: 'RE-2026-0871', order: 'AU-2026-305', kunde: 'K-506', netto: 1976.0, datum: iso(addDays(t, -26)), faellig: iso(addDays(t, -12)), status: 'offen', mahn: 0 },
        { id: 'RE-2026-0866', order: 'AU-2026-298', kunde: 'K-505', netto: 992.0, datum: iso(addDays(t, -49)), faellig: iso(addDays(t, -35)), status: 'offen', mahn: 1 },
        { id: 'RE-2026-0874', order: 'AU-2026-307', kunde: 'K-502', netto: 3707.56, datum: iso(addDays(t, -5)), faellig: iso(addDays(t, 9)), status: 'offen', mahn: 0 },
        { id: 'RE-2026-0860', order: 'AU-2026-290', kunde: 'K-501', netto: 1430.0, datum: iso(addDays(t, -40)), faellig: iso(addDays(t, -26)), status: 'bezahlt', mahn: 0 }
      ],
      employees: employees,
      shifts: shifts,
      hours: hrs,
      present: {},
      vacations: [
        { id: 'U-14', emp: 'M01', von: week[2], bis: week[3], status: 'beantragt' },
        { id: 'U-15', emp: 'M08', von: week[0], bis: week[1], status: 'beantragt' }
      ],
      seq: { AU: 312, RE: 875, BE: 78 },
      log: [{ t: Date.now() - 3600e3, m: 'System', text: 'Beispieldaten geladen. Alles, was Sie klicken, bleibt nur in diesem Browser.' }],
      flash: []
    };
  }

  var S, subs = [];
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) return s; } } catch (e) { }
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
  function offerValue(o) { return o.items.reduce(function (s, i) { var a = art(i.sku); return s + (a ? a.vk * i.qty : 0); }, 0); }
  function orderValue(o) { return o.items.reduce(function (s, i) { var a = art(i.sku); return s + (a ? a.vk * i.qty : 0); }, 0); }
  function brutto(n) { return Math.round(n * 119) / 100; }
  function overdueDays(inv) { return Math.round((today() - parse(inv.faellig)) / DAY); }
  function levelFor(days) { return days <= 0 ? 0 : days <= 14 ? 1 : days <= 28 ? 2 : 3; }
  function orderStatus(o) { if (o.status === 'geliefert') return 'geliefert'; return o.items.every(function (i) { return i.res >= i.qty; }) ? 'lieferbereit' : 'wartet auf Ware'; }
  function nid(p) { var n = S.seq[p]++; return p === 'RE' ? 'RE-2026-0' + n : p + '-2026-' + String(n).padStart(3, '0'); }

  var act = {
    acceptOffer: function (id) {
      var o = find(S.offers, id); if (!o || o.status !== 'offen') return null;
      o.status = 'angenommen'; o.stage = 'Gewonnen';
      var ord = { id: nid('AU'), offer: o.id, kunde: o.kunde, datum: iso(today()), status: '', items: [] };
      var flash = ['offer:' + o.id, 'order:' + ord.id];
      log('CRM', 'Angebot ' + o.id + ' (' + kunde(o.kunde).name + ') angenommen.');
      o.items.forEach(function (it) {
        var a = art(it.sku), r = Math.max(0, Math.min(it.qty, frei(a)));
        a.reserviert += r; flash.push('art:' + a.sku);
        ord.items.push({ sku: it.sku, qty: it.qty, res: r });
        if (r < it.qty) {
          var fehl = it.qty - r, menge = fehl + Math.max(0, a.min - (a.bestand - a.reserviert));
          var po = { id: nid('BE'), sku: a.sku, qty: menge, lieferant: a.lager === 'Süd' ? 'Ventilbau Ost' : 'Armaturenwerk Süd', status: 'bestellt', eta: iso(addDays(today(), 2)), fuer: ord.id };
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
      o.status = 'geliefert';
      var inv = { id: nid('RE'), order: o.id, kunde: o.kunde, netto: Math.round(orderValue(o) * 100) / 100, datum: iso(today()), faellig: iso(addDays(today(), 14)), status: 'offen', mahn: 0 };
      S.invoices.unshift(inv);
      var flash = ['order:' + o.id, 'inv:' + inv.id].concat(o.items.map(function (i) { return 'art:' + i.sku; }));
      log('Lager', 'Lieferschein zu ' + o.id + ' gebucht, Bestand ausgebucht.');
      log('Buchhaltung', 'Rechnung ' + inv.id + ' automatisch erstellt, offener Posten bis ' + fmt.date(inv.faellig) + '.');
      var low = o.items.map(function (i) { return art(i.sku); }).filter(function (a) { return frei(a) < a.min; });
      if (low.length) log('Lager', 'Unter Mindestbestand: ' + low.map(function (a) { return a.name; }).join(', ') + '.');
      S.flash = flash; emit(); return inv;
    },
    pay: function (id) { var i = find(S.invoices, id); if (!i || i.status !== 'offen') return; i.status = 'bezahlt'; log('Buchhaltung', 'Zahlungseingang ' + id + ' (' + fmt.eur(brutto(i.netto)) + ') verbucht, offener Posten ausgeglichen.'); S.flash = ['inv:' + id]; emit(); },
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
          if (k >= 0) { l.splice(k, 1); if (ersatz) { l.push('M05'); } flash.push('shift:' + d + ':' + sh); }
        });
      });
      v.status = 'genehmigt';
      log('Personal', 'Urlaub ' + id + ' (' + emp(v.emp).name + ') genehmigt' + (ersatz && c.length ? ', Springer ' + emp('M05').name + ' eingeplant.' : '.'));
      if (!ersatz && c.length) log('Personal', 'Achtung: Frühschicht an ' + c.length + ' Tag(en) unterbesetzt.');
      S.flash = flash; emit();
    },
    rejectVacation: function (id) { var v = find(S.vacations, id); if (!v || v.status !== 'beantragt') return; v.status = 'abgelehnt'; log('Personal', 'Urlaub ' + id + ' abgelehnt.'); S.flash = ['vac:' + id]; emit(); },
    clock: function (eid) {
      if (S.present[eid]) { delete S.present[eid]; S.hours[eid] = Math.round((S.hours[eid] + 8.25) * 100) / 100; log('Zeit', emp(eid).name + ' gegangen, 8,25 h gebucht (Demo).'); }
      else { S.present[eid] = Date.now(); log('Zeit', emp(eid).name + ' gekommen.'); }
      S.flash = ['emp:' + eid]; emit();
    },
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
      vorher: 'Thermostatventil A-1003: „Lagerliste_final_v3.xlsx“ sagt 45 Stück, „Bestand_Vertrieb_NEU.xlsx“ sagt 38. Welche stimmt? Keiner weiß es.',
      mit: 'Es gibt genau einen Bestand pro Artikel, mit „davon reserviert“ und „frei“. Vertrieb, Lager und Einkauf sehen dieselbe Zahl.' },
    { id: 'bestand', title: 'Lager passt nicht zu Bestellungen', modul: 'lager',
      vorher: 'Der Vertrieb sagt 30 Ventile zu, obwohl 10 schon für einen anderen Kunden zurückgelegt sind. Der Engpass fällt erst beim Packen auf.',
      mit: 'Beim Annehmen prüft das System den freien Bestand, reserviert, was da ist, und legt für den Rest automatisch eine Bestellung beim Lieferanten an.' },
    { id: 'urlaub', title: 'Urlaub kollidiert mit Schichtplan', modul: 'personal',
      vorher: 'Urlaub steht in „Urlaub_2026.xlsx“, der Schichtplan in einer anderen Datei. Genehmigt wird, ohne zu sehen, dass die Frühschicht dann allein ist.',
      mit: 'Der Antrag zeigt sofort, welche Schicht unterbesetzt wäre, und schlägt einen Springer vor. Kapazität und Plan passen sich automatisch an.' },
    { id: 'mahnung', title: 'Vergessene Rechnungen und Mahnungen', modul: 'buchhaltung',
      vorher: 'Rechnung RE-2026-0871 ist seit 12 Tagen fällig, steht aber in keiner Liste, weil sie von Hand geschrieben wurde. Niemand mahnt.',
      mit: 'Jede Lieferung erzeugt ihre Rechnung als offenen Posten. Der Mahnlauf findet alles Überfällige und setzt die richtige Mahnstufe.' }
  ];

  /* Excel-Chaos-Ansicht (statisch, absichtlich widersprüchlich) */
  var excel = {
    files: [
      { name: 'Lagerliste_final_v3.xlsx', by: 'Lager', when: 'vor 9 Tagen', rows: [['A-1001', 'Kugelhahn DN25', '152'], ['A-1003', 'Thermostatventil', '45'], ['A-1005', 'Umwälzpumpe', '11']] },
      { name: 'Bestand_Vertrieb_NEU.xlsx', by: 'Vertrieb', when: 'vor 3 Tagen', rows: [['A-1001', 'Kugelhahn 25', '140'], ['A-1003', 'Thermostat-Ventil', '38'], ['A-1005', 'Pumpe A', '9 (?)']] },
      { name: 'Kunden_alt (2).xlsx', by: 'Innendienst', when: 'vor 2 Monaten', rows: [['Behrens Haustechnik', 'Mühlbach', ''], ['Behrens Haus-Technik KG', 'Muehlbach', 'doppelt?'], ['behrens haustechnik', '', '']] },
      { name: 'Urlaub_2026.xlsx', by: 'Personal', when: 'gestern', rows: [['Tim Brauer', 'Mi–Do', 'genehmigt?'], ['Ines Kaya', 'Mo–Di', 'offen']] },
      { name: 'Schichtplan_KW_neu.xlsx', by: 'Lagerleitung', when: 'vor 5 Tagen', rows: [['Mi Früh', 'Brauer, Riedel', ''], ['Do Früh', 'Brauer, Riedel', '']] },
      { name: 'Rechnungen_offen.xlsx', by: 'Buchhaltung', when: 'vor 3 Wochen', rows: [['RE-2026-0866', 'Voss', 'gemahnt 1x'], ['RE-2026-0874', 'Kranz', 'offen'], ['', '', 'RE-0871 fehlt']] }
    ]
  };

  S = load(); S.flash = [];
  window.PEX = {
    get s() { return S; }, on: function (f) { subs.push(f); }, act: act, kpi: kpi, fmt: fmt, problems: problems, excel: excel,
    art: art, kunde: kunde, emp: emp, frei: frei, offerValue: offerValue, orderValue: orderValue, brutto: brutto,
    overdueDays: overdueDays, levelFor: levelFor, orderStatus: orderStatus, conflicts: conflicts, onVacation: onVacation,
    find: function (list, id) { return find(S[list], id); },
    stages: ['Anfrage', 'Angebot', 'Verhandlung', 'Gewonnen', 'Verloren']
  };
})();
