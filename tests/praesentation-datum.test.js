const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'src', 'praesentation.js'), 'utf8');
const routingScript = fs.readFileSync(path.join(__dirname, '..', 'src', 'turnier-routing.js'), 'utf8');

function render(search, view = 'einzel', options = {}) {
  let html = '';
  const stop = new Error('rendered');
  const deck = { set innerHTML(value) { html = value; throw stop; } };
  const body = {};
  const players = ['Alpha', 'Beta', 'Gamma', 'Delta'].map(name => ({ id: name, name }));
  const groups = [
    { id: 'group', modus: 'einzel', spieler: players.map(p => p.id), rangliste: { Alpha: { punkte: 99 } } },
    { id: 'final', modus: 'einzel', typ: 'finale' },
    { id: 'final2', modus: 'einzel', typ: 'finale' },
    { id: 'semi', modus: 'einzel', typ: 'halbfinale' }
  ];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', spielDatum: '2026-12-27', punkte: [11, 8], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-26', zeit: '09:15', punkte: [0, 0] },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Delta', zeit: '13:42', punkte: [0, 0] },
    { gruppe: 'final', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-27', punkte: [11, 6] },
    { gruppe: 'final2', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 4] },
    { gruppe: 'final', modus: 'einzel', a: 'Alpha', b: 'Delta', zeit: '16:43', punkte: [0, 0] },
    { gruppe: 'semi', modus: 'einzel', a: 'Beta', b: 'Gamma', spielDatum: '2026-12-27', punkte: [11, 9] }
  ];
  const params = new URLSearchParams(search);
  if (options.turnierCode) params.set('turnier', options.turnierCode);
  const routeSearch = params.toString() ? '?' + params.toString() : '';
  const location = { search: routeSearch, href: 'https://example.test/turnier.html' + routeSearch };
  const context = {
    window: {
      ANSICHT: view,
      TURNIER: Object.assign({ sprache: 'de', meinspielFolie: false }, options.turnier),
      TURNIER_DEFAULT: options.defaultTurnier || 'demo',
      qrcode: () => ({ addData() {}, make() {}, getModuleCount: () => 1, isDark: () => false }),
      SPIELER: options.players || players, GRUPPEN: options.groups || groups, SPIELE: options.games || games, PAARE: options.pairs || [], COURTS: options.courts || []
    },
    document: { documentElement: {}, body, write() {}, getElementById: () => deck },
    location, URL, URLSearchParams,
    Date: options.today ? class extends Date {
      constructor(...args) { super(...(args.length ? args : [options.today + 'T12:00:00'])); }
    } : Date,
    Intl, console, innerWidth: 1920, innerHeight: 1080
  };
  vm.createContext(context);
  vm.runInContext(routingScript, context);
  try { vm.runInContext(script, context); } catch (e) { if (e !== stop) throw e; }
  return { html, error: body.textContent };
}

test('filtert Spiele und Tabellen nach dem gewählten Tag', () => {
  const { html } = render('?datum=2026-12-26');
  assert.match(html, /11<\/span><i>:<\/i><span class="l">3/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">8/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">6/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">4/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">9/);
  assert.doesNotMatch(html, /13:42|16:43|>99</);
  assert.match(html, /09:15/);
  assert.match(html, /<td class="c-gp"><span class="sd">1<\/span><\/td>/);
  assert.doesNotMatch(html, /<td class="c-gp"><span class="sd">2<\/span><\/td>/);
  const groupResults = html.match(/<section class="slide s-games">.*?<\/section>/)[0];
  assert.equal((groupResults.match(/<div class="mc" /g) || []).length, 2);
  assert.match(groupResults, /Noch 1 offene Spiele/);
});

