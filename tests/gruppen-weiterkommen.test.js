const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('K.-o.-Runden speichern Mixed und prüfen Weiterleitungen ohne alte Daten zu verlieren', () => {
  const php = process.env.PHP_BINARY || 'php';
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gruppen-test-'));
  const files = [];
  const put = (name, contents) => {
    const target = path.join(root, ...name.split('/'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
    files.push(target);
  };
  const copy = name => put(name, fs.readFileSync(path.join(__dirname, '..', 'src', ...name.split('/'))));
  try {
    ['admin/gruppen.php', 'admin/admin-lib.php', 'admin/turnier-configsreader.php', 'lib/js-daten.php'].forEach(copy);
    put('configs/admin-configs.php', '<?php const NUR_LOKAL = true;');
    put('configs/turnier-configs.php', "<?php const AKTUELLES_TURNIER = 'test';");
    put('data-test/spieler.js', 'window.SPIELER = [];');
    put('data-test/paare.js', 'window.PAARE = [];');
    put('data-test/spiele.js', 'window.SPIELE = [];');
    put('data-test/turnier.js', 'window.TURNIER = { zaehlweisen: [] };');
    put('data-test/gruppen.js', `window.GRUPPEN = [
      { slug: 'M', typ: 'gruppe', modus: 'doppel', gemischt: true, weiter: 1, weiterNach: [{ platz: 1, gruppe: 'D' }] },
      { slug: 'D', typ: 'halbfinale', modus: 'doppel' },
      { slug: 'MX', typ: 'finale', modus: 'doppel', gemischt: true },
      { slug: 'E', typ: 'finale', modus: 'einzel' }
    ];`);
    const group = (id, typ, modus, gemischt = false) => ({
      alt_id: id, id, typ, modus, gemischt, weiter: typ === 'gruppe' ? 1 : '',
      weiterNach: [], beschreibung: {}, mitglieder: [], rangliste: []
    });
    const groups = [
      group('M', 'gruppe', 'doppel', true), group('D', 'halbfinale', 'doppel'),
      group('MX', 'finale', 'doppel', true), group('E', 'finale', 'einzel')
    ];
    const request = () => {
      const code = [
        '$_SERVER["REMOTE_ADDR"]="127.0.0.1"; $_SERVER["REQUEST_METHOD"]="POST";',
        'session_id("gruppenfixture"); session_start(); $_SESSION["csrf"]="testtoken"; session_write_close();',
        '$_POST=["csrf"=>"testtoken","daten"=>$argv[2]]; include $argv[1];'
      ].join(' ');
      const result = spawnSync(php, ['-d', 'session.save_path=' + root, '-r', code,
        path.join(root, 'admin', 'gruppen.php'), JSON.stringify(groups)], { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    };
    const stored = () => fs.readFileSync(path.join(root, 'data-test', 'gruppen.js'), 'utf8');

    groups[0].weiterNach = [{ platz: 1, gruppe: 'D' }];
    assert.match(request(), /Gruppen und Runden gespeichert/);
    assert.match(stored(), /slug: 'MX', typ: 'finale', modus: 'doppel', gemischt: true/);

    groups[0].weiterNach = [{ platz: 1, gruppe: 'MX' }];
    assert.match(request(), /Gruppen und Runden gespeichert/);
    const valid = stored();
    assert.match(valid, /gruppe: 'MX'/);

    groups[0].weiterNach = [{ platz: 1, gruppe: 'D' }];
    assert.match(request(), /Zielgruppe D muss ebenfalls gemischt sein/);
    assert.equal(stored(), valid);

    groups[0].weiterNach = [{ platz: 1, gruppe: 'E' }];
    assert.match(request(), /Zielgruppe E hat einen anderen Spielmodus/);
    assert.equal(stored(), valid);
  } finally {
    ['data-test/gruppen.js.bak', 'data-test/gruppen.js.tmp', 'sess_gruppenfixture'].forEach(name => {
      const target = path.join(root, ...name.split('/'));
      if (fs.existsSync(target)) fs.unlinkSync(target);
    });
    files.forEach(file => { if (fs.existsSync(file)) fs.unlinkSync(file); });
    ['admin', 'lib', 'configs', 'data-test'].forEach(name => {
      const dir = path.join(root, name);
      if (fs.existsSync(dir)) fs.rmdirSync(dir);
    });
    fs.rmdirSync(root);
  }
});
