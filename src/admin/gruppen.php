<?php
/* ==========================================================================
   GRUPPEN UND RUNDEN VERWALTEN
   Gruppen (jeder gegen jeden) und K.-o.-Runden anlegen, ordnen und in gruppen.js speichern.

   - Die Reihenfolge hier ist die Reihenfolge der Folien (Pfeile ▲ ▼).
   - Gruppen im Doppel bekommen Paare aus paare.js, Gruppen im Einzel Spieler aus spieler.js.
     Beides wird beim Tippen vorgeschlagen, mit dem Symbol für Frau, Mann oder divers.
   - Gruppen, die in spiele.js vorkommen, behalten ihre ID und lassen sich nicht löschen.
   - Texte gibt es auf Deutsch und Vietnamesisch. Ist nur ein Feld gefüllt,
     gilt der Text für beide Sprachen.
   - "Mitglieder abgeschlossen" sperrt Hinzufügen und Entfernen von Spielern/Paaren (gruppen.js: geschlossen: true).
   - Pro Gruppe oder Runde wird eine Zählweise gewählt (Liste "zaehlweisen" in turnier.js).
   - Für die Plätze, die weiterkommen, kann jeweils eine Zielgruppe gewählt werden.
   - Vor dem Speichern wird die alte Datei als gruppen.js.bak gesichert.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';

const TYPEN = [
    'gruppe' => 'Gruppe (jeder gegen jeden)', 'achtelfinale' => 'Achtelfinale', 'viertelfinale' => 'Viertelfinale',
    'halbfinale' => 'Halbfinale', 'platz3' => 'Spiel um Platz 3', 'finale' => 'Finale',
];
const KO_SPIELE = ['achtelfinale' => 8, 'viertelfinale' => 4, 'halbfinale' => 2, 'platz3' => 1, 'finale' => 1];
const BEKANNT   = ['id', 'typ', 'modus', 'anzeige', 'beschreibung', 'titel', 'weiter', 'weiterNach', 'gemischt', 'spiele', 'sekunden', 'paare', 'spieler', 'rangliste', 'zaehlweise', 'geschlossen'];

$DATEI = turnier_daten_datei('gruppen.js');

[, $spieler] = js_liste_lesen(turnier_daten_datei('spieler.js'), 'SPIELER');
[, $paare]   = js_liste_lesen(turnier_daten_datei('paare.js'), 'PAARE');
$SP = array_column($spieler, null, 'id');

/* Zählweisen aus data/turnier.js (zaehlweisen_lesen in admin-lib.php) */
$ZW = zaehlweisen_lesen();
$ZW_STD = zaehlweise_standard($ZW);
$PA = array_column($paare, null, 'id');

/* Texte: 'Text' oder { de, vn } -> ['de' => …, 'vn' => …] */
function text_lesen($v): array {
    if (is_array($v)) return ['de' => (string)($v['de'] ?? ''), 'vn' => (string)($v['vn'] ?? '')];
    return ['de' => is_string($v) ? $v : '', 'vn' => ''];
}
function text_wert(array $t) {
    $de = trim($t['de'] ?? ''); $vn = trim($t['vn'] ?? '');
    if ($de === '' && $vn === '') return null;
    if ($vn === '' || $de === $vn) return $de !== '' ? $de : $vn;
    if ($de === '') return $vn;
    return ['de' => $de, 'vn' => $vn];
}

function gruppen_lesen(string $datei): array {
    [$kopf, $liste] = js_daten_lesen($datei, 'GRUPPEN');
    $out = [];
    foreach ($liste as $g) {
        if (!is_array($g) || !isset($g['id'])) continue;
        $extra = array_diff_key($g, array_flip(BEKANNT));
        $out[] = [
            'id' => (string)$g['id'], 'typ' => (string)($g['typ'] ?? 'gruppe'),
            'modus' => preg_match('/^(d|p)/i', (string)($g['modus'] ?? '')) || isset($g['paare']) ? 'doppel' : 'einzel',
            'anzeige' => text_lesen($g['anzeige'] ?? ''), 'beschreibung' => text_lesen($g['beschreibung'] ?? ''),
            'titel' => text_lesen($g['titel'] ?? ''),
            'weiter' => isset($g['weiter']) ? (int)$g['weiter'] : null, 'gemischt' => !empty($g['gemischt']),
            'weiterNach' => array_values(array_filter(array_map(function ($v) {
                if (!is_array($v)) return null;
                $platz = (int)($v['platz'] ?? 0); $gruppe = trim((string)($v['gruppe'] ?? ''));
                return $platz > 0 && $gruppe !== '' ? ['platz' => $platz, 'gruppe' => $gruppe] : null;
            }, (array)($g['weiterNach'] ?? [])))),
            'zaehlweise' => (string)($g['zaehlweise'] ?? ''), 'geschlossen' => !empty($g['geschlossen']),
            'spiele' => isset($g['spiele']) ? (int)$g['spiele'] : null, 'sekunden' => isset($g['sekunden']) ? (int)$g['sekunden'] : null,
            'rangliste' => array_values(array_filter(array_map(function ($r) {
                if (!is_array($r) || !isset($r['id'])) return null;
                $v = ['id' => (string)$r['id']];
                if (array_key_exists('punkte', $r) && $r['punkte'] !== '') $v['punkte'] = (int)$r['punkte'];
                if (array_key_exists('rang', $r) && $r['rang'] !== '') $v['rang'] = (int)$r['rang'];
                return count($v) > 1 ? $v : null;
            }, (array)($g['rangliste'] ?? [])))),
            'mitglieder' => array_values(array_map('strval', (array)($g['paare'] ?? $g['spieler'] ?? []))),
            'extra' => $extra,
        ];
    }
    return [$kopf, $out];
}

/* Wie oft kommt jede Gruppe in spiele.js vor? */
function spiele_je_gruppe(): array {
    [, $spiele] = js_daten_lesen(turnier_daten_datei('spiele.js'), 'SPIELE');
    $n = [];
    foreach ($spiele as $x) if (is_array($x) && isset($x['gruppe'])) $n[(string)$x['gruppe']] = ($n[(string)$x['gruppe']] ?? 0) + 1;
    return $n;
}

