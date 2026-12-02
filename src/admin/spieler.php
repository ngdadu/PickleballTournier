<?php
/* ==========================================================================
   SPIELER VERWALTEN
   Spieler in einer Tabelle erfassen, ändern, löschen und in spieler.js speichern.

   - Die ID entsteht automatisch aus dem Namen: Akzente weg, Kleinbuchstaben,
     Leerzeichen und Sonderzeichen werden zu Bindestrichen ("Hò Văn Tèn" -> "ho-van-ten").
     Gibt es die ID schon, wird -a, -b, … -z angehängt.
   - Spieler, deren ID in paare.js, gruppen.js oder spiele.js vorkommt, behalten
     ihre ID (auch wenn der Name geändert wird) und lassen sich nicht löschen.
   - Geschlecht: Frau oder Mann. Altersklassen und Skills für die Auswahl stehen in spieler-configs.js.
   - Die Tabelle ist nach Namen sortiert, "Nach Namen sortieren" ordnet sie nach Änderungen neu.
     Gespeichert wird in der Reihenfolge der Tabelle.
   - Vor jedem Speichern wird die alte Datei als spieler.js.bak gesichert.

   Die Seite schreibt Dateien auf dem Server. Standardmäßig ist sie deshalb nur
   vom eigenen Rechner aus erreichbar (NUR_LOKAL in admin-lib.php). Starten zum Beispiel mit:
       php -S localhost:8000      (im Ordner src)
   und dann http://localhost:8000/admin/spieler.php öffnen.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';

const GESCHLECHTER = ['w' => 'Frau', 'm' => 'Mann'];

/* Auswahllisten für Altersklasse und Skill aus spieler-configs.js */
function auswahl_lesen(): array {
    $text = is_file(__DIR__ . '/spieler-configs.js') ? file_get_contents(__DIR__ . '/spieler-configs.js') : '';
    $cfg = [];
    if (preg_match('/window\.SPIELER_CONFIG\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) {
        try { [$cfg] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { $cfg = []; }
    }
    $liste = fn($k) => array_values(array_filter(array_map('strval', (array)($cfg[$k] ?? [])), fn($v) => $v !== ''));
    return [$liste('altersklassen'), $liste('skills')];
}
[$ALTERSKLASSEN, $SKILLS] = auswahl_lesen();

$DATEI       = __DIR__ . '/../data/spieler.js';
$REF_DATEIEN = ['../data/paare.js', '../data/gruppen.js', '../data/spiele.js'];

function spieler_lesen(string $datei): array {
    [$kopf, $liste] = js_liste_lesen($datei, 'SPIELER');
    return [$kopf, array_values(array_filter($liste, fn($s) => isset($s['name']) && is_string($s['name'])))];
}

/* Vergibt IDs: feste IDs bleiben, alle anderen aus dem Namen, bei Doppelten -a … -z.
   Fest bleibt eine ID, wenn sie verwendet wird oder der Name unverändert ist. */
function ids_vergeben(array $zeilen, array $verwendet): array {
    $belegt = []; $fest = [];
    foreach ($zeilen as $i => $z) {
        $alt = $z['alt_id'];
        $behalten = $alt !== '' && (isset($verwendet[$alt]) || $z['name'] === $z['alt_name']);
        if ($behalten && !isset($belegt[$alt])) { $fest[$i] = $alt; $belegt[$alt] = true; }
    }
    $fehler = [];
    foreach ($zeilen as $i => &$z) {
        if (isset($fest[$i])) { $z['id'] = $fest[$i]; continue; }
        $basis = slug($z['name']);
        if ($basis === '') { $fehler[] = 'Name ohne Buchstaben: "' . $z['name'] . '"'; continue; }
        $z['id'] = freie_id($basis, $belegt);
        if ($z['id'] === null) $fehler[] = 'Zu viele gleiche Namen: "' . $z['name'] . '"';
    }
    unset($z);
    return [$zeilen, $fehler];
}

function spieler_schreiben(string $datei, string $kopf, array $liste): bool {
    $wId = 0; $wName = 0;
    foreach ($liste as $s) { $wId = max($wId, mb_strlen(js_str($s['id']))); $wName = max($wName, mb_strlen(js_str($s['name']))); }
    $zeilen = [];
    foreach ($liste as $s) {
        // id und name bündig ausrichten, der Rest folgt mit Komma getrennt
        $rest = ['geschlecht: ' . js_str($s['geschlecht'])];
        if ($s['altersklasse'] !== '') $rest[] = 'altersklasse: ' . js_str($s['altersklasse']);
        if ($s['skill'] !== '') $rest[] = 'skill: ' . js_str($s['skill']);
        $zeilen[] = '  { ' . auffuellen('id: ' . js_str($s['id']) . ',', $wId + 5) . ' '
                  . auffuellen('name: ' . js_str($s['name']) . ',', $wName + 7) . ' '
                  . implode(', ', $rest) . ' }';
    }
    $inhalt = ($kopf !== '' ? $kopf : "/* SPIELER-STAMMDATEN (erzeugt von spieler.php) */
")
        . "window.SPIELER = [
" . implode(",
", $zeilen) . "
];
";
    return datei_schreiben($datei, $inhalt);
}

[$kopf, $spieler] = spieler_lesen($DATEI);
$meldung = ''; $fehler = [];

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } else {
        $daten = json_decode($_POST['daten'] ?? '', true);
        if (!is_array($daten)) $daten = [];
        $altIds = array_column($spieler, 'id');
        $verwendet = verwendete_ids($altIds, $REF_DATEIEN);
        $zeilen = [];
        $altNamen = array_column($spieler, 'name', 'id');
        $erlaubtAk = array_merge($ALTERSKLASSEN, array_column($spieler, 'altersklasse'));
        $erlaubtSk = array_merge($SKILLS, array_column($spieler, 'skill'));
        foreach ($daten as $d) {
            $name = trim(preg_replace('/\s+/u', ' ', (string)($d['name'] ?? '')));
            if ($name === '') continue;
            $g  = (string)($d['geschlecht'] ?? '');
            $ak = (string)($d['altersklasse'] ?? '');
            $sk = (string)($d['skill'] ?? '');
            if (!isset(GESCHLECHTER[$g])) { $fehler[] = 'Bitte Frau oder Mann wählen bei "' . $name . '"'; continue; }
            if ($ak !== '' && !in_array($ak, $erlaubtAk, true)) { $fehler[] = 'Altersklasse "' . $ak . '" fehlt in spieler-configs.js (' . $name . ')'; continue; }
            if ($sk !== '' && !in_array($sk, $erlaubtSk, true)) { $fehler[] = 'Skill "' . $sk . '" fehlt in spieler-configs.js (' . $name . ')'; continue; }
            $alt = (string)($d['alt_id'] ?? '');
            if (!in_array($alt, $altIds, true)) $alt = '';
            $name = mb_substr($name, 0, 80);
            $zeilen[] = ['alt_id' => $alt, 'alt_name' => $alt !== '' ? $altNamen[$alt] : null, 'name' => $name,
                         'geschlecht' => $g, 'altersklasse' => mb_substr($ak, 0, 10), 'skill' => mb_substr($sk, 0, 10)];
        }
        // Gelöschte Spieler, die noch verwendet werden, nicht entfernen
        $behaltenIds = array_column($zeilen, 'alt_id');
        foreach ($verwendet as $id => $wo) {
            if (!in_array($id, $behaltenIds, true)) $fehler[] = 'Spieler "' . $altNamen[$id] . '" (' . $id . ') wird in ' . implode(', ', $wo) . ' verwendet und kann nicht gelöscht werden.';
        }
        if (!$fehler) {
            [$zeilen, $fehler] = ids_vergeben($zeilen, $verwendet);
        }
        if (!$fehler) {
            if (spieler_schreiben($DATEI, $kopf, $zeilen)) {
                $meldung = count($zeilen) . ' Spieler gespeichert.';
                [$kopf, $spieler] = spieler_lesen($DATEI);
            } else {
                $fehler[] = 'spieler.js konnte nicht geschrieben werden (Schreibrechte?).';
            }
        }
    }
}

