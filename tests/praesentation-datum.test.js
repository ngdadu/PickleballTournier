const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'src', 'praesentation.js'), 'utf8');

function render(search, view = 'einzel') {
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
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Beta', spielDatum: '2026-12-26', punkte: [11, 3] },
    { gruppe: 'group', modus: 'einzel', a: 'Alpha', b: 'Gamma', spielDatum: '2026-12-27', punkte: [11, 8] },
    { gruppe: 'group', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-26', zeit: '09:15', punkte: [0, 0] },
    { gruppe: 'group', modus: 'einzel', a: 'Beta', b: 'Delta', zeit: '13:42', punkte: [0, 0] },
    { gruppe: 'final', modus: 'einzel', a: 'Gamma', b: 'Delta', spielDatum: '2026-12-27', punkte: [11, 6] },
    { gruppe: 'final2', modus: 'einzel', a: 'Alpha', b: 'Beta', punkte: [11, 4] },
    { gruppe: 'final', modus: 'einzel', a: 'Alpha', b: 'Delta', zeit: '16:43', punkte: [0, 0] },
    { gruppe: 'semi', modus: 'einzel', a: 'Beta', b: 'Gamma', spielDatum: '2026-12-27', punkte: [11, 9] }
  ];
  const context = {
    window: { ANSICHT: view, TURNIER: { sprache: 'de', meinspielFolie: false }, SPIELER: players, GRUPPEN: groups, SPIELE: games, PAARE: [] },
    document: { documentElement: {}, body, getElementById: () => deck },
    location: { search }, URLSearchParams, Date, Intl, console, innerWidth: 1920, innerHeight: 1080
  };
  try { vm.runInNewContext(script, context); } catch (e) { if (e !== stop) throw e; }
  return { html, error: body.textContent };
}

test('filtert Spiele und Tabellen, behält aber abgeschlossene Finals', () => {
  const { html } = render('?datum=2026-12-26');
  assert.match(html, /11<\/span><i>:<\/i><span class="l">3/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">8/);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">6/);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">4/);
  assert.doesNotMatch(html, /11<\/span><i>:<\/i><span class="l">9/);
  assert.doesNotMatch(html, /13:42|16:43|>99</);
  assert.match(html, /09:15/);
  assert.match(html, /<td class="c-gp"><span class="sd">1<\/span><\/td>/);
  assert.doesNotMatch(html, /<td class="c-gp"><span class="sd">2<\/span><\/td>/);
  const groupResults = html.match(/<section class="slide s-games">.*?<\/section>/)[0];
  assert.equal((groupResults.match(/<div class="mc" /g) || []).length, 4);
});

test('ohne Datum bleiben alle Spiele und manuelle Tabellenwerte sichtbar', () => {
  const { html } = render('');
  assert.match(html, /13:42/);
  assert.match(html, /16:43/);
  assert.match(html, />99</);
  assert.match(html, /11<\/span><i>:<\/i><span class="l">8/);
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
