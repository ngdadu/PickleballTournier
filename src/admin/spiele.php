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
     Ein Kasten über der Tabelle erinnert an alle Entwürfe (zur Zeile, Übernehmen, Löschen).
     Link "Schnell ändern" führt zu admin/quick.php (Startzeit, Court, Punkte während des Turniers).
     Der 3D-Spielplan zeigt die gespeicherten Daten des gewählten Turniers.
   - Vor dem Speichern wird die alte Datei als spiele.js.bak gesichert.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/../lib/punkte.php';
require_once __DIR__ . '/spiele-lib.php';

$DATEI = turnier_daten_datei('spiele.js');

try {
    [, $spieler] = js_liste_lesen(turnier_daten_datei('spieler.js'), 'SPIELER');
    [, $paare]   = js_liste_lesen(turnier_daten_datei('paare.js'), 'PAARE');
    [, $gruppenRoh] = js_daten_lesen(turnier_daten_datei('gruppen.js'), 'GRUPPEN');
    [, $courts]  = js_liste_lesen(turnier_daten_datei('courts.js'), 'COURTS');
    [$kopf, $spiele] = js_daten_lesen($DATEI, 'SPIELE');
} catch (RuntimeException $e) {
    exit('Eine Datendatei kann nicht gelesen werden: ' . h($e->getMessage()));
}
$SP = array_column($spieler, null, 'id');
$PA = array_column($paare, null, 'id');
$CO = array_column($courts, null, 'id');