function gruppen_schreiben(string $datei, string $kopf, array $liste): bool {
    $teile = []; $modus = null;
    foreach ($liste as $g) {
        $vorspann = '';
        if ($g['modus'] !== $modus) {
            $modus = $g['modus'];
            $vorspann = ($teile ? "\n" : '') . '  /* ---------- ' . ($modus === 'doppel' ? 'Paare (turnier-paare.html)' : 'Einzel (turnier-einzel.html)') . " ---------- */\n";
        }
        $kurz = ['slug: ' . js_str($g['id']), 'typ: ' . js_str($g['typ']), 'modus: ' . js_str($g['modus'])];
        if ($g['weiter'] !== null) $kurz[] = 'weiter: ' . $g['weiter'];
        if ($g['weiterNach']) $kurz[] = 'weiterNach: ' . js_wert($g['weiterNach']);
        if ($g['gemischt']) $kurz[] = 'gemischt: true';
        if ($g['spiele'] !== null) $kurz[] = 'spiele: ' . $g['spiele'];
        if ($g['sekunden'] !== null) $kurz[] = 'sekunden: ' . $g['sekunden'];
        if ($g['zaehlweise'] !== '') $kurz[] = 'zaehlweise: ' . js_str($g['zaehlweise']);
        if ($g['geschlossen']) $kurz[] = 'geschlossen: true';
        $zeilen = [implode(', ', $kurz)];
        foreach (['anzeige', 'beschreibung', 'titel'] as $k) {
            $v = text_wert($g[$k]);
            if ($v !== null) $zeilen[] = $k . ': ' . js_wert($v);
        }
        if ($g['mitglieder']) $zeilen[] = ($g['modus'] === 'doppel' ? 'paare' : 'spieler') . ': ' . js_wert($g['mitglieder']);
        if ($g['rangliste']) $zeilen[] = 'rangliste: ' . js_wert($g['rangliste']);
        foreach ($g['extra'] as $k => $v) $zeilen[] = $k . ': ' . js_wert($v);
        $teile[] = $vorspann . "  {\n    " . implode(",\n    ", $zeilen) . "\n  }";
    }
    $inhalt = ($kopf !== '' ? $kopf : "/* GRUPPEN UND RUNDEN (erzeugt von gruppen.php) */\n")
        . "window.GRUPPEN = [\n" . implode(",\n", $teile) . "\n];\n";
    return datei_schreiben($datei, $inhalt);
}

