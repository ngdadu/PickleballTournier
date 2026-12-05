<?php
/* ==========================================================================
   PAARE VERWALTEN
   Spieler zu festen Paaren zusammenstellen und in paare.js speichern.

   - Spieler werden beim Tippen vorgeschlagen (Name oder ID, Akzente egal) oder
     aus der Liste gewählt. Die Liste zeigt das Symbol für Frau, Mann oder divers.
   - Die Paar-ID entsteht aus dem letzten Namensteil beider Spieler
     ("Lena Linh" + "Hò Văn Tèn" -> "linh-ten"), bei Doppelten mit -a … -z.
   - Paare, deren ID in gruppen.js oder spiele.js vorkommt, behalten ihre ID
     und lassen sich nicht löschen.
   - Beim Speichern werden Kommentare "// Gruppe …" vor die Paare jeder Gruppe gesetzt.
     Die alte Datei wird als paare.js.bak gesichert.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';

$DATEI       = __DIR__ . '/../data/paare.js';
$REF_DATEIEN = ['../data/gruppen.js', '../data/spiele.js'];

[, $spieler] = js_liste_lesen(__DIR__ . '/../data/spieler.js', 'SPIELER');
$spieler = array_values(array_filter($spieler, fn($s) => isset($s['name']) && is_string($s['name'])));
$SP = array_column($spieler, null, 'id');

function paare_lesen(string $datei): array {
    [$kopf, $liste] = js_liste_lesen($datei, 'PAARE');
    $paare = [];
    foreach ($liste as $p) {
        $sp = isset($p['spieler']) && is_array($p['spieler']) ? array_values($p['spieler']) : [];
        $paare[] = ['id' => $p['id'], 'spieler' => [$sp[0] ?? '', $sp[1] ?? '']];
    }
    return [$kopf, $paare];
}

/* Gruppen aus gruppen.js, die Paare enthalten: Paar-ID -> [Gruppen-IDs] */
function paar_gruppen(): array {
    $text = is_file(__DIR__ . '/../data/gruppen.js') ? file_get_contents(__DIR__ . '/../data/gruppen.js') : '';
    preg_match_all("/\\bid\\s*:\\s*'([^']+)'(?:(?!\\bid\\s*:)[^\\[\\]])*?\\bpaare\\s*:\\s*\\[([^\\]]*)\\]/s", $text, $m, PREG_SET_ORDER);
    $map = [];
    foreach ($m as $g) {
        preg_match_all("/'([^']+)'/", $g[2], $ids);
        foreach ($ids[1] as $pid) $map[$pid][] = $g[1];
    }
    return $map;
}

function letzter_teil(string $name): string {
    $w = preg_split('/\s+/u', trim($name), -1, PREG_SPLIT_NO_EMPTY);
    return slug($w ? end($w) : '');
}

function paare_schreiben(string $datei, string $kopf, array $liste, array $gruppen): bool {
    $zeilen = []; $vorher = null;
    foreach ($liste as $p) {
        $g = isset($gruppen[$p['id']]) ? 'Gruppe ' . implode(', ', $gruppen[$p['id']]) : 'ohne Gruppe';
        if ($g !== $vorher) { $zeilen[] = ['kommentar' => '  // ' . $g]; $vorher = $g; }
        $zeilen[] = ['paar' => '  { id: ' . js_str($p['id']) . ', spieler: [' . js_str($p['spieler'][0]) . ', ' . js_str($p['spieler'][1]) . '] }'];
    }
    // Kommas nur zwischen Paaren, nicht hinter Kommentaren und nicht hinter dem letzten Paar
    $letztes = null;
    foreach ($zeilen as $i => $z) if (isset($z['paar'])) $letztes = $i;
    $text = '';
    foreach ($zeilen as $i => $z) {
        $text .= isset($z['paar']) ? $z['paar'] . ($i === $letztes ? '' : ',') . "\n" : $z['kommentar'] . "\n";
    }
    $inhalt = ($kopf !== '' ? $kopf : "/* PAARE (erzeugt von paare.php) */\n") . "window.PAARE = [\n" . $text . "];\n";
    return datei_schreiben($datei, $inhalt);
}