test('abgeschlossene Finals erscheinen nur am eigenen Spieltag', () => {
  const groups = [{ id: 'final', modus: 'einzel', typ: 'finale' }];
  const games = [
    { gruppe: 'final', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 4], punktefix: true },
    { gruppe: 'final', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-27', punkte: [11, 6], punktefix: true },
    { gruppe: 'final', modus: 'einzel', a: 'Alpha', b: 'Delta', punkte: [11, 8], punktefix: true }
  ];
  const options = { groups, games, today: '2026-12-26' };
  for (const search of ['?datum=2026-12-26', '']) {
    const html = render(search, 'einzel', options).html;
    assert.match(html, /11<\/span><i>:<\/i><span class="l">4/);
    assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">[68]/);
    assert.match(html, /Gratulation an den Sieger<\/div><div class="big">Alpha<\/div>/);
  }
  const nextDay = render('?datum=2026-12-27', 'einzel', options).html;
  assert.match(nextDay, /11<\/span><i>:<\/i><span class="l">6/);
  assert.doesNotMatch(nextDay, /11<\/span><i>:<\/i><span class="l">[48]/);
  assert.match(nextDay, /Gratulation an den Sieger<\/div><div class="big">Gamma<\/div>/);
});

test('Gruppenergebnisse zeigen nur fixierte Resultate und zählen jede offene Begegnung einmal', () => {
  const { html } = render('', 'einzel', {
    groups: [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta', 'Gamma', 'Delta'] }],
    games: [
      { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 3], punktefix: true },
      { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', punkte: [11, 8] },
      { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Delta', punkte: [0, 0], punktefix: true },
      { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Gamma', punkte: null }
    ]
  });
  const results = html.match(/<section class="slide s-games">.*?<\/section>/)[0];
  assert.equal((results.match(/<div class="mc" /g) || []).length, 2);
  assert.match(results, /11<\/span><i>:<\/i><span class="l">3/);
  assert.doesNotMatch(results, /11<\/span><i>:<\/i><span class="l">8|>offen</);
  assert.match(results, /Noch 5 offene Spiele/);
  assert.ok(results.indexOf('open-games') > results.lastIndexOf('class="mc"'));
});

test('leere und vollständig abgeschlossene Gruppen zeigen den Balken', () => {
  const groups = [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }];
  const results = games => render('', 'einzel', { groups, games }).html.match(/<section class="slide s-games">.*?<\/section>/)[0];
  const empty = results([]);
  assert.doesNotMatch(empty, /<div class="mc" /);
  assert.match(empty, /Noch 1 offene Spiele/);
  const complete = results([{ gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 5], punktefix: true }]);
  assert.equal((complete.match(/<div class="mc" /g) || []).length, 2);
  assert.match(complete, /1 Spiel der Gruppe beendet/);
});

test('Zusammenfassung zeigt nur fertige Gruppen mit Rangliste, Sieger, Halbfinale, Finale und Abschluss', () => {
  const groups = [
    { id: 'complete', modus: 'einzel', weiter: 0, spieler: ['Alpha', 'Beta'] },
    { id: 'unfinished', modus: 'einzel', weiter: 0, spieler: ['Gamma', 'Delta'] },
    { id: 'semi', modus: 'einzel', typ: 'halbfinale' },
    { id: 'third', modus: 'einzel', typ: 'platz3' },
    { id: 'final', modus: 'einzel', typ: 'finale' }
  ];
  const games = [
    { gruppe: 'complete', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3], punktefix: true },
    { gruppe: 'unfinished', modus: 'einzel', a: 'Gamma', b: 'Delta', punkte: [0, 0] },
    { gruppe: 'semi', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-25', punkte: [11, 8] },
    { gruppe: 'third', modus: 'einzel', a: 'Gamma', b: 'Alpha', spielDatum: '2026-12-25', punkte: [11, 9] },
    { gruppe: 'final', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-25', punkte: [11, 6] }
  ];
  const { html } = render('', 'summary', {
    groups, games, today: '2026-12-28', turnier: { abschluss: false }
  });
  const slides = html.match(/<section class="slide .*?<\/section>/g);
  assert.deepEqual(slides.map(slide => slide.match(/<section class="slide ([^"]+)/)[1]), [
    's-title', 's-group', 's-games s-group-champion', 's-games s-ko', 's-games s-ko', 's-games s-ko', 's-end'
  ]);
  assert.match(slides[1], /<table class="board/);
  assert.match(slides[1], /Alpha/);
  assert.match(slides[1], /<span class="pt">2<\/span>/);
  assert.match(slides[2], /Gratulation an den Sieger/);
  assert.match(slides[3], /Halbfinale/);
  assert.match(slides[4], /Tranh hạng ba|Platz 3|Delta|Gamma/);
  assert.match(slides[5], /Alpha|Finale|Chung kết/);
  assert.match(html, /summary-winner/);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">9/);
  assert.match(html, /Gratulation an den Sieger<\/div><div class="big">Alpha<\/div>/);
});

test('Zusammenfassung ohne Datum berücksichtigt abgeschlossene Spiele aller Tage', () => {
  const groups = [
    { id: 'final1', modus: 'einzel', typ: 'finale' },
    { id: 'final2', modus: 'einzel', typ: 'finale' }
  ];
  const games = [
    { gruppe: 'final1', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 4], punktefix: true },
    { gruppe: 'final2', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-27', punkte: [11, 6], punktefix: true }
  ];
  const { html } = render('', 'summary', { groups, games, today: '2026-12-26', turnier: { abschluss: false } });
  assert.match(html, /11<\/span><i>:<\/i><span class="l">4/);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">6/);
  assert.match(html, /Gratulation an den Sieger<\/div><div class="big">Alpha<\/div>/);
  assert.match(html, /Gratulation an den Sieger<\/div><div class="big">Gamma<\/div>/);
  assert.doesNotMatch(html, /class="ticker"|class="pg clock"/);
  assert.match(html, /data-date="26\.12\.2026">26\.12\.2026<\/span>/);
  assert.match(html, /data-date="27\.12\.2026">27\.12\.2026<\/span>/);

  const dated = render('?datum=2026-12-26', 'summary', { groups, games, turnier: { abschluss: false } }).html;
  assert.match(dated, /<span class="pg title-clock" data-date="26\.12\.2026">26\.12\.2026<\/span>/);
  assert.doesNotMatch(dated, /class="ticker"|class="pg clock"/);
});

test('Gruppen ohne K.-o.-Weiterkommen markieren die besten drei Plätze als Gold, Silber und Bronze', () => {
  const groups = [{ id: 'group', anzeige: 'Open', modus: 'einzel', weiter: 0, spieler: ['Alpha', 'Beta', 'Gamma', 'Delta'] }];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Delta', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Gamma', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Delta', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Gamma', b: 'Delta', punkte: [11, 3], punktefix: true }
  ];
  const { html } = render('', 'einzel', { groups, games });
  assert.match(html, /<tr class="r1 q"/);
  assert.match(html, /<tr class="r2 q"/);
  assert.match(html, /<tr class="r3 q"/);
  assert.match(html, /Die besten drei Plätze/);

  const summary = render('', 'summary', { groups, games, turnier: { abschluss: false } }).html;
  assert.doesNotMatch(summary, /podium-list|Sieger der Halbfinale/);
  assert.match(summary, /<tr class="r1 q"/);
  assert.match(summary, /<tr class="r2 q"/);
  assert.match(summary, /<tr class="r3 q"/);
  assert.match(summary, /s-group-champion/);
  assert.match(summary, /Gratulation an den Sieger<\/div><div class="big">Alpha<\/div>/);
});

