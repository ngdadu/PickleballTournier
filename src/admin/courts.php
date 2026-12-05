<?php
/* ==========================================================================
   COURTS VERWALTEN
   Die Courts (Spielfelder) in courts.js pflegen.

   - ID: Kurzzeichen, das in spiele.js als  court: 'A'  steht (Buchstaben, Ziffern, - und _).
   - Name pro Sprache (optional). Ohne Namen heißt der Court "Court A" bzw. "Sân A".
     Sind beide Namen gleich, wird nur ein Text gespeichert.
   - Die Reihenfolge ist die Reihenfolge der Auswahl in spiele.php.
   - Courts, die in spiele.js einem Spiel zugewiesen sind, behalten ihre ID und
     lassen sich nicht löschen. Die alte Datei wird als courts.js.bak gesichert.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';

$DATEI = turnier_daten_datei('courts.js');

function courts_lesen(string $datei): array {
    [$kopf, $liste] = js_liste_lesen($datei, 'COURTS');
    $courts = [];
    foreach ($liste as $c) {
        $n = $c['name'] ?? '';
        $de = is_array($n) ? (string)($n['de'] ?? '') : (string)$n;
        $vn = is_array($n) ? (string)($n['vn'] ?? '') : (string)$n;
        $courts[] = ['id' => $c['id'], 'de' => $de, 'vn' => $vn];
    }
    return [$kopf, $courts];
}

/* Wie oft steht jeder Court in spiele.js? court-ID -> Anzahl Spiele */
function court_spiele(): array {
    [, $spiele] = js_daten_lesen(turnier_daten_datei('spiele.js'), 'SPIELE');
    $n = [];
    foreach ($spiele as $x) {
        $c = is_array($x) && isset($x['court']) && $x['court'] !== null ? (string)$x['court'] : '';
        if ($c !== '') $n[$c] = ($n[$c] ?? 0) + 1;
    }
    return $n;
}

function spiele_text(int $n): string { return $n === 1 ? 'einem Spiel' : $n . ' Spielen'; }

function courts_schreiben(string $datei, string $kopf, array $liste): bool {
    $zeilen = [];
    foreach ($liste as $c) {
        $t = ['slug: ' . js_str($c['id'])];
        if ($c['de'] !== '' || $c['vn'] !== '') {
            $t[] = 'name: ' . ($c['de'] === $c['vn'] || $c['vn'] === '' ? js_str($c['de']) : ($c['de'] === '' ? js_str($c['vn']) : '{ de: ' . js_str($c['de']) . ', vn: ' . js_str($c['vn']) . ' }'));
        }
        $zeilen[] = '  { ' . implode(', ', $t) . ' }';
    }
    $inhalt = ($kopf !== '' ? $kopf : "/* COURTS (erzeugt von courts.php) */\n") . "window.COURTS = [\n" . implode(",\n", $zeilen) . ($zeilen ? "\n" : '') . "];\n";
    return datei_schreiben($datei, $inhalt);
}

