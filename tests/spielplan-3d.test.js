const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {
  createDataset, createTimeAxis, participantEntries, highlightMatcher, courtEntries,
  groupType, participantTimeline, categoryCoordinate, drawTimeLabel
} = require('../src/spielplan-3d.js');

const data = {
  SPIELER: [{ slug: 'a', name: 'Anna' }, { slug: 'b', name: 'Binh' }, { slug: 'c', name: 'Chi' }],
  PAARE: [{ slug: 'ab', spieler: ['a', 'b'] }],
  GRUPPEN: [{ slug: 'g', beschreibung: { de: 'Gruppe A' }, anzeige: { de: 'Halbfinale', vn: 'Bán kết' } }],
  SPIELE: [
    { gruppe: 'g', modus: 'doppel', spielDatum: '2026-12-26', zeit: '09:00', court: 'C', a: 'ab', b: ['c'] },
    { gruppe: 'g', modus: 'einzel', spielDatum: '2026-12-27', zeit: '11:20', court: 'A', a: 'a', b: null }
  ]
};

test('beginnt die Zeitachse eine Stunde vor dem ersten Spiel und erhält Zeitabstände', () => {
  const times = ['2026-12-26 09:00', '2026-12-26 09:40', '2026-12-27 09:00'];
  const axis = createTimeAxis(times);
  assert.equal(axis.origin, '2026-12-26 08:00');
  assert.equal(axis.position(times[0]) - axis.min, 60);
  assert.equal(axis.position(times[1]) - axis.position(times[0]), 40);
  assert.equal(axis.position(times[2]) - axis.position(times[1]), 60);
  assert.equal(axis.max, axis.position(times[2]));
});

test('berechnet den Achsenanfang vor Mitternacht am Vortag', () => {
  const axis = createTimeAxis(['2026-12-26 00:20']);
  assert.equal(axis.origin, '2026-12-25 23:20');
  assert.equal(axis.max - axis.min, 60);
});

test('erstellt je bekannter Person einen Punkt mit Spiel- und Feldinformationen', () => {
  const result = createDataset(data);
  assert.equal(result.points.length, 5);
  assert.deepEqual(result.points[0], {
    id: 'a', name: 'Anna', members: ['a'], group: 'g', groupName: 'Gruppe A',
    groupType: 'runde',
    date: '2026-12-26', time: '09:00', court: 'C', gameId: 0, match: 'Anna & Binh gegen Chi'
  });
  assert.equal(result.points[3].match, 'Anna gegen noch offen');
  assert.equal(result.points[4].name, 'Halbfinale · 27.12.2026 11:20 · Feld 1 · Seite B');
  assert.equal(result.unknown, 1);
  assert.deepEqual(result.warnings, []);
});

test('hebt nur die Person oder das gewählte Paar hervor, nicht Mitspieler und Gegner', () => {
  const game = (mode, time, a, b, gruppe = 'g') =>
    ({ gruppe, modus: mode, spielDatum: '2026-12-26', zeit: time, court: 'A', a, b });
  const input = {
    SPIELER: ['a', 'b', 'c', 'd', 'e'].map(id => ({ slug: id, name: id.toUpperCase() })),
    PAARE: [
      { slug: 'ab', spieler: ['a', 'b'] }, { slug: 'cd', spieler: ['c', 'd'] },
      { slug: 'bd', spieler: ['b', 'd'] }, { slug: 'ce', spieler: ['c', 'e'] }
    ],
    GRUPPEN: [{ slug: 'g', typ: 'gruppe' }, { slug: 'ko', typ: 'finale' }],
    SPIELE: [
      game('doppel', '09:00', 'ab', 'cd'),
      game('einzel', '09:20', 'a', 'e'),
      game('doppel', '09:40', 'bd', 'ce'),
      game('einzel', '10:00', 'c', 'e'),
      game('einzel', '10:20', 'b', null, 'ko'),
      game('doppel', '10:40', 'ab', 'ce')
    ]
  };
  for (const mode of ['person', 'participant']) {
    const points = createDataset(input, mode).points;
    const selectedGames = id => [...new Set(points.filter(highlightMatcher(points, { type: 'person', value: id })).map(p => p.gameId))].sort();
    assert.deepEqual(selectedGames('a'), [0, 1, 5]);
    if (mode === 'participant') {
      assert.deepEqual(selectedGames('pair:a:b'), [0, 5]);
      assert.deepEqual(points.filter(highlightMatcher(points, { type: 'person', value: 'pair:a:b' })).map(p => p.id),
        ['pair:a:b', 'pair:a:b']);
    }
    assert.deepEqual(selectedGames('unknown:4'), [4]);
    assert.deepEqual(points.filter(highlightMatcher(points, { type: 'person', value: 'a' }))
      .filter(p => p.gameId === 0).map(p => p.id),
    mode === 'person' ? ['a'] : ['pair:a:b']);
    assert.ok(points.filter(highlightMatcher(points, { type: 'group', value: 'ko' })).every(p => p.gameId === 4));
    assert.ok(points.filter(highlightMatcher(points, { type: 'time', value: '2026-12-26 10:00' })).every(p => p.gameId === 3));
  }
  const courtPoints = createDataset(data).points;
  assert.deepEqual([...new Set(courtPoints
    .filter(highlightMatcher(courtPoints, { type: 'court', value: 'C' })).map(p => p.gameId))], [0]);
});