test('abgeschlossene Gruppe ohne Weiterkommen gratuliert nach den Ergebnissen dem Tabellenführer', () => {
  const groups = [{ id: 'group', anzeige: 'Open', modus: 'einzel', weiter: 0, spieler: ['Alpha', 'Beta', 'Gamma'] }];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Gamma', b: 'Alpha', spielDatum: '2026-12-26', punkte: [11, 8], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Gamma', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 5], punktefix: true }
  ];
  const html = render('?datum=2026-12-26', 'einzel', { groups, games }).html;
  assert.match(html, /Alle 3 Spiele der Gruppe beendet/);
  assert.match(html, /<section class="slide s-games s-group-champion">.*?Gratulation an den Sieger<\/div><div class="big">Gamma<\/div>/);
  assert.ok(html.indexOf('Alle 3 Spiele der Gruppe beendet') < html.indexOf('s-group-champion'));

  const manual = [{ ...groups[0], rangliste: { Alpha: { rang: 1 }, Gamma: { rang: 2 } } }];
  assert.match(render('', 'einzel', { groups: manual, games, today: '2026-12-28' }).html,
    /Gratulation an den Sieger<\/div><div class="big">Alpha<\/div>/);
});

test('keine Gruppensieger bei offenen, fehlenden, ausgefilterten oder weiterführenden Spielen', () => {
  const group = { id: 'group', modus: 'einzel', weiter: 0, spieler: ['Alpha', 'Beta', 'Gamma'] };
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', spielDatum: '2026-12-26', punkte: [11, 8], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Gamma', spielDatum: '2026-12-26', punkte: [11, 5], punktefix: true }
  ];
  const cases = [
    { games: games.slice(0, 2) },
    { games: [games[0], games[1], { ...games[2], punktefix: false }] },
    { games: [games[0], games[1], { ...games[2], punkte: [0, 0] }] },
    { games: [games[0], games[1], { ...games[2], punkte: [11, 11] }] },
    { games: [games[0], games[1], { ...games[2], spielDatum: '2026-12-27' }] },
    { games: [...games, { ...games[2], spielDatum: '2026-12-27', punkte: null }] },
    { groups: [{ ...group, weiter: 2 }] },
    { groups: [{ ...group, weiter: undefined }] },
    { groups: [{ ...group, weiterNach: [{ platz: 1, gruppe: 'final' }] }] }
  ];
  for (const options of cases) {
    const html = render('?datum=2026-12-26', 'einzel', { groups: [group], games, ...options }).html;
    assert.doesNotMatch(html, /s-group-champion/);
  }
});