try {
    [$kopf, $courts] = courts_lesen($DATEI);
    $belegung = court_spiele();
} catch (RuntimeException $e) {
    exit('Eine Datendatei kann nicht gelesen werden: ' . h($e->getMessage()));
}
$meldung = ''; $fehler = [];

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } else {
        $daten = json_decode($_POST['daten'] ?? '', true);
        if (!is_array($daten)) $daten = [];
        $alt = array_column($courts, null, 'id');
        $zeilen = []; $gesehen = [];
        foreach ($daten as $n => $d) {
            $nr = 'Zeile ' . ($n + 1);
            $altId = (string)($d['alt_id'] ?? '');
            if (!isset($alt[$altId])) $altId = '';
            $id = trim((string)($d['id'] ?? ''));
            $de = trim((string)($d['de'] ?? '')); $vn = trim((string)($d['vn'] ?? ''));
            if ($id === '' && $de === '' && $vn === '' && $altId === '') continue;   // leere neue Zeile
            // Verwendete Courts behalten ihre ID
            if ($altId !== '' && isset($belegung[$altId]) && $id !== $altId) {
                $fehler[] = $nr . ': Court ' . $altId . ' ist ' . spiele_text($belegung[$altId]) . ' zugewiesen, die ID kann nicht geändert werden.';
                $id = $altId;
            }
            if ($id === '') { $fehler[] = $nr . ': bitte eine ID angeben.'; continue; }
            if (!preg_match('/^[\p{L}\p{N}_-]{1,20}$/u', $id)) { $fehler[] = $nr . ': die ID "' . $id . '" darf nur Buchstaben, Ziffern, - und _ enthalten (höchstens 20 Zeichen).'; continue; }
            if (isset($gesehen[$id])) { $fehler[] = 'Den Court ' . $id . ' gibt es doppelt.'; continue; }
            $gesehen[$id] = true;
            $zeilen[] = ['id' => $id, 'de' => $de, 'vn' => $vn, 'alt_id' => $altId];
        }
        // Gelöschte Courts, die noch Spielen zugewiesen sind
        $behalten = array_column($zeilen, 'alt_id');
        foreach ($belegung as $id => $anz) {
            if (isset($alt[$id]) && !in_array($id, $behalten, true)) $fehler[] = 'Court ' . $id . ' ist ' . spiele_text($anz) . ' zugewiesen und kann nicht gelöscht werden.';
        }
        if (!$fehler) {
            if (courts_schreiben($DATEI, $kopf, $zeilen)) {
                $meldung = count($zeilen) . ' Courts gespeichert.';
                [$kopf, $courts] = courts_lesen($DATEI);
            } else {
                $fehler[] = 'courts.js konnte nicht geschrieben werden (Schreibrechte?).';
            }
        }
    }
}