test('ordnet die Spiele der ausgewählten Person oder des Teilnehmers als Zeitlinie', () => {
  const input = {
    ...data,
    SPIELER: [...data.SPIELER, { slug: 'd', name: 'Duy' }],
    PAARE: [...data.PAARE, { slug: 'cd', spieler: ['c', 'd'] }],
    GRUPPEN: [{ slug: 'g', typ: 'gruppe' }],
    SPIELE: [
      { gruppe: 'g', modus: 'einzel', spielDatum: '2026-12-27', zeit: '10:00', court: 'A', a: 'a', b: 'c' },
      { gruppe: 'g', modus: 'doppel', spielDatum: '2026-12-26', zeit: '09:00', court: 'B', a: 'ab', b: 'cd' },
      { gruppe: 'g', modus: 'einzel', spielDatum: '2026-12-26', zeit: '08:00', court: 'A', a: 'b', b: 'c' }
    ]
  };
  const people = createDataset(input, 'person').points;
  const participants = createDataset(input, 'participant').points;
  assert.deepEqual(participantTimeline(people, { type: 'person', value: 'a' }).map(p => p.gameId), [1, 0]);
  assert.deepEqual(participantTimeline(participants, { type: 'person', value: 'pair:a:b' }).map(p => p.gameId), [1]);
  assert.deepEqual(participantTimeline(people, { type: 'group', value: 'g' }), []);
});

test('zeigt im Teilnehmertyp Doppelpaare als einen Eintrag und Einzelpersonen getrennt', () => {
  const result = createDataset(data, 'participant');
  assert.equal(result.points.length, 4);
  assert.deepEqual(result.points.map(p => p.name), ['Anna & Binh', 'Chi', 'Anna', 'Halbfinale · 27.12.2026 11:20 · Feld 1 · Seite B']);
  assert.equal(result.points[0].id, 'pair:a:b');
  assert.equal(result.points[0].court, 'C');
  assert.equal(result.unknown, 1);
});

test('zeigt offene K.-o.-Spiele einmal und behält bekannte Teilnehmer', () => {
  const games = [
    { gruppe: 'ko', modus: 'einzel', spielDatum: '2026-12-27', zeit: '09:00', court: 'B', a: null, b: null },
    { gruppe: 'ko', modus: 'einzel', spielDatum: '2026-12-26', zeit: '11:20', court: 'A', a: 'a', b: null },
    { gruppe: 'ko', modus: 'einzel', spielDatum: '2026-12-26', zeit: '11:00', court: 'C', a: null, b: 'b' }
  ];
  const input = { ...data, GRUPPEN: [{ slug: 'ko', typ: 'halbfinale', anzeige: 'Halbfinale' }], SPIELE: games };
  for (const mode of ['person', 'participant']) {
    const result = createDataset(input, mode);
    const entries = participantEntries(result.points);
    assert.equal(result.unknown, 4);
    assert.equal(result.points.length, 5);
    assert.deepEqual(participantTimeline(result.points, { type: 'person', value: 'unknown:0' }), []);
    assert.deepEqual(entries.map(([, name]) => name), [
      'Anna', 'Binh', 'Halbfinale · 26.12.2026 11:00 · Feld 3',
      'Halbfinale · 26.12.2026 11:20 · Feld 1', 'Halbfinale · 27.12.2026 09:00 · Feld 2'
    ]);
    assert.equal(result.points.filter(p => p.open && p.date === '2026-12-27').length, 1);
    assert.equal(result.points.find(p => p.open && p.date === '2026-12-27').match, 'noch offen gegen noch offen');
  }
});

test('meldet fehlende Daten und überspringt ungültige Zuordnungen und Termine', () => {
  assert.throws(() => createDataset({}), /SPIELER/);
  const result = createDataset({ ...data, SPIELE: [
    { gruppe: 'g', modus: 'doppel', spielDatum: '2026-12-26', zeit: '09:00', court: 'B', a: 'fehlt', b: 'ab' },
    { gruppe: 'g', modus: 'einzel', spielDatum: '2026-12-26', zeit: '00:00', court: 'A', a: 'a', b: 'b' },
    { gruppe: 'fehlt', modus: 'einzel', spielDatum: '2026-12-26', zeit: '09:00', court: 'A', a: 'a', b: 'b' }
  ] });
  assert.equal(result.points.length, 0);
  assert.equal(result.warnings.length, 3);
});