[$kopf, $paare] = paare_lesen($DATEI);
$gruppen = paar_gruppen();
$meldung = ''; $fehler = [];

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } else {
        $daten = json_decode($_POST['daten'] ?? '', true);
        if (!is_array($daten)) $daten = [];
        $alt = array_column($paare, 'spieler', 'id');
        $verwendet = verwendete_ids(array_keys($alt), $REF_DATEIEN);
        $name = fn($id) => isset($SP[$id]) ? $SP[$id]['name'] : $id;

        $zeilen = []; $gesehen = [];
        foreach ($daten as $n => $d) {
            $a = (string)($d['a'] ?? ''); $b = (string)($d['b'] ?? '');
            $altId = (string)($d['alt_id'] ?? '');
            if (!isset($alt[$altId])) $altId = '';
            $nr = 'Zeile ' . ($n + 1);
            if ($a === '' && $b === '' && $altId === '') continue;                  // leere neue Zeile
            if (!isset($SP[$a]) || !isset($SP[$b])) { $fehler[] = $nr . ': bitte zwei Spieler aus der Liste wählen.'; continue; }
            if ($a === $b) { $fehler[] = $nr . ': ' . $name($a) . ' steht zweimal im selben Paar.'; continue; }
            $key = implode('|', [min($a, $b), max($a, $b)]);
            if (isset($gesehen[$key])) { $fehler[] = 'Das Paar ' . $name($a) . ' & ' . $name($b) . ' gibt es doppelt.'; continue; }
            $gesehen[$key] = true;
            // Verwendete Paare: die Spieler dürfen nicht mehr geändert werden
            if ($altId !== '' && isset($verwendet[$altId]) && $alt[$altId] !== [$a, $b]) {
                $fehler[] = 'Paar ' . $altId . ' wird in ' . implode(', ', $verwendet[$altId]) . ' verwendet, die Spieler können nicht mehr geändert werden.';
            }
            $zeilen[] = ['alt_id' => $altId, 'spieler' => [$a, $b]];
        }
        // Gelöschte Paare, die noch verwendet werden
        $behalten = array_column($zeilen, 'alt_id');
        foreach ($verwendet as $id => $wo) {
            if (!in_array($id, $behalten, true)) $fehler[] = 'Paar ' . $id . ' wird in ' . implode(', ', $wo) . ' verwendet und kann nicht gelöscht werden.';
        }
        if (!$fehler) {
            // IDs: feste bleiben (verwendet oder gleiche Spieler), sonst aus den Namen
            $belegt = [];
            foreach ($zeilen as $i => $z) {
                $id = $z['alt_id'];
                if ($id !== '' && (isset($verwendet[$id]) || $alt[$id] === $z['spieler']) && !isset($belegt[$id])) {
                    $zeilen[$i]['id'] = $id; $belegt[$id] = true;
                }
            }
            foreach ($zeilen as $i => $z) {
                if (isset($z['id'])) continue;
                $basis = trim(letzter_teil($SP[$z['spieler'][0]]['name']) . '-' . letzter_teil($SP[$z['spieler'][1]]['name']), '-');
                $zeilen[$i]['id'] = freie_id($basis, $belegt);
                if ($zeilen[$i]['id'] === null) $fehler[] = 'Zu viele Paare mit der ID ' . $basis . '.';
            }
        }
        if (!$fehler) {
            if (paare_schreiben($DATEI, $kopf, $zeilen, $gruppen)) {
                $meldung = count($zeilen) . ' Paare gespeichert.';
                [$kopf, $paare] = paare_lesen($DATEI);
            } else {
                $fehler[] = 'paare.js konnte nicht geschrieben werden (Schreibrechte?).';
            }
        }
    }
}