$meldung = ''; $fehler = [];
try {
    [$kopf, $gruppen] = gruppen_lesen($DATEI);
    $anzahl = spiele_je_gruppe();
} catch (RuntimeException $e) {
    exit('gruppen.js oder spiele.js kann nicht gelesen werden: ' . h($e->getMessage()));
}

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } else {
        $daten = json_decode($_POST['daten'] ?? '', true);
        if (!is_array($daten)) $daten = [];
        $alt = array_column($gruppen, null, 'id');
        $neu = []; $ids = [];
        $zahl = function ($v, int $min, int $max) { return ($v === '' || $v === null) ? null : max($min, min($max, (int)$v)); };
        foreach ($daten as $n => $d) {
            $id = trim((string)($d['id'] ?? ''));
            $nr = 'Gruppe ' . ($id !== '' ? $id : 'in Zeile ' . ($n + 1));
            if (!preg_match('/^[A-Za-z0-9_-]{1,20}$/', $id)) { $fehler[] = $nr . ': ID nur aus Buchstaben, Ziffern, - und _ (höchstens 20 Zeichen).'; continue; }
            if (isset($ids[$id])) { $fehler[] = 'Die ID ' . $id . ' gibt es doppelt.'; continue; }
            $ids[$id] = true;
            $typ = (string)($d['typ'] ?? '');
            $modus = ($d['modus'] ?? '') === 'doppel' ? 'doppel' : 'einzel';
            if (!isset(TYPEN[$typ])) { $fehler[] = $nr . ': unbekannter Typ.'; continue; }
            $zw = trim((string)($d['zaehlweise'] ?? ''));
            if ($zw === '') $zw = $ZW_STD;
            if ($ZW && !isset($ZW[$zw])) { $fehler[] = $nr . ': unbekannte Zählweise ' . $zw . ' (siehe zaehlweisen in turnier.js).'; continue; }
            $mitglieder = [];
            $vorher = $alt[$d['alt_id'] ?? ''] ?? null;
            $geschlossen = $typ === 'gruppe' && !empty($d['geschlossen']);
            if ($geschlossen && $vorher && $vorher['geschlossen'] && $vorher['modus'] === $modus) {
                // Abgeschlossene Gruppe: Mitglieder bleiben wie gespeichert
                $d['mitglieder'] = $vorher['mitglieder'];
            }
            if ($typ === 'gruppe') {
                foreach ((array)($d['mitglieder'] ?? []) as $m) {
                    $m = (string)$m;
                    if ($modus === 'doppel' ? !isset($PA[$m]) : !isset($SP[$m])) { $fehler[] = $nr . ': ' . $m . ' fehlt in ' . ($modus === 'doppel' ? 'paare.js' : 'spieler.js') . '.'; continue; }
                    if (in_array($m, $mitglieder, true)) continue;
                    $mitglieder[] = $m;
                }
            }
            $txt = fn($k) => ['de' => mb_substr((string)($d[$k]['de'] ?? ''), 0, 200), 'vn' => mb_substr((string)($d[$k]['vn'] ?? ''), 0, 200)];
            $rangliste = [];
            foreach ((array)($d['rangliste'] ?? []) as $r) {
                if (!is_array($r) || !isset($r['id']) || !in_array((string)$r['id'], $mitglieder, true)) continue;
                $v = ['id' => (string)$r['id']];
                $punkte = $r['punkte'] ?? '';
                $rang = $r['rang'] ?? '';
                if ($punkte !== '' && $punkte !== null) $v['punkte'] = max(0, min(999, (int)$punkte));
                if ($rang !== '' && $rang !== null) $v['rang'] = max(1, min(999, (int)$rang));
                if (count($v) > 1) $rangliste[] = $v;
            }
            $neu[] = [
                'id' => $id, 'typ' => $typ, 'modus' => $modus,
                'anzeige' => $txt('anzeige'), 'beschreibung' => $txt('beschreibung'),
                'titel' => $typ === 'gruppe' ? ['de' => '', 'vn' => ''] : $txt('titel'),
                'weiter' => $typ === 'gruppe' ? $zahl($d['weiter'] ?? null, 0, 16) : null,
                'weiterNach' => array_values(array_filter(array_map(function ($v) {
                    $platz = (int)($v['platz'] ?? 0); $gruppe = trim((string)($v['gruppe'] ?? ''));
                    return $platz > 0 && $platz <= 32 && $gruppe !== '' ? ['platz' => $platz, 'gruppe' => $gruppe] : null;
                }, (array)($d['weiterNach'] ?? [])))),
                'gemischt' => $modus === 'doppel' && !empty($d['gemischt']),
                'spiele' => $typ === 'gruppe' ? null : $zahl($d['spiele'] ?? null, 1, 16),
                'sekunden' => $zahl($d['sekunden'] ?? null, 3, 600),
                'zaehlweise' => $zw,
                'geschlossen' => $geschlossen,
                'rangliste' => $typ === 'gruppe' ? $rangliste : [],
                'mitglieder' => $mitglieder,
                'extra' => isset($alt[$d['alt_id'] ?? '']) ? $alt[$d['alt_id']]['extra'] : [],
            ];
        }
        // Gruppen mit Spielen dürfen nicht verschwinden oder umbenannt werden
        foreach ($anzahl as $gid => $k) {
            if (isset($alt[$gid]) && !isset($ids[$gid])) $fehler[] = 'Gruppe ' . $gid . ' hat ' . $k . ' Spiele in spiele.js und kann nicht gelöscht oder umbenannt werden.';
        }
        $endgruppen = array_column($neu, null, 'id');
        foreach ($neu as $g) {
            $max = $g['typ'] === 'gruppe' ? (int)($g['weiter'] ?? 0) : 2 * (int)($g['spiele'] ?? KO_SPIELE[$g['typ']] ?? 0);
            if (count($g['weiterNach']) > $max) $fehler[] = $g['id'] . ': mehr Weiterleitungen als verfügbare Plätze.';
            $plaetze = [];
            foreach ($g['weiterNach'] as $ziel) {
                if ($ziel['platz'] > $max) $fehler[] = $g['id'] . ': Platz ' . $ziel['platz'] . ' überschreitet die verfügbaren Plätze.';
                if (isset($plaetze[$ziel['platz']])) $fehler[] = 'Gruppe ' . $g['id'] . ': Platz ' . $ziel['platz'] . ' hat mehrere Zielgruppen.';
                $plaetze[$ziel['platz']] = true;
                if (!isset($endgruppen[$ziel['gruppe']])) $fehler[] = 'Gruppe ' . $g['id'] . ': Zielgruppe ' . $ziel['gruppe'] . ' gibt es nicht.';
                else {
                    $zielgruppe = $endgruppen[$ziel['gruppe']];
                    if ($zielgruppe['typ'] === 'gruppe') $fehler[] = 'Gruppe ' . $g['id'] . ': eine Gruppe "jeder gegen jeden" darf kein Ziel sein.';
                    elseif ($zielgruppe['modus'] !== $g['modus']) $fehler[] = 'Gruppe ' . $g['id'] . ': Zielgruppe ' . $ziel['gruppe'] . ' hat einen anderen Spielmodus.';
                    elseif ($g['modus'] === 'doppel' && $zielgruppe['gemischt'] !== $g['gemischt']) {
                        $quelleAlt = $alt[$g['id']] ?? null;
                        $zielAlt = $alt[$ziel['gruppe']] ?? null;
                        $unveraendert = $quelleAlt && $zielAlt
                            && $quelleAlt['modus'] === $g['modus'] && $quelleAlt['gemischt'] === $g['gemischt']
                            && $zielAlt['modus'] === $zielgruppe['modus'] && $zielAlt['gemischt'] === $zielgruppe['gemischt']
                            && in_array($ziel, $quelleAlt['weiterNach'], true);
                        if (!$unveraendert) $fehler[] = 'Gruppe ' . $g['id'] . ': Zielgruppe ' . $ziel['gruppe'] . ' muss ebenfalls ' . ($g['gemischt'] ? 'gemischt' : 'nicht gemischt') . ' sein.';
                    }
                }
            }
        }
        if (!$fehler) {
            if (gruppen_schreiben($DATEI, $kopf, $neu)) {
                $meldung = count($neu) . ' Gruppen und Runden gespeichert.';
                [$kopf, $gruppen] = gruppen_lesen($DATEI);
            } else {
                $fehler[] = 'gruppen.js konnte nicht geschrieben werden (Schreibrechte?).';
            }
        }
    }
}

// Nach einem Fehler die Eingaben wieder zeigen
$anzeige = array_map(fn($g) => $g + ['alt_id' => $g['id']], $gruppen);
if ($fehler && isset($daten) && is_array($daten)) $anzeige = $daten;

$spielerListe = array_map(fn($s) => ['id' => $s['id'], 'name' => (string)($s['name'] ?? $s['id']), 'icons' => [(string)($s['geschlecht'] ?? '')],
    'info' => trim(($s['skill'] ?? '') . ' ' . ($s['altersklasse'] ?? '')), 'tip' => spieler_tipp($s),
    'sub' => spieler_tipp($s) !== '' ? spieler_tipp($s) : (string)$s['id']], $spieler);