test('abgeschlossene Doppelgruppe gratuliert beiden Spielern auch auf Vietnamesisch', () => {
  const groups = [{ id: 'group', modus: 'doppel', weiter: 0, paare: ['ab', 'cd'] }];
  const pairs = [{ id: 'ab', spieler: ['Alpha', 'Beta'] }, { id: 'cd', spieler: ['Gamma', 'Delta'] }];
  const games = [{ gruppe: 'group', modus: 'doppel', a: 'ab', b: 'cd', punkte: [4, 11], punktefix: true }];
  const html = render('?lang=vn', 'paar', { groups, pairs, games }).html;
  assert.match(html, /s-group-champion.*?Chúc mừng cặp đôi vô địch<\/div><div class="big pair">Gamma<br>&amp;<br>Delta<\/div>/);
});

test('K.-o.-Karten zeigen Klassen in der Beschreibungszeile statt neben dem Namen', () => {
  const players = [
    { id: 'Alpha', name: 'Nguyễn Trung Đức', skill: 'B+', altersklasse: 'U60+', beschreibung: 'Verein & Team' },
    { id: 'Beta', name: 'Beta', altersklasse: '60+' }
  ];
  const groups = [
    { id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] },
    { id: 'semi', modus: 'einzel', typ: 'halbfinale' }
  ];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', zeit: '09:00' },
    { gruppe: 'semi', modus: 'einzel', a: 'Alpha', b: 'Beta', zeit: '10:00' }
  ];
  const options = { players, groups, games };
  const html = render('', 'einzel', options).html;
  const ko = html.match(/<section class="slide s-games s-ko">.*?<\/section>/)[0];
  assert.match(ko, /Nguyễn Trung Đức<\/span><\/span><span class="ds">B\+ · U60\+ · Verein &amp; Team<\/span>/);
  assert.match(ko, /Beta<\/span><\/span><span class="ds">60\+<\/span>/);
  assert.doesNotMatch(ko, /class="tags"/);
  const plan = html.match(/<section class="slide s-games s-plan">.*?<\/section>/)[0];
  assert.match(plan, /class="tags"/);
  const hidden = render('', 'einzel', { ...options, turnier: { zeigeKlassen: false } }).html
    .match(/<section class="slide s-games s-ko">.*?<\/section>/)[0];
  assert.match(hidden, /<span class="ds">Verein &amp; Team<\/span>/);
  assert.doesNotMatch(hidden, /U60\+|B\+|60\+/);
});