test('verwendet die Courts des gewählten Turniers auch bei anderen Kennungen', () => {
  const input = {
    ...data,
    COURTS: [
      { slug: 'nord', name: { de: 'Nordhalle', vn: 'Sân Bắc' } },
      { slug: 'sued', name: 'Südhalle' },
      { slug: 'west', name: 'Westhalle' },
      { slug: 'ost', name: 'Osthalle' }
    ],
    SPIELE: [{ ...data.SPIELE[1], court: 'ost' }, { ...data.SPIELE[1], court: 'unbekannt' }]
  };
  const courts = courtEntries(input);
  assert.deepEqual(courts.map(c => c.name), ['Nordhalle', 'Südhalle', 'Westhalle', 'Osthalle', 'Court unbekannt']);
  assert.deepEqual(courts.map(c => c.nameColor), ['Weiß', 'Gelb', 'Schwarz', 'Blau', 'Rot']);
  const result = createDataset(input);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.points[1].name, 'Halbfinale · 27.12.2026 11:20 · Osthalle · Seite B');
  assert.equal(result.points[3].name, 'Halbfinale · 27.12.2026 11:20 · Court unbekannt · Seite B');
});

test('fasst Gruppentypen für die Feldansicht in Runden, Halbfinale und Finale zusammen', () => {
  assert.equal(groupType('gruppe'), 'runde');
  assert.equal(groupType('halbfinale'), 'halbfinale');
  for (const type of ['achtelfinale', 'viertelfinale', 'platz3', 'finale']) {
    assert.equal(groupType(type), 'finale');
  }
  assert.equal(groupType(undefined), 'runde');
});

test('beginnt Kategorienachsen einen Platz nach dem Nullpunkt', () => {
  const size = 400, count = 3;
  const first = categoryCoordinate(0, count, size);
  const last = categoryCoordinate(count - 1, count, size);
  assert.equal(first - (-size / 2), size / (count + 1));
  assert.equal(size / 2 - last, size / (count + 1));
  assert.equal(categoryCoordinate(0, 1, size), 0);
});

test('zeichnet bei markierten Kugeln die Uhrzeit direkt daneben', () => {
  const drawn = [];
  const ctx = { save() {}, restore() {}, fillText: (...args) => drawn.push(args) };
  drawTimeLabel(ctx, { x: 20, y: 30 }, 8, '09:20');
  assert.deepEqual(drawn, [['09:20', 32, 30]]);
});

test('verwendet Spielfelder standardmäßig auf der Z-Achse', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'spielplan-3d.html'), 'utf8');
  assert.match(html, /<select id="z-axis">\s*<option value="court">Spielfelder<\/option>/);
});

test('lädt die Daten und den Titel über das Turnier-Routing', () => {
  const src = path.join(__dirname, '..', 'src');
  const html = fs.readFileSync(path.join(src, 'spielplan-3d.html'), 'utf8');
  const loader = html.match(/<script>\s*(if \(typeof window\.turnierDataUrl[\s\S]*?)<\/script>/)[1];
  for (const [query, expected] of [['?turnier=demo', 'demo'], ['', 'noel26']]) {
    const loaded = [];
    const context = vm.createContext({ location: { search: query }, URLSearchParams });
    context.window = context;
    context.TURNIER_DEFAULT = 'noel26';
    context.document = {
      write(markup) {
        const url = markup.match(/src="([^"]+)"/)[1].split('?')[0];
        loaded.push(url);
        vm.runInContext(fs.readFileSync(path.join(src, url), 'utf8'), context);
      }
    };
    vm.runInContext(fs.readFileSync(path.join(src, 'turnier-routing.js'), 'utf8'), context);
    vm.runInContext(loader, context);
    assert.equal(context.TURNIER_CODE, expected);
    assert.ok(loaded.every(url => url.startsWith(`data-${expected}/`)));
    assert.ok(loaded.includes(`data-${expected}/turnier.js`));
    assert.ok(context.TURNIER.titel.de);
    assert.equal(createDataset(context).warnings.length, 0);
  }
});

test('berücksichtigt bei den Turnierdaten jede Begegnung einschließlich offener K.-o.-Spiele', () => {
  const context = { window: {} };
  for (const file of ['spieler', 'paare', 'gruppen', 'spiele']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'data-noel26', file + '.js'), 'utf8'), context);
  }
  const result = createDataset(context.window, 'participant');
  assert.deepEqual(result.warnings, []);
  const unresolvedGames = context.window.SPIELE.filter(game => !game.a && !game.b);
  assert.equal(result.points.length, context.window.SPIELE.length * 2 - unresolvedGames.length);
  assert.equal(result.points.filter(p => p.open).length, unresolvedGames.length);
  assert.ok(result.points.some(p => p.name === 'Damendoppel · Halbfinale · 26.12.2026 14:20 · Feld 2'));
  assert.ok(result.points.some(p => p.name === 'Damendoppel · Halbfinale · 26.12.2026 14:20 · Feld 3'));
  assert.deepEqual([...new Set(result.points.map(p => p.date))].sort(), ['2026-12-26', '2026-12-27']);
});