// Paare in der Auswahlliste: Beschreibungen beider Personen mit &, fehlt eine, deren ID; fehlen beide, die Paar-ID
$paarListe = array_map(function ($p) use ($SP) {
    $ids = array_values((array)($p['spieler'] ?? []));
    $ds = array_map(fn($i) => isset($SP[$i]) ? spieler_tipp($SP[$i]) : '', $ids);
    $sub = implode('', $ds) === '' ? (string)$p['id']
        : implode(' & ', array_map(fn($d, $i) => $d !== '' ? $d : $i, $ds, $ids));
    return ['id' => $p['id'], 'name' => implode(' & ', array_map(fn($i) => $SP[$i]['name'] ?? $i, $ids)),
            'icons' => array_map(fn($i) => (string)($SP[$i]['geschlecht'] ?? ''), $ids), 'info' => '', 'tip' => paar_tipp($ids, $SP),
            'sub' => $sub];
}, $paare);
[, $spiele] = js_daten_lesen(turnier_daten_datei('spiele.js'), 'SPIELE');
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Gruppen verwalten</title>
<style>
<?= admin_css() ?>
  .cards{display:flex;flex-direction:column;gap:14px}
  .card{background:var(--paper);box-shadow:0 6px 20px rgba(12,26,40,.12);border-left:5px solid var(--court)}
  .card.ko{border-left-color:#d9a35a}
  .card.neu{background:#fffdf2}
  .head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;border-bottom:1px solid var(--rule)}
  .head .gid{width:110px;font-weight:700}
  .head .mv{display:flex;flex-direction:column;gap:2px}
  .head .mv button{padding:0 8px;font-size:12px;line-height:16px;background:#fff;border:1px solid #b8c8cf;color:var(--deep)}
  .head .mv button:disabled{opacity:.35;cursor:default}
  .head .spacer{flex:1}
  .head .games{color:var(--muted);font-size:14px}
  .head .games.full{color:#2f7d4f;font-weight:600}
  .body{display:grid;grid-template-columns:1fr 1fr;gap:12px 20px;padding:12px 14px}
  .body label{display:block;font-size:13px;color:var(--muted);margin-bottom:3px}
  .full{grid-column:1 / -1}
  .row2{display:flex;gap:8px}
  .row2 > *{flex:1}
  .opts{display:flex;gap:20px;align-items:flex-end;flex-wrap:wrap}
  .opts input[type=number]{width:90px;padding:7px 9px;border:1px solid #b8c8cf;font:inherit}
  .advance{border:1px solid #c9d8e4;border-radius:6px;padding:10px 12px;background:#f7fafc}
  .advance strong{display:block;margin-bottom:8px;color:var(--deep)}
  .advance-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 12px}
  .advance-row{display:flex;align-items:center;gap:8px}
  .advance-row label{min-width:54px;margin:0;color:var(--ink);font-weight:600}
  .advance-row select{flex:1;min-width:0;padding:7px 9px;border:1px solid #b8c8cf;background:#fff;font:inherit}
  header .filter{padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff;color:var(--ink)}
  .mlabel-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:3px}
  .mlabel-row .mlabel{margin:0}
  .mlabel-row .lock{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--ink);cursor:pointer;margin:0}
  .card.zu .chips{opacity:.9}
  .card.zu .chip{background:#f3f6f7}
  .opts select.zw{padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff}
  .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;min-height:10px}
  .chip{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #b8c8cf;padding:3px 4px 3px 6px;font-size:14px}
  .chip.warn{border-color:var(--red);background:#fdf0f1}
  .chip button{background:none;color:var(--red);padding:0 4px;font-size:16px;line-height:1}
  .radios label{display:inline;margin-right:12px;font-size:15px;color:var(--ink);cursor:pointer}
  details summary{cursor:pointer;color:var(--court);font-size:14px}
  details .body{padding:10px 0 0}
  .hint{font-size:13px;color:var(--muted);margin-top:4px}
  .hint.warn{color:var(--red)}
  .bar.page{background:var(--paper);box-shadow:0 6px 20px rgba(12,26,40,.12);margin-top:14px}
  /* Rangliste: Teilnehmer, fertige Ergebnisse, berechneter Stand, manuelle Korrektur */
  .ranking-body{overflow-x:auto}
  .rank-table{min-width:0}
  .rank-table td{padding:6px 10px}
  .rank-table .r-name{display:flex;align-items:center;gap:4px}
  .rank-table .r-name span{margin-left:6px}
  .rank-table .r-res{font-family:Consolas,monospace;font-size:14px}
  .rank-table .r-res .w{color:var(--court);font-weight:700}
  .rank-table .r-res .l{color:var(--muted)}
  .rank-table .r-res .none{font-family:inherit;color:var(--muted);font-style:italic}
  .rank-table .r-auto{white-space:nowrap;color:var(--muted)}
  .rank-table input{width:80px;padding:6px 8px;border:1px solid #b8c8cf;font:inherit}
  .rank-reset{margin-top:10px}
  @media (max-width:720px){
    .head{gap:8px;padding:10px}
    .head .gid{width:auto;flex:1 1 90px}
    .head .typ{flex:1 1 130px}
    .head .spacer{display:none}
    .head .games{flex:1 1 auto}
    .body{grid-template-columns:1fr;padding:10px;gap:10px}
    .row2{flex-direction:column;gap:8px}
    .opts{gap:12px}
    .opts input[type=number],.opts select.zw{min-height:44px}
    header .filter{flex:1 1 auto;min-height:40px;min-width:0}
    .mlabel-row .lock{min-height:40px}
    .o-zw{flex:1 1 100%}
    .opts select.zw{width:100%}
    .chips{gap:8px}
    .chip{min-height:40px}
    /* Rangliste auf dem Handy: jede Zeile als Karte, Eingaben groß genug zum Tippen */
    .rank-table thead{display:none}
    .rank-table,.rank-table tbody{display:block}
    .rank-table tr{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;padding:10px 0;border-bottom:1px solid var(--rule)}
    .rank-table td{display:block;padding:0;border:0}
    .rank-table .r-name,.rank-table .r-res,.rank-table .r-auto{grid-column:1 / -1}
    .rank-table .r-name{font-weight:600}
    .rank-table td[data-label]::before{content:attr(data-label);display:block;font-size:12px;color:var(--muted);font-family:"Segoe UI",Arial,sans-serif}
    .rank-table .r-auto::before{display:inline;margin-right:6px}
    .rank-table .r-auto::before,.rank-table .r-res::before{display:inline!important;margin-right:6px}
    .rank-table input{width:100%;min-height:44px;font-size:16px}
    .rank-reset{width:100%;min-height:44px}
  }
</style>
</head>
<body>
<?php admin_kopf('Gruppen und Runden', 'gruppen.js', 'gruppen.php',
    '<select id="filter" class="filter" aria-label="Gruppen filtern">'
  . '<option value="alle">Alle Gruppen</option><option value="zu">Nur Abgeschlossene</option><option value="offen">Nur Offene</option>'
  . '<option value="einzel">Nur Einzel</option><option value="doppel">Nur Doppel</option><option value="gemischt">Nur Gemischte</option></select>'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="cards" id="cards"></div>
    <div class="bar page">
      <button type="button" class="primary" id="add">+ Gruppe oder Runde hinzufügen</button>
    </div>
  </form>
</main>

<script src="admin.js"></script>
<script>
const GRUPPEN = <?= json_html($anzeige) ?>;
const ANZAHL  = <?= json_html((object)$anzahl) ?>;      // Gruppen-ID -> Anzahl Spiele in spiele.js
const TYPEN   = <?= json_html(TYPEN) ?>;
const KO      = <?= json_html(KO_SPIELE) ?>;
const ITEMS   = { einzel: <?= json_html($spielerListe) ?>, doppel: <?= json_html($paarListe) ?> };
const SPIELE  = <?= json_html($spiele) ?>;
const ZW      = <?= json_html(array_values($ZW)) ?>;   // Zählweisen aus turnier.js
const ZW_STD  = <?= json_html($ZW_STD) ?>;
const { esc, icon, makePick } = Admin;
const cards = document.getElementById('cards');
const byId = mode => Object.fromEntries(ITEMS[mode].map(x => [x.id, x]));
const BY = { einzel: byId('einzel'), doppel: byId('doppel') };
let seq = 0;

function autoRanking(card) {
  const gid = card.querySelector('.gid').value.trim();
  const mode = card.querySelector('input[type=radio]:checked').value;
  const rows = new Map(card.members.map(id => [id, { id, points: 0, wins: 0, losses: 0, diff: 0, scored: 0, direct: 0 }]));
  const played = x => Array.isArray(x.punkte) && x.punkte.length === 2 &&
    x.punkte.every(Number.isFinite) && (x.punkte[0] > 0 || x.punkte[1] > 0);
  SPIELE.filter(x => x.gruppe === gid && played(x)).forEach(x => {
    const a = String(x.a ?? ''), b = String(x.b ?? '');
    if (!rows.has(a) || !rows.has(b) || mode !== 'doppel' && (Array.isArray(x.a) || Array.isArray(x.b))) return;
    const ra = rows.get(a), rb = rows.get(b), pa = x.punkte[0], pb = x.punkte[1];
    ra.scored += pa; rb.scored += pb; ra.diff += pa - pb; rb.diff += pb - pa;
    if (pa > pb) { ra.wins++; rb.losses++; ra.points += 2; }
    else if (pb > pa) { rb.wins++; ra.losses++; rb.points += 2; }
  });
  const list = [...rows.values()];
  list.forEach(r => {
    const tied = new Set(list.filter(x => x.points === r.points).map(x => x.id));
    SPIELE.filter(x => x.gruppe === gid && played(x)).forEach(x => {
      const a = String(x.a ?? ''), b = String(x.b ?? '');
      if (a === r.id && tied.has(b) && x.punkte[0] > x.punkte[1]) r.direct += 2;
      if (b === r.id && tied.has(a) && x.punkte[1] > x.punkte[0]) r.direct += 2;
    });
  });
  list.sort((a, b) => b.points - a.points || b.direct - a.direct || b.diff - a.diff || b.scored - a.scored ||
    (BY[mode][a.id]?.name || a.id).localeCompare(BY[mode][b.id]?.name || b.id, 'vi'));
  return list.map((r, i) => ({ ...r, rank: i + 1 }));
}

// Fertige Spiele eines Teilnehmers aus seiner Sicht, z. B. "21-12, 9-21" (eigene Punkte zuerst)
function resultsOf(card, id) {
  const gid = card.querySelector('.gid').value.trim();
  const mode = card.querySelector('input[type=radio]:checked').value;
  const played = x => Array.isArray(x.punkte) && x.punkte.length === 2 &&
    x.punkte.every(Number.isFinite) && (x.punkte[0] > 0 || x.punkte[1] > 0);
  return SPIELE.filter(x => x.gruppe === gid && played(x) && (String(x.a) === id || String(x.b) === id)).map(x => {
    const own = String(x.a) === id, opp = own ? String(x.b) : String(x.a);
    const p = own ? x.punkte : [x.punkte[1], x.punkte[0]];
    return { text: p[0] + '-' + p[1], win: p[0] > p[1], gegen: (BY[mode][opp] || {}).name || opp };
  });
}

function renderRanking(card) {
  const box = card.querySelector('.ranking-body');
  if (!box || card.querySelector('.typ').value !== 'gruppe') return;
  const mode = card.querySelector('input[type=radio]:checked').value;
  const rows = autoRanking(card);
  box.innerHTML =
    '<p class="hint">Automatisch: 2 Punkte je Sieg, Direktvergleich, Differenz, erzielte Punkte. Eingaben überschreiben Punkte oder Rang.</p>' +
    '<table class="rank-table"><thead><tr><th>Teilnehmer</th><th>Ergebnisse</th><th>Auto</th><th>Punkte</th><th>Rang</th></tr></thead><tbody>' +
    rows.map(r => {
      const item = BY[mode][r.id], manual = card.rangliste[r.id] || {};
      const res = resultsOf(card, r.id);
      return '<tr data-ranking-id="' + esc(r.id) + '">' +
        '<td class="r-name"' + (item && item.tip ? ' title="' + esc(item.tip) + '"' : '') + '>' + (item ? item.icons.map(icon).join('') : '') + '<span>' + esc(item ? item.name : r.id) + '</span></td>' +
        '<td class="r-res" data-label="Ergebnisse">' + (res.length
          ? res.map(x => '<span class="' + (x.win ? 'w' : 'l') + '" title="gegen ' + esc(x.gegen) + '">' + esc(x.text) + '</span>').join(', ')
          : '<span class="none">noch keine</span>') + '</td>' +
        '<td class="r-auto" data-label="Auto">' + r.points + ' P. · Rang ' + r.rank + '</td>' +
        '<td class="r-in" data-label="Punkte"><input type="number" inputmode="numeric" min="0" max="999" class="rank-points" aria-label="Punkte manuell" placeholder="' + r.points + '" value="' + esc(manual.punkte ?? '') + '"></td>' +
        '<td class="r-in" data-label="Rang"><input type="number" inputmode="numeric" min="1" max="999" class="rank-place" aria-label="Rang manuell" placeholder="' + r.rank + '" value="' + esc(manual.rang ?? '') + '"></td></tr>';
    }).join('') +
    '</tbody></table><button type="button" class="ghost rank-reset">Manuelle Werte löschen</button>';
  box.querySelector('.rank-reset').onclick = () => { card.rangliste = {}; renderRanking(card); };
  box.querySelectorAll('tbody tr').forEach(tr => {
    const save = () => {
      const id = tr.dataset.rankingId;
      const points = tr.querySelector('.rank-points').value;
      const rank = tr.querySelector('.rank-place').value;
      if (points === '' && rank === '') delete card.rangliste[id];
      else card.rangliste[id] = { id, punkte: points, rang: rank };
    };
    tr.querySelectorAll('input').forEach(input => input.addEventListener('input', save));
  });
}

function addCard(g, isNew) {
  const k = seq++;
  const card = document.createElement('section');
  card.className = 'card' + (isNew ? ' neu' : '');
  card.dataset.altId = g.alt_id || '';
  const used = g.alt_id && ANZAHL[g.alt_id];
  const t = (name, v) => '<div class="row2"><input type="text" data-t="' + name + '-de" placeholder="Deutsch" value="' + esc((v || {}).de || '') + '">' +
                         '<input type="text" data-t="' + name + '-vn" placeholder="Tiếng Việt" value="' + esc((v || {}).vn || '') + '"></div>';
  card.innerHTML =
    '<div class="head">' +
      '<div class="mv"><button type="button" class="up" title="nach oben">▲</button><button type="button" class="down" title="nach unten">▼</button></div>' +
      '<input type="text" class="gid" placeholder="ID, z. B. A" value="' + esc(g.id || '') + '"' + (used ? ' readonly title="Hat Spiele in spiele.js, die ID bleibt"' : '') + '>' +
      '<select class="typ">' + Object.entries(TYPEN).map(([v, l]) => '<option value="' + v + '"' + (v === (g.typ || 'gruppe') ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>' +
      '<span class="radios">' + ['einzel', 'doppel'].map(m => '<label><input type="radio" name="m' + k + '" value="' + m + '"' + ((g.modus || 'doppel') === m ? ' checked' : '') + '> ' + (m === 'einzel' ? 'Einzel' : 'Doppel') + '</label>').join('') + '</span>' +
      '<span class="spacer"></span>' +
      '<span class="games">' + (used ? used + ' Spiele' : 'keine Spiele') + '</span>' +
      (used ? '<span class="lock used" title="Hat Spiele in spiele.js">verwendet</span>' : '<button type="button" class="del" title="Löschen">×</button>') +
    '</div>' +
    '<div class="body">' +
      '<div class="full"><label>Beschreibung auf der Folie</label>' + t('beschreibung', g.beschreibung) + '</div>' +
      '<div class="full members"><div class="mlabel-row"><label class="mlabel"></label>' +
        '<label class="lock"><input type="checkbox" class="geschlossen"' + (g.geschlossen ? ' checked' : '') + '> Mitglieder abgeschlossen</label></div>' +
        '<div class="chips"></div><div class="addm"></div><div class="hint mhint"></div></div>' +
      '<div class="full opts">' +
        '<div class="o-zw"><label>Zählweise</label><select class="zw">' +
          (ZW.length ? '' : '<option value="">(keine zaehlweisen in turnier.js)</option>') +
          ZW.map(z => '<option value="' + esc(z.id) + '"' + (z.id === (g.zaehlweise || ZW_STD) ? ' selected' : '') + ' title="' + esc(z.info) + '">' +
            esc(z.anzeige) + '</option>').join('') +
          (g.zaehlweise && !ZW.some(z => z.id === g.zaehlweise) ? '<option value="' + esc(g.zaehlweise) + '" selected>' + esc(g.zaehlweise) + ' (unbekannt)</option>' : '') +
        '</select></div>' +
        '<div class="o-weiter"><label>Kommen weiter</label><input type="number" class="weiter" min="0" max="16" placeholder="2" value="' + (g.weiter ?? '') + '"></div>' +
        '<div class="o-gem"><label><input type="checkbox" class="gemischt"' + (g.gemischt ? ' checked' : '') + '> gemischt (Dame und Herr)</label></div>' +
        '<div class="o-spiele"><label>Anzahl Spiele</label><input type="number" class="spiele" min="1" max="16" value="' + (g.spiele ?? '') + '"></div>' +
      '</div>' +
      '<div class="full advance" hidden><strong>Weiterkommen in Zielgruppe</strong><div class="advance-list"></div><div class="hint">Bestimmt für jeden Platz, in welcher nächsten Gruppe/Runde die Person oder das Paar eingeordnet wird.</div></div>' +
      '<details class="full ranking"><summary>Rangliste und Turnierpunkte</summary><div class="ranking-body"></div></details>' +
    '</div>';

  card.members = (g.mitglieder || []).slice();
  card.weiterNach = Object.fromEntries((g.weiterNach || []).map(v => [Number(v.platz), String(v.gruppe || '')]));
  card.rangliste = Object.fromEntries((g.rangliste || []).map(r => [r.id, { id: r.id, punkte: r.punkte ?? '', rang: r.rang ?? '' }]));
  const mode = () => card.querySelector('input[type=radio]:checked').value;
  const typ = () => card.querySelector('.typ').value;
  const pick = makePick({
    placeholder: 'Tippen zum Hinzufügen',
    all: () => ITEMS[mode()],
    items: () => ITEMS[mode()].filter(x => !card.members.includes(x.id)),
    onChange: p => { if (p.value) { card.members.push(p.value); p.set(''); update(); setTimeout(() => p.input.focus(), 0); } }
  });
  card.querySelector('.addm').appendChild(pick.wrap);

  card.renderAdvance = () => {
    const ko = typ() !== 'gruppe', m = mode();
    const gemischt = m === 'doppel' && card.querySelector('.gemischt').checked;
    const advance = card.querySelector('.advance');
    const anzahlWeiter = ko
      ? 2 * Math.max(0, Math.min(16, Number(card.querySelector('.spiele').value) || Number(KO[typ()]) || 0))
      : Math.max(0, Math.min(16, Number(card.querySelector('.weiter').value) || 0));
    advance.hidden = !anzahlWeiter;
    const currentTargets = [...cards.children].filter(c =>
      c !== card && c.querySelector('.typ').value !== 'gruppe' &&
      c.querySelector('input[type=radio]:checked')?.value === m &&
      (m !== 'doppel' || c.querySelector('.gemischt').checked === gemischt)
    )
      .map(c => {
        const id = c.querySelector('.gid').value.trim(), typ = c.querySelector('.typ').value;
        return id ? { id, name: id + ' · ' + (TYPEN[typ] || typ) } : null;
      }).filter(Boolean);
    const currentOldIds = new Set([...cards.children].map(c => c.dataset.altId).filter(Boolean));
    const savedTargets = GRUPPEN.filter(g => !currentOldIds.has(g.alt_id || g.id) && g.typ !== 'gruppe' && g.modus === m &&
      (m !== 'doppel' || !!g.gemischt === gemischt))
      .map(g => ({ id: g.id, name: g.id + ' · ' + (TYPEN[g.typ] || g.typ) }));
    const ziele = [...new Map(currentTargets.concat(savedTargets).map(z => [z.id, z])).values()]
      .filter(z => z.id !== card.querySelector('.gid').value.trim());
    advance.querySelector('.advance-list').innerHTML = Array.from({ length: anzahlWeiter }, (_, i) => {
      const platz = i + 1, selected = card.weiterNach[platz] || '';
      const label = ko
        ? (platz % 2 ? 'Sieger ' : 'Verlierer ') + Math.ceil(platz / 2)
        : 'Platz ' + platz;
      return '<div class="advance-row"><label>' + label + '</label><select data-platz="' + platz +
        '"><option value="">Beendet</option>' + ziele.map(z => '<option value="' + esc(z.id) + '"' +
        (z.id === selected ? ' selected' : '') + '>' + esc(z.name) + '</option>').join('') +
        (selected && !ziele.some(z => z.id === selected) ? '<option value="' + esc(selected) + '" selected>' + esc(selected) + ' (fehlt oder passt nicht)</option>' : '') +
        '</select></div>';
    }).join('');
    advance.querySelectorAll('select').forEach(select => select.addEventListener('change', () => {
      if (select.value) card.weiterNach[Number(select.dataset.platz)] = select.value;
      else delete card.weiterNach[Number(select.dataset.platz)];
    }));
  };

  function update() {
    const ko = typ() !== 'gruppe', m = mode(), by = BY[m];
    card.classList.toggle('ko', ko);
    card.querySelector('.members').hidden = ko;
    card.querySelector('.o-weiter').hidden = ko;
    card.querySelector('.o-gem').hidden = m !== 'doppel';
    card.querySelector('.o-spiele').hidden = !ko;
    card.querySelector('.ranking').hidden = ko || !card.querySelector('.geschlossen').checked;   // Rangliste erst bei abgeschlossenen Mitgliedern
    card.querySelector('.spiele').placeholder = KO[typ()] || '';
    // Oben rechts: vorhandene Spiele in spiele.js, bei "jeder gegen jeden" mit der möglichen Anzahl n·(n−1)/2
    const n = card.members.length, total = n * (n - 1) / 2, games = card.querySelector('.games');
    games.textContent = !ko && total ? (used || 0) + ' von ' + total + ' Spielen' : (used ? used + ' Spiele' : 'keine Spiele');
    games.title = !ko && total ? n + (m === 'doppel' ? ' Paare' : ' Spieler') + ', jeder gegen jeden: ' + total + ' Spiele möglich' : '';
    games.classList.toggle('full', !ko && total > 0 && used >= total);
    card.querySelector('.mlabel').textContent = m === 'doppel' ? 'Paare in der Gruppe' : 'Spieler in der Gruppe';
    const zu = !ko && card.querySelector('.geschlossen').checked;
    card.classList.toggle('zu', zu);
    card.querySelector('.addm').hidden = zu;
    card.querySelectorAll('input[type=radio]').forEach(r => r.disabled = zu);
    // Prüfen: gemischte Paare und Spieler, die in zwei Paaren derselben Gruppe stehen
    const gem = m === 'doppel' && card.querySelector('.gemischt').checked;
    const count = {};
    if (m === 'doppel') card.members.forEach(id => (by[id] ? by[id].name.split(' & ') : []).forEach(n => count[n] = (count[n] || 0) + 1));
    const warns = [];
    card.querySelector('.chips').innerHTML = card.members.map((id, i) => {
      const x = by[id];
      let warn = '';
      if (!x) warn = 'fehlt in ' + (m === 'doppel' ? 'paare.js' : 'spieler.js');
      else if (gem && (x.icons.length !== 2 || x.icons[0] === x.icons[1])) warn = 'nicht gemischt';
      else if (m === 'doppel' && x.name.split(' & ').some(n => count[n] > 1)) warn = 'Spieler steht in zwei Paaren dieser Gruppe';
      if (warn) warns.push((x ? x.name : id) + ': ' + warn);
      return '<span class="chip' + (warn ? ' warn' : '') + '" title="' + esc(warn || (x && x.tip) || id) + '">' + (x ? x.icons.map(icon).join('') : '') +
             esc(x ? x.name : id) + (zu ? '' : '<button type="button" data-i="' + i + '" title="Entfernen">×</button>') + '</span>';
    }).join('');
    const mh = card.querySelector('.mhint');
    mh.className = 'hint mhint' + (warns.length ? ' warn' : '');
    mh.textContent = warns.length ? warns.join(' · ') : card.members.length + (m === 'doppel' ? ' Paare' : ' Spieler') + (zu ? ' · abgeschlossen' : '');
    renderRanking(card);
    refreshAll();
  }
  card.querySelector('.chips').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (b && !card.querySelector('.geschlossen').checked) { card.members.splice(Number(b.dataset.i), 1); update(); }
  });
  card.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', () => {
    if (card.members.length && !confirm('Modus wechseln? Die bisherigen ' + card.members.length + ' Einträge passen dann nicht mehr und werden entfernt.')) {
      card.querySelector('input[value="' + (mode() === 'einzel' ? 'doppel' : 'einzel') + '"]').checked = true; return;
    }
    card.members = []; update();
  }));
  card.querySelector('.typ').addEventListener('change', update);
  card.querySelector('.weiter').addEventListener('input', update);
  card.querySelector('.spiele').addEventListener('input', update);
  card.querySelector('.gid').addEventListener('input', () => { renderRanking(card); update(); });
  card.querySelector('.gemischt').addEventListener('change', update);
  card.querySelector('.geschlossen').addEventListener('change', update);
  card.querySelector('.up').addEventListener('click', () => { if (card.previousElementSibling) cards.insertBefore(card, card.previousElementSibling); refreshAll(); });
  card.querySelector('.down').addEventListener('click', () => { if (card.nextElementSibling) cards.insertBefore(card.nextElementSibling, card); refreshAll(); });
  card.querySelector('.del')?.addEventListener('click', () => {
    if (!isNew && !confirm('Gruppe ' + card.querySelector('.gid').value + ' löschen? (wird erst beim Speichern übernommen)')) return;
    card.remove(); refreshAll();
  });
  card.collect = () => {
    const v = s => card.querySelector('[data-t="' + s + '"]').value;
    return {
      alt_id: card.dataset.altId, id: card.querySelector('.gid').value.trim(), typ: typ(), modus: mode(),
      beschreibung: { de: v('beschreibung-de'), vn: v('beschreibung-vn') },
      // Anzeigename, K.-o.-Überschrift und Sekunden haben kein Eingabefeld mehr: vorhandene Werte bleiben erhalten
      anzeige: g.anzeige || { de: '', vn: '' }, titel: g.titel || { de: '', vn: '' }, sekunden: g.sekunden ?? '',
      weiter: card.querySelector('.weiter').value, gemischt: card.querySelector('.gemischt').checked,
      weiterNach: Object.entries(card.weiterNach).map(([platz, gruppe]) => ({ platz: Number(platz), gruppe })),
      zaehlweise: card.querySelector('.zw').value,
      geschlossen: typ() === 'gruppe' && card.querySelector('.geschlossen').checked,
      spiele: card.querySelector('.spiele').value,
      mitglieder: card.members.slice(),
      rangliste: Object.values(card.rangliste).filter(r => r.punkte !== '' || r.rang !== '')
    };
  };
  cards.appendChild(card);
  update();
  return card;
}

// Filter im Kopf: alle, nur abgeschlossene oder offene Gruppen oder nach Spielmodus.
const filter = document.getElementById('filter');
try { filter.value = localStorage.getItem('gruppen-filter') || 'alle'; } catch (e) {}
if (!filter.value) filter.value = 'alle';
function applyFilter() {
  const f = filter.value;
  let shown = 0;
  [...cards.children].forEach(c => {
    const ko = c.querySelector('.typ').value !== 'gruppe', zu = c.querySelector('.geschlossen').checked;
    const m = c.querySelector('.radios input:checked')?.value, gem = m === 'doppel' && c.querySelector('.gemischt').checked;
    c.hidden = f === 'alle' || c.dataset.neu ? false
      : f === 'einzel' || f === 'doppel' ? m !== f
      : f === 'gemischt' ? !gem
      : ko || (f === 'zu') !== zu;
    if (!c.hidden) shown++;
  });
  return shown;
}
filter.addEventListener('change', () => { try { localStorage.setItem('gruppen-filter', filter.value); } catch (e) {} refreshAll(); });

function refreshAll() {
  const list = [...cards.children];
  list.forEach((c, i) => {
    c.querySelector('.up').disabled = i === 0;
    c.querySelector('.down').disabled = i === list.length - 1;
    c.renderAdvance();
  });
  const shown = applyFilter();
  document.getElementById('count').textContent = (shown === list.length ? '' : shown + ' von ') + list.length + ' Gruppen und Runden';
}

GRUPPEN.forEach(g => addCard(g, !g.alt_id));
refreshAll();
document.getElementById('add').addEventListener('click', () => {
  const f = filter.value;
  const c = addCard({ typ: 'gruppe', modus: f === 'einzel' ? 'einzel' : 'doppel', gemischt: f === 'gemischt' }, true);
  c.dataset.neu = '1'; // neue Gruppen bleiben auch bei gesetztem Filter sichtbar
  refreshAll();
  c.scrollIntoView({ block: 'center' });
  c.querySelector('.gid').focus();
});
document.getElementById('form').addEventListener('submit', () => {
  document.getElementById('daten').value = JSON.stringify([...cards.children].map(c => c.collect()));
});
</script>
</body>
</html>