test('Finale gratuliert beiden Spielern getrennt und maskiert ihre Namen', () => {
  const players = [
    { id: 'Alpha', name: 'Nguyễn Trung Đức' }, { id: 'Beta', name: 'Nguyễn Xuân Anh Tú' },
    { id: 'Gamma', name: 'Gamma & Co' }, { id: 'Delta', name: 'Delta' }
  ];
  const pairs = [{ id: 'ab', spieler: ['Alpha', 'Beta'] }, { id: 'cd', spieler: ['Gamma', 'Delta'] }];
  const groups = [{ id: 'final', modus: 'doppel', typ: 'finale' }];
  const games = [{ gruppe: 'final', modus: 'doppel', a: 'cd', b: 'ab', punkte: [11, 5] }];
  const html = render('', 'paar', { players, pairs, groups, games }).html;
  assert.match(html, /class="final-showcase pair-champion".*?<div class="big pair">Gamma &amp; Co<br>&amp;<br>Delta<\/div>/);
});

test('Doppel-Ergebnisse rollen einschließlich Balken; K.-o.-Spiele bleiben unverändert', () => {
  const pairs = [
    { id: 'ab', spieler: ['Alpha', 'Beta'] },
    { id: 'cd', spieler: ['Gamma', 'Delta'] }
  ];
  const groups = [
    { id: 'group', modus: 'doppel', paare: ['ab', 'cd'] },
    { id: 'final', modus: 'doppel', typ: 'finale' }
  ];
  const games = [
    { gruppe: 'group', modus: 'doppel', a: 'ab', b: 'cd', punkte: [11, 5], punktefix: true },
    { gruppe: 'group', modus: 'doppel', a: 'ab', b: 'cd', punkte: [11, 7], punktefix: true },
    { gruppe: 'final', modus: 'doppel', a: 'ab', b: 'cd', punkte: [11, 9] },
    { gruppe: 'final', modus: 'doppel', a: 'ab', b: 'cd', zeit: '16:43', punkte: [0, 0] }
  ];
  const { html } = render('', 'paar', { pairs, groups, games });
  const results = html.match(/<section class="slide s-games">.*?<\/section>/)[0];
  assert.match(results, /mc-roll/);
  assert.match(results, /Alle 2 Spiele der Gruppe beendet/);
  assert.match(results, /--dist:1072px/);
  const ko = html.match(/<section class="slide s-games s-ko">.*?<\/section>/)[0];
  assert.match(ko, /11<\/span><i>:<\/i><span class="l">9/);
  assert.match(ko, /16:43/);
  assert.doesNotMatch(ko, /open-games/);
});

test('der offene Zähler ist auch auf Vietnamesisch verfügbar', () => {
  const { html } = render('?lang=vn', 'einzel', {
    groups: [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }],
    games: []
  });
  assert.match(html, /Còn 1 trận chưa hoàn tất/);
  const complete = render('?lang=vn', 'einzel', {
    groups: [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }],
    games: [{ gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 5], punktefix: true }]
  }).html;
  assert.match(complete, /Tất cả 1 trận trong bảng đã kết thúc/);
});

