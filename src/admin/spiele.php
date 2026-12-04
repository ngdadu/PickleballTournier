<?php
/* ==========================================================================
   SPIELE VERWALTEN
   Spiele und Ergebnisse erfassen und in spiele.js speichern.

   - Seite A und B werden beim Tippen vorgeschlagen: im Einzel Spieler, im Doppel Paare,
     bei Gruppen nur deren Mitglieder. Die Liste zeigt die Symbole für Frau, Mann oder divers.
   - Spielstand 0 : 0 heißt: noch nicht gespielt (Anzeige "offen").
   - Eine Seite muss mindestens die Punktzahl der Zählweise der Gruppe erreichen
     (zaehlweise in gruppen.js, sonst die Standard-Zählweise aus turnier.js).
   - Punkte lassen sich erst eintragen, wenn Gruppe, Seite A, Seite B und Court gewählt sind.
   - Teilnehmer lassen sich erst nach der Wahl der Gruppe auswählen (nur deren Mitglieder).
     Beim Wechsel der Gruppe bleiben nur Seiten, die auch zur neuen Gruppe gehören.
   - Gespielte Spiele (mit Punkten) lassen sich nicht löschen, Gruppe und Teilnehmer sind
     dann nur lesbar. Wer sie ändern will, setzt die Punkte zuerst auf 0 : 0.
   - Der Court darf leer bleiben, solange er noch nicht feststeht.
   - Die Startzeit (HH:mm) ist optional, 00:00 heißt "noch unbekannt" und wird nicht gespeichert.
     Beim Tippen wird der Doppelpunkt ergänzt (1530 -> 15:30, 930 -> 09:30).
     Offene Spiele zeigen die Zeit in der Präsentation und in meinspiel.php.
   - In K.-o.-Runden darf eine Seite leer bleiben, solange sie noch nicht feststeht
     (Anzeige "Chờ kết quả").
   - Die Tabelle ist immer nach Gruppe sortiert (Reihenfolge aus gruppen.js), auch nach dem
     Hinzufügen oder einem Gruppenwechsel. ▲/▼ verschiebt ein Spiel innerhalb seiner Gruppe.
   - "<fehlende> von <möglichen> Spielen der Gruppe hinzufügen" legt für die unter "Anzeigen"
     gewählte Gruppe alle noch fehlenden Begegnungen (jeder gegen jeden) mit 0 : 0 an.
   - "fix" (punktefix: true in spiele.js) sperrt die Punkte für meinspiel.php. Ohne fix (oder
     bei 0 : 0) können Spieler dort für Spiele mit Gruppe, Seite A, Seite B, Court und Startzeit
     (nicht 00:00) frühestens punkteNachMinuten (turnier.js) nach dem Start Punkte
     eintragen. Diese Entwürfe liegen in data/spiele-punkte/<gruppe>_<a>_<b>.js und stehen
     hier in einer gelben Zeile unter dem Spiel, mit Übernehmen (schreibt die Punkte sofort
     in spiele.js) und Löschen. Filter "Spiel mit Punktentwurf" zeigt nur diese Spiele.
   - Vor dem Speichern wird die alte Datei als spiele.js.bak gesichert.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/../lib/punkte.php';

$DATEI = __DIR__ . '/../data/spiele.js';

try {
    [, $spieler] = js_liste_lesen(__DIR__ . '/../data/spieler.js', 'SPIELER');
    [, $paare]   = js_liste_lesen(__DIR__ . '/../data/paare.js', 'PAARE');
    [, $gruppenRoh] = js_daten_lesen(__DIR__ . '/../data/gruppen.js', 'GRUPPEN');
    [, $courts]  = js_liste_lesen(__DIR__ . '/../data/courts.js', 'COURTS');
    [$kopf, $spiele] = js_daten_lesen($DATEI, 'SPIELE');
} catch (RuntimeException $e) {
    exit('Eine Datendatei kann nicht gelesen werden: ' . h($e->getMessage()));
}
$SP = array_column($spieler, null, 'id');
$PA = array_column($paare, null, 'id');
$CO = array_column($courts, null, 'id');

$TYPNAME = ['gruppe' => 'Gruppe', 'achtelfinale' => 'Achtelfinale', 'viertelfinale' => 'Viertelfinale',
            'halbfinale' => 'Halbfinale', 'platz3' => 'Spiel um Platz 3', 'finale' => 'Finale'];
// Zählweisen aus turnier.js: eine Seite muss mindestens deren Punktzahl erreichen
$ZW = zaehlweisen_lesen();
$ZW_STD = zaehlweise_standard($ZW);
$GR = [];
foreach ($gruppenRoh as $g) {
    if (!is_array($g) || !isset($g['id'])) continue;
    $modus = preg_match('/^(d|p)/i', (string)($g['modus'] ?? '')) || isset($g['paare']) ? 'doppel' : 'einzel';
    $typ = (string)($g['typ'] ?? 'gruppe');
    $GR[(string)$g['id']] = [
        'id' => (string)$g['id'], 'typ' => $typ, 'modus' => $modus,
        'name' => ($TYPNAME[$typ] ?? $typ) . ($typ === 'gruppe' ? ' ' . $g['id'] : ' (' . $g['id'] . ')'),
        'mitglieder' => array_values(array_map('strval', (array)($g['paare'] ?? $g['spieler'] ?? []))),
        'punkte' => $ZW[(string)($g['zaehlweise'] ?? '')]['punkte'] ?? $ZW[$ZW_STD]['punkte'] ?? 0,
        'zaehlweise' => $ZW[(string)($g['zaehlweise'] ?? '')]['anzeige'] ?? $ZW[$ZW_STD]['anzeige'] ?? '',
    ];
}

/* Ein Spiel aus spiele.js in die Form der Seite bringen */
function spiel_lesen($x): ?array {
    if (!is_array($x)) return null;
    $seite = fn($v) => is_string($v) ? $v : (is_array($v) ? implode('+', $v) : '');
    $p = $x['punkte'] ?? null;
    return [
        'gruppe' => (string)($x['gruppe'] ?? ''), 'court' => isset($x['court']) && $x['court'] !== null ? (string)$x['court'] : '',
        'zeit' => isset($x['zeit']) && is_string($x['zeit']) ? $x['zeit'] : '',
        'a' => $seite($x['a'] ?? null), 'b' => $seite($x['b'] ?? null),
        'pa' => is_array($p) && isset($p[0]) ? (int)$p[0] : 0, 'pb' => is_array($p) && isset($p[1]) ? (int)$p[1] : 0,
        'fix' => !empty($x['punktefix']),
    ];
}