$GR = spiele_gruppen($gruppenRoh, $spiele);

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
            $spielDatum = trim((string)($d['spielDatum'] ?? ''));
            $zeit = trim((string)($d['zeit'] ?? ''));
            if ($zeit === '00:00') $zeit = '';   // 00:00 = Startzeit noch unbekannt
            $gueltig = fn($id) => $m === 'doppel' ? isset($PA[$id]) : isset($SP[$id]);
            $nr .= ' (' . $g['name'] . ')';
            foreach (['A' => $a, 'B' => $b] as $seite => $id) {
                if ($id === '' && !$ko) $fehler[] = $nr . ': Seite ' . $seite . ' fehlt.';
                elseif ($id !== '' && !$gueltig($id)) $fehler[] = $nr . ': ' . $id . ' fehlt in ' . ($m === 'doppel' ? 'paare.js' : 'spieler.js') . '.';
                elseif ($id !== '' && (($g['typ'] !== 'gruppe') || $g['mitglieder']) && !in_array($id, $g['mitglieder'], true)) $fehler[] = $nr . ': ' . $name($m, $id) . ' gehört nicht zu den zulässigen Quellgruppen.';
            }
            if ($a !== '' && $a === $b) $fehler[] = $nr . ': ' . $name($m, $a) . ' spielt gegen sich selbst.';
            if ($court !== '' && $CO && !isset($CO[$court])) $fehler[] = $nr . ': Court ' . $court . ' fehlt in courts.js.';
            if ($spielDatum !== '' && (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $spielDatum, $datumTeile)
                || !checkdate((int)$datumTeile[2], (int)$datumTeile[3], (int)$datumTeile[1]))) $fehler[] = $nr . ': Spieldatum bitte als gültiges Datum im Format yyyy-MM-dd angeben.';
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
            $neu[] = ['gruppe' => $gid, 'court' => $court, 'spielDatum' => $spielDatum, 'zeit' => $zeit, 'a' => $a, 'b' => $b, 'pa' => max(0, min(99, $pa)), 'pb' => max(0, min(99, $pb)),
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
$TABELLEN = gruppen_tabellen($gruppenRoh, $GR, $liste, $SP, $PA);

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
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Spiele verwalten</title>
<style>
<?= admin_css() ?>
  main{max-width:1800px}
  .tools{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
  .tools label{color:var(--muted);font-size:14px}
  #fill:disabled,#set-group-date:disabled{opacity:.5;cursor:not-allowed}
  #group-date,.date-text{padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff;color:var(--ink)}
  .date-field{display:flex;align-items:center;gap:4px;position:relative}
  .date-pick{width:30px!important;min-width:30px!important;padding:6px!important}
  .native-date{position:absolute;width:1px!important;height:1px!important;opacity:0;pointer-events:none;inset:auto auto 0 0}
  table{min-width:1500px}
  th:last-child,td:last-child{width:64px;min-width:64px;text-align:center}
  .st{min-width:72px;display:inline-block;text-align:center}
  td.zt input{width:80px;padding:6px 8px;border:1px solid #b8c8cf;font:inherit;background:#fff;text-align:center;font-variant-numeric:tabular-nums}
  td.zt input.unset{color:var(--muted)}
  td.zt input.bad{border-color:var(--red);background:#fdf0f1}
  td.dt .date-text{width:92px;padding:6px 8px;font-variant-numeric:tabular-nums}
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
  .side{min-width:260px;width:27%}
  @media(max-width:720px){
    .side{min-width:0;width:auto}
    td.zt input{width:100%;min-height:44px;font-size:16px}
    .tools{align-items:stretch}
    .tools label,#filter{width:100%}
    #filter,#group-date{min-height:44px}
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
  .tools a.quick,.tools a.chart{font-size:14px;color:var(--court);white-space:nowrap}
  .tools a.quick{margin-left:auto}
  /* Erinnerung an Punkte-Entwürfe der Spieler */
  .entw-info{margin:0 0 14px;padding:10px 14px;background:#fff8dc;border:1px solid #e3c36a;border-radius:8px;font-size:14px}
  .entw-info b.t{display:block;margin-bottom:4px;color:#6b5600}
  .entw-info ul{margin:0;padding:0;list-style:none}
  .entw-info li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 16px;padding:5px 0;border-top:1px dashed #e3c36a}
  .entw-info li:first-child{border-top:0}
  .entw-info .chg{background:#ffe58a;padding:0 4px;font-weight:700}
  .entw-info .links{display:flex;gap:14px;white-space:nowrap}
  .entw-info .links a,.entw-info .links button{background:none;border:0;padding:0;font:inherit;color:var(--court);text-decoration:underline;cursor:pointer}
  .entw-info .links button.rm{color:var(--red)}
  tr.blink td{animation:blink 1.8s ease-out}
  tr.group-standing td{padding:8px 12px;background:#eef5fa}
  .standing{margin-left:40px;width:calc(100% - 40px);max-width:100%;overflow:hidden;border:1px solid #c9d8e4;border-radius:6px;background:#fff}
  .standing summary{padding:8px 10px;cursor:pointer;font-weight:700;color:var(--deep)}
  .standing table{width:100%;min-width:0;table-layout:fixed;border-collapse:collapse}
  .standing th,.standing td{padding:6px 8px;border:0;border-bottom:1px solid var(--rule);text-align:left;overflow:hidden;text-overflow:ellipsis}
  .standing tr:last-child td{border-bottom:0}
  .standing th:nth-child(1),.standing td:nth-child(1){width:52px;text-align:center}
  .standing th:nth-child(3),.standing td:nth-child(3){width:62px}
  .standing th:nth-child(4),.standing td:nth-child(4){width:90px}
  .standing th:nth-child(5),.standing td:nth-child(5){width:66px}
  .standing th:nth-child(6),.standing td:nth-child(6){width:66px}
  .standing .place{font-weight:800}
  .standing .numbers{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
  @keyframes blink{0%,40%{background:#ffe58a}}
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
    <label for="group-date">Spieldatum für Gruppe:</label>
    <span class="date-field"><input type="text" id="group-date" class="date-text" inputmode="numeric" maxlength="10" placeholder="dd.MM.yyyy" title="Datum im Format dd.MM.yyyy"><button type="button" class="date-pick" id="group-date-pick" aria-label="Datum auswählen" title="Datum auswählen">📅</button><input type="date" class="native-date" id="group-date-native" tabindex="-1"></span>
    <button type="button" class="ghost" id="set-group-date" disabled>Datum für Gruppe setzen</button>
    <span class="count" id="info"></span>
    <a class="chart" id="chart-link" href="../spielplan-3d.html<?= h(turnier_query()) ?>" target="_blank" rel="noopener" title="Gespeicherte Turnierdaten im 3D-Spielplan öffnen">3D-Spielplan ›</a>
    <a class="quick" href="quick.php<?= h(turnier_query()) ?>" title="Startzeit, Court, Punkte und fix während des Turniers schnell ändern (für Handy)">Schnell ändern ›</a>
  </div>
  <div class="msg" id="filter-empty" role="status" hidden>
    Keine Spiele entsprechen den gewählten Filtern.
    <button type="button" id="reset-filters">Alle Spiele anzeigen</button>
  </div>
  <div class="entw-info" id="entw-info" hidden></div>

  <form method="post" id="form">
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <input type="hidden" name="daten" id="daten">
    <div class="box">
      <table>
        <thead><tr><th>Gruppe / Runde</th><th>Seite A</th><th>Seite B</th><th>Court</th><th>Spieldatum</th><th>Startzeit</th><th style="text-align:center">Punkte</th><th>Stand</th><th></th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="bar">
        <button type="button" class="primary" id="add">+ Spiel hinzufügen</button>
      </div>
    </div>
  </form>
</main>

<script src="../data-<?= h(turnier_code()) ?>/turnier.js?v=<?= time() ?>"></script>
<script>
  const chartTitle = window.TURNIER?.titel;
  const chartName = typeof chartTitle === 'object' && chartTitle ? (chartTitle.de || chartTitle.vn) : chartTitle;
  if (chartName) {
    const link = document.getElementById('chart-link');
    link.textContent = '3D-Spielplan ' + chartName + ' ›';
    link.title = 'Gespeicherte Daten von ' + chartName + ' im 3D-Spielplan öffnen';
  }
</script>
<script src="admin.js"></script>
<script>
const SPIELE  = <?= json_html($anzeige) ?>;
const GRUPPEN = <?= json_html(array_values($GR)) ?>;
const ITEMS   = <?= json_html($items) ?>;
const COURTS  = <?= json_html($courtListe) ?>;
const ENTWUERFE = <?= json_html((object)$ENTW) ?>;
const TABELLEN = <?= json_html((object)$TABELLEN) ?>;
const CSRF    = <?= json_html($_SESSION['csrf']) ?>;
const { esc, makePick } = Admin;
const GR = Object.fromEntries(GRUPPEN.map(g => [g.id, g]));
const rows = document.getElementById('rows');
const filter = document.getElementById('filter');
filter.insertAdjacentHTML('beforeend', GRUPPEN.map(g => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join(''));
const isoToDate = value => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
};
const dateToIso = value => {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value || '');
  if (!m) return '';
  const iso = m[3] + '-' + m[2] + '-' + m[1];
  const parsed = new Date(iso + 'T00:00:00Z');
  return parsed.getUTCFullYear() === Number(m[3]) && parsed.getUTCMonth() + 1 === Number(m[2]) &&
    parsed.getUTCDate() === Number(m[1]) ? iso : '';
};
function wireDateField(text, native, button) {
  text.addEventListener('input', () => { text.setCustomValidity(dateToIso(text.value) ? '' : 'Bitte ein gültiges Datum als dd.MM.yyyy eingeben.'); });
  text.addEventListener('blur', () => {
    const iso = dateToIso(text.value);
    if (iso) text.setCustomValidity('');
    else if (!text.value) text.setCustomValidity('');
  });
  native.addEventListener('change', () => {
    text.value = isoToDate(native.value);
    text.setCustomValidity('');
    text.dispatchEvent(new Event('input', { bubbles: true }));
  });
  button.addEventListener('click', () => {
    native.value = dateToIso(text.value);
    if (native.showPicker) native.showPicker(); else native.click();
  });
}

// Auswahl für eine Seite: Spieler oder Paare der Gruppe, ohne die Gegenseite
function sideItems(gid, otherVal) {
  const g = GR[gid];
  if (!g) return [];
  let list = ITEMS[g.modus];
  if (g.typ !== 'gruppe' || g.mitglieder.length) list = list.filter(x => g.mitglieder.includes(x.id));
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
    '<td class="dt" data-label="Spieldatum"><span class="date-field"><input type="text" class="spielDatum date-text" inputmode="numeric" maxlength="10" placeholder="dd.MM.yyyy" title="Spieldatum im Format dd.MM.yyyy" value="' + esc(isoToDate(x.spielDatum || '')) + '"><button type="button" class="date-pick" aria-label="Spieldatum auswählen" title="Spieldatum auswählen">📅</button><input type="date" class="native-date" tabindex="-1"></span></td>' +
    '<td class="zt" data-label="Startzeit"><input type="text" class="zeit" inputmode="numeric" maxlength="5" placeholder="00:00" title="Startzeit HH:mm, 00:00 = noch unbekannt" value="' + esc(x.zeit || '00:00') + '"></td>' +
    '<td class="sc" data-label="Punkte"><input type="number" class="pa" min="0" max="99" value="' + (x.pa ?? 0) + '"><i>:</i><input type="number" class="pb" min="0" max="99" value="' + (x.pb ?? 0) + '">' +
      '<label class="fix" title="Punkte fest: auf meinspiel.php nicht änderbar (punktefix)"><input type="checkbox" class="fixed"' + (x.fix ? ' checked' : '') + '>fix</label></td>' +
    '<td data-label="Stand"><span class="st"></span></td>' +
    '<td data-label="Aktion"><button type="button" class="del" title="Löschen">×</button><span class="lock used" title="Gespielte Spiele können nicht gelöscht werden">gespielt</span></td>';
  const gSel = tr.querySelector('.gruppe');
  wireDateField(tr.querySelector('.spielDatum'), tr.querySelector('.native-date'), tr.querySelector('.date-pick'));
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
  tr.collect = () => ({ gruppe: gSel.value, a: a.value, b: b.value, court: tr.querySelector('.court').value, spielDatum: dateToIso(tr.querySelector('.spielDatum').value), zeit: tr.querySelector('.zeit').value,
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
    '<td colspan="6"><span class="head">Punkte-Entwurf vom ' + esc(fmtZeit(e.zeit)) + ' (meinspiel.php):</span> ' +
      '<span class="chg">' + e.pa + ' : ' + e.pb + '</span><span class="old">eingetragen: ' + (x.pa || 0) + ' : ' + (x.pb || 0) + '</span></td>' +
    '<td colspan="3"><div class="links"><button type="button" class="ok">Übernehmen</button><button type="button" class="rm">Löschen</button></div></td>';
  tr.querySelector('.ok').addEventListener('click', () => draftAction('punkte_uebernehmen', e, titel + '\nPunkte ' + e.pa + ' : ' + e.pb + ' in spiele.js übernehmen?'));
  tr.querySelector('.rm').addEventListener('click', () => draftAction('punkte_loeschen', e, titel + '\nPunkte-Entwurf ' + e.pa + ' : ' + e.pb + ' löschen?'));
  tr.info = { titel, e };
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
const gameRows = () => [...rows.children].filter(tr => !tr.classList.contains('draft') && !tr.classList.contains('group-standing'));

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

document.getElementById('reset-filters').addEventListener('click', () => {
  filter.value = '';
  stand.value = '';
  try { localStorage.setItem('spiele-filter', ''); } catch (e) {}
  applyFilter();
});

function applyFilter() {
  const f = filter.value, st = STAND[stand.value];
  gameRows().forEach(tr => {
    tr.hidden = (!!f && tr.dataset.gruppe !== f) || (!!st && !tr.classList.contains('neu') && !st(tr.collect(), tr));
    if (tr.draftRow) tr.draftRow.hidden = tr.hidden;
  });
  rows.querySelectorAll('.group-standing').forEach(tr => {
    tr.hidden = !!f && tr.dataset.gruppe !== f;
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
  const groupDate = document.getElementById('group-date');
  const setGroupDate = document.getElementById('set-group-date');
  groupDate.disabled = !g;
  setGroupDate.disabled = !g || !dateToIso(groupDate.value);
  setGroupDate.textContent = g ? 'Datum für ' + g.name + ' setzen' : 'Datum für Gruppe setzen';
  setGroupDate.title = !g ? 'Zuerst eine Gruppe auswählen' : !groupDate.value
    ? 'Zuerst ein Spieldatum wählen' : 'Spieldatum bei allen Spielen von ' + g.name + ' setzen';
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
  document.getElementById('filter-empty').hidden = !all.length || !!vis.length || (!filter.value && !stand.value);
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

const groupDate = document.getElementById('group-date');
wireDateField(groupDate, document.getElementById('group-date-native'), document.getElementById('group-date-pick'));
groupDate.addEventListener('input', fillState);
document.getElementById('set-group-date').addEventListener('click', () => {
  const gid = filter.value;
  const datum = dateToIso(groupDate.value);
  if (!gid || !datum) return;
  let changed = 0;
  gameRows().filter(tr => tr.dataset.gruppe === gid).forEach(tr => {
    const input = tr.querySelector('.spielDatum');
    if (input.value !== groupDate.value) {
      input.value = groupDate.value;
      input.setCustomValidity('');
      changed++;
    }
  });
  dirty = true;
  alert((changed === 1 ? '1 Spiel' : changed + ' Spiele') + ' der Gruppe ' + GR[gid].name +
    ' auf ' + groupDate.value + ' gesetzt (noch nicht gespeichert).');
});

SPIELE.forEach(x => addRow(x, false));
groupSort();
Object.entries(TABELLEN).forEach(([gid, list]) => {
  if (!list.some(r => r.gp > 0)) return;
  const first = gameRows().find(tr => tr.dataset.gruppe === gid);
  if (!first) return;
  const tr = document.createElement('tr');
  tr.className = 'group-standing';
  tr.dataset.gruppe = gid;
  tr.innerHTML = '<td colspan="9"><details class="standing"><summary>Rangliste · ' + esc(GR[gid].name) + '</summary>' +
    '<table><thead><tr><th>Platz</th><th>Teilnehmer</th><th>Spiele</th><th>Stand</th><th>Punkte</th><th>Diff.</th></tr></thead><tbody>' +
    list.map(r => '<tr><td class="place">' + r.rank + '</td><td>' + esc(r.name) + '</td><td class="numbers">' + r.gp +
      '</td><td class="numbers">' + r.w + ' – ' + r.l + '</td><td class="numbers">' + r.pts +
      '</td><td class="numbers">' + (r.diff > 0 ? '+' : '') + r.diff + '</td></tr>').join('') +
    '</tbody></table></details></td>';
  rows.insertBefore(tr, first);
});
filter.addEventListener('change', applyFilter);
applyFilter();

// Erinnerung oben: alle Punkte-Entwürfe mit Sprung zur Zeile, Übernehmen und Löschen
(function () {
  const box = document.getElementById('entw-info'), mit = gameRows().filter(tr => tr.draftRow);
  if (!mit.length) return;
  box.hidden = false;
  box.innerHTML = '<b class="t">Punkte-Entwürfe von Spielern (' + mit.length + '): bitte prüfen</b><ul></ul>';
  mit.forEach(tr => {
    const d = tr.draftRow, { titel, e } = d.info, li = document.createElement('li');
    li.innerHTML = '<span>' + esc(titel) + ': <span class="chg">' + e.pa + ' : ' + e.pb + '</span> <small>vom ' + esc(fmtZeit(e.zeit)) + '</small></span>' +
      '<span class="links"><a href="#">zur Zeile</a><button type="button" class="ok">Übernehmen</button><button type="button" class="rm">Löschen</button></span>';
    li.querySelector('.ok').addEventListener('click', () => d.querySelector('.ok').click());
    li.querySelector('.rm').addEventListener('click', () => d.querySelector('.rm').click());
    li.querySelector('a').addEventListener('click', ev => {
      ev.preventDefault();
      if (tr.hidden) { filter.value = ''; stand.value = ''; try { localStorage.setItem('spiele-filter', ''); } catch (x) {} applyFilter(); }
      d.scrollIntoView({ block: 'center', behavior: 'smooth' });
      [tr, d].forEach(r => { r.classList.remove('blink'); void r.offsetWidth; r.classList.add('blink'); setTimeout(() => r.classList.remove('blink'), 1900); });
    });
    box.querySelector('ul').appendChild(li);
  });
})();

document.getElementById('add').addEventListener('click', () => {
  const tr = addRow({ gruppe: filter.value, pa: 0, pb: 0, court: '' }, true);
  tr.classList.add('neu');
  groupSort(); applyFilter();
  tr.scrollIntoView({ block: 'center' });
  (filter.value ? tr.pa.input : tr.querySelector('.gruppe')).focus();
});

document.getElementById('form').addEventListener('submit', e => {
  const badDate = gameRows().map(tr => tr.querySelector('.spielDatum')).find(i => i.value && !dateToIso(i.value));
  if (badDate) {
    e.preventDefault();
    badDate.closest('tr').hidden = false;
    badDate.focus();
    alert('Bitte das Spieldatum als gültiges Datum im Format dd.MM.yyyy angeben.');
    return;
  }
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