test('Abschlusszähler zählt Spiele des ausgewählten Tages nur einmal', () => {
  const groups = [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta', 'Gamma'] }];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 5], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', spielDatum: '2026-12-26', punkte: [11, 7], punktefix: true },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Gamma', spielDatum: '2026-12-27', punkte: [11, 4], punktefix: true }
  ];
  const options = { groups, games };
  const de = render('?datum=2026-12-26', 'einzel', options).html;
  assert.match(de, /Alle 2 Spiele der Gruppe beendet/);
  assert.equal((de.match(/<div class="mc" /g) || []).length, 4);
  const vn = render('?datum=2026-12-26&lang=vn', 'einzel', options).html;
  assert.match(vn, /Tất cả 2 trận trong bảng đã kết thúc/);
});

test('ohne Datum bleiben alle Spiele und manuelle Tabellenwerte sichtbar', () => {
  const { html } = render('', 'einzel', { today: '2026-12-28' });
  assert.match(html, /13:42/);
  assert.match(html, /16:43/);
  assert.match(html, />99</);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">8/);
});

test('ohne Datumsparameter wird das nächste verfügbare Datum gewählt und auf der Titelfolie gezeigt', () => {
  const { html } = render('', 'einzel', { today: '2026-12-25' });
  const title = html.match(/<section class="slide s-title">.*?<\/section>/)[0];
  assert.match(title, /<span class="pg clock title-clock" data-date="26\.12\.2026">26\.12\.2026 12:00<\/span>/);
  assert.match(html, /09:15/);
  assert.doesNotMatch(html, /13:42/);
  const todayTitle = render('', 'einzel', { today: '2026-12-26' }).html
    .match(/<section class="slide s-title">.*?<\/section>/)[0];
  assert.match(todayTitle, /data-date="26\.12\.2026">26\.12\.2026 12:00<\/span>/);
});

test('nach allen Ergebnissen des Spieltags steht das Datum ohne Uhr und Ticker auf jeder Folie', () => {
  const groups = [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }];
  const games = [
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3], punktefix: true },
    { gruppe: 'group', modus: 'doppel', a: 'ab', b: 'cd', spielDatum: '2026-12-26', punkte: [11, 4] },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-27', punkte: [0, 0] }
  ];
  const pairs = [{ id: 'ab', spieler: ['Alpha', 'Beta'] }, { id: 'cd', spieler: ['Gamma', 'Delta'] }];
  const options = { groups, games, pairs, today: '2026-12-26' };
  for (const [search, date] of [['?datum=2026-12-26', '26.12.2026'], ['', '26.12.2026'], ['?datum=2026-12-26&lang=vn', '26/12/2026']]) {
    const { html } = render(search, 'einzel', options);
    const slides = html.match(/<section class="slide .*?<\/section>/g);
    assert.ok(slides.some(s => s.includes('s-title')));
    assert.ok(slides.some(s => s.includes('s-end')));
    for (const slide of slides) {
      assert.ok(slide.includes('<span class="pg title-clock" data-date="' + date + '">' + date + '</span>'));
    }
    assert.doesNotMatch(html, /class="pg clock|>12:00</);
    assert.doesNotMatch(html, /class="ticker"/);
  }
});

test('die Uhr bleibt bei offenen Spielen jeglichen Modus oder unbekanntem Spieltag sichtbar', () => {
  const groups = [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }];
  const finished = { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3] };
  const openDouble = { gruppe: 'group', modus: 'doppel', a: 'ab', b: 'cd', spielDatum: '2026-12-26', punkte: [0, 0] };
  const pairs = [{ id: 'ab', spieler: ['Alpha', 'Beta'] }, { id: 'cd', spieler: ['Gamma', 'Delta'] }];
  const open = render('?datum=2026-12-26', 'einzel', { groups, games: [finished, openDouble], pairs, today: '2026-12-26' }).html;
  assert.match(open, /class="pg clock title-clock".*?>26\.12\.2026 12:00<\/span>/);
  assert.match(open, /class="pg clock">12:00<\/span>/);
  assert.doesNotMatch(open.match(/<section class="slide s-end.*?<\/section>/)[0], /class="foot"/);
  const empty = render('?datum=2026-12-27', 'einzel', { groups, games: [finished], today: '2026-12-26' }).html;
  assert.match(empty, /class="pg clock title-clock"/);
  const undated = render('', 'einzel', { groups, games: [{ ...finished, spielDatum: undefined }], today: '2026-12-26' }).html;
  assert.match(undated, /class="pg clock title-clock"/);
});

