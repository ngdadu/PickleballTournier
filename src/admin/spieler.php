<?php
/* ==========================================================================
   SPIELER VERWALTEN
   Spieler in einer Tabelle erfassen, ändern, löschen und in spieler.js speichern.

   - Die ID entsteht automatisch aus dem Namen: Akzente weg, Kleinbuchstaben,
     Leerzeichen und Sonderzeichen werden zu Bindestrichen ("Hò Văn Tèn" -> "ho-van-ten").
     Gibt es die ID schon, wird -a, -b, … -z angehängt.
   - Spieler, deren ID in paare.js, gruppen.js oder spiele.js vorkommt, behalten
     ihre ID (auch wenn der Name geändert wird) und lassen sich nicht löschen.
   - Geschlecht: Frau oder Mann. Altersklassen und Skills für die Auswahl stehen in data/turnier.js.
   - Die Tabelle ist nach Namen sortiert, "Nach Namen sortieren" ordnet sie nach Änderungen neu.
     Gespeichert wird in der Reihenfolge der Tabelle.
   - Name höchstens 40 Zeichen. Selbstbeschreibung: eine Zeile, höchstens 60 Zeichen, erscheint als Tooltip
     bei Paaren, Spielen und Chips und auf den Präsentationsfolien unter dem Namen.
   - Änderungswünsche aus meinspiel.php (Entwürfe in data/spieler-change/<id>.js) stehen
     unter dem jeweiligen Spieler. "Übernehmen" schreibt sie in spieler.js, "Löschen" verwirft sie.
   - Neue Personen, die sich auf meinspiel.php angemeldet haben (data/spieler-neu/<id>.js), stehen
     am Ende der Liste. "Übernehmen" hängt sie an spieler.js an, "Löschen" verwirft sie.
     In beiden Fällen wird die Datei gelöscht (ebenso beim Übernehmen eines Änderungswunsches).
   - Vor jedem Speichern wird die alte Datei als spieler.js.bak gesichert.

   Die Seite schreibt Dateien auf dem Server. Standardmäßig ist sie deshalb nur
   vom eigenen Rechner aus erreichbar (NUR_LOKAL in configs/admin-configs.php). Starten zum Beispiel mit:
       php -S localhost:8000      (im Ordner src)
   und dann http://localhost:8000/admin/spieler.php öffnen.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/../lib/aenderungen.php';

const GESCHLECHTER = ['w' => 'Frau', 'm' => 'Mann'];

/* Auswahllisten für Altersklasse und Skill aus data/turnier.js (spieler_auswahl in lib/aenderungen.php) */
[$ALTERSKLASSEN, $SKILLS] = spieler_auswahl();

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
        $rest[] = 'beschreibung: ' . js_str((string)($s['beschreibung'] ?? ''));   // immer schreiben, auch leer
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
    $aktion = (string)($_POST['aktion'] ?? '');
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } elseif ($aktion === 'neu_loeschen' || $aktion === 'neu_uebernehmen') {
        // Anmeldung einer neuen Person aus meinspiel.php übernehmen oder verwerfen
        $nid = (string)($_POST['id'] ?? '');
        $neu = neu_lesen($nid);
        if (!$neu) {
            $fehler[] = 'Die Anmeldung ' . $nid . ' gibt es nicht (mehr).';
        } elseif ($aktion === 'neu_loeschen') {
            if (neu_loeschen($nid)) $meldung = 'Anmeldung von ' . $neu['name'] . ' gelöscht.';
            else $fehler[] = 'Die Anmeldung konnte nicht gelöscht werden (Schreibrechte?).';
        } else {
            $erlaubtAk = array_merge($ALTERSKLASSEN, array_map('strval', array_column($spieler, 'altersklasse')));
            $erlaubtSk = array_merge($SKILLS, array_map('strval', array_column($spieler, 'skill')));
            [$werte, $f] = aenderung_pruefen($neu, $erlaubtAk, $erlaubtSk);
            if (!$f && !isset(GESCHLECHTER[$neu['geschlecht']])) $f = 'GESCHLECHT_FEHLT';
            if ($f) {
                $fehler[] = 'Die Anmeldung ' . $nid . ' ist ungültig (' . $f . ').';
            } else {
                $liste = array_map(fn($s) => [
                    'id' => (string)$s['id'], 'name' => (string)$s['name'], 'geschlecht' => (string)($s['geschlecht'] ?? ''),
                    'altersklasse' => (string)($s['altersklasse'] ?? ''), 'skill' => (string)($s['skill'] ?? ''),
                    'beschreibung' => (string)($s['beschreibung'] ?? ''),
                ], $spieler);
                // ID aus dem Namen, wie beim Anlegen in dieser Tabelle
                $belegt = array_fill_keys(array_column($liste, 'id'), true);
                $id = freie_id(slug($werte['name']), $belegt);
                if ($id === null) {
                    $fehler[] = 'Für ' . $werte['name'] . ' ist keine freie ID mehr übrig.';
                } else {
                    $liste[] = ['id' => $id, 'geschlecht' => $neu['geschlecht']] + $werte;
                    if (spieler_schreiben($DATEI, $kopf, $liste)) {
                        neu_loeschen($nid);
                        $meldung = $werte['name'] . ' als neuer Spieler übernommen (ID ' . $id . ').';
                        [$kopf, $spieler] = spieler_lesen($DATEI);
                    } else {
                        $fehler[] = 'spieler.js konnte nicht geschrieben werden (Schreibrechte?).';
                    }
                }
            }
        }
    } elseif ($aktion === 'entwurf_loeschen' || $aktion === 'entwurf_uebernehmen') {
        // Änderungswunsch aus meinspiel.php übernehmen oder verwerfen
        $id = (string)($_POST['id'] ?? '');
        $entwurf = aenderung_lesen($id);
        $pos = array_search($id, array_column($spieler, 'id'), true);
        if (!$entwurf) {
            $fehler[] = 'Für ' . $id . ' gibt es keinen Änderungswunsch (mehr).';
        } elseif ($aktion === 'entwurf_loeschen') {
            if (aenderung_loeschen($id)) $meldung = 'Änderungswunsch von ' . $entwurf['name'] . ' gelöscht.';
            else $fehler[] = 'Der Entwurf konnte nicht gelöscht werden (Schreibrechte?).';
        } elseif ($pos === false) {
            $fehler[] = 'Den Spieler ' . $id . ' gibt es nicht mehr in spieler.js. Bitte den Entwurf löschen.';
        } else {
            $erlaubtAk = array_merge($ALTERSKLASSEN, array_map('strval', array_column($spieler, 'altersklasse')));
            $erlaubtSk = array_merge($SKILLS, array_map('strval', array_column($spieler, 'skill')));
            [$werte, $f] = aenderung_pruefen($entwurf, $erlaubtAk, $erlaubtSk);
            if ($f) {
                $fehler[] = 'Der Änderungswunsch von ' . $id . ' ist ungültig (' . $f . ').';
            } else {
                // Geschlecht bleibt; die ID ändert sich nur bei einem nicht zugeordneten Spieler mit neuem Namen
                $liste = array_map(fn($s) => [
                    'id' => (string)$s['id'], 'name' => (string)$s['name'], 'geschlecht' => (string)($s['geschlecht'] ?? ''),
                    'altersklasse' => (string)($s['altersklasse'] ?? ''), 'skill' => (string)($s['skill'] ?? ''),
                    'beschreibung' => (string)($s['beschreibung'] ?? ''),
                ], $spieler);
                // Neuer Name: bei einem noch nicht zugeordneten Spieler folgt die ID dem Namen,
                // bei einem zugeordneten bleibt sie (dort ist nur eine Änderung ohne neue ID erlaubt)
                $neueId = $id;
                if (slug($werte['name']) !== slug($liste[$pos]['name'])) {
                    if (spieler_zugeordnet($id)) {
                        $fehler[] = 'Der Name von ' . $id . ' kann nicht so geändert werden: der Spieler ist schon Paaren, Gruppen oder Spielen zugeordnet. Bitte den Entwurf löschen.';
                    } else {
                        $belegt = array_fill_keys(array_diff(array_column($liste, 'id'), [$id]), true);
                        $neueId = freie_id(slug($werte['name']), $belegt) ?? $id;
                    }
                }
                $liste[$pos] = array_merge($liste[$pos], $werte, ['id' => $neueId]);
                if (!$fehler && spieler_schreiben($DATEI, $kopf, $liste)) {
                    aenderung_loeschen($id);
                    $meldung = 'Änderungswunsch von ' . $werte['name'] . ' übernommen' . ($neueId !== $id ? ' (neue ID ' . $neueId . ')' : '') . '.';
                    [$kopf, $spieler] = spieler_lesen($DATEI);
                } elseif (!$fehler) {
                    $fehler[] = 'spieler.js konnte nicht geschrieben werden (Schreibrechte?).';
                }
            }
        }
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
            $text = trim(preg_replace('/\s+/u', ' ', (string)($d['beschreibung'] ?? '')));
            if (mb_strlen($name) > MAX_NAME) { $fehler[] = 'Name zu lang: "' . $name . '" (höchstens ' . MAX_NAME . ' Zeichen)'; continue; }
            if (mb_strlen($text) > MAX_BESCHREIBUNG) { $fehler[] = 'Selbstbeschreibung zu lang bei "' . $name . '" (höchstens ' . MAX_BESCHREIBUNG . ' Zeichen)'; continue; }
            if (!isset(GESCHLECHTER[$g])) { $fehler[] = 'Bitte Frau oder Mann wählen bei "' . $name . '"'; continue; }
            if ($ak !== '' && !in_array($ak, $erlaubtAk, true)) { $fehler[] = 'Altersklasse "' . $ak . '" fehlt in turnier.js (altersklassen) (' . $name . ')'; continue; }
            if ($sk !== '' && !in_array($sk, $erlaubtSk, true)) { $fehler[] = 'Skill "' . $sk . '" fehlt in turnier.js (skills) (' . $name . ')'; continue; }
            $alt = (string)($d['alt_id'] ?? '');
            if (!in_array($alt, $altIds, true)) $alt = '';
            $zeilen[] = ['alt_id' => $alt, 'alt_name' => $alt !== '' ? $altNamen[$alt] : null, 'name' => $name,
                         'geschlecht' => $g, 'altersklasse' => mb_substr($ak, 0, 10), 'skill' => mb_substr($sk, 0, 10),
                         'beschreibung' => $text];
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
                      'skill' => (string)($d['skill'] ?? ''), 'beschreibung' => (string)($d['beschreibung'] ?? '')];
    }
}
// Werte aus turnier.js, dazu bereits vorhandene (damit beim Laden nichts verloren geht)
$entwuerfe = aenderungen_alle();
$neue = neue_alle();
$ak = array_values(array_unique(array_merge($ALTERSKLASSEN, array_filter(array_column($spieler, 'altersklasse')))));
$sk = array_values(array_unique(array_merge($SKILLS, array_filter(array_column($spieler, 'skill')))));
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Spieler verwalten</title>
<style>
<?= admin_css() ?>
  .g label{margin-right:12px;white-space:nowrap;cursor:pointer}
  td input.desc{margin-top:6px;font-size:14px;color:var(--muted)}
  td .desc-l{display:none}
  /* Handy: Selbstbeschreibung mit eigener Beschriftung über die ganze Breite unter dem Namen */
  @media (max-width:720px){
    td .desc-l{display:block;grid-column:1 / -1;margin-top:4px;color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
    td input.desc{grid-column:1 / -1;width:100%;margin-top:0}
  }
  tr.draft td{background:#fff8dc;border-top:0;padding-top:4px;font-size:14px}
  tr.draft .dl{display:flex;flex-wrap:wrap;gap:4px 18px}
  tr.draft .dl span{white-space:nowrap}
  tr.draft .dl b{font-weight:600}
  tr.draft .chg{background:#ffe58a;padding:0 3px}
  tr.draft .old{color:var(--muted);text-decoration:line-through;margin-left:4px}
  tr.draft .head{font-weight:600;color:#6b5600;margin-bottom:2px}
  tr.draft .links{display:flex;flex-direction:column;gap:4px;white-space:nowrap}
  tr.draft .links button{background:none;border:0;padding:0;font:inherit;color:var(--court);text-decoration:underline;cursor:pointer;text-align:left}
  tr.draft .links button.rm{color:var(--red)}
  .orphans{margin-bottom:16px}
  tr.anmeldung td{background:#eef7ee;font-size:14px}
  tr.anmeldung .who{font-weight:600;font-size:15px}
  tr.anmeldung .tag{display:inline-block;margin-bottom:4px;padding:1px 6px;border-radius:3px;background:#2e7d4f;color:#fff;font-size:12px;font-weight:600}
  tr.anmeldung .sub{color:var(--muted)}
  tr.anmeldung .links{display:flex;flex-direction:column;gap:4px;white-space:nowrap}
  tr.anmeldung .links button{background:none;border:0;padding:0;font:inherit;color:var(--court);text-decoration:underline;cursor:pointer;text-align:left}
  tr.anmeldung .links button.rm{color:var(--red)}
  header .filter{min-width:150px;padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff;color:var(--ink)}
  @media (max-width:720px){ header .filter{flex:1 1 auto;min-height:40px;min-width:0} }
</style>
</head>
<body>
<?php admin_kopf('Spieler verwalten', 'spieler.js', 'spieler.php',
    '<select id="filter" class="filter" aria-label="Spieler filtern"><option value="">Alle</option><option value="m">Nur Männer</option><option value="w">Nur Frauen</option><option value="entwurf">Nur Entwürfe</option></select>'
  . '<button type="button" class="ghost" id="sort" title="Tabelle nach Namen ordnen (A–Z)">Nach Namen sortieren</button>'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>

  <?php $ohne = array_diff_key($entwuerfe, array_flip(array_column($spieler, 'id'))); if ($ohne): ?>
  <div class="msg err orphans">Änderungswünsche ohne Spieler in spieler.js:
    <?php foreach ($ohne as $oid => $o): ?>
      <form method="post" style="display:inline"><input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>"><input type="hidden" name="aktion" value="entwurf_loeschen"><input type="hidden" name="id" value="<?= h($oid) ?>">
        <b><?= h($o['name']) ?></b> (<?= h($oid) ?>) <button type="submit" class="ghost">Löschen</button></form>
    <?php endforeach; ?>
  </div>
  <?php endif; ?>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th style="width:30%">Name</th><th>Geschlecht</th><th>Altersklasse</th><th>Skill</th><th>ID</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <button type="button" class="primary" id="add">+ Spieler hinzufügen</button>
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
const ENTWUERFE = <?= json_html((object)$entwuerfe) ?>;   // id -> Änderungswunsch aus meinspiel.php
const CSRF      = <?= json_html($_SESSION['csrf']) ?>;
const NEUE      = <?= json_html(array_values($neue)) ?>;   // Anmeldungen neuer Personen aus meinspiel.php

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
    '<td data-label="Name"><input type="text" class="name" maxlength="<?= MAX_NAME ?>" value="' + esc(p.eingabe !== undefined ? p.eingabe : (p.name || '')) + '" placeholder="Vorname Nachname" required>' +
      '<span class="desc-l">Selbstbeschreibung</span>' +
      '<input type="text" class="desc" maxlength="<?= MAX_BESCHREIBUNG ?>" value="' + esc(p.beschreibung || '') + '" placeholder="Selbstbeschreibung (optional, eine Zeile)" aria-label="Selbstbeschreibung" title="Selbstbeschreibung"></td>' +
    '<td class="g" data-label="Geschlecht">' + Object.entries(GESCHL).map(([v, t]) =>
      '<label><input type="radio" name="g' + k + '" value="' + v + '"' + (p.geschlecht === v ? ' checked' : '') + ' required> ' + esc(t) + '</label>').join('') + '</td>' +
    '<td data-label="Altersklasse"><select class="ak">' + opts(AK, p.altersklasse || '') + '</select></td>' +
    '<td data-label="Skill"><select class="sk">' + opts(SK, p.skill || '') + '</select></td>' +
    '<td class="id" data-label="ID"></td>' +
    // Verwendete Zeilen: nur der Hinweis "verwendet", kein Löschknopf
    '<td data-label="Aktion">' + (used
      ? '<span class="lock used" title="Wird in ' + esc(used.join(', ')) + ' verwendet">verwendet</span>'
      : '<button type="button" class="del" title="Löschen">×</button>') + '</td>';
  tr.querySelector('.name').addEventListener('input', refresh);
  tr.querySelector('.del')?.addEventListener('click', () => {
    if (!isNew && !confirm('Spieler "' + tr.querySelector('.name').value + '" löschen? (wird erst beim Speichern übernommen)')) return;
    if (tr.draftRow) tr.draftRow.remove();
    tr.remove(); refresh();
  });
  rows.appendChild(tr);
  // Änderungswunsch aus meinspiel.php direkt darunter
  if (p.id && ENTWUERFE[p.id]) {
    tr.draftRow = draftRow(p, ENTWUERFE[p.id]);
    rows.appendChild(tr.draftRow);
  }
  return tr;
}

// Zeile mit dem Änderungswunsch: geänderte Werte gelb, alter Wert durchgestrichen daneben
function draftRow(p, d) {
  const tr = document.createElement('tr');
  tr.className = 'draft';
  const feld = (label, neu, alt) => '<span><b>' + label + ':</b> ' +
    (neu === alt ? esc(neu || '–') : '<span class="chg">' + esc(neu || '–') + '</span><span class="old">' + esc(alt || '–') + '</span>') + '</span>';
  tr.innerHTML =
    '<td colspan="4"><div class="head">Änderungswunsch vom ' + esc(fmtZeit(d.zeit)) + '</div><div class="dl">' +
      feld('Name', d.name, p.name || '') + feld('Selbstbeschreibung', d.beschreibung, p.beschreibung || '') +
      feld('Altersklasse', d.altersklasse, p.altersklasse || '') + feld('Skill', d.skill, p.skill || '') +
    '</div></td>' +
    '<td><div class="links"><button type="button" class="ok">Übernehmen</button><button type="button" class="rm">Löschen</button></div></td><td></td>';
  tr.querySelector('.ok').addEventListener('click', () => draftAction('entwurf_uebernehmen', p.id, 'Änderungswunsch von ' + d.name + ' in spieler.js übernehmen?'));
  tr.querySelector('.rm').addEventListener('click', () => draftAction('entwurf_loeschen', p.id, 'Änderungswunsch von ' + d.name + ' löschen?'));
  return tr;
}
const fmtZeit = z => z ? String(z).slice(8, 10) + '.' + String(z).slice(5, 7) + '.' + String(z).slice(0, 4) + ' ' + String(z).slice(11) : '';

// Übernehmen oder Löschen wird sofort ausgeführt; ungespeicherte Tabellenänderungen gehen dabei verloren
let dirty = false;
rows.addEventListener('input', () => { dirty = true; });
rows.addEventListener('change', () => { dirty = true; });
function draftAction(aktion, id, frage) {
  if (!confirm(frage + (dirty ? '\n\nAchtung: Ungespeicherte Änderungen in der Tabelle gehen dabei verloren.' : ''))) return;
  const form = document.createElement('form');
  form.method = 'post';
  [['csrf', CSRF], ['aktion', aktion], ['id', id]].forEach(([n, v]) => {
    const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; form.appendChild(i);
  });
  document.body.appendChild(form);
  form.submit();
}
const playerRows = () => [...rows.children].filter(tr => !tr.classList.contains('draft') && !tr.classList.contains('anmeldung'));

// Neue Personen aus meinspiel.php: am Ende der Liste, nur lesen, mit Übernehmen und Löschen
function newRow(n) {
  const tr = document.createElement('tr');
  tr.className = 'anmeldung';
  tr.dataset.geschlecht = n.geschlecht || '';
  tr.innerHTML =
    '<td data-label="Name"><span class="tag">Neue Anmeldung</span><div class="who">' + esc(n.name) + '</div>' +
      (n.beschreibung ? '<div class="sub">' + esc(n.beschreibung) + '</div>' : '') +
      '<div class="sub">angemeldet am ' + esc(fmtZeit(n.zeit)) + '</div></td>' +
    '<td data-label="Geschlecht">' + esc(GESCHL[n.geschlecht] || n.geschlecht || '–') + '</td>' +
    '<td data-label="Altersklasse">' + esc(n.altersklasse || '–') + '</td>' +
    '<td data-label="Skill">' + esc(n.skill || '–') + '</td>' +
    '<td data-label="ID"><div class="links"><button type="button" class="ok">Übernehmen</button><button type="button" class="rm">Löschen</button></div></td><td></td>';
  tr.querySelector('.ok').addEventListener('click', () => draftAction('neu_uebernehmen', n.id, n.name + ' als neuen Spieler in spieler.js übernehmen?'));
  tr.querySelector('.rm').addEventListener('click', () => draftAction('neu_loeschen', n.id, 'Anmeldung von ' + n.name + ' löschen?'));
  return tr;
}
const newRows = () => [...rows.children].filter(tr => tr.classList.contains('anmeldung'));

// IDs berechnen wie beim Speichern: feste IDs bleiben, sonst aus dem Namen, bei Doppelten -a … -z
function refresh() {
  const trs = playerRows();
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
  const shown = applyFilter();
  const nEnt = shown + newRows().length;   // bei "Nur Entwürfe": Änderungswünsche plus Anmeldungen
  document.getElementById('count').textContent = filter.value === 'entwurf'
    ? (nEnt === 1 ? '1 Entwurf' : nEnt + ' Entwürfe') + ' zur Übernahme'
    : (shown === trs.length ? '' : shown + ' von ') + trs.length + ' Spieler';
}

// Filter im Kopf: Alle, Nur Männer, Nur Frauen (Zeilen ohne Geschlecht bleiben sichtbar)
// oder Nur Entwürfe: Spieler mit Änderungswunsch und neue Anmeldungen, die auf Übernahme warten.
const filter = document.getElementById('filter');
try { filter.value = localStorage.getItem('spieler-filter') || ''; } catch (e) {}
function applyFilter() {
  const f = filter.value;
  let shown = 0;
  playerRows().forEach(tr => {
    const g = (tr.querySelector('input[type=radio]:checked') || {}).value || '';
    tr.hidden = f === 'entwurf' ? !tr.draftRow && !tr.classList.contains('neu') : !!f && !!g && g !== f;   // neu hinzugefügte Zeilen bleiben sichtbar
    if (tr.draftRow) tr.draftRow.hidden = tr.hidden;
    if (!tr.hidden) shown++;
  });
  newRows().forEach(tr => { tr.hidden = f !== 'entwurf' && !!f && !!tr.dataset.geschlecht && tr.dataset.geschlecht !== f; });
  return shown;
}
filter.addEventListener('change', () => { try { localStorage.setItem('spieler-filter', filter.value); } catch (e) {} refresh(); });
rows.addEventListener('change', e => { if (e.target.matches('input[type=radio]')) refresh(); });

// Namen vergleichen wie im Wörterbuch (Akzente und Groß-/Kleinschreibung zählen erst danach)
const coll = new Intl.Collator('vi', { sensitivity: 'base', numeric: true });
const byName = (a, b) => coll.compare(a, b) || a.localeCompare(b);
const keepOrder = <?= ($fehler && isset($daten)) ? 'true' : 'false' ?>;   // nach einem Fehler die eingegebene Reihenfolge behalten
(keepOrder ? SPIELER : SPIELER.slice().sort((a, b) => byName(a.name || '', b.name || ''))).forEach(p => addRow(p, !p.id));

document.getElementById('sort').addEventListener('click', () => {
  playerRows()
    .sort((a, b) => byName(a.querySelector('.name').value.trim(), b.querySelector('.name').value.trim()))
    .forEach(tr => { rows.appendChild(tr); if (tr.draftRow) rows.appendChild(tr.draftRow); });
  newRows().forEach(tr => rows.appendChild(tr));
  refresh();
});
refresh();

NEUE.forEach(n => rows.appendChild(newRow(n)));
refresh();

document.getElementById('add').addEventListener('click', () => {
  const tr = addRow({}, true);
  const firstNew = newRows()[0];
  if (firstNew) rows.insertBefore(tr, firstNew);
  refresh();
  tr.querySelector('.name').focus();
});

document.getElementById('form').addEventListener('submit', () => {
  dirty = false;
  document.getElementById('daten').value = JSON.stringify(playerRows().map(tr => ({
    alt_id: tr.dataset.altId,
    name: tr.querySelector('.name').value,
    beschreibung: tr.querySelector('.desc').value,
    geschlecht: (tr.querySelector('input[type=radio]:checked') || {}).value || '',
    altersklasse: tr.querySelector('.ak').value,
    skill: tr.querySelector('.sk').value
  })));
});
</script>
</body>
</html>