// Nach einem Fehler die eingegebenen Zeilen wieder zeigen, damit nichts verloren geht
$anzeige = array_map(fn($c) => $c + ['alt_id' => $c['id']], $courts);
if ($fehler && isset($daten) && is_array($daten)) {
    $ids = array_column($courts, 'id');
    $anzeige = array_map(fn($d) => [
        'alt_id' => in_array((string)($d['alt_id'] ?? ''), $ids, true) ? (string)$d['alt_id'] : '',
        'id' => (string)($d['id'] ?? ''), 'de' => (string)($d['de'] ?? ''), 'vn' => (string)($d['vn'] ?? ''),
    ], $daten);
}
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Courts verwalten</title>
<style>
<?= admin_css() ?>
  table{min-width:640px}
  td.cid{width:140px}
  td.cid input{font-family:Consolas,monospace}
  td.cid input:disabled{background:#eef3f5;color:var(--ink);border-color:#d5e0e5;cursor:not-allowed}
  td.cid input.bad{border-color:var(--red);background:#fdf0f1}
  td.n{color:var(--muted);font-size:14px;white-space:nowrap}
  td.mv{white-space:nowrap;width:1%}
  td.mv button{background:none;color:var(--court);padding:2px 6px;font-size:18px}
  td.mv button:disabled{color:#c3d0da;cursor:default}
  td.act{width:1%;text-align:center}
</style>
</head>
<body>
<?php admin_kopf('Courts verwalten', 'courts.js', 'courts.php'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th></th><th>ID</th><th>Name Deutsch</th><th>Name Tiếng Việt</th><th>Spiele</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <button type="button" class="primary" id="add">+ Court hinzufügen</button>
      </div>
    </div>
  </form>
</main>

<script src="admin.js"></script>
<script>
const COURTS   = <?= json_html($anzeige) ?>;
const BELEGUNG = <?= json_html((object)$belegung) ?>;   // Court-ID -> Anzahl Spiele
const rows = document.getElementById('rows');
const { esc } = Admin;

function addRow(c, isNew) {
  const n = c.alt_id ? BELEGUNG[c.alt_id] || 0 : 0;
  const tr = document.createElement('tr');
  if (isNew) tr.className = 'neu';
  tr.dataset.altId = c.alt_id || '';
  tr.innerHTML =
    '<td class="mv" data-label=""><button type="button" class="up" title="nach oben">▲</button><button type="button" class="down" title="nach unten">▼</button></td>' +
    '<td class="cid" data-label="ID"><input type="text" class="id-in" maxlength="20" placeholder="z. B. A" value="' + esc(c.id || '') + '"></td>' +
    '<td data-label="Deutsch"><input type="text" class="de" placeholder="' + esc('Court ' + (c.id || 'A')) + '" value="' + esc(c.de || '') + '"></td>' +
    '<td data-label="Tiếng Việt"><input type="text" class="vn" placeholder="' + esc('Sân ' + (c.id || 'A')) + '" value="' + esc(c.vn || '') + '"></td>' +
    '<td class="n" data-label="Spiele">' + (n ? n + (n === 1 ? ' Spiel' : ' Spiele') : '–') + '</td>' +
    '<td class="act" data-label="Aktion">' + (n
      ? '<span class="lock used" title="' + n + (n === 1 ? ' Spiel' : ' Spiele') + ' in spiele.js">verwendet</span>'
      : '<button type="button" class="del" title="Löschen">×</button>') + '</td>';
  const idIn = tr.querySelector('.id-in');
  if (n) { idIn.disabled = true; idIn.title = 'Court ist Spielen zugewiesen, die ID ist fest'; }
  // Platzhalter zeigen den Standardnamen zur ID
  idIn.addEventListener('input', () => {
    const id = idIn.value.trim() || 'A';
    tr.querySelector('.de').placeholder = 'Court ' + id;
    tr.querySelector('.vn').placeholder = 'Sân ' + id;
  });
  tr.querySelector('.up').addEventListener('click', () => { if (tr.previousElementSibling) rows.insertBefore(tr, tr.previousElementSibling); refresh(); });
  tr.querySelector('.down').addEventListener('click', () => { if (tr.nextElementSibling) rows.insertBefore(tr.nextElementSibling, tr); refresh(); });
  tr.querySelector('.del')?.addEventListener('click', () => {
    if (!isNew && !confirm('Court ' + (c.id || '') + ' löschen? (wird erst beim Speichern übernommen)')) return;
    tr.remove(); refresh();
  });
  rows.appendChild(tr);
  return tr;
}

function refresh() {
  const trs = [...rows.children];
  trs.forEach((tr, i) => { tr.querySelector('.up').disabled = i === 0; tr.querySelector('.down').disabled = i === trs.length - 1; });
  document.getElementById('count').textContent = trs.length + (trs.length === 1 ? ' Court' : ' Courts');
}

COURTS.forEach(c => addRow(c, !c.alt_id));
refresh();

// Neuer Court: nächster freier Buchstabe als Vorschlag
document.getElementById('add').addEventListener('click', () => {
  const ids = new Set([...rows.children].map(tr => tr.querySelector('.id-in').value.trim().toUpperCase()));
  let id = '';
  for (let k = 0; k < 26 && !id; k++) { const ch = String.fromCharCode(65 + k); if (!ids.has(ch)) id = ch; }
  const tr = addRow({ id }, true);
  tr.querySelector('.id-in').dispatchEvent(new Event('input'));
  refresh();
  tr.querySelector('.id-in').focus();
});

document.getElementById('form').addEventListener('submit', e => {
  const trs = [...rows.children];
  const bad = trs.find(tr => !tr.querySelector('.id-in').value.trim());
  if (bad) {
    e.preventDefault();
    bad.querySelector('.id-in').classList.add('bad');
    alert('Bitte in jeder Zeile eine ID angeben (oder die Zeile löschen).');
    return;
  }
  document.getElementById('daten').value = JSON.stringify(trs.map(tr => ({
    alt_id: tr.dataset.altId, id: tr.querySelector('.id-in').value.trim(),
    de: tr.querySelector('.de').value.trim(), vn: tr.querySelector('.vn').value.trim()
  })));
});
</script>
</body>
</html>