test('Abschlussfolie verwendet bei offenen Spielen den passenden Text', () => {
  const groups = [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }];
  const completed = { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3] };
  const open = { ...completed, spielDatum: '2026-12-27', punkte: [0, 0] };
  const turnier = { abschluss: { text: { de: 'Mitgefiebert', vn: 'Đã cổ vũ' }, textOffen: { de: 'Mitfiebern', vn: 'Cổ vũ' } } };
  const options = { groups, games: [completed, open], turnier, today: '2026-12-28' };
  assert.match(render('?datum=2026-12-26', 'einzel', options).html, /<p class="t-sub">Mitgefiebert<\/p>/);
  assert.match(render('?datum=2026-12-27', 'einzel', options).html, /<p class="t-sub">Mitfiebern<\/p>/);
  assert.match(render('?datum=2026-12-27&lang=vn', 'einzel', options).html, /<p class="t-sub">Cổ vũ<\/p>/);
  assert.match(render('', 'einzel', options).html, /<p class="t-sub">Mitfiebern<\/p>/);
  assert.match(render('?datum=2026-12-27', 'einzel', { ...options, turnier: { abschluss: { text: 'Bestehender Text' } } }).html,
    /<p class="t-sub">Bestehender Text<\/p>/);
});

test('Meinspiel-Folie lässt den Standardturnier-Parameter weg', () => {
  const { html } = render('', 'einzel', { turnier: { meinspielFolie: true } });
  assert.match(html, /href="https:\/\/example\.test\/meinspiel\.php\?lang=de"/);
  assert.doesNotMatch(html, /turnier=demo/);
});

test('Meinspiel-Folie behält den Turnierparameter für abweichende Turniere', () => {
  const { html } = render('', 'einzel', {
    turnier: { meinspielFolie: true },
    turnierCode: 'he-2027',
    defaultTurnier: 'noel26'
  });
  assert.match(html, /href="https:\/\/example\.test\/meinspiel\.php\?turnier=he-2027&amp;lang=de"/);
});

test('ungültige und leere Datumsparameter werden abgewiesen', () => {
  for (const search of ['?datum=', '?datum=2026-02-29', '?datum=2026-2-03', '?datum=0000-01-01']) {
    assert.match(render(search).error, /Ungültiger Parameter datum/);
  }
  assert.equal(render('?datum=2024-02-29').error, undefined);
});

test('die Ansicht filtert weiterhin nach Spielmodus', () => {
  assert.doesNotMatch(render('?datum=2026-12-26', 'paar').html, /Gratulation an den Sieger/);
});