$verwendet = verwendete_ids(array_column($paare, 'id'), $REF_DATEIEN);
// Nach einem Fehler die eingegebenen Zeilen wieder zeigen, damit nichts verloren geht
$anzeige = $paare;
if ($fehler && isset($daten) && is_array($daten)) {
    $orig = array_column($paare, 'spieler', 'id');
    $anzeige = [];
    foreach ($daten as $d) {
        $id = isset($orig[$d['alt_id'] ?? '']) ? $d['alt_id'] : '';
        $anzeige[] = ['id' => $id, 'spieler' => $id !== '' ? $orig[$id] : ['', ''],
                      'wahl' => [(string)($d['a'] ?? ''), (string)($d['b'] ?? '')]];
    }
}
$liste = array_map(fn($s) => [
    'id' => $s['id'], 'name' => $s['name'], 'g' => $s['geschlecht'] ?? '',
    'info' => trim(($s['skill'] ?? '') . ' ' . ($s['altersklasse'] ?? '')),
    'tip' => spieler_tipp($s),
], $spieler);
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Paare verwalten</title>
<style>
<?= admin_css() ?>
  .grp{color:var(--muted);font-size:14px;white-space:nowrap}
  .pick.fest input:disabled{background:#eef3f5;color:var(--ink);border-color:#d5e0e5;cursor:not-allowed;opacity:1}
  .amp{color:var(--muted);text-align:center;width:24px;padding:0}
  header .filter{min-width:150px;padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff;color:var(--ink)}
  @media (max-width:720px){ header .filter{flex:1 1 auto;min-height:40px;min-width:0} }
</style>
</head>
<body>
<?php admin_kopf('Paare verwalten', 'paare.js', 'paare.php',
    '<select id="filter" class="filter" aria-label="Paare filtern"><option value="">Alle</option>'
  . '<option value="mm">Nur Männer</option><option value="ww">Nur Frauen</option><option value="mw">Nur Gemischte</option></select>'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th style="width:34%">Spieler 1</th><th class="amp"></th><th style="width:34%">Spieler 2</th><th>Gruppe</th><th>Paar-ID</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <button type="button" class="primary" id="add">+ Paar hinzufügen</button>
      </div>
    </div>
  </form>
</main>

<script src="admin.js"></script>
<script>
const SPIELER   = <?= json_html($liste) ?>;
const PAARE     = <?= json_html($anzeige) ?>;
const VERWENDET = <?= json_html((object)$verwendet) ?>;   // Paar-ID -> [Dateien]
const GRUPPEN   = <?= json_html((object)$gruppen) ?>;     // Paar-ID -> [Gruppen]
const BY_ID = Object.fromEntries(SPIELER.map(s => [s.id, s]));

const rows = document.getElementById('rows');
const { esc, slug, makePick } = Admin;
const lastPart = name => slug(String(name).trim().split(/\s+/).pop() || '');
// In der Auswahlliste steht rechts die Beschreibung der Person, ohne Beschreibung die ID
const ITEMS = SPIELER.map(s => ({ id: s.id, name: s.name, icons: [s.g], info: s.info, tip: s.tip, sub: s.tip || s.id }));

/* ---------- Tabelle ---------- */
function addRow(p, isNew) {
  const used = p.id && VERWENDET[p.id];
  const tr = document.createElement('tr');
  if (isNew) tr.className = 'neu';
  tr.dataset.altId = p.id || '';
  tr.dataset.altA = (p.spieler || [])[0] || '';
  tr.dataset.altB = (p.spieler || [])[1] || '';
  tr.innerHTML = '<td class="a" data-label="Spieler 1"></td><td class="amp" data-label="">&amp;</td><td class="b" data-label="Spieler 2"></td>' +
    '<td class="grp" data-label="Gruppe">' + esc((GRUPPEN[p.id] || []).join(', ') || (isNew ? '' : '–')) + '</td>' +
    '<td class="id" data-label="Paar-ID"></td>' +
    // Verwendete Zeilen: nur der Hinweis "verwendet", kein Löschknopf
    '<td data-label="Aktion">' + (used
      ? '<span class="lock used" title="Wird in ' + esc(used.join(', ')) + ' verwendet">verwendet</span>'
      : '<button type="button" class="del" title="Löschen">×</button>') + '</td>';
  const wahl = p.wahl || [tr.dataset.altA, tr.dataset.altB];
  let a, b;
  // Bearbeitete Zeilen bleiben trotz Filter sichtbar (sonst verschwindet z. B. ein neues gemischtes Paar
  // bei "Nur Männer" sofort nach der Wahl des 2. Partners), bis der Filter gewechselt wird
  const changed = () => { tr.keep = true; refresh(); };
  a = makePick({ value: wahl[0], all: () => ITEMS, items: () => ITEMS.filter(x => x.id !== b.value), onChange: changed });
  b = makePick({ value: wahl[1], all: () => ITEMS, items: () => ITEMS.filter(x => x.id !== a.value), onChange: changed });
  if (isNew) tr.keep = true;
  tr.querySelector('.a').appendChild(a.wrap);
  tr.querySelector('.b').appendChild(b.wrap);
  tr.pickA = a; tr.pickB = b;
  // Verwendete Paare: Spieler sind fest
  if (used) [a, b].forEach(x => { x.input.disabled = true; x.wrap.classList.add('fest'); x.input.title += (x.input.title ? '\n' : '') + 'Paar wird verwendet, Spieler nicht änderbar'; });
  tr.querySelector('.del')?.addEventListener('click', () => {
    if (!isNew && !confirm('Paar ' + (p.id || '') + ' löschen? (wird erst beim Speichern übernommen)')) return;
    tr.remove(); refresh();
  });
  rows.appendChild(tr);
  return tr;
}

// IDs wie beim Speichern: feste bleiben, sonst letzter Namensteil beider Spieler, bei Doppelten -a … -z
function refresh() {
  const trs = [...rows.children];
  const taken = new Set(), fixed = new Map();
  trs.forEach(tr => {
    const alt = tr.dataset.altId, same = tr.pickA.value === tr.dataset.altA && tr.pickB.value === tr.dataset.altB;
    if (alt && (VERWENDET[alt] || same) && !taken.has(alt)) { fixed.set(tr, alt); taken.add(alt); }
  });
  trs.forEach(tr => {
    const cell = tr.querySelector('.id');
    if (fixed.has(tr)) { cell.textContent = fixed.get(tr); return; }
    const A = BY_ID[tr.pickA.value], B = BY_ID[tr.pickB.value];
    if (!A || !B) { cell.textContent = '–'; return; }
    const base = (lastPart(A.name) + '-' + lastPart(B.name)).replace(/^-+|-+$/g, '');
    let id = base;
    for (let k = 0; taken.has(id) && k < 26; k++) id = base + '-' + String.fromCharCode(97 + k);
    taken.add(id);
    cell.innerHTML = '<span class="' + (tr.dataset.altId ? 'chg' : '') + '">' + esc(id) + '</span>';
  });
  const shown = applyFilter();
  document.getElementById('count').textContent = (shown === trs.length ? '' : shown + ' von ') + trs.length + ' Paare';
}

// Filter im Kopf: Alle, Nur Männer (2 Männer), Nur Frauen (2 Frauen), Nur Gemischte (Mann + Frau).
// Paare, bei denen noch ein Spieler fehlt, und gerade bearbeitete Zeilen bleiben dabei sichtbar.
const filter = document.getElementById('filter');
try { filter.value = localStorage.getItem('paare-filter') || ''; } catch (e) {}
if (filter.selectedIndex < 0) filter.value = ''; // gespeicherter Wert gibt es nicht mehr
function applyFilter() {
  const f = filter.value;
  let shown = 0;
  [...rows.children].forEach(tr => {
    const A = BY_ID[tr.pickA.value], B = BY_ID[tr.pickB.value];
    const art = A && B ? [A.g, B.g].sort().join('') === 'mw' ? 'mw' : A.g + B.g : '';
    tr.hidden = !!f && !!art && art !== f && !tr.keep;
    if (!tr.hidden) shown++;
  });
  return shown;
}
filter.addEventListener('change', () => {
  try { localStorage.setItem('paare-filter', filter.value); } catch (e) {}
  [...rows.children].forEach(tr => { tr.keep = false; });
  refresh();
});

PAARE.forEach(p => addRow(p, !p.id));
refresh();

document.getElementById('add').addEventListener('click', () => {
  const tr = addRow({}, true);
  refresh();
  tr.pickA.input.focus();
});

document.getElementById('form').addEventListener('submit', e => {
  const bad = [...rows.children].find(tr => !tr.pickA.value || !tr.pickB.value);
  if (bad) {
    e.preventDefault();
    (bad.pickA.value ? bad.pickB : bad.pickA).input.classList.add('bad');
    alert('Bitte in jeder Zeile zwei Spieler aus der Liste wählen (oder die Zeile löschen).');
    return;
  }
  document.getElementById('daten').value = JSON.stringify([...rows.children].map(tr => ({
    alt_id: tr.dataset.altId, a: tr.pickA.value, b: tr.pickB.value
  })));
});
</script>
</body>
</html>
