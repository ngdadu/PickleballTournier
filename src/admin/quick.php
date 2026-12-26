<?php
/* ==========================================================================
   SPIELE SCHNELL ÄNDERN (während des Turniers)
   Eigene Seite ohne Navigation zu den anderen Admin-Seiten, für Handy und Tablet:
   Startzeit, Court, Punkte und "fix" der vorhandenen Spiele ändern.
   Gruppen, Teilnehmer und neue Spiele bleiben in admin/spiele.php.

   - Register "Doppel", "Gemischte" (Gruppen mit gemischt: true) und "Einzel".
   - Jedes Spiel ist eine Karte. Oben die offenen bzw. noch nicht fixen Spiele (hellgelb),
     darunter unter "Fertige Spiele" die gespielten und fixen (weiß).
     In beiden Bereichen nach Gruppe (Reihenfolge aus gruppen.js), Startzeit und Court geordnet.
     Nach dem Speichern rücken fertige Spiele nach unten.
   - Combobox links vom Speichern-Knopf: eine Gruppe des Registers oder "Alle Gruppen" (Standard).
     Bei allen Gruppen liegen die Spiele je Gruppe in einem aufklappbaren Bereich (Zustand wird gemerkt).
   - "Fertige Spiele" liegen in einem eigenen Klappbereich, der nach dem Laden zu ist.
   - Klick auf den Titel "Offene Spiele" klappt alle Gruppen darin zu (sind alle zu: wieder auf).
     Klick auf "Fertige Spiele" bei offenem Bereich klappt erst alle Gruppen zu, der nächste Klick den Bereich.
   - Fertige Spiele (Punkte und fix): Startzeit und Court sind gesperrt, erst "fix" abwählen.
   - Geänderte Karten sind blau markiert. Der Speichern-Knopf (nur Symbol, mit Zähler) speichert
     alle Änderungen aus allen Registern auf einmal; rechts daneben lädt ↻ die Seite neu.
     Register und Knöpfe bleiben beim Scrollen oben.
   - Punkte wie in spiele.php: 0 : 0 = offen, sonst kein Unentschieden und eine Seite mit
     mindestens der Punktzahl der Zählweise; Punkte nur mit Court.
   - Ein Punkte-Entwurf eines Spielers (meinspiel.php) steht auf der Karte und lässt sich
     mit "Übernehmen" in die Felder setzen (gespeichert wird mit dem Speichern-Knopf, danach
     ist der Entwurf gelöscht) oder mit "Löschen" sofort verwerfen.
     Oben in der Liste erinnert ein Kasten an alle Entwürfe (alle Register) mit "zur Karte",
     "Übernehmen" und "Löschen".
   - Auf der Karte steht jeder Spieler in einer eigenen Zeile mit kleinem Geschlechtssymbol (wie auf den
     anderen Admin-Seiten), dahinter die Selbstbeschreibung (spieler.js: beschreibung) klein in Klammern.
   - Vor den Namen steht der Platz in der Gruppentabelle (gespeicherter Stand, Regeln wie in der
     Präsentation, Platz 1 gold, 2 silber), sobald die Seite schon ein beendetes Spiel hat.
   - Die Seite fragt alle 5 Sekunden den Datenstand ab (?stand=1: Datendateien und Punkte-Entwürfe)
     und lädt sich bei einer Änderung selbst neu (Register, "Fertige Spiele" und Scrollposition bleiben).
     Mit ungespeicherten Eingaben erscheint stattdessen unten ein Hinweis mit "Jetzt neu laden".
   - Kleiner Link "Spiele-Admin" im Kopf führt zu admin/spiele.php (von dort zurück: "Schnell ändern").
   - Gespeichert wird nur, wenn die geänderten Spiele in spiele.js noch unverändert an ihrer
     Stelle stehen (sonst Hinweis: Seite neu laden). Sicherung: spiele.js.bak.
   ========================================================================== */

require __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/../lib/punkte.php';
require_once __DIR__ . '/spiele-lib.php';

$DATEI = turnier_daten_datei('spiele.js');
$REGISTER = ['doppel' => 'Doppel', 'mixed' => 'Gemischte', 'einzel' => 'Einzel'];

$lesen = function () use ($DATEI) {
    [$kopf, $spiele] = js_daten_lesen($DATEI, 'SPIELE');
    return [$kopf, array_values(array_filter(array_map('spiel_lesen', $spiele)))];
};
try {
    [, $spieler] = js_liste_lesen(turnier_daten_datei('spieler.js'), 'SPIELER');
    [, $paare]   = js_liste_lesen(turnier_daten_datei('paare.js'), 'PAARE');
    [, $gruppenRoh] = js_daten_lesen(turnier_daten_datei('gruppen.js'), 'GRUPPEN');
    [, $courts]  = js_liste_lesen(turnier_daten_datei('courts.js'), 'COURTS');
    [$kopf, $liste] = $lesen();
} catch (RuntimeException $e) {
    exit('Eine Datendatei kann nicht gelesen werden: ' . h($e->getMessage()));
}
$SP = array_column($spieler, null, 'id');
$PA = array_column($paare, null, 'id');
$CO = array_column($courts, null, 'id');
$GR = spiele_gruppen($gruppenRoh, $liste);
$register = fn(array $g) => $g['modus'] === 'einzel' ? 'einzel' : ($g['gemischt'] ? 'mixed' : 'doppel');

$fehler = [];
$daten = [];
$tab = isset($REGISTER[$_GET['tab'] ?? '']) ? (string)$_GET['tab'] : '';
$datum = trim((string)($_GET['datum'] ?? ''));
if ($datum !== '' && (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $datum, $datumTeile)
    || !checkdate((int)$datumTeile[2], (int)$datumTeile[3], (int)$datumTeile[1]))) {
    exit('Ungültiges Datum. Erwartet: yyyy-MM-dd.');
}
$quickQuery = turnier_query($datum !== '' ? ['datum' => $datum] : []);
$quickQueryJoin = $quickQuery === '' ? '?' : '&';
$datumAnzeigen = $datum !== '' ? substr($datum, 8, 2) . '.' . substr($datum, 5, 2) . '.' . substr($datum, 0, 4) : '';

/* ---------- Datenstand (für das automatische Neuladen): Datendateien und Punkte-Entwürfe ---------- */
if (isset($_GET['stand'])) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    clearstatcache();
    $teile = [];
    foreach (['turnier.js', 'spieler.js', 'paare.js', 'courts.js', 'gruppen.js', 'spiele.js'] as $d) {
        $p = turnier_daten_datei($d);
        $teile[] = $d . ':' . (is_file($p) ? filemtime($p) . ':' . filesize($p) : '-');
    }
    foreach (glob(punkte_ordner() . '/*.js') ?: [] as $p) $teile[] = basename($p) . ':' . filemtime($p) . ':' . filesize($p);
    echo json_encode(['stand' => substr(sha1(implode('|', $teile)), 0, 16)]);
    exit;
}