test('Ticker zeigt das früheste offene Spiel je Feld für alle Spielmodi', () => {
  const options = {
    today: '2026-12-28',
    groups: [
      { id: 'singles', anzeige: 'Gruppe A', modus: 'einzel', spieler: ['Alpha', 'Beta'] },
      { id: 'doubles', anzeige: 'Gruppe B', modus: 'doppel', paare: ['ab', 'cd'] }
    ],
    pairs: [{ id: 'ab', spieler: ['Alpha', 'Beta'] }, { id: 'cd', spieler: ['Gamma', 'Delta'] }],
    courts: [{ id: 'A', name: 'Feld 1' }, { id: 'B', name: 'Feld 2' }],
    games: [
      { gruppe: 'singles', modus: 'einzel', court: 'A', spielDatum: '2026-12-26', zeit: '08:00', a: 'Alpha', b: 'Beta', punkte: [11, 3] },
      { gruppe: 'singles', modus: 'einzel', court: 'A', spielDatum: '2026-12-26', zeit: '08:15', a: null, b: null, punkte: [0, 0] },
      { gruppe: 'singles', modus: 'einzel', court: 'A', spielDatum: '2026-12-26', zeit: '08:30', a: 'Alpha', b: 'Unknown', punkte: [0, 0] },
      { gruppe: 'doubles', modus: 'doppel', court: 'B', spielDatum: '2026-12-26', zeit: '09:00', a: 'ab', b: null, punkte: [0, 0] },
      { gruppe: 'singles', modus: 'einzel', court: 'A', spielDatum: '2026-12-27', zeit: '07:00', a: 'Beta', b: 'Alpha', punkte: [0, 0] },
      { gruppe: 'singles', modus: 'einzel', court: 'A', spielDatum: '2026-12-26', zeit: '09:00', a: 'Alpha', b: 'Beta', punkte: [0, 0] },
      { gruppe: 'doubles', modus: 'doppel', court: 'B', spielDatum: '2026-12-26', zeit: '10:00', a: 'ab', b: 'cd', punkte: null },
      { gruppe: 'singles', modus: 'einzel', court: 'B', spielDatum: '2026-12-26', zeit: '00:00', a: 'Alpha', b: 'Beta' },
      { gruppe: 'singles', modus: 'einzel', zeit: '06:00', a: 'Alpha', b: 'Beta' }
    ]
  };
  const ticker = html => html.match(/<span class="ticker">.*?<\/span><\/span>/)[0];
  const all = ticker(render('', 'einzel', options).html);
  assert.match(all, /<strong class="ticker-heading">Feld 1: 09:00<\/strong> Gruppe A · Alpha gegen Beta/);
  assert.match(all, /<strong class="ticker-heading">Feld 2: 10:00<\/strong> Gruppe B · Alpha &amp; Beta gegen Gamma &amp; Delta/);
  assert.doesNotMatch(all, /08:00|08:15|08:30|07:00|00:00|06:00|Ergebnis ausstehend/);
  const filtered = ticker(render('?datum=2026-12-27', 'einzel', options).html);
  assert.match(filtered, /<strong class="ticker-heading">Feld 1: 07:00<\/strong> Gruppe A · Beta gegen Alpha/);
  assert.doesNotMatch(filtered, /Feld 2|09:00/);
});

test('Ticker entfällt ohne offene Spiele mit Feld und Uhrzeit', () => {
  const { html } = render('', 'einzel', {
    groups: [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }],
    games: [{ gruppe: 'group', modus: 'einzel', court: 'A', zeit: '09:00', a: 'Alpha', b: 'Beta', punkte: [11, 3] }]
  });
  assert.doesNotMatch(html, /class="ticker"/);
});

test('Ticker entfällt, wenn noch keine Begegnung vollständig besetzt ist', () => {
  const { html } = render('', 'einzel', {
    groups: [{ id: 'group', modus: 'einzel', spieler: ['Alpha', 'Beta'] }],
    games: [{ gruppe: 'group', modus: 'einzel', court: 'A', zeit: '09:00', a: 'Alpha', b: null, punkte: [0, 0] }]
  });
  assert.doesNotMatch(html, /class="ticker"/);
});

test('Ticker verwendet die lokalisierte Folienbeschreibung als Gruppennamen', () => {
  const options = {
    groups: [{ id: 'group', anzeige: 'A', beschreibung: { de: 'Herreneinzel · Gruppe A', vn: 'Đơn nam · Bảng A' }, modus: 'einzel', spieler: ['Alpha', 'Beta'] }],
    games: [{ gruppe: 'group', modus: 'einzel', court: 'A', zeit: '09:00', a: 'Alpha', b: 'Beta', punkte: [0, 0] }]
  };
  const ticker = html => html.match(/<span class="ticker">.*?<\/span><\/span>/)[0];
  assert.match(ticker(render('?lang=de', 'einzel', options).html), /Herreneinzel · Gruppe A · Alpha gegen Beta/);
  assert.match(ticker(render('?lang=vn', 'einzel', options).html), /Đơn nam · Bảng A · Alpha gặp Beta/);
});