function spiele_schreiben(string $datei, string $kopf, array $liste, array $GR): bool {
    // nach der Reihenfolge der Gruppen in gruppen.js ordnen (innerhalb einer Gruppe bleibt die Reihenfolge)
    $rang = array_flip(array_keys($GR));
    $idx = array_keys($liste);
    usort($idx, fn($i, $j) => [$rang[$liste[$i]['gruppe']], $i] <=> [$rang[$liste[$j]['gruppe']], $j]);
    $zeilen = []; $modus = null; $gruppe = null;
    foreach ($idx as $i) {
        $x = $liste[$i]; $g = $GR[$x['gruppe']];
        if ($g['modus'] !== $modus) {
            $modus = $g['modus'];
            $zeilen[] = ['k' => ($zeilen ? "\n" : '') . '  /* ================= ' . ($modus === 'doppel' ? 'PAARE' : 'EINZEL') . ' ================= */'];
        }
        if ($x['gruppe'] !== $gruppe) {
            $gruppe = $x['gruppe'];
            $zeilen[] = ['k' => "\n  /* ---------- " . $g['name'] . ' ---------- */'];
        }
        $t = ['gruppe: ' . js_str($x['gruppe']), 'modus: ' . js_str($g['modus'])];
        if ($x['court'] !== '') $t[] = 'court: ' . js_str($x['court']);
        if ($x['zeit'] !== '') $t[] = 'zeit: ' . js_str($x['zeit']);
        $t[] = 'a: ' . ($x['a'] !== '' ? js_str($x['a']) : 'null');
        $t[] = 'b: ' . ($x['b'] !== '' ? js_str($x['b']) : 'null');
        $t[] = 'punkte: [' . $x['pa'] . ', ' . $x['pb'] . ']';
        if (!empty($x['fix'])) $t[] = 'punktefix: true';   // Punkte auf meinspiel.php nicht änderbar
        $zeilen[] = ['s' => '  { ' . implode(', ', $t) . ' }'];
    }
    $letztes = null;
    foreach ($zeilen as $i => $z) if (isset($z['s'])) $letztes = $i;
    $text = '';
    foreach ($zeilen as $i => $z) $text .= isset($z['s']) ? $z['s'] . ($i === $letztes ? '' : ',') . "\n" : $z['k'] . "\n";
    $inhalt = ($kopf !== '' ? $kopf : "/* SPIELE (erzeugt von spiele.php) */\n") . "window.SPIELE = [\n" . $text . "];\n";
    return datei_schreiben($datei, $inhalt);
}

/* Anzeigename einer Seite: Paar "Name & Name" oder Spieler, sonst die ID */
function seite_name(string $modus, string $id, array $SP, array $PA): string {
    if ($modus === 'doppel') return isset($PA[$id]) ? implode(' & ', array_map(fn($s) => $SP[$s]['name'] ?? $s, (array)$PA[$id]['spieler'])) : $id;
    return $SP[$id]['name'] ?? $id;
}

