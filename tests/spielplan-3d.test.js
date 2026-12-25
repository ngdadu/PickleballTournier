const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createDataset, createTimeAxis, participantEntries } = require('../src/spielplan-3d.js');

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
    id: 'a', name: 'Anna', group: 'g', groupName: 'Gruppe A',
    date: '2026-12-26', time: '09:00', court: 'C', match: 'Anna & Binh gegen Chi'
  });
  assert.equal(result.points[3].match, 'Anna gegen noch offen');
  assert.equal(result.points[4].name, 'Halbfinale · 27.12.2026 11:20 · Feld 1 · Seite B');
  assert.equal(result.unknown, 1);
  assert.deepEqual(result.warnings, []);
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