$verwendet = verwendete_ids(array_column($spieler, 'id'), $REF_DATEIEN);
// Nach einem Fehler die eingegebenen Zeilen wieder zeigen, damit nichts verloren geht
$anzeige = $spieler;
if ($fehler && isset($daten) && is_array($daten)) {
    $orig = array_column($spieler, 'name', 'id');
    $anzeige = [];
    foreach ($daten as $d) {
        $id = isset($orig[$d['alt_id'] ?? '']) ? $d['alt_id'] : '';
        $anzeige[] = ['id' => $id, 'name' => $id !== '' ? $orig[$id] : '', 'eingabe' => (string)($d['name'] ?? ''),
                      'geschlecht' => (string)($d['geschlecht'] ?? ''), 'altersklasse' => (string)($d['altersklasse'] ?? ''),
                      'skill' => (string)($d['skill'] ?? '')];
    }
}
// Werte aus spieler-configs.js, dazu bereits vorhandene (damit beim Laden nichts verloren geht)
$ak = array_values(array_unique(array_merge($ALTERSKLASSEN, array_filter(array_column($spieler, 'altersklasse')))));
$sk = array_values(array_unique(array_merge($SKILLS, array_filter(array_column($spieler, 'skill')))));
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spieler verwalten</title>
<style>
<?= admin_css() ?>
  .g label{margin-right:12px;white-space:nowrap;cursor:pointer}