$liste = array_values(array_filter(array_map('spiel_lesen', $spiele)));
$meldung = ''; $fehler = [];

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $aktion = (string)($_POST['aktion'] ?? '');
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } elseif ($aktion === 'punkte_uebernehmen' || $aktion === 'punkte_loeschen') {
        // Punkte-Entwurf aus meinspiel.php übernehmen oder verwerfen
        $eg = (string)($_POST['gruppe'] ?? ''); $ea = (string)($_POST['a'] ?? ''); $eb = (string)($_POST['b'] ?? '');
        $e = punkte_lesen($eg, $ea, $eb);
        $titel = ($GR[$eg]['name'] ?? $eg) . ': ' . seite_name($GR[$eg]['modus'] ?? '', $ea, $SP, $PA) . ' gegen ' . seite_name($GR[$eg]['modus'] ?? '', $eb, $SP, $PA);
        $pos = null;
        foreach ($liste as $i => $x) if ($x['gruppe'] === $eg && $x['a'] === $ea && $x['b'] === $eb) { $pos = $i; break; }
        if (!$e) {
            $fehler[] = 'Für ' . $titel . ' gibt es keinen Punkte-Entwurf (mehr).';
        } elseif ($aktion === 'punkte_loeschen') {
            if (punkte_loeschen($eg, $ea, $eb)) $meldung = 'Punkte-Entwurf ' . $e['pa'] . ' : ' . $e['pb'] . ' für ' . $titel . ' gelöscht.';
            else $fehler[] = 'Der Entwurf konnte nicht gelöscht werden (Schreibrechte?).';
        } elseif ($pos === null) {
            $fehler[] = 'Das Spiel ' . $titel . ' gibt es nicht mehr in spiele.js. Bitte den Entwurf löschen.';
        } elseif ($liste[$pos]['court'] === '') {
            $fehler[] = $titel . ': ohne Court lassen sich keine Punkte übernehmen.';
        } else {
            [$pa, $pb, $f] = punkte_pruefen($e['pa'], $e['pb'], (int)($GR[$eg]['punkte'] ?? 0));
            if ($f) {
                $fehler[] = 'Der Punkte-Entwurf ' . $e['pa'] . ' : ' . $e['pb'] . ' für ' . $titel . ' ist ungültig (' . $f . ').';
            } else {
                $liste[$pos]['pa'] = $pa; $liste[$pos]['pb'] = $pb;
                if (spiele_schreiben($DATEI, $kopf, $liste, $GR)) {
                    punkte_loeschen($eg, $ea, $eb);
                    $meldung = 'Punkte ' . $pa . ' : ' . $pb . ' für ' . $titel . ' übernommen.';
                    [$kopf, $spiele] = js_daten_lesen($DATEI, 'SPIELE');
                    $liste = array_values(array_filter(array_map('spiel_lesen', $spiele)));
                } else {
                    $fehler[] = 'spiele.js konnte nicht geschrieben werden (Schreibrechte?).';
                }
            }
        }
    } else {
        $daten = json_decode($_POST['daten'] ?? '', true);
        if (!is_array($daten)) $daten = [];
        $neu = []; $paarungen = [];
        $name = fn($m, $id) => $m === 'doppel'
            ? (isset($PA[$id]) ? implode(' & ', array_map(fn($s) => $SP[$s]['name'] ?? $s, (array)$PA[$id]['spieler'])) : $id)
            : ($SP[$id]['name'] ?? $id);
        foreach ($daten as $n => $d) {
            $nr = 'Zeile ' . ($n + 1);
            $gid = (string)($d['gruppe'] ?? '');
            if (!isset($GR[$gid])) { $fehler[] = $nr . ': bitte eine Gruppe wählen.'; continue; }
            $g = $GR[$gid]; $m = $g['modus']; $ko = $g['typ'] !== 'gruppe';
            $a = (string)($d['a'] ?? ''); $b = (string)($d['b'] ?? '');
            $court = (string)($d['court'] ?? '');
            $zeit = trim((string)($d['zeit'] ?? ''));
            if ($zeit === '00:00') $zeit = '';   // 00:00 = Startzeit noch unbekannt
            $gueltig = fn($id) => $m === 'doppel' ? isset($PA[$id]) : isset($SP[$id]);
            $nr .= ' (' . $g['name'] . ')';
            foreach (['A' => $a, 'B' => $b] as $seite => $id) {
                if ($id === '' && !$ko) $fehler[] = $nr . ': Seite ' . $seite . ' fehlt.';
                elseif ($id !== '' && !$gueltig($id)) $fehler[] = $nr . ': ' . $id . ' fehlt in ' . ($m === 'doppel' ? 'paare.js' : 'spieler.js') . '.';
                elseif ($id !== '' && $g['mitglieder'] && !in_array($id, $g['mitglieder'], true)) $fehler[] = $nr . ': ' . $name($m, $id) . ' gehört nicht zu dieser Gruppe.';
            }
            if ($a !== '' && $a === $b) $fehler[] = $nr . ': ' . $name($m, $a) . ' spielt gegen sich selbst.';
            if ($court !== '' && $CO && !isset($CO[$court])) $fehler[] = $nr . ': Court ' . $court . ' fehlt in courts.js.';
            if ($zeit !== '' && !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $zeit)) $fehler[] = $nr . ': Startzeit "' . $zeit . '" bitte als HH:mm angeben.';
            $pa = (int)($d['pa'] ?? 0); $pb = (int)($d['pb'] ?? 0);
            if ($pa < 0 || $pb < 0 || $pa > 99 || $pb > 99) $fehler[] = $nr . ': Punkte von 0 bis 99.';
            if (($pa || $pb) && $g['punkte'] && max($pa, $pb) < $g['punkte']) $fehler[] = $nr . ': ' . $pa . ':' . $pb . ' – eine Seite muss mindestens ' . $g['punkte'] . ' Punkte haben (' . $g['zaehlweise'] . ').';
            if (($pa || $pb) && ($a === '' || $b === '' || $court === '')) $fehler[] = $nr . ': Punkte erst eintragen, wenn Gruppe, Seite A, Seite B und Court gewählt sind.';
            if (!$ko && $a !== '' && $b !== '') {
                $key = $gid . '|' . min($a, $b) . '|' . max($a, $b);
                if (isset($paarungen[$key])) $fehler[] = $nr . ': ' . $name($m, $a) . ' gegen ' . $name($m, $b) . ' steht schon in der Gruppe.';
                $paarungen[$key] = true;
            }
            $neu[] = ['gruppe' => $gid, 'court' => $court, 'zeit' => $zeit, 'a' => $a, 'b' => $b, 'pa' => max(0, min(99, $pa)), 'pb' => max(0, min(99, $pb)),
                      'fix' => !empty($d['fix'])];
        }
        // Gespielte Spiele (mit Punkten) dürfen weder gelöscht werden noch ihre Teilnehmer ändern
        $rest = [];
        foreach ($neu as $x) { $k = $x['gruppe'] . '|' . min($x['a'], $x['b']) . '|' . max($x['a'], $x['b']); $rest[$k] = ($rest[$k] ?? 0) + 1; }
        foreach ($liste as $x) {
            if (!$x['pa'] && !$x['pb']) continue;
            $k = $x['gruppe'] . '|' . min($x['a'], $x['b']) . '|' . max($x['a'], $x['b']);
            if (!empty($rest[$k])) { $rest[$k]--; continue; }
            $g = $GR[$x['gruppe']] ?? null; $m = $g['modus'] ?? 'einzel';
            $fehler[] = ($g['name'] ?? $x['gruppe']) . ': das gespielte Spiel ' . $name($m, $x['a']) . ' gegen ' . $name($m, $x['b'])
                      . ' (' . $x['pa'] . ':' . $x['pb'] . ') kann nicht gelöscht und seine Teilnehmer können nicht geändert werden.';
        }
        if (!$fehler) {
            if (spiele_schreiben($DATEI, $kopf, $neu, $GR)) {
                $meldung = count($neu) . ' Spiele gespeichert.';
                [$kopf, $spiele] = js_daten_lesen($DATEI, 'SPIELE');
                $liste = array_values(array_filter(array_map('spiel_lesen', $spiele)));
            } else {
                $fehler[] = 'spiele.js konnte nicht geschrieben werden (Schreibrechte?).';
            }
        }
    }
}
$anzeige = ($fehler && isset($daten) && is_array($daten)) ? $daten : $liste;
// Punkte-Entwürfe aus meinspiel.php: zu einem Spiel der Tabelle oder verwaist (Spiel geändert oder gelöscht)
$ENTW = punkte_alle();
$schluessel = [];
foreach ($liste as $x) $schluessel[punkte_schluessel($x['gruppe'], $x['a'], $x['b'])] = true;
$verwaist = array_diff_key($ENTW, $schluessel);