/* ---------- Punkte-Entwurf löschen (fetch, Antwort als JSON; ungespeicherte Eingaben bleiben erhalten) ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['aktion'] ?? '') === 'entwurf_loeschen') {
    header('Content-Type: application/json; charset=utf-8');
    $ok = csrf_ok() && punkte_loeschen((string)($_POST['gruppe'] ?? ''), (string)($_POST['a'] ?? ''), (string)($_POST['b'] ?? ''));
    echo json_encode(['ok' => $ok, 'fehler' => $ok ? '' : (csrf_ok() ? 'Der Entwurf konnte nicht gelöscht werden (Schreibrechte?).' : 'Sitzung abgelaufen, bitte die Seite neu laden.')]);
    exit;
}

/* ---------- Speichern ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $tab = isset($REGISTER[$_POST['tab'] ?? '']) ? (string)$_POST['tab'] : $tab;
    $daten = json_decode((string)($_POST['daten'] ?? ''), true);
    if (!is_array($daten)) $daten = [];
    if (!csrf_ok()) {
        $fehler[] = 'Sitzung abgelaufen, bitte die Seite neu laden.';
    } else {
        $neu = $liste;
        $mitPunkten = [];
        foreach ($daten as $d) {
            $i = (int)($d['i'] ?? -1);
            $x = $liste[$i] ?? null;
            if (!$x || $x['gruppe'] !== (string)($d['gruppe'] ?? '') ||
                $x['a'] !== (string)($d['orig_a'] ?? '') || $x['b'] !== (string)($d['orig_b'] ?? '')) {
                $fehler[] = 'Ein Spiel wurde inzwischen an anderer Stelle geändert. Bitte die Seite neu laden (deine Eingaben gehen dabei verloren).';
                break;
            }
            $g = $GR[$x['gruppe']] ?? null;
            if (!$g) { $fehler[] = 'Gruppe ' . $x['gruppe'] . ' fehlt in gruppen.js.'; continue; }
            $a = (string)($d['a'] ?? $x['a']); $b = (string)($d['b'] ?? $x['b']);
            if ($g['typ'] !== 'gruppe') {
                if ($x['pa'] || $x['pb']) { $a = $x['a']; $b = $x['b']; }
                foreach (['Seite A' => $a, 'Seite B' => $b] as $seite => $id) {
                    if ($id !== '' && !in_array($id, $g['mitglieder'], true)) {
                        $fehler[] = $seite . ' gehört nicht zu den direkten Quellgruppen der K.-o.-Runde.';
                    }
                }
            } else {
                $a = $x['a']; $b = $x['b'];
            }
            if ($a !== '' && $a === $b) $fehler[] = 'Eine Seite kann nicht gegen sich selbst spielen.';
            $titel = ($g['anzeige'] !== '' ? $g['anzeige'] : $g['id']) . ': ' . (seite_name($g['modus'], $a, $SP, $PA) ?: '?')
                   . ' gegen ' . (seite_name($g['modus'], $b, $SP, $PA) ?: '?');
            $zeit = trim((string)($d['zeit'] ?? ''));
            if ($zeit === '00:00') $zeit = '';
            if ($zeit !== '' && !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $zeit)) $fehler[] = $titel . ': Startzeit "' . $zeit . '" bitte als HH:mm angeben.';
            $court = (string)($d['court'] ?? '');
            if ($court !== '' && $CO && !isset($CO[$court])) $fehler[] = $titel . ': Court ' . $court . ' fehlt in courts.js.';
            $pa = $d['pa'] ?? 0; $pb = $d['pb'] ?? 0;
            $pa = $pa === '' ? 0 : $pa; $pb = $pb === '' ? 0 : $pb;
            if ((string)$pa === '0' && (string)$pb === '0') { $pa = 0; $pb = 0; }
            else {
                [$pa, $pb, $f] = punkte_pruefen(is_int($pa) ? $pa : (string)$pa, is_int($pb) ? $pb : (string)$pb, (int)$g['punkte']);
                $text = ['PUNKTE_UNGUELTIG' => 'Punkte bitte als Zahl von 0 bis 99', 'UNENTSCHIEDEN' => 'kein Unentschieden möglich',
                         'ZU_WENIG' => 'eine Seite braucht mindestens ' . $g['punkte'] . ' Punkte (' . $g['zaehlweise'] . ')'][$f] ?? $f;
                if ($f) $fehler[] = $titel . ': ' . $text . '.';
                elseif ($a === '' || $b === '') $fehler[] = $titel . ': Punkte erst, wenn beide Seiten feststehen.';
                elseif ($court === '') $fehler[] = $titel . ': Punkte erst eintragen, wenn ein Court gewählt ist.';
                else $mitPunkten[] = array_merge($x, ['a' => $a, 'b' => $b]);
            }
            // Fertiges Spiel (Punkte und fix) bleibt fertig: Startzeit und Court sind gesperrt
            if (($x['pa'] || $x['pb']) && $x['fix'] && ((int)$pa || (int)$pb) && !empty($d['fix'])
                && ($zeit !== $x['zeit'] || $court !== $x['court'])) {
                $fehler[] = $titel . ': das Spiel ist fertig (fix), Startzeit und Court lassen sich erst nach dem Abwählen von fix ändern.';
            }
            $neu[$i] = array_merge($x, ['a' => $a, 'b' => $b, 'zeit' => $zeit, 'court' => $court, 'pa' => (int)$pa, 'pb' => (int)$pb, 'fix' => !empty($d['fix'])]);
        }
        if (!$fehler && $daten) {
            if (spiele_schreiben($DATEI, $kopf, $neu, $GR)) {
                // eingetragene Punkte ersetzen die Entwürfe der Spieler
                foreach ($mitPunkten as $x) punkte_loeschen($x['gruppe'], $x['a'], $x['b']);
                $_SESSION['quick_meldung'] = count($daten) === 1 ? '1 Spiel gespeichert.' : count($daten) . ' Spiele gespeichert.';
                $redirectParams = [];
                if ($datum !== '') $redirectParams['datum'] = $datum;
                if ($tab !== '') $redirectParams['tab'] = $tab;
                header('Location: quick.php' . turnier_query($redirectParams), true, 303);
                exit;
            }
            $fehler[] = 'spiele.js konnte nicht geschrieben werden (Schreibrechte?).';
        }
    }
}
$meldung = (string)($_SESSION['quick_meldung'] ?? '');
unset($_SESSION['quick_meldung']);

/* ---------- Daten für die Karten ---------- */
$ENTW = punkte_alle();
$RANG = gruppen_raenge($gruppenRoh, $GR, $liste, $SP, $PA);   // gespeicherter Stand der Gruppentabellen
$TABELLEN = gruppen_tabellen($gruppenRoh, $GR, $liste, $SP, $PA);
$rang = array_flip(array_keys($GR));
$tage = array_values(array_unique(array_filter(array_map(fn($x) => (string)($x['spielDatum'] ?? ''), $liste))));
sort($tage);
// Spieler einer Seite: [[Name, Selbstbeschreibung, Geschlecht], …]
$leute = function (string $modus, string $id) use ($SP, $PA): array {
    if ($id === '') return [];
    $ids = $modus === 'doppel' ? (isset($PA[$id]) ? (array)$PA[$id]['spieler'] : [$id]) : [$id];
    return array_map(fn($s) => [(string)($SP[$s]['name'] ?? $s), trim((string)($SP[$s]['beschreibung'] ?? '')), (string)($SP[$s]['geschlecht'] ?? '')], $ids);
};
$karten = [];
$ohneGruppe = 0;
foreach ($liste as $i => $x) {
    if ($datum === '' || (string)($x['spielDatum'] ?? '') !== $datum) continue;
    $g = $GR[$x['gruppe']] ?? null;
    if (!$g) { $ohneGruppe++; continue; }
    $e = $ENTW[punkte_schluessel($x['gruppe'], $x['a'], $x['b'])] ?? null;
    $karten[] = [
        'i' => $i, 'tab' => $register($g), 'rang' => $rang[$g['id']],
        'gruppe' => $x['gruppe'], 'gname' => $g['anzeige'] !== '' && $g['anzeige'] !== $g['id'] ? $g['id'] . ' · ' . $g['anzeige'] : $g['name'],
        'ziel' => (int)$g['punkte'], 'zw' => $g['zaehlweise'],
        'a' => $x['a'], 'b' => $x['b'],
        'ko' => $g['typ'] !== 'gruppe',
        'kandidaten' => array_map(fn($id) => ['id' => $id, 'name' => seite_name($g['modus'], $id, $SP, $PA)], $g['mitglieder']),
        'as' => $leute($g['modus'], $x['a']), 'bs' => $leute($g['modus'], $x['b']),
        'ra' => $RANG[$x['gruppe']][$x['a']] ?? 0, 'rb' => $RANG[$x['gruppe']][$x['b']] ?? 0,
        'an' => $x['a'] !== '' ? seite_name($g['modus'], $x['a'], $SP, $PA) : '', 'bn' => $x['b'] !== '' ? seite_name($g['modus'], $x['b'], $SP, $PA) : '',
        'zeit' => $x['zeit'], 'court' => $x['court'], 'pa' => $x['pa'], 'pb' => $x['pb'], 'fix' => $x['fix'],
        'entwurf' => $e ? ['pa' => $e['pa'], 'pb' => $e['pb'], 'zeit' => $e['zeit']] : null,
    ];
}
$courtListe = array_map(fn($c) => ['id' => (string)$c['id'], 'name' => is_array($c['name'] ?? null) ? (string)($c['name']['de'] ?? $c['id']) : (string)(($c['name'] ?? '') ?: 'Court ' . $c['id'])], $courts);
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.ico" type="image/x-icon">
<title>Spiele schnell ändern</title>
<style>
<?= admin_css() ?>
  body{background:#eef3f7}
  #form{position:sticky;top:0;z-index:20}
  .qtop{background:var(--deep);color:#fff;padding:10px 14px 12px;box-shadow:0 4px 14px rgba(12,26,40,.25)}
  .qtop .in{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
  .qtop h1{margin:0;font-size:17px;font-weight:600;display:flex;justify-content:space-between;align-items:baseline;gap:10px}
  .qtop h1 a.adm{font-size:13px;font-weight:400;color:#c3d4e2;text-decoration:underline;white-space:nowrap}
  .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .tabs button{min-height:44px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:inherit;font-weight:600;border-radius:8px;cursor:pointer;line-height:1.15;padding:4px 6px}
  .tabs button small{display:block;font-size:12px;font-weight:400;color:#c3d4e2}
  .tabs button[aria-selected=true]{background:#fff;color:var(--deep);border-color:#fff}
  .tabs button[aria-selected=true] small{color:var(--muted)}
  .tabs button .dot{display:inline-block;min-width:18px;margin-left:4px;padding:0 5px;border-radius:9px;background:#e2a94f;color:#3b2708;font-size:12px}
  /* Gruppe wählen links, Speichern rechts */
  .qtop .zeile{display:flex;gap:10px;align-items:stretch;margin-bottom:4px}
  .qtop .gsel{flex:1 1 auto;min-width:0;min-height:44px;padding:6px 10px;border:1px solid #b8c8cf;border-radius:8px;background:#fff;color:var(--ink);font:inherit;font-size:16px}
  /* Speichern-Knopf in Gold mit 3D-Kante wie auf den anderen Admin-Seiten */
  .qtop .save{position:relative;flex:0 0 auto;width:64px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:8px;font-size:15px;font-weight:700;color:#3b2708;cursor:pointer;
    background:linear-gradient(#f6d58f,#e2a94f);border:1px solid #f9e2ad;text-shadow:0 1px 0 rgba(255,255,255,.45);
    box-shadow:0 4px 0 #a8742f,0 7px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.6);transition:transform .08s,box-shadow .08s}
  .qtop .save:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #a8742f,0 2px 5px rgba(0,0,0,.3)}
  .qtop .save:disabled{background:#3d5872;border-color:#56718b;color:#b9cadb;text-shadow:none;box-shadow:none;cursor:default}
  /* Anzahl geänderter Spiele (rot "!" bei Fehlern) */
  .qtop .save .cnt{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--court);color:#fff;font-size:12px;line-height:20px;text-shadow:none;box-shadow:0 1px 3px rgba(0,0,0,.35)}
  .qtop .save .cnt.warn{background:var(--red)}
  /* kleiner Knopf zum Neuladen */
  .qtop .refresh{flex:0 0 auto;width:44px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.4);border-radius:8px;background:transparent;color:#fff;cursor:pointer}
  .qtop .refresh:active{background:rgba(255,255,255,.15)}
  /* Erinnerung an Punkte-Entwürfe der Spieler */
  .entw-info{margin:4px 0 14px;padding:10px 12px;background:#fff4cc;border:1px solid #e3c36a;border-radius:10px;font-size:14px}
  .entw-info b.t{display:block;margin-bottom:4px;color:#6b5600}
  .entw-info ul{margin:0;padding:0;list-style:none}
  .entw-info li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 10px;padding:6px 0;border-top:1px dashed #e3c36a}
  .entw-info li:first-child{border-top:0}
  .entw-info li span{min-width:0}
  .entw-info small{color:var(--muted)}
  .entw-info a{flex:0 0 auto;color:var(--court);font-weight:700;white-space:nowrap;text-decoration:none;padding:6px 4px}
  /* Fertige Spiele: aufklappbar, standardmäßig zu */
  details.sekbox{margin:22px 0 0}
  details.sekbox>summary{list-style:none;cursor:pointer;margin-bottom:10px}
  details.sekbox>summary::-webkit-details-marker{display:none}
  details.sekbox>summary::before{content:"\25B8";transition:transform .15s;display:inline-block}
  details.sekbox[open]>summary::before{transform:rotate(90deg)}
  details.sekbox>summary .mark{display:inline-block;padding:0 6px;border-radius:9px;background:var(--court);color:#fff;font-size:12px;letter-spacing:0;text-transform:none}
  .card{scroll-margin-top:170px}
  .card.blink{animation:blink 1.8s ease-out}
  @keyframes blink{0%,40%{box-shadow:0 0 0 4px #e2a94f}100%{box-shadow:0 2px 6px rgba(12,26,40,.06)}}
  main.q{max-width:760px;margin:14px auto 60px;padding:0 12px}
  .sek{margin:22px 0 10px;font-size:15px;font-weight:700;color:var(--deep);text-transform:uppercase;letter-spacing:.04em;display:flex;align-items:center;gap:10px}
  .sek::after{content:"";flex:1;border-top:2px solid #b9ccdc}
  .sek:first-child,.entw-info+.sek{margin-top:4px}
  h2.sek,details.sekbox>summary{cursor:pointer;user-select:none}
  .grp{margin:16px 0 6px;font-size:14px;font-weight:700;color:var(--deep);display:flex;justify-content:space-between;gap:8px}
  .grp span{font-weight:400;color:var(--muted);font-size:13px;text-align:right}
  /* Alle Gruppen: je Gruppe ein aufklappbarer Bereich */
  details.gbox{margin:0 0 10px;border:1px solid #c9d8e4;border-radius:10px;background:#f6f9fb}
  details.gbox>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:15px;font-weight:700;color:var(--deep)}
  details.gbox>summary::-webkit-details-marker{display:none}
  details.gbox>summary::before{content:"\25B8";transition:transform .15s;display:inline-block}
  details.gbox[open]>summary::before{transform:rotate(90deg)}
  details.gbox>summary b{flex:1}
  details.gbox>summary span{font-weight:400;font-size:13px;color:var(--muted);text-align:right}
  details.gbox>summary .mark{display:inline-block;margin-left:6px;padding:0 6px;border-radius:9px;background:var(--court);color:#fff;font-size:12px;font-weight:700}
  details.gbox .gin{padding:0 8px 2px}
  .standing{width:calc(100% - 40px);max-width:100%;margin:8px 0 8px 40px;overflow:hidden;border:1px solid #c9d8e4;border-radius:8px;background:#fff}
  .standing summary{padding:8px 10px;cursor:pointer;font-weight:700;color:var(--deep)}
  .standing-scroll{overflow-x:auto}
  .standing-hint{display:none}
  .standing table{width:100%;min-width:0;table-layout:fixed;border-collapse:collapse;font-size:12px}
  .standing th,.standing td{padding:5px 4px;border-bottom:1px solid var(--rule);text-align:left;overflow:hidden;text-overflow:ellipsis}
  .standing td:nth-child(2){white-space:normal;overflow-wrap:anywhere;text-overflow:clip}
  .standing tr:last-child td{border-bottom:0}
  .standing th:nth-child(1),.standing td:nth-child(1){width:34px;text-align:center}
  .standing th:nth-child(3),.standing td:nth-child(3){width:38px}
  .standing th:nth-child(4),.standing td:nth-child(4){width:64px}
  .standing th:nth-child(5),.standing td:nth-child(5){width:38px}
  .standing th:nth-child(6),.standing td:nth-child(6){width:42px}
  .standing .place{font-weight:800}
  .standing .numbers{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
  @media(max-width:720px){
    .standing-hint{display:block;margin:0;padding:0 10px 6px;color:var(--muted);font-size:12px}
    .standing table{display:table;min-width:420px!important}
    .standing thead{display:table-header-group;position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal}
    .standing tbody{display:table-row-group;padding:0}
    .standing tr{display:table-row;margin:0;border:0;box-shadow:none}
    .standing th,.standing td{display:table-cell}
    .standing td::before{content:none}
  }
  @media(max-width:420px){
    .standing{width:calc(100% - 24px);margin-left:24px}
    .card{width:calc(100% - 24px);margin-left:24px}
    .standing th:nth-child(2),.standing td:nth-child(2){width:auto}
  }
  .leer{padding:18px;text-align:center;color:var(--muted);background:#fff;border:1px dashed #b9ccdc;border-radius:10px}
  .card{width:calc(100% - 40px);margin-left:40px;background:#fffbe6;border:1px solid #ecdca0;border-radius:10px;padding:10px 12px;margin-bottom:10px;box-shadow:0 8px 18px rgba(12,26,40,.2),0 2px 4px rgba(12,26,40,.12)}
  .card.fertig{background:#fff;border-color:var(--rule);background-image:none;box-shadow:0 1px 2px rgba(12,26,40,.08)}
  .card:not(.fertig):hover{box-shadow:0 12px 24px rgba(12,26,40,.24),0 3px 6px rgba(12,26,40,.14)}
  .card.geaendert{border-color:var(--court);box-shadow:0 0 0 2px var(--court)}
  .card.fehler{border-color:var(--red);box-shadow:0 0 0 2px var(--red)}
  .card .team{display:grid;grid-template-columns:minmax(0,1fr) 64px;align-items:center;gap:10px;padding:3px 0}
  .card .team .n{font-size:16px;line-height:1.25;display:flex;align-items:center;min-width:0}
  /* je Spieler eine Zeile mit kleinem Geschlechtssymbol */
  .card .team .sps{display:flex;flex-direction:column;gap:2px;min-width:0}
  .card .team .sp{display:flex;align-items:flex-start;gap:5px;min-width:0}
  .card .team .sp .av{width:16px;height:16px;flex:none;align-self:flex-start;margin-top:2px}
  .card .team .n.sieg{font-weight:700}
  .team-link{padding:0;background:none;border:0;color:var(--court);font:inherit;font-weight:600;text-align:left;text-decoration:underline;cursor:pointer}
  .team-select{min-width:0;width:100%;min-height:40px;padding:6px 8px;border:1px solid #b8c8cf;border-radius:6px;background:#fff;color:var(--ink);font:inherit}
  .card .team .n .ds,.entw-info .ds{font-size:12px;font-weight:400;color:var(--muted)}
  .card .rank{flex:none;display:inline-grid;place-items:center;min-width:22px;height:22px;margin-right:6px;padding:0 4px;border:2px solid #b8c8cf;border-radius:5px;color:#4d6575;font-size:13px;font-weight:800;line-height:1;vertical-align:2px;font-style:normal}
  .card .rank.r1{background:#d9a35a;border-color:#f2d18e;color:#fff}
  .card .rank.r2{background:#aebbc5;border-color:#e2e8ed;color:#fff}
  .neu-hinweis{position:fixed;left:12px;right:12px;bottom:16px;margin:0 auto;max-width:560px;z-index:30;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:10px;background:var(--deep);color:#fff;font-size:14px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
  .neu-hinweis button{flex:0 0 auto;background:#fff;color:var(--deep);border:0;border-radius:6px;padding:6px 10px;font:inherit;font-weight:700;cursor:pointer}
  .card .team .n.offen{color:var(--muted);font-style:italic}
  .card .pkt{width:64px;height:46px;font-size:22px;font-weight:700;text-align:center;border:1px solid #b8c8cf;border-radius:6px;background:#fff;font-variant-numeric:tabular-nums}
  .card .pkt:disabled{background:#eef3f5;color:#9aabb8}
  .card .opt{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:end;margin-top:8px;padding-top:8px;border-top:1px dashed #d8cfa8}
  .card.fertig .opt{border-top-color:var(--rule)}
  .card .opt label{display:flex;flex-direction:column;gap:2px;font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
  .card .opt input[type=text],.card .opt select{min-height:44px;font-size:16px;padding:6px 8px;border:1px solid #b8c8cf;border-radius:6px;background:#fff;color:var(--ink);font-family:inherit;width:100%}
  .card .opt .zeit{text-align:center;font-variant-numeric:tabular-nums}
  .card .opt input:disabled,.card .opt select:disabled{background:#eef3f5;color:#6f8597;border-color:#d5e0e5;opacity:1}
  .card .opt label.fix{flex-direction:row;align-items:center;gap:6px;min-height:44px;padding:0 10px;border:1px solid #b8c8cf;border-radius:6px;background:#fff;font-size:14px;cursor:pointer}
  .card .opt label.fix input{width:20px;height:20px;margin:0}
  .card .entwurf{margin-top:8px;padding:6px 8px;background:#ffe9a8;border-radius:6px;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
  .card .entwurf b{font-size:16px}
  .eb{display:flex;align-items:center;gap:6px;margin-left:auto}
  .eb button{background:#fff;border:1px solid #c9a64a;color:#6b5600;border-radius:6px;padding:6px 10px;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap}
  .eb button.weg{border-color:#e3a3a9;color:var(--red)}
  .card .entwurf{flex-wrap:wrap}
  .card .err{color:var(--red);font-size:13px;font-weight:600;margin-top:6px}
  .card .err:empty{display:none}
  .bad{border-color:var(--red)!important;background:#fdf0f1!important}
  .msg{max-width:760px;margin:12px auto 0}
  .date-choice{max-width:760px;margin:20px auto;padding:18px;background:#fff;border:1px solid var(--rule);border-radius:10px;box-shadow:0 2px 8px rgba(12,26,40,.08)}
  .date-choice h2{margin:0 0 12px;font-size:18px}
  .date-choice form{display:flex;gap:10px}
  .date-choice select{flex:1;min-height:44px;padding:8px 10px;border:1px solid #b8c8cf;border-radius:6px;background:#fff;font:inherit}
  .date-choice button{min-height:44px;padding:8px 16px}
  .chosen-date{margin:8px 0 0}
  .chosen-date a{color:#fff;font-size:14px;text-decoration:underline}
  .card .lock{font-size:12px;color:var(--muted);margin-top:4px}
  .card .lock:empty{display:none}
  @media(max-width:420px){ .card .opt{grid-template-columns:84px minmax(0,1fr) auto} }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="ic-d" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M12 64c0-14 9-23 20-23s20 9 20 23z"/></symbol></defs></svg>
<form method="post" id="form"<?= $datum === '' ? ' hidden' : '' ?>>
  <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
  <input type="hidden" name="daten" id="daten">
  <input type="hidden" name="tab" id="tabfeld">
  <div class="qtop">
    <div class="in">
      <h1>Spiele schnell ändern <a class="adm" href="spiele.php<?= h(turnier_query()) ?>" title="Normale Spiele-Seite: Spiele anlegen, Gruppen und Teilnehmer ändern">Spiele-Admin ›</a></h1>
      <?php if ($datumAnzeigen !== ''): ?><p class="chosen-date"><a href="quick.php<?= h(turnier_query($tab !== '' ? ['tab' => $tab] : [])) ?>" title="Spieldatum ändern"><?= h($datumAnzeigen) ?></a></p><?php endif; ?>
      <div class="tabs" role="tablist" id="tabs">
        <?php foreach ($REGISTER as $id => $name): ?>
          <button type="button" role="tab" data-tab="<?= h($id) ?>" aria-selected="false"><?= h($name) ?><small></small></button>
        <?php endforeach; ?>
      </div>
      <div class="zeile">
        <select class="gsel" id="gsel" aria-label="Gruppe wählen"></select>
        <button type="submit" class="primary save" id="save" disabled title="Keine Änderungen" aria-label="Speichern">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v5h9V5H7zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>
          <span class="cnt" hidden></span>
        </button>
        <button type="button" class="refresh" id="refresh" title="Neu laden (aktuelle Daten holen)" aria-label="Neu laden">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>
        </button>
      </div>
    </div>
  </div>
</form>
<?php if ($datum === ''): ?>
  <section class="date-choice">
    <h2>Spieldatum wählen</h2>
    <p>Bitte zuerst ein Spieldatum wählen, um die Spiele anzuzeigen.</p>
    <form method="get" action="quick.php">
      <input type="hidden" name="turnier" value="<?= h(turnier_code()) ?>">
      <?php if ($tab !== ''): ?><input type="hidden" name="tab" value="<?= h($tab) ?>"><?php endif; ?>
      <select name="datum" required aria-label="Spieldatum wählen">
        <option value="">Datum auswählen</option>
        <?php foreach ($tage as $tag): ?>
          <option value="<?= h($tag) ?>"><?= h(substr($tag, 8, 2) . '.' . substr($tag, 5, 2) . '.' . substr($tag, 0, 4)) ?></option>
        <?php endforeach; ?>
      </select>
      <button type="submit" class="primary">Anzeigen</button>
    </form>
  </section>
<?php endif; ?>
<?php if ($meldung): ?><div class="msg"><?= h($meldung) ?></div><?php endif; ?>
<?php foreach ($fehler as $f): ?><div class="msg err"><?= h($f) ?></div><?php endforeach; ?>
<?php if ($ohneGruppe): ?><div class="msg err"><?= $ohneGruppe ?> Spiele haben eine Gruppe, die in gruppen.js fehlt, und werden hier nicht gezeigt.</div><?php endif; ?>
<main class="q" id="liste"<?= $datum === '' ? ' hidden' : '' ?>></main>

<script>
const KARTEN = <?= json_html($karten) ?>;
const COURTS = <?= json_html($courtListe) ?>;
const TABELLEN = <?= json_html((object)$TABELLEN) ?>;
const ZURUECK = <?= json_html($fehler ? array_values($daten) : []) ?>;   // Eingaben nach einem Fehler wiederherstellen
const START_TAB = <?= json_html($tab) ?>;
const CSRF = <?= json_html($_SESSION['csrf']) ?>;
const TABS = ['doppel', 'mixed', 'einzel'];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = document.getElementById('liste'), saveBtn = document.getElementById('save');
const offen = k => !((k.pa || k.pb) && k.fix);   // oben: noch nicht gespielt oder nicht fix
const zeitWert = z => /^\d\d:\d\d$/.test(z) && z !== '00:00' ? z : '99:99';

// Startzeit beim Tippen ergänzen: 1530 -> 15:30, 930 -> 09:30, 9 -> 09:00
function zeitFormat(v) {
  v = String(v).trim();
  if (v === '') return '';
  const d = v.replace(/\D/g, '');
  if (/^\d{1,2}$/.test(d) && !v.includes(':')) return d.padStart(2, '0') + ':00';
  if (/^\d{3,4}$/.test(d)) return d.padStart(4, '0').replace(/^(\d\d)(\d\d)$/, '$1:$2');
  const m = v.match(/^(\d{1,2}):(\d{1,2})$/);
  return m ? m[1].padStart(2, '0') + ':' + m[2].padStart(2, '0') : v;
}

// Platz in der Gruppentabelle (gespeicherter Stand), Platz 1 gold und 2 silber wie auf meinspiel.php
const rk = r => r ? '<span class="rank' + (r === 1 ? ' r1' : r === 2 ? ' r2' : '') + '" title="Platz ' + r + ' in der Gruppe">' + r + '</span>' : '';

// Namen einer Seite, die Selbstbeschreibung klein in Klammern dahinter
// Karte: je Spieler eine Zeile mit kleinem Geschlechtssymbol (wie auf den anderen Admin-Seiten)
const GTEXT = { w: 'Frau', m: 'Mann', d: 'divers' };
const symbol = g => {
  const k = g === 'w' || g === 'm' ? g : 'd';
  return '<span class="av av-' + k + '" title="' + GTEXT[k] + '">' + (k === 'd' ? '<svg viewBox="0 0 64 64"><use href="#ic-d"/></svg>'
    : '<img src="../assets/' + (k === 'w' ? 'woman' : 'man') + '.png" alt="">') + '</span>';
};
const beschr = d => d ? ' <small class="ds">(' + esc(d) + ')</small>' : '';
const namen = (leute, ersatz) => leute && leute.length
  ? leute.map(([n, d]) => esc(n) + beschr(d)).join(' & ')
  : esc(ersatz || 'steht noch nicht fest');
const zeilen = (leute, ersatz) => leute && leute.length
  ? '<span class="sps">' + leute.map(([n, d, g]) => '<span class="sp">' + symbol(g) + '<span>' + esc(n) + beschr(d) + '</span></span>').join('') + '</span>'
  : esc(ersatz || 'steht noch nicht fest');

function karte(k) {
  const el = document.createElement('article');
  el.className = 'card' + (offen(k) ? '' : ' fertig');
  el.dataset.i = k.i;
  el.dataset.a = k.a || ''; el.dataset.b = k.b || '';
  const seiten = k.a !== '' && k.b !== '';
  el.innerHTML =
    '<div class="team"><span class="n na">' + rk(k.ra) + zeilen(k.as, k.an) + '</span>' +
      '<input class="pkt pa" type="text" inputmode="numeric" maxlength="2" aria-label="Punkte ' + esc(k.an) + '"' + (seiten ? '' : ' disabled') + '></div>' +
    '<div class="team"><span class="n nb">' + rk(k.rb) + zeilen(k.bs, k.bn) + '</span>' +
      '<input class="pkt pb" type="text" inputmode="numeric" maxlength="2" aria-label="Punkte ' + esc(k.bn) + '"' + (seiten ? '' : ' disabled') + '></div>' +
    '<div class="opt">' +
      '<label>Zeit<input class="zeit" type="text" inputmode="numeric" maxlength="5" placeholder="--:--"></label>' +
      '<label>Court<select class="court"><option value="">–</option>' +
        COURTS.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('') +
        (k.court && !COURTS.some(c => c.id === k.court) ? '<option value="' + esc(k.court) + '">' + esc(k.court) + '</option>' : '') + '</select></label>' +
      '<label class="fix" title="Punkte stehen fest, Spieler können sie auf meinspiel.php nicht mehr ändern"><input class="fx" type="checkbox"> fix</label>' +
    '</div>' +
    (k.entwurf ? '<div class="entwurf"><span>Eintrag eines Spielers: <b>' + k.entwurf.pa + ' : ' + k.entwurf.pb + '</b> <small>(' + esc(k.entwurf.zeit) + ')</small></span>' +
      '<span class="eb"><button type="button" class="nehmen">Übernehmen</button><button type="button" class="weg">Löschen</button></span></div>' : '') +
    '<div class="lock"></div><div class="err"></div>';
  const f = feld(el);
  f.pa.value = k.pa || k.pb ? k.pa : ''; f.pb.value = k.pa || k.pb ? k.pb : '';
  f.zeit.value = k.zeit; f.court.value = k.court; f.fx.checked = !!k.fix;
  if (!seiten) { f.na.classList.toggle('offen', !k.an); f.nb.classList.toggle('offen', !k.bn); }
  if (k.ko && !k.pa && !k.pb) {
    [['a', f.na], ['b', f.nb]].forEach(([side, target]) => {
      const draw = () => {
        const selected = el.dataset[side];
        const current = k.kandidaten.find(x => x.id === selected);
        target.innerHTML = '<button type="button" class="team-link">' +
          esc(current ? current.name : 'steht noch nicht fest') + '</button>';
        target.querySelector('.team-link').addEventListener('click', () => {
          const other = el.dataset[side === 'a' ? 'b' : 'a'];
          const select = document.createElement('select');
          select.className = 'team-select';
          select.setAttribute('aria-label', side === 'a' ? 'Seite A wählen' : 'Seite B wählen');
          select.innerHTML = '<option value="">steht noch nicht fest</option>' +
            k.kandidaten.filter(x => x.id !== other).map(x => '<option value="' + esc(x.id) + '"' +
              (x.id === el.dataset[side] ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('');
          select.addEventListener('change', () => {
            el.dataset[side] = select.value;
            draw();
            pruefen(el, k);
          });
          target.replaceChildren(select);
          select.focus();
        });
      };
      draw();
    });
  }
  el.addEventListener('input', () => pruefen(el, k));
  el.addEventListener('change', () => pruefen(el, k));
  f.zeit.addEventListener('blur', () => { f.zeit.value = zeitFormat(f.zeit.value); pruefen(el, k); });
  [f.pa, f.pb].forEach(p => p.addEventListener('focus', () => p.select()));
  const n = el.querySelector('.nehmen');
  if (n) n.addEventListener('click', () => uebernehmen(k));
  const w = el.querySelector('.weg');
  if (w) w.addEventListener('click', () => entwurfLoeschen(k));
  return el;
}
const feld = el => ({ pa: el.querySelector('.pa'), pb: el.querySelector('.pb'), zeit: el.querySelector('.zeit'),
  court: el.querySelector('.court'), fx: el.querySelector('.fx'), na: el.querySelector('.na'), nb: el.querySelector('.nb'), err: el.querySelector('.err') });

// Werte der Karte lesen, prüfen und Änderung markieren
function wert(el) {
  const f = feld(el), z = s => s.trim() === '' ? 0 : (/^\d{1,2}$/.test(s.trim()) ? +s.trim() : NaN);
  return { a: el.dataset.a || '', b: el.dataset.b || '', zeit: zeitFormat(f.zeit.value), court: f.court.value, pa: z(f.pa.value), pb: z(f.pb.value), fix: f.fx.checked };
}
function pruefen(el, k) {
  const f = feld(el), w = wert(el), msg = [];
  f.zeit.classList.toggle('bad', w.zeit !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(w.zeit));
  if (f.zeit.classList.contains('bad')) msg.push('Startzeit als HH:mm');
  const punkte = w.pa || w.pb;
  let schlecht = Number.isNaN(w.pa) || Number.isNaN(w.pb);
  if (schlecht) msg.push('Punkte als Zahl 0–99');
  else if (punkte && w.pa === w.pb) { schlecht = true; msg.push('kein Unentschieden'); }
  else if (punkte && k.ziel && Math.max(w.pa, w.pb) < k.ziel) { schlecht = true; msg.push('eine Seite braucht mindestens ' + k.ziel + ' Punkte'); }
  else if (punkte && (!w.a || !w.b)) { schlecht = true; msg.push('Punkte erst, wenn beide Seiten feststehen'); }
  else if (punkte && w.court === '') { schlecht = true; msg.push('Punkte erst mit Court'); }
  f.pa.classList.toggle('bad', schlecht); f.pb.classList.toggle('bad', schlecht);
  f.err.textContent = msg.join(' · ');
  // Fertig (Punkte und fix): Startzeit und Court sind gesperrt, zum Ändern erst fix abwählen
  const fertig = !!punkte && !schlecht && w.fix;
  f.zeit.disabled = f.court.disabled = fertig;
  el.querySelector('.lock').textContent = fertig ? 'Fertig: Zeit und Court sind gesperrt (zum Ändern „fix“ abwählen).' : '';
  f.na.classList.toggle('sieg', !schlecht && punkte && w.pa > w.pb);
  f.nb.classList.toggle('sieg', !schlecht && punkte && w.pb > w.pa);
  f.pa.disabled = f.pb.disabled = !w.a || !w.b;
  const anders = w.a !== (k.a || '') || w.b !== (k.b || '') || w.zeit !== (k.zeit || '') || w.court !== (k.court || '') ||
    (w.pa || 0) !== k.pa || (w.pb || 0) !== k.pb || w.fix !== !!k.fix;
  el.classList.toggle('geaendert', anders && !msg.length);
  el.classList.toggle('fehler', !!msg.length);
  zustand();
}

// Alle Karten einmal erzeugen; Register und Gruppenauswahl ordnen sie nur neu an (Eingaben bleiben erhalten)
const KARTEN_BY = Object.fromEntries(KARTEN.map(k => [k.i, k]));
const EL = {};
const alleKarten = () => Object.values(EL);
const gsel = document.getElementById('gsel');
let aktTab = 'doppel';
let zu = new Set();   // zugeklappte Gruppen, z. B. "offen|H60-D"
try { zu = new Set(JSON.parse(localStorage.getItem('quick-zu') || '[]')); } catch (e) {}
let fertigOffen = false;   // Bereich "Fertige Spiele" ist nach dem Laden zu

// Speichern-Knopf, Zähler der Register und Markierungen der Gruppen
function zustand() {
  if (Object.keys(EL).length < KARTEN.length) return;   // noch im Aufbau
  const geaendert = c => c.classList.contains('geaendert') || c.classList.contains('fehler');
  const ge = alleKarten().filter(c => c.classList.contains('geaendert')).length;
  const fe = alleKarten().filter(c => c.classList.contains('fehler')).length;
  saveBtn.disabled = !ge || !!fe;
  const cnt = saveBtn.querySelector('.cnt');
  cnt.textContent = fe ? '!' : ge || '';
  cnt.hidden = !fe && !ge;
  cnt.classList.toggle('warn', !!fe);
  saveBtn.title = fe ? fe + ' rot markierte Karten erst korrigieren' : ge ? ge + ' geänderte Spiele speichern' : 'Keine Änderungen';
  document.querySelectorAll('#tabs button').forEach(b => {
    const t = b.dataset.tab, alle = KARTEN.filter(k => k.tab === t), off = alle.filter(offen).length;
    const geT = alleKarten().filter(c => geaendert(c) && KARTEN_BY[c.dataset.i].tab === t).length;
    b.querySelector('small').innerHTML = alle.length ? off + ' offen · ' + (alle.length - off) + ' fertig' + (geT ? '<span class="dot">' + geT + '</span>' : '') : 'keine Spiele';
  });
  list.querySelectorAll('details.gbox, details.sekbox').forEach(d => {
    const n = [...d.querySelectorAll('.card')].filter(geaendert).length, m = d.querySelector('summary .mark');
    m.textContent = n || '';
    m.hidden = !n;
  });
}

const sortiert = arr => arr.slice().sort((x, y) => x.rang - y.rang || zeitWert(x.zeit).localeCompare(zeitWert(y.zeit))
  || String(x.court || '~').localeCompare(String(y.court || '~'), 'de', { numeric: true }) || x.i - y.i);
const spiele = n => n === 1 ? '1 Spiel' : n + ' Spiele';
function standingBox(gruppe) {
  const rows = TABELLEN[gruppe] || [];
  if (!rows.some(r => r.gp > 0)) return null;
  const d = document.createElement('details');
  d.className = 'standing';
  d.innerHTML = '<summary>Rangliste</summary><p class="standing-hint">Bei Bedarf seitlich wischen.</p><div class="standing-scroll"><table><thead><tr><th>Pl.</th><th>Teilnehmer</th><th>Sp.</th><th>Stand</th><th>P.</th><th>Diff.</th></tr></thead><tbody>' +
    rows.map(r => '<tr><td class="place">' + r.rank + '</td><td>' + esc(r.name) + '</td><td class="numbers">' + r.gp +
      '</td><td class="numbers">' + r.w + ' – ' + r.l + '</td><td class="numbers">' + r.pts +
      '</td><td class="numbers">' + (r.diff > 0 ? '+' : '') + r.diff + '</td></tr>').join('') +
    '</tbody></table></div>';
  return d;
}

// Gruppen des Registers für die Auswahl (Standard: alle Gruppen)
function gruppenWahl() {
  const ks = KARTEN.filter(k => k.tab === aktTab), gs = [];
  sortiert(ks).forEach(k => { if (!gs.some(g => g.gruppe === k.gruppe)) gs.push(k); });
  let gemerkt = '';
  try { gemerkt = localStorage.getItem('quick-gruppe-' + aktTab) || ''; } catch (e) {}
  gsel.innerHTML = '<option value="">Alle Gruppen (' + spiele(ks.length) + ')</option>' +
    gs.map(g => '<option value="' + esc(g.gruppe) + '">' + esc(g.gname) + ' (' + ks.filter(k => k.gruppe === g.gruppe).length + ')</option>').join('');
  gsel.value = gs.some(g => g.gruppe === gemerkt) ? gemerkt : '';
}

// Liste aufbauen: Offene Spiele oben, Fertige Spiele darunter; bei "Alle Gruppen" je Gruppe aufklappbar
function aufbauen() {
  const g = gsel.value, ks = KARTEN.filter(k => k.tab === aktTab && (!g || k.gruppe === g));
  list.replaceChildren();
  entwurfInfo();
  if (!ks.length) { list.insertAdjacentHTML('beforeend', '<p class="leer">Keine Spiele in diesem Register.</p>'); zustand(); return; }
  [['offen', 'Offene Spiele', ks.filter(offen)], ['fertig', 'Fertige Spiele', ks.filter(k => !offen(k))]].forEach(([art, titel, teil]) => {
    if (!teil.length && art === 'fertig') return;
    let ziel = list;
    if (art === 'fertig') {   // Fertige Spiele in einem eigenen Klappbereich, anfangs zu
      const sb = document.createElement('details');
      sb.className = 'sekbox'; sb.open = fertigOffen;
      sb.innerHTML = '<summary class="sek">' + titel + ' (' + teil.length + ')<span class="mark" hidden></span></summary><div class="sin"></div>';
      sb.addEventListener('toggle', () => { fertigOffen = sb.open; });
      // Klick auf den Titel bei offenem Bereich: erst alle Gruppen zuklappen, beim nächsten Klick den Bereich
      sb.querySelector('summary').addEventListener('click', ev => {
        if (sb.open && gruppenKlappen(sb, false)) ev.preventDefault();
      });
      list.appendChild(sb);
      ziel = sb.querySelector('.sin');
    } else {
      const h = document.createElement('h2');
      h.className = 'sek'; h.textContent = titel + ' (' + teil.length + ')';
      // Klick auf den Titel: alle Gruppen des Bereichs zuklappen (sind alle zu: wieder aufklappen)
      h.title = 'Klicken: alle Gruppen zuklappen bzw. wieder aufklappen';
      h.addEventListener('click', () => { if (!gruppenKlappen(list, false, h)) gruppenKlappen(list, true, h); });
      list.appendChild(h);
    }
    if (!teil.length) {
      const p = document.createElement('p');
      p.className = 'leer'; p.textContent = 'Alle Spiele sind fertig.';
      list.appendChild(p);
      return;
    }
    const gruppen = [];
    sortiert(teil).forEach(k => {
      let e = gruppen.find(x => x.k.gruppe === k.gruppe);
      if (!e) gruppen.push(e = { k, karten: [] });
      e.karten.push(k);
    });
    gruppen.forEach(({ k, karten }) => {
      const info = spiele(karten.length) + (k.zw ? ' · ' + esc(k.zw) : '');
      if (g) {   // eine Gruppe gewählt: Karten ohne Klappbereich
        const gh = document.createElement('div');
        gh.className = 'grp'; gh.innerHTML = esc(k.gname) + '<span>' + info + '</span>';
        ziel.appendChild(gh);
        const standing = standingBox(k.gruppe);
        if (standing) ziel.appendChild(standing);
        karten.forEach(x => ziel.appendChild(EL[x.i]));
        return;
      }
      const key = art + '|' + k.gruppe, d = document.createElement('details');
      d.className = 'gbox'; d.open = !zu.has(key);
      d.innerHTML = '<summary><b>' + esc(k.gname) + '<span class="mark" hidden></span></b><span>' + info + '</span></summary><div class="gin"></div>';
      const inner = d.querySelector('.gin'), standing = standingBox(k.gruppe);
      if (standing) inner.appendChild(standing);
      karten.forEach(x => inner.appendChild(EL[x.i]));
      d.addEventListener('toggle', () => {
        if (d.open) zu.delete(key); else zu.add(key);
        try { localStorage.setItem('quick-zu', JSON.stringify([...zu])); } catch (e) {}
      });
      ziel.appendChild(d);
    });
  });
  zustand();
}

// Gruppen eines Bereichs auf- oder zuklappen; liefert true, wenn sich etwas geändert hat.
// Bereich "Offene Spiele": die Gruppen-Kästen direkt in der Liste nach dem Titel h (bis zum nächsten Bereich)
function gruppenKlappen(bereich, auf, h) {
  const boxen = h ? [] : [...bereich.querySelectorAll('details.gbox')];
  if (h) for (let n = h.nextElementSibling; n && !n.classList.contains('sekbox'); n = n.nextElementSibling) if (n.matches('details.gbox')) boxen.push(n);
  const zuAendern = boxen.filter(d => d.open !== auf);
  zuAendern.forEach(d => { d.open = auf; });   // das toggle-Ereignis merkt den Zustand in "zu"
  return zuAendern.length > 0;
}

// Erinnerung oben: Punkte-Entwürfe der Spieler (alle Register) mit Sprung zur Karte
function entwurfInfo() {
  const es = sortiert(KARTEN.filter(k => k.entwurf));
  const alt = list.querySelector('.entw-info');
  if (alt) alt.remove();
  if (!es.length) return;
  const box = document.createElement('div');
  box.className = 'entw-info';
  box.innerHTML = '<b class="t">Punkte-Entwürfe von Spielern (' + es.length + '): bitte prüfen</b><ul>' +
    es.map(k => '<li data-i="' + k.i + '"><span>' + esc(k.gname) + (k.tab !== aktTab ? ' <small>(' + esc(document.querySelector('#tabs [data-tab="' + k.tab + '"]').firstChild.textContent) + ')</small>' : '') +
      '<br>' + namen(k.as, k.an || '?') + ' – ' + namen(k.bs, k.bn || '?') + ': <b>' + k.entwurf.pa + ' : ' + k.entwurf.pb + '</b> <small>' + esc(k.entwurf.zeit) + '</small></span>' +
      '<span class="eb"><a href="#" class="hin">zur Karte ›</a><button type="button" class="nehmen">Übernehmen</button><button type="button" class="weg">Löschen</button></span></li>').join('') + '</ul>';
  box.querySelectorAll('li').forEach(li => {
    const k = KARTEN_BY[li.dataset.i];
    li.querySelector('.hin').addEventListener('click', ev => { ev.preventDefault(); zurKarte(k.i); });
    li.querySelector('.nehmen').addEventListener('click', () => uebernehmen(k));
    li.querySelector('.weg').addEventListener('click', () => entwurfLoeschen(k));
  });
  list.prepend(box);
}

// Übernehmen: Punkte des Entwurfs in die Karte setzen (gespeichert wird mit dem Speichern-Knopf,
// danach ist der Entwurf gelöscht) und zur Karte springen
function uebernehmen(k) {
  const el = EL[k.i], f = feld(el);
  f.pa.value = k.entwurf.pa; f.pb.value = k.entwurf.pb;
  pruefen(el, k);
  zurKarte(k.i);
}

// Löschen: Entwurf sofort auf dem Server löschen, ohne die Seite neu zu laden
async function entwurfLoeschen(k) {
  if (!confirm(k.gname + '\n' + (k.an || '?') + ' – ' + (k.bn || '?') + '\nPunkte-Entwurf ' + k.entwurf.pa + ' : ' + k.entwurf.pb + ' löschen?')) return;
  let r = null;
  try {
    const body = new URLSearchParams({ aktion: 'entwurf_loeschen', csrf: CSRF, gruppe: k.gruppe, a: k.a, b: k.b });
    r = await (await fetch('quick.php<?= $quickQuery ?>', { method: 'POST', body })).json();
  } catch (e) {}
  if (!r || !r.ok) { alert((r && r.fehler) || 'Der Entwurf konnte nicht gelöscht werden.'); return; }
  try { stand = await standHolen(); } catch (e) {}   // eigene Änderung: kein automatisches Neuladen
  k.entwurf = null;
  const d = EL[k.i].querySelector('.entwurf');
  if (d) d.remove();
  entwurfInfo();
}

// Zur Karte springen: Register wechseln, Gruppenfilter lösen, Klappbereiche öffnen, kurz hervorheben
function zurKarte(i) {
  const k = KARTEN_BY[i], el = EL[i];
  if (!k || !el) return;
  if (k.tab !== aktTab) zeigen(k.tab);
  if (gsel.value && gsel.value !== k.gruppe) {
    gsel.value = '';
    try { localStorage.setItem('quick-gruppe-' + aktTab, ''); } catch (e) {}
    aufbauen();
  }
  for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  if (!offen(k)) fertigOffen = true;
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.remove('blink'); void el.offsetWidth; el.classList.add('blink');
    setTimeout(() => el.classList.remove('blink'), 1900);
  });
}

function zeigen(t) {
  aktTab = t;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  document.getElementById('tabfeld').value = t;
  try { localStorage.setItem('quick-tab', t); } catch (e) {}
  const u = new URL(location.href); u.searchParams.set('tab', t); history.replaceState(null, '', u);
  gruppenWahl();
  aufbauen();
}
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => { zeigen(b.dataset.tab); scrollTo(0, 0); }));
gsel.addEventListener('change', () => {
  try { localStorage.setItem('quick-gruppe-' + aktTab, gsel.value); } catch (e) {}
  aufbauen();
  scrollTo(0, 0);
});

KARTEN.forEach(k => { EL[k.i] = karte(k); });
// Nach einem Fehler beim Speichern die Eingaben wieder einsetzen
ZURUECK.forEach(d => {
  const el = EL[d.i];
  if (!el) return;
  const f = feld(el);
  f.zeit.value = d.zeit || ''; f.court.value = d.court || ''; f.fx.checked = !!d.fix;
  f.pa.value = d.pa || d.pb ? d.pa : ''; f.pb.value = d.pa || d.pb ? d.pb : '';
});
alleKarten().forEach(el => pruefen(el, KARTEN_BY[el.dataset.i]));
let gemerkt = null, zurueck = null;
try { gemerkt = localStorage.getItem('quick-tab'); } catch (e) {}
// Nach dem automatischen Neuladen: Bereich "Fertige Spiele" und Scrollposition wie vorher
try { zurueck = JSON.parse(sessionStorage.getItem('quick-neu') || 'null'); sessionStorage.removeItem('quick-neu'); } catch (e) {}
if (zurueck) fertigOffen = !!zurueck.fo;
zeigen([START_TAB, gemerkt].find(t => TABS.includes(t)) || TABS.find(t => KARTEN.some(k => k.tab === t)) || 'doppel');
if (zurueck) scrollTo(0, zurueck.y || 0);

let senden = false;
document.getElementById('form').addEventListener('submit', ev => {
  const daten = alleKarten().filter(el => el.classList.contains('geaendert')).map(el => {
    const k = KARTEN_BY[el.dataset.i], w = wert(el);
    return { i: k.i, gruppe: k.gruppe, orig_a: k.a, orig_b: k.b, a: w.a, b: w.b,
      zeit: w.zeit, court: w.court, pa: w.pa || 0, pb: w.pb || 0, fix: w.fix };
  });
  if (!daten.length || alleKarten().some(el => el.classList.contains('fehler'))) { ev.preventDefault(); return; }
  document.getElementById('daten').value = JSON.stringify(daten);
  senden = true;
});
// Neu laden (z. B. neue Entwürfe der Spieler holen); ungespeicherte Änderungen erst bestätigen
document.getElementById('refresh').addEventListener('click', () => {
  const n = alleKarten().filter(el => el.classList.contains('geaendert') || el.classList.contains('fehler')).length;
  if (n && !confirm(n + ' Änderungen sind noch nicht gespeichert und gehen beim Neuladen verloren. Trotzdem neu laden?')) return;
  senden = true;
  location.href = 'quick.php<?= $quickQuery . $quickQueryJoin ?>tab=' + encodeURIComponent(aktTab);
});
addEventListener('beforeunload', ev => {
  if (!senden && ungespeichert()) { ev.preventDefault(); ev.returnValue = ''; }
});

/* Automatisch neu laden, sobald sich Daten ändern (spiele.js, gruppen.js … oder Punkte-Entwürfe),
   z. B. nach dem Speichern auf einem anderen Gerät oder einem neuen Entwurf eines Spielers.
   Mit ungespeicherten Eingaben wird nicht neu geladen, sondern unten ein Hinweis gezeigt. */
const ungespeichert = () => alleKarten().some(el => el.classList.contains('geaendert') || el.classList.contains('fehler'));
let stand = null;
const standHolen = async () => (await (await fetch('quick.php<?= $quickQuery . $quickQueryJoin ?>stand=1&_=' + Date.now(), { cache: 'no-store' })).json()).stand;
function neuLaden() {
  try { sessionStorage.setItem('quick-neu', JSON.stringify({ y: scrollY, fo: fertigOffen })); } catch (e) {}
  senden = true;
  location.replace('quick.php<?= $quickQuery . $quickQueryJoin ?>tab=' + encodeURIComponent(aktTab));
}
async function standPruefen() {
  if (senden) return;
  let s;
  try { s = await standHolen(); } catch (e) { return; }
  if (!s) return;
  if (stand === null || s === stand) { stand = s; return; }
  if (!ungespeichert()) { neuLaden(); return; }
  if (document.querySelector('.neu-hinweis')) return;
  const h = document.createElement('div');
  h.className = 'neu-hinweis';
  h.innerHTML = '<span>Die Daten wurden inzwischen geändert. Erst speichern, dann wird neu geladen.</span><button type="button">Jetzt neu laden</button>';
  h.querySelector('button').addEventListener('click', () => document.getElementById('refresh').click());
  document.body.appendChild(h);
}
standPruefen();
setInterval(standPruefen, 5000);
</script>
</body>
</html>