</style>
</head>
<body>
<?php admin_kopf('Spieler verwalten', 'spieler.js', 'spieler.php'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th style="width:30%">Name</th><th>Geschlecht</th><th>Altersklasse</th><th>Skill</th><th>ID</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <span><button type="button" class="ghost" id="add">+ Spieler hinzufügen</button>
        <button type="button" class="ghost" id="sort" title="Tabelle nach Namen ordnen (A–Z)">Nach Namen sortieren</button></span>
        <span class="count" id="count"></span>
        <button type="submit" class="primary">In spieler.js speichern</button>
      </div>
    </div>
  </form>
</main>

<script>
const SPIELER   = <?= json_html($anzeige) ?>;
const VERWENDET = <?= json_html((object)$verwendet) ?>;   // id -> [Dateien]
const GESCHL    = <?= json_html(GESCHLECHTER) ?>;
const AK        = <?= json_html($ak) ?>;
const SK        = <?= json_html($sk) ?>;

const rows = document.getElementById('rows');
let seq = 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const opts = (list, v) => '<option value="">–</option>' + list.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('');

// gleiche Regeln wie slug() in PHP
function slug(name) {
  let s = name.trim().toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/đ/g, 'd');
  s = s.normalize('NFD').replace(/\p{Mn}+/gu, '');
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function addRow(p, isNew) {
  const k = seq++;
  const used = p.id && VERWENDET[p.id];
  const tr = document.createElement('tr');
  if (isNew) tr.className = 'neu';
  tr.dataset.altId = p.id || '';
  tr.dataset.altName = p.name || '';
  tr.innerHTML =
    '<td data-label="Name"><input type="text" class="name" value="' + esc(p.eingabe !== undefined ? p.eingabe : (p.name || '')) + '" placeholder="Vorname Nachname" required></td>' +
    '<td class="g" data-label="Geschlecht">' + Object.entries(GESCHL).map(([v, t]) =>
      '<label><input type="radio" name="g' + k + '" value="' + v + '"' + (p.geschlecht === v ? ' checked' : '') + ' required> ' + esc(t) + '</label>').join('') + '</td>' +
    '<td data-label="Altersklasse"><select class="ak">' + opts(AK, p.altersklasse || '') + '</select></td>' +
    '<td data-label="Skill"><select class="sk">' + opts(SK, p.skill || '') + '</select></td>' +
    '<td class="id" data-label="ID"></td>' +
    '<td data-label="Aktion"><button type="button" class="del" title="' + (used ? 'Wird in ' + esc(used.join(', ')) + ' verwendet' : 'Löschen') + '"' + (used ? ' disabled' : '') + '>×</button>' +
      (used ? '<div class="lock">verwendet</div>' : '') + '</td>';
  tr.querySelector('.name').addEventListener('input', refresh);
  tr.querySelector('.del').addEventListener('click', () => {
    if (!isNew && !confirm('Spieler "' + tr.querySelector('.name').value + '" löschen? (wird erst beim Speichern übernommen)')) return;
    tr.remove(); refresh();
  });
  rows.appendChild(tr);
  return tr;
}

// IDs berechnen wie beim Speichern: feste IDs bleiben, sonst aus dem Namen, bei Doppelten -a … -z
function refresh() {
  const trs = [...rows.children];
  const taken = new Set(), fixed = new Map();
  trs.forEach(tr => {
    const alt = tr.dataset.altId, name = tr.querySelector('.name').value.trim().replace(/\s+/g, ' ');
    if (alt && (VERWENDET[alt] || name === tr.dataset.altName) && !taken.has(alt)) { fixed.set(tr, alt); taken.add(alt); }
  });
  trs.forEach(tr => {
    const cell = tr.querySelector('.id');
    if (fixed.has(tr)) { cell.textContent = fixed.get(tr); return; }
    const base = slug(tr.querySelector('.name').value);
    if (!base) { cell.textContent = '–'; return; }
    let id = base;
    for (let k = 0; taken.has(id) && k < 26; k++) id = base + '-' + String.fromCharCode(97 + k);
    taken.add(id);
    cell.innerHTML = '<span class="' + (tr.dataset.altId ? 'chg' : '') + '">' + esc(id) + '</span>';
  });
  document.getElementById('count').textContent = trs.length + ' Spieler';
}

// Namen vergleichen wie im Wörterbuch (Akzente und Groß-/Kleinschreibung zählen erst danach)
const coll = new Intl.Collator('vi', { sensitivity: 'base', numeric: true });
const byName = (a, b) => coll.compare(a, b) || a.localeCompare(b);
const keepOrder = <?= ($fehler && isset($daten)) ? 'true' : 'false' ?>;   // nach einem Fehler die eingegebene Reihenfolge behalten
(keepOrder ? SPIELER : SPIELER.slice().sort((a, b) => byName(a.name || '', b.name || ''))).forEach(p => addRow(p, !p.id));

document.getElementById('sort').addEventListener('click', () => {
  [...rows.children]
    .sort((a, b) => byName(a.querySelector('.name').value.trim(), b.querySelector('.name').value.trim()))
    .forEach(tr => rows.appendChild(tr));
  refresh();
});
refresh();

document.getElementById('add').addEventListener('click', () => {
  const tr = addRow({}, true);
  refresh();
  tr.querySelector('.name').focus();
});

document.getElementById('form').addEventListener('submit', () => {
  document.getElementById('daten').value = JSON.stringify([...rows.children].map(tr => ({
    alt_id: tr.dataset.altId,
    name: tr.querySelector('.name').value,
    geschlecht: (tr.querySelector('input[type=radio]:checked') || {}).value || '',
    altersklasse: tr.querySelector('.ak').value,
    skill: tr.querySelector('.sk').value
  })));
});
</script>
</body>
</html>