$items = [
    'einzel' => array_map(fn($s) => ['id' => $s['id'], 'name' => (string)($s['name'] ?? $s['id']), 'icons' => [(string)($s['geschlecht'] ?? '')],
                                     'info' => trim(($s['skill'] ?? '') . ' ' . ($s['altersklasse'] ?? '')), 'tip' => spieler_tipp($s)], $spieler),
    'doppel' => array_map(function ($p) use ($SP) {
        $ids = array_values((array)($p['spieler'] ?? []));
        return ['id' => $p['id'], 'name' => implode(' & ', array_map(fn($i) => $SP[$i]['name'] ?? $i, $ids)),
                'icons' => array_map(fn($i) => (string)($SP[$i]['geschlecht'] ?? ''), $ids), 'info' => '', 'tip' => paar_tipp($ids, $SP)];
    }, $paare),
];
$courtListe = array_map(fn($c) => ['id' => $c['id'], 'name' => is_array($c['name'] ?? null) ? ($c['name']['de'] ?? $c['id']) : (string)($c['name'] ?? 'Court ' . $c['id'])], $courts);
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spiele verwalten</title>
<style>
<?= admin_css() ?>
  main{max-width:1440px}
  .tools{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
  .tools label{color:var(--muted);font-size:14px}
  #fill:disabled{opacity:.5;cursor:not-allowed}
  table{min-width:1100px}
  td.zt input{width:80px;padding:6px 8px;border:1px solid #b8c8cf;font:inherit;background:#fff;text-align:center;font-variant-numeric:tabular-nums}
  td.zt input.unset{color:var(--muted)}
  td.zt input.bad{border-color:var(--red);background:#fdf0f1}
  td.sc{white-space:nowrap;text-align:center}
  td.sc input{width:58px;padding:7px 6px;border:1px solid #b8c8cf;font-size:18px;font-weight:600;text-align:center}
  td.sc i{font-style:normal;color:var(--muted);margin:0 4px}
  td.sc input.bad{border-color:var(--red);background:#f7c9cd;color:#a3101e}
  td.sc input:disabled{background:#eef3f5;color:#9aabb8;border-color:#d5e0e5;cursor:not-allowed}
  .pick.fest input:disabled,td.g select:disabled{background:#eef3f5;color:var(--ink);border-color:#d5e0e5;cursor:not-allowed;opacity:1}
  .st{font-size:13px;padding:3px 8px;white-space:nowrap}
  .st.open{background:#e3e7ea;color:var(--muted)}
  .st.done{background:var(--tint);color:var(--court);font-weight:600}
  .st.tie{background:#fdf0f1;color:var(--red)}
  tr.grp-start td{border-top:3px solid var(--deep)}
  td.g select{max-width:150px}
  td.g .gcell{display:flex;align-items:center;gap:6px}
  td.g .mv{display:flex;flex-direction:column;gap:2px;flex:none}
  td.g .mv button{padding:0 8px;font-size:12px;line-height:16px;background:#fff;border:1px solid #b8c8cf;color:var(--deep);cursor:pointer}
  td.g .mv button:disabled{opacity:.35;cursor:default}
  .side{min-width:280px;width:30%}
  @media(max-width:720px){
    .side{min-width:0;width:auto}
    td.zt input{width:100%;min-height:44px;font-size:16px}
    .tools{align-items:stretch}
    .tools label,#filter{width:100%}
    #filter{min-height:44px}
  }
  td.sc label.fix{display:inline-flex;align-items:center;gap:4px;margin-left:10px;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;vertical-align:middle}
  td.sc label.fix input{width:auto;margin:0}
  tr.draft td{background:#fff8dc;border-top:0;padding-top:4px;font-size:14px}
  tr.draft .head{font-weight:600;color:#6b5600}
  tr.draft .chg{background:#ffe58a;padding:0 4px;font-weight:700;font-size:16px}
  tr.draft .old{color:var(--muted);margin-left:8px}
  tr.draft .links{display:flex;gap:14px;white-space:nowrap}
  tr.draft .links button,.orphans button{background:none;border:0;padding:0;font:inherit;color:var(--court);text-decoration:underline;cursor:pointer}
  tr.draft .links button.rm,.orphans button{color:var(--red)}
  .orphans{background:#fff8dc;color:#6b5600}
  .orphans ul{margin:4px 0 0;padding-left:20px}
  header .filter{min-width:150px;padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff;color:var(--ink)}
  @media (max-width:720px){ header .filter{flex:1 1 auto;min-height:40px;min-width:0} }
</style>
</head>
<body>
<?php admin_kopf('Spiele und Ergebnisse', 'spiele.js', 'spiele.php',
    '<select id="stand" class="filter" aria-label="Spiele filtern"><option value="">Alle Spiele</option>'
  . '<option value="fertig">Nur fertig gespielte</option><option value="gestartet">Nur gestartet ohne Punkte</option>'
  . '<option value="ohnezeit">Nur ohne Startzeit</option><option value="ohnecourt">Nur ohne Court</option>'
  . '<option value="entwurf">Spiel mit Punktentwurf</option></select>'); ?>
<main>
  <?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
  <?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>
  <?php if ($verwaist): ?>
    <div class="msg orphans">Punkte-Entwürfe ohne passendes Spiel in spiele.js (Spiel geändert oder gelöscht):
      <ul><?php foreach ($verwaist as $e): ?>
        <li><?= h(($GR[$e['gruppe']]['name'] ?? $e['gruppe']) . ': ' . seite_name($GR[$e['gruppe']]['modus'] ?? '', $e['a'], $SP, $PA) . ' gegen ' . seite_name($GR[$e['gruppe']]['modus'] ?? '', $e['b'], $SP, $PA) . ' – ' . $e['pa'] . ' : ' . $e['pb'] . ' vom ' . $e['zeit']) ?>
          <button type="button" class="orphan-rm" data-gruppe="<?= h($e['gruppe']) ?>" data-a="<?= h($e['a']) ?>" data-b="<?= h($e['b']) ?>">Löschen</button></li>
      <?php endforeach; ?></ul>
    </div>
  <?php endif; ?>

  <div class="tools">
    <label for="filter">Anzeigen:</label>
    <select id="filter"><option value="">alle Gruppen und Runden</option></select>
    <button type="button" class="ghost" id="fill" disabled>Fehlende Spiele der Gruppe hinzufügen</button>
    <span class="count" id="info"></span>
  </div>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th>Gruppe / Runde</th><th>Seite A</th><th>Seite B</th><th>Court</th><th>Startzeit</th><th style="text-align:center">Punkte</th><th>Stand</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <button type="button" class="primary" id="add">+ Spiel hinzufügen</button>
      </div>
    </div>
  </form>
</main>

<script src="admin.js"></script>
<script>
const SPIELE  = <?= json_html($anzeige) ?>;
const GRUPPEN = <?= json_html(array_values($GR)) ?>;
const ITEMS   = <?= json_html($items) ?>;
const COURTS  = <?= json_html($courtListe) ?>;
const ENTWUERFE = <?= json_html((object)$ENTW) ?>;
const CSRF    = <?= json_html($_SESSION['csrf']) ?>;
const { esc, makePick } = Admin;
const GR = Object.fromEntries(GRUPPEN.map(g => [g.id, g]));
const rows = document.getElementById('rows');
const filter = document.getElementById('filter');
filter.insertAdjacentHTML('beforeend', GRUPPEN.map(g => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join(''));

// Auswahl für eine Seite: Spieler oder Paare der Gruppe, ohne die Gegenseite
function sideItems(gid, otherVal) {
  const g = GR[gid];
  if (!g) return [];
  let list = ITEMS[g.modus];
  if (g.mitglieder.length) list = list.filter(x => g.mitglieder.includes(x.id));
  return list.filter(x => x.id !== otherVal);
}

function addRow(x, isNew) {
  const tr = document.createElement('tr');
  tr.innerHTML =
    '<td class="g" data-label="Gruppe / Runde"><div class="gcell">' +
      '<div class="mv"><button type="button" class="up" title="innerhalb der Gruppe nach oben">▲</button><button type="button" class="down" title="innerhalb der Gruppe nach unten">▼</button></div>' +
      '<select class="gruppe"><option value="">– wählen –</option>' + GRUPPEN.map(g => '<option value="' + esc(g.id) + '"' + (g.id === x.gruppe ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '</select></div></td>' +
    '<td class="side a" data-label="Seite A"></td>' +
    '<td class="side b" data-label="Seite B"></td>' +
    '<td data-label="Court"><select class="court"><option value="">– noch offen –</option>' + COURTS.map(c => '<option value="' + esc(c.id) + '"' + (c.id === x.court ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') +
      (x.court && !COURTS.some(c => c.id === x.court) ? '<option selected value="' + esc(x.court) + '">' + esc(x.court) + ' (fehlt)</option>' : '') + '</select></td>' +
    '<td class="zt" data-label="Startzeit"><input type="text" class="zeit" inputmode="numeric" maxlength="5" placeholder="00:00" title="Startzeit HH:mm, 00:00 = noch unbekannt" value="' + esc(x.zeit || '00:00') + '"></td>' +
    '<td class="sc" data-label="Punkte"><input type="number" class="pa" min="0" max="99" value="' + (x.pa ?? 0) + '"><i>:</i><input type="number" class="pb" min="0" max="99" value="' + (x.pb ?? 0) + '">' +
      '<label class="fix" title="Punkte fest: auf meinspiel.php nicht änderbar (punktefix)"><input type="checkbox" class="fixed"' + (x.fix ? ' checked' : '') + '>fix</label></td>' +
    '<td data-label="Stand"><span class="st"></span></td>' +
    '<td data-label="Aktion"><button type="button" class="del" title="Löschen">×</button><span class="lock used" title="Gespielte Spiele können nicht gelöscht werden">gespielt</span></td>';
  const gSel = tr.querySelector('.gruppe');
  let a, b;
  const ph = () => GR[gSel.value] && GR[gSel.value].typ !== 'gruppe' ? 'steht noch nicht fest' : 'Name tippen oder wählen';
  a = makePick({ value: x.a, all: () => ITEMS[(GR[gSel.value] || {}).modus] || [], items: () => sideItems(gSel.value, b.value), onChange: status });
  b = makePick({ value: x.b, all: () => ITEMS[(GR[gSel.value] || {}).modus] || [], items: () => sideItems(gSel.value, a.value), onChange: status });
  tr.querySelector('.a').appendChild(a.wrap);
  tr.querySelector('.b').appendChild(b.wrap);
  tr.pa = a; tr.pb = b;

  function status() {
    const pa = Number(tr.querySelector('.pa').value) || 0, pb = Number(tr.querySelector('.pb').value) || 0;
    const st = tr.querySelector('.st');
    const ziel = (GR[gSel.value] || {}).punkte || 0;
    const zuWenig = (pa !== 0 || pb !== 0) && ziel && Math.max(pa, pb) < ziel;
    tr.zuWenig = !!zuWenig;
    // Rot erst beim Verlassen der Punktfelder (siehe focusout), beim Tippen nur zurücksetzen
    if (!zuWenig || !tr.querySelector('.sc').contains(document.activeElement)) tr.querySelectorAll('.sc input').forEach(i => i.classList.toggle('bad', !!zuWenig));
    if (pa === 0 && pb === 0) { st.className = 'st open'; st.textContent = 'offen'; }
    else if (zuWenig) { st.className = 'st tie'; st.textContent = 'unter ' + ziel + ' Punkten'; }
    else if (pa === pb) { st.className = 'st tie'; st.textContent = 'unentschieden?'; }
    else { st.className = 'st done'; st.textContent = 'gespielt'; }
    a.input.placeholder = b.input.placeholder = ph();
    // Gespielt (Punkte eingetragen): Gruppe und Teilnehmer nur lesbar, nicht löschbar
    const played = pa !== 0 || pb !== 0;
    gSel.disabled = played;
    // Teilnehmer erst nach der Wahl der Gruppe
    [a, b].forEach(p => {
      p.input.disabled = played || !gSel.value; p.wrap.classList.toggle('fest', played);
      if (!gSel.value) p.input.placeholder = 'zuerst Gruppe wählen';
    });
    tr.querySelector('.del').hidden = played;
    tr.querySelector('.lock').hidden = !played;
    // Punkte erst, wenn beide Seiten und der Court feststehen (eingetragene Punkte bleiben änderbar)
    const ready = !!(gSel.value && a.value && b.value && tr.querySelector('.court').value);
    tr.querySelectorAll('.sc input').forEach(i => {
      i.disabled = !ready && !played;
      i.title = i.disabled ? 'Punkte erst, wenn Gruppe, Seite A, Seite B und Court gewählt sind' : played ? 'Auf 0 : 0 setzen, um Teilnehmer zu ändern oder das Spiel zu löschen' : '';
    });
    refresh();
  }
  gSel.addEventListener('change', () => {
    // Seiten behalten, wenn sie zur neuen Gruppe passen
    [a, b].forEach(p => { const v = p.value; p.set(sideItems(gSel.value, '').some(i => i.id === v) ? v : ''); });
    tr.dataset.gruppe = gSel.value;
    status(); groupSort(); applyFilter();
    tr.scrollIntoView({ block: 'nearest' });
  });
  // Hoch/Runter: nur mit dem Nachbarn derselben Gruppe tauschen (Entwurfszeile wandert mit)
  const neighbor = dir => {
    const list = gameRows(), i = list.indexOf(tr), n = list[i + dir];
    return n && n.dataset.gruppe === tr.dataset.gruppe ? n : null;
  };
  const place = (row, before) => { rows.insertBefore(row, before); if (row.draftRow) rows.insertBefore(row.draftRow, row.nextSibling); };
  tr.querySelector('.up').addEventListener('click', () => { const n = neighbor(-1); if (n) { place(tr, n); dirty = true; applyFilter(); } });
  tr.querySelector('.down').addEventListener('click', () => { const n = neighbor(1); if (n) { place(n, tr); dirty = true; applyFilter(); } });
  tr.neighbor = neighbor;
  tr.querySelectorAll('.sc input').forEach(i => i.addEventListener('input', status));
  tr.querySelector('.court').addEventListener('change', status);
  tr.querySelector('.sc').addEventListener('focusout', e => {
    if (tr.querySelector('.sc').contains(e.relatedTarget)) return;   // nur zwischen den beiden Feldern gewechselt
    tr.querySelectorAll('.sc input').forEach(i => i.classList.toggle('bad', tr.zuWenig));
  });
  Admin.timeField(tr.querySelector('.zeit'));
  tr.querySelector('.del').addEventListener('click', () => { if (tr.draftRow) tr.draftRow.remove(); tr.remove(); refresh(); });
  tr.dataset.gruppe = x.gruppe || '';
  tr.collect = () => ({ gruppe: gSel.value, a: a.value, b: b.value, court: tr.querySelector('.court').value, zeit: tr.querySelector('.zeit').value,
                        pa: Number(tr.querySelector('.pa').value) || 0, pb: Number(tr.querySelector('.pb').value) || 0,
                        fix: tr.querySelector('.fixed').checked });
  rows.appendChild(tr);
  // Punkte-Entwurf aus meinspiel.php direkt darunter
  const e = !isNew && ENTWUERFE[x.gruppe + '|' + x.a + '|' + x.b];
  if (e) { tr.draftRow = draftRow(x, e); rows.appendChild(tr.draftRow); }
  status();
  return tr;
}

// Zeile mit dem Punkte-Entwurf: neue Punkte gelb, eingetragene daneben, Übernehmen oder Löschen
const fmtZeit = z => z ? String(z).slice(8, 10) + '.' + String(z).slice(5, 7) + '.' + String(z).slice(0, 4) + ' ' + String(z).slice(11) : '';
function draftRow(x, e) {
  const tr = document.createElement('tr');
  tr.className = 'draft';
  const nm = id => { const g = GR[x.gruppe], it = g && ITEMS[g.modus].find(i => i.id === id); return it ? it.name : id; };
  const titel = (GR[x.gruppe] || {}).name + ': ' + nm(x.a) + ' gegen ' + nm(x.b);
  tr.innerHTML =
    '<td colspan="5"><span class="head">Punkte-Entwurf vom ' + esc(fmtZeit(e.zeit)) + ' (meinspiel.php):</span> ' +
      '<span class="chg">' + e.pa + ' : ' + e.pb + '</span><span class="old">eingetragen: ' + (x.pa || 0) + ' : ' + (x.pb || 0) + '</span></td>' +
    '<td colspan="3"><div class="links"><button type="button" class="ok">Übernehmen</button><button type="button" class="rm">Löschen</button></div></td>';
  tr.querySelector('.ok').addEventListener('click', () => draftAction('punkte_uebernehmen', e, titel + '\nPunkte ' + e.pa + ' : ' + e.pb + ' in spiele.js übernehmen?'));
  tr.querySelector('.rm').addEventListener('click', () => draftAction('punkte_loeschen', e, titel + '\nPunkte-Entwurf ' + e.pa + ' : ' + e.pb + ' löschen?'));
  return tr;
}
// Übernehmen oder Löschen wird sofort ausgeführt; ungespeicherte Tabellenänderungen gehen dabei verloren
let dirty = false;
rows.addEventListener('input', () => { dirty = true; });
rows.addEventListener('change', () => { dirty = true; });
function draftAction(aktion, e, frage) {
  if (!confirm(frage + (dirty ? '\n\nAchtung: Ungespeicherte Änderungen in der Tabelle gehen dabei verloren.' : ''))) return;
  const form = document.createElement('form');
  form.method = 'post';
  [['csrf', CSRF], ['aktion', aktion], ['gruppe', e.gruppe], ['a', e.a], ['b', e.b]].forEach(([n, v]) => {
    const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; form.appendChild(i);
  });
  document.body.appendChild(form);
  form.submit();
}
document.querySelectorAll('.orphan-rm').forEach(btn => btn.addEventListener('click', () =>
  draftAction('punkte_loeschen', btn.dataset, 'Punkte-Entwurf ' + btn.dataset.a + ' gegen ' + btn.dataset.b + ' löschen?')));
// Spielzeilen ohne die Entwurfszeilen
const gameRows = () => [...rows.children].filter(tr => !tr.classList.contains('draft'));

// Filter im Kopf nach Stand des Spiels (zusätzlich zum Gruppenfilter unter "Anzeigen").
// Wird beim Wechsel des Filters angewandt, nicht beim Tippen, damit eine Zeile nicht mitten in der Eingabe verschwindet.
const stand = document.getElementById('stand');
try { stand.value = localStorage.getItem('spiele-filter') || ''; } catch (e) {}
const ohneZeit = d => !d.zeit || d.zeit === '00:00';
const STAND = {
  fertig:    d => d.pa !== 0 || d.pb !== 0,                    // Punkte eingetragen
  gestartet: d => d.pa === 0 && d.pb === 0 && !ohneZeit(d),    // Startzeit, aber noch keine Punkte
  ohnezeit:  d => ohneZeit(d),
  ohnecourt: d => !d.court,
  entwurf:   (d, tr) => !!tr.draftRow                          // Punkte-Entwurf aus meinspiel.php
};
stand.addEventListener('change', () => { try { localStorage.setItem('spiele-filter', stand.value); } catch (e) {} applyFilter(); });

function applyFilter() {
  const f = filter.value, st = STAND[stand.value];
  gameRows().forEach(tr => {
    tr.hidden = (!!f && tr.dataset.gruppe !== f) || (!!st && !tr.classList.contains('neu') && !st(tr.collect(), tr));
    if (tr.draftRow) tr.draftRow.hidden = tr.hidden;
  });
  refresh();
}

// Fehlende Begegnungen einer Gruppe (jeder gegen jeden): Paare von Mitgliedern ohne Spiel in der Tabelle
function missingGames(g) {
  const have = new Set(gameRows().filter(tr => tr.dataset.gruppe === g.id)
    .map(tr => { const d = tr.collect(); return [d.a, d.b].sort().join('|'); }));
  const out = [];
  for (let i = 0; i < g.mitglieder.length; i++) for (let j = i + 1; j < g.mitglieder.length; j++) {
    if (!have.has([g.mitglieder[i], g.mitglieder[j]].sort().join('|'))) out.push([g.mitglieder[i], g.mitglieder[j]]);
  }
  return out;
}
// Knopf nur für eine ausgewählte Gruppe (jeder gegen jeden) mit mindestens zwei Mitgliedern,
// Text "<fehlende> von <möglichen> Spielen der Gruppe hinzufügen"
function fillState() {
  const g = GR[filter.value], fill = document.getElementById('fill');
  const ok = !!(g && g.typ === 'gruppe' && g.mitglieder.length > 1);
  const total = ok ? g.mitglieder.length * (g.mitglieder.length - 1) / 2 : 0, missing = ok ? missingGames(g).length : 0;
  fill.textContent = ok ? missing + ' von ' + total + ' Spielen der Gruppe hinzufügen' : 'Fehlende Spiele der Gruppe hinzufügen';
  fill.disabled = !ok || !missing;
  fill.title = !g ? 'Zuerst unter "Anzeigen" eine Gruppe wählen'
    : g.typ !== 'gruppe' ? 'Nur für Gruppen (jeder gegen jeden), nicht für K.-o.-Runden'
    : g.mitglieder.length < 2 ? 'Die Gruppe hat weniger als zwei Mitglieder'
    : !missing ? 'Alle ' + total + ' Begegnungen von ' + g.name + ' sind schon vorhanden'
    : missing + ' von ' + total + ' Begegnungen zwischen den Mitgliedern von ' + g.name + ' fehlen, sie werden mit 0 : 0 angelegt';
}

// Liste immer nach Gruppe (Reihenfolge aus gruppen.js, ohne Gruppe am Ende); innerhalb der Gruppe bleibt die Reihenfolge
const RANG = Object.fromEntries(GRUPPEN.map((g, i) => [g.id, i]));
function groupSort() {
  const list = gameRows().map((tr, i) => ({ tr, i, r: RANG[tr.dataset.gruppe] ?? 1e9 }));
  list.sort((p, q) => p.r - q.r || p.i - q.i);
  list.forEach(x => { rows.appendChild(x.tr); if (x.tr.draftRow) rows.appendChild(x.tr.draftRow); });
}

function refresh() {
  const all = gameRows(), vis = all.filter(tr => !tr.hidden);
  let prev = null;
  vis.forEach(tr => { tr.classList.toggle('grp-start', prev !== null && tr.dataset.gruppe !== prev); prev = tr.dataset.gruppe; });
  const open = vis.filter(tr => { const d = tr.collect(); return d.pa === 0 && d.pb === 0; }).length;
  document.getElementById('count').textContent = all.length + ' Spiele insgesamt';
  all.forEach(tr => { tr.querySelector('.up').disabled = !tr.neighbor(-1); tr.querySelector('.down').disabled = !tr.neighbor(1); });
  fillState();
  document.getElementById('info').textContent = vis.length + ' angezeigt · ' + (vis.length - open) + ' gespielt · ' + open + ' offen';
}

// Fehlende Begegnungen einer Gruppe (jeder gegen jeden) mit 0 : 0 anlegen
document.getElementById('fill').addEventListener('click', () => {
  const g = GR[filter.value];
  const miss = missingGames(g);
  miss.forEach(([a, b]) => addRow({ gruppe: g.id, a, b, pa: 0, pb: 0, court: '' }, true).classList.add('neu'));
  const added = miss.length;
  groupSort(); applyFilter();
  const n = g.mitglieder.length * (g.mitglieder.length - 1) / 2;
  alert(g.name + ': ' + n + ' Begegnungen bei ' + g.mitglieder.length + ' Mitgliedern. ' +
    (added ? added + ' fehlende Spiele hinzugefügt (noch nicht gespeichert).' : 'Alle Spiele sind schon vorhanden.'));
});

SPIELE.forEach(x => addRow(x, false));
groupSort();
filter.addEventListener('change', applyFilter);
applyFilter();

document.getElementById('add').addEventListener('click', () => {
  const tr = addRow({ gruppe: filter.value, pa: 0, pb: 0, court: '' }, true);
  tr.classList.add('neu');
  groupSort(); applyFilter();
  tr.scrollIntoView({ block: 'center' });
  (filter.value ? tr.pa.input : tr.querySelector('.gruppe')).focus();
});

document.getElementById('form').addEventListener('submit', e => {
  const bad = [...rows.querySelectorAll('.zeit')].find(i => !Admin.timeField.normalize(i));
  if (bad) {
    e.preventDefault();
    bad.closest('tr').hidden = false;
    bad.focus();
    alert('Bitte die Startzeit als HH:mm angeben (00:00 = noch unbekannt).');
    return;
  }
  // Eine Seite muss mindestens die Punktzahl der Zählweise erreichen
  const low = gameRows().find(tr => { const d = tr.collect(), z = (GR[d.gruppe] || {}).punkte || 0;
    return (d.pa || d.pb) && z && Math.max(d.pa, d.pb) < z; });
  if (low) {
    e.preventDefault();
    const g = GR[low.collect().gruppe];
    low.hidden = false;
    low.querySelector('.pa').focus();
    alert(g.name + ': eine Seite muss mindestens ' + g.punkte + ' Punkte haben (' + g.zaehlweise + ').');
    return;
  }
  document.getElementById('daten').value = JSON.stringify(gameRows().map(tr => tr.collect()));
});
</script>
</body>
</html>
