<?php
/* ==========================================================================
   EXCEL-EXPORT FÜR DIE SPIELPLANUNG
   Lädt alle gespeicherten Admin-Daten (spieler.js, paare.js, gruppen.js,
   spiele.js, courts.js) als eine XLSX-Datei herunter. Die Blätter sind nach
   Gruppen, Courts oder Geschlecht gegliedert (links mit +/− ein- und ausklappbar)
   und zeigen die Anzahl der Einträge je Gliederung:

     Übersicht   Kennzahlen, Gruppen mit Spielzahlen und Zeiten, Courts mit Auslastung
     Hinweise    Konflikte (Court doppelt belegt, Spieler gleichzeitig), fehlende Spiele,
                 Spiele ohne Court oder Startzeit
     Spielplan   alle Spiele nach Gruppe, mit fehlenden Begegnungen
     Zeitplan    Startzeiten × Courts
     Courts      Spiele je Court nach Zeit, Spielzeit und Leerlauf
     Gruppen     Mitglieder je Gruppe mit Spielen, Siegen und Startzeiten
     Paare       Paare je Gruppe
     Spieler     Spieler nach Geschlecht mit Partnern, Gruppen und Spielen

   Dauer eines Spiels: "dauer" der Zählweise in turnier.js, sonst Punkte × 1,4
   (auf 5 Minuten gerundet). Ende = Startzeit + Dauer (ungefähr).
   Exportiert wird der gespeicherte Stand, nicht ungespeicherte Eingaben.
   ========================================================================== */
require __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/../lib/xlsx.php';

const KO_SPIELE = ['achtelfinale' => 8, 'viertelfinale' => 4, 'halbfinale' => 2, 'platz3' => 1, 'finale' => 1];
const TYP_NAME = ['gruppe' => 'Gruppe', 'achtelfinale' => 'Achtelfinale', 'viertelfinale' => 'Viertelfinale',
                  'halbfinale' => 'Halbfinale', 'platz3' => 'Spiel um Platz 3', 'finale' => 'Finale'];
const MIN_PAUSE = 5;   // weniger Minuten zwischen zwei Spielen eines Spielers = "kaum Pause"

function x_lesen(string $datei, string $name, bool $mitId): array {
    try { [, $l] = $mitId ? js_liste_lesen(turnier_daten_datei($datei), $name) : js_daten_lesen(turnier_daten_datei($datei), $name); }
    catch (Throwable $e) { $l = []; }
    return array_values(array_filter((array)$l, 'is_array'));
}
/* Ein Wert aus turnier.js (erste Zeile "schluessel:") */
function x_turnier(string $schluessel) {
    $text = is_file(turnier_daten_datei('turnier.js')) ? file_get_contents(turnier_daten_datei('turnier.js')) : '';
    if (!preg_match('/^\s*' . $schluessel . '\s*:\s*/m', $text, $m, PREG_OFFSET_CAPTURE)) return null;
    try { [$w] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); return $w; } catch (Throwable $e) { return null; }
}
/* Text oder { de, vn }: deutsch, sonst vietnamesisch */
function x_de($v): string {
    if (is_array($v)) {
        $de = trim((string)($v['de'] ?? ''));
        return $de !== '' ? $de : trim((string)($v['vn'] ?? ''));
    }
    return is_scalar($v) ? trim((string)$v) : '';
}
/* Text oder { de, vn }: "deutsch / vietnamesisch" */
function x_dv($v): string {
    if (!is_array($v)) return x_de($v);
    $de = trim((string)($v['de'] ?? ''));
    $vn = trim((string)($v['vn'] ?? ''));
    return $de !== '' && $vn !== '' && $de !== $vn ? "$de / $vn" : ($de !== '' ? $de : $vn);
}
function hm(?int $min): string { return $min === null ? '' : sprintf('%02d:%02d', intdiv($min, 60) % 24, $min % 60); }
function dauer_text(int $min): string {
    $h = intdiv($min, 60);
    $m = $min % 60;
    return $h ? ($m ? "$h h $m min" : "$h h") : "$m min";
}
function nrn(array $nrs): string { return 'Nr. ' . implode(', ', $nrs); }
function mehrzahl(int $n, string $eins, string $viele): string { return $n . ' ' . ($n === 1 ? $eins : $viele); }

/* ---------- Daten ---------- */
$spieler = x_lesen('spieler.js', 'SPIELER', true);
$paare   = x_lesen('paare.js', 'PAARE', true);
$gruppen = x_lesen('gruppen.js', 'GRUPPEN', false);
$spiele  = x_lesen('spiele.js', 'SPIELE', false);
$courts  = x_lesen('courts.js', 'COURTS', true);

$SP = array_column($spieler, null, 'id');
$PA = array_column($paare, null, 'id');
$name = fn(string $id): string => isset($SP[$id]) ? (string)($SP[$id]['name'] ?? $id) : $id;
$paarSpieler = fn(string $id): array => array_values(array_map('strval', (array)($PA[$id]['spieler'] ?? [])));
$paarName = fn(string $id): string => isset($PA[$id]) ? implode(' & ', array_map($name, $paarSpieler($id))) : $id;
$seiteName = fn(string $id, string $modus): string => $id === '' ? '' : ($modus === 'doppel' && isset($PA[$id]) ? $paarName($id) : $name($id));
$seiteSpieler = fn(string $id, string $modus): array => $id === '' ? [] : ($modus === 'doppel' && isset($PA[$id]) ? $paarSpieler($id) : [$id]);

$ZW = zaehlweisen_lesen();
$ZW_STD = zaehlweise_standard($ZW);
$dauerVon = function (?array $zw): int {
    if (!$zw) return 15;
    if ($zw['dauer'] > 0) return $zw['dauer'];
    return $zw['punkte'] ? max(10, (int)round($zw['punkte'] * 1.4 / 5) * 5) : 15;
};

$COURT = [];   // id -> Name
foreach ($courts as $c) {
    $id = (string)$c['id'];
    $n = $c['name'] ?? '';
    $COURT[$id] = is_array($n) ? x_dv($n) : (trim((string)$n) !== '' ? trim((string)$n) : 'Court ' . $id);
}

/* ---------- Gruppen ---------- */
$G = [];
$neueGruppe = function (string $id, array $g) use ($ZW, $ZW_STD, $dauerVon): array {
    $typ = (string)($g['typ'] ?? '') ?: 'gruppe';
    $modus = (string)($g['modus'] ?? '') ?: (isset($g['paare']) ? 'doppel' : 'einzel');
    $zw = $ZW[(string)($g['zaehlweise'] ?? '')] ?? $ZW[$ZW_STD] ?? null;
    return [
        'id' => $id, 'typ' => $typ, 'modus' => $modus, 'bekannt' => !empty($g),
        'anzeige' => x_de($g['anzeige'] ?? '') ?: $id, 'beschreibung' => x_de($g['beschreibung'] ?? ''),
        'zw' => $zw['anzeige'] ?? '', 'dauer' => $dauerVon($zw),
        'weiter' => isset($g['weiter']) ? (int)$g['weiter'] : ($typ === 'gruppe' ? 2 : null),
        'gemischt' => !empty($g['gemischt']), 'geschlossen' => !empty($g['geschlossen']),
        'mitglieder' => array_values(array_unique(array_map('strval', (array)($g[$modus === 'doppel' ? 'paare' : 'spieler'] ?? [])))),
        'soll' => isset($g['spiele']) ? (int)$g['spiele'] : (KO_SPIELE[$typ] ?? 0),
        'spiele' => [], 'fehlend' => [],
    ];
};
foreach ($gruppen as $g) {
    $id = (string)($g['id'] ?? '');
    if ($id !== '' && !isset($G[$id])) $G[$id] = $neueGruppe($id, $g);
}

/* ---------- Spiele (Nr. = Position in spiele.js) ---------- */
$S = [];
foreach ($spiele as $i => $s) {
    $nr = $i + 1;
    $gid = (string)($s['gruppe'] ?? '');
    if (!isset($G[$gid])) {
        $G[$gid] = $neueGruppe($gid, []);
        $G[$gid]['anzeige'] = $gid === '' ? 'ohne Gruppe' : $gid;
        $G[$gid]['beschreibung'] = $gid === '' ? '' : 'fehlt in gruppen.js';
        $G[$gid]['typ'] = '';
        $G[$gid]['modus'] = (string)($s['modus'] ?? '') ?: 'doppel';
    }
    $modus = (string)($s['modus'] ?? '') ?: $G[$gid]['modus'];
    $a = is_scalar($s['a'] ?? null) ? (string)$s['a'] : '';
    $b = is_scalar($s['b'] ?? null) ? (string)$s['b'] : '';
    $zeit = is_string($s['zeit'] ?? null) ? trim($s['zeit']) : '';
    $start = preg_match('/^(\d{1,2}):(\d{2})$/', $zeit, $m) && $zeit !== '00:00' ? (int)$m[1] * 60 + (int)$m[2] : null;
    $pkt = is_array($s['punkte'] ?? null) ? array_values($s['punkte']) : [];
    $pa = (int)($pkt[0] ?? 0);
    $pb = (int)($pkt[1] ?? 0);
    $gespielt = $pa > 0 || $pb > 0;
    $dauer = $G[$gid]['dauer'];
    $S[$nr] = [
        'nr' => $nr, 'gruppe' => $gid, 'modus' => $modus, 'a' => $a, 'b' => $b,
        'an' => $seiteName($a, $modus), 'bn' => $seiteName($b, $modus),
        'court' => is_scalar($s['court'] ?? null) ? (string)$s['court'] : '',
        'start' => $start, 'ende' => $start === null ? null : $start + $dauer, 'dauer' => $dauer,
        'pa' => $pa, 'pb' => $pb, 'gespielt' => $gespielt,
        'sieger' => $gespielt && $pa !== $pb ? ($pa > $pb ? 'a' : 'b') : '',
        'fix' => !empty($s['punktefix']),
        'spieler' => array_values(array_unique(array_merge($seiteSpieler($a, $modus), $seiteSpieler($b, $modus)))),
        'hinweise' => [],
    ];
    $G[$gid]['spiele'][] = $nr;
    // Wer in einer Gruppe spielt, gehört zur Tabelle der Gruppe
    if ($G[$gid]['typ'] === 'gruppe') foreach ([$a, $b] as $x) if ($x !== '' && !in_array($x, $G[$gid]['mitglieder'], true)) $G[$gid]['mitglieder'][] = $x;
}
$alleCourts = array_keys($COURT);
foreach ($S as $s) if ($s['court'] !== '' && !in_array($s['court'], $alleCourts, true)) { $alleCourts[] = $s['court']; $COURT[$s['court']] = 'Court ' . $s['court'] . ' (fehlt in courts.js)'; }

function status(array $s): array {
    if ($s['gespielt']) return ['gespielt', 'ok'];
    if ($s['a'] === '' || $s['b'] === '') return ['Seite offen', 'grau'];
    $fehlt = [];
    if ($s['court'] === '') $fehlt[] = 'Court';
    if ($s['start'] === null) $fehlt[] = 'Zeit';
    return $fehlt ? ['ohne ' . implode(' + ', $fehlt), 'offen'] : ['geplant', null];
}

/* ---------- Hinweise ---------- */
$H = [];
$hinweis = function (string $schwere, string $art, string $gruppe, array $nrs, string $text, string $kurz = '') use (&$H, &$S) {
    $H[] = ['schwere' => $schwere, 'art' => $art, 'gruppe' => $gruppe, 'nrs' => $nrs, 'text' => $text];
    if ($kurz !== '') foreach ($nrs as $n) $S[$n]['hinweise'][] = [$schwere, $kurz];
};
$spielKurz = fn(array $s) => 'Nr. ' . $s['nr'] . ' (' . ($s['gruppe'] ?: '–') . ', ' . hm($s['start']) . '–' . hm($s['ende']) . ')';

// Court doppelt belegt
$proCourt = [];
foreach ($S as $s) if ($s['court'] !== '') $proCourt[$s['court']][] = $s['nr'];
$nachZeit = function (array $nrs) use (&$S): array {
    $nrs = array_values(array_filter($nrs, fn($n) => $S[$n]['start'] !== null));
    usort($nrs, fn($x, $y) => [$S[$x]['start'], $x] <=> [$S[$y]['start'], $y]);
    return $nrs;
};
foreach ($proCourt as $c => $nrs) {
    $nrs = $nachZeit($nrs);
    foreach ($nrs as $i => $x) for ($j = $i + 1; $j < count($nrs); $j++) {
        $y = $nrs[$j];
        if ($S[$y]['start'] >= $S[$x]['ende']) break;
        if ($S[$x]['gespielt'] && $S[$y]['gespielt']) continue;
        $hinweis('fehler', 'Court doppelt belegt', $S[$x]['gruppe'], [$x, $y],
            'Court ' . $c . ': ' . $spielKurz($S[$x]) . ' und ' . $spielKurz($S[$y]) . ' überschneiden sich.');
        $S[$x]['hinweise'][] = ['fehler', 'Court ' . $c . ' zugleich mit Nr. ' . $y];
        $S[$y]['hinweise'][] = ['fehler', 'Court ' . $c . ' zugleich mit Nr. ' . $x];
    }
}
// Spieler gleichzeitig oder ohne Pause
$proSpieler = [];
foreach ($S as $s) foreach ($s['spieler'] as $p) $proSpieler[$p][] = $s['nr'];
$gleich = $knapp = [];   // 'x|y' -> Spielernamen
foreach ($proSpieler as $p => $nrs) {
    $nrs = $nachZeit($nrs);
    foreach ($nrs as $i => $x) for ($j = $i + 1; $j < count($nrs); $j++) {
        $y = $nrs[$j];
        if ($S[$x]['gespielt'] && $S[$y]['gespielt']) { if ($S[$y]['start'] >= $S[$x]['ende']) break; continue; }
        if ($S[$y]['start'] < $S[$x]['ende']) { $gleich[$x . '|' . $y][] = $name($p); continue; }
        $pause = $S[$y]['start'] - $S[$x]['ende'];
        if ($j === $i + 1 && $pause < MIN_PAUSE) $knapp[$x . '|' . $y] = [$pause, array_merge($knapp[$x . '|' . $y][1] ?? [], [$name($p)])];
        break;
    }
}
// Je Spielpaar ein Hinweis mit allen betroffenen Spielern
foreach ($gleich as $k => $namen) {
    [$x, $y] = array_map('intval', explode('|', $k));
    $wer = implode(', ', $namen);
    $H[] = ['schwere' => 'fehler', 'art' => 'Spieler gleichzeitig', 'gruppe' => $S[$x]['gruppe'], 'nrs' => [$x, $y],
            'text' => $spielKurz($S[$x]) . ' und ' . $spielKurz($S[$y]) . ' gleichzeitig: ' . $wer . '.'];
    $S[$x]['hinweise'][] = ['fehler', 'zugleich mit Nr. ' . $y . ': ' . $wer];
    $S[$y]['hinweise'][] = ['fehler', 'zugleich mit Nr. ' . $x . ': ' . $wer];
}
foreach ($knapp as $k => [$pause, $namen]) {
    [$x, $y] = array_map('intval', explode('|', $k));
    $wer = implode(', ', $namen);
    $H[] = ['schwere' => 'info', 'art' => 'Kaum Pause', 'gruppe' => $S[$y]['gruppe'], 'nrs' => [$x, $y],
            'text' => $spielKurz($S[$x]) . ', danach ' . $spielKurz($S[$y]) . ' – ' . ($pause > 0 ? $pause . ' min' : 'keine') . ' Pause für ' . $wer . '.'];
    $S[$y]['hinweise'][] = ['info', 'kaum Pause nach Nr. ' . $x . ': ' . $wer];
}

/* ---------- Kennzahlen je Gruppe ---------- */
foreach ($G as $gid => &$g) {
    $nrs = $g['spiele'];
    $n = count($g['mitglieder']);
    $paarung = [];
    foreach ($nrs as $x) {
        if ($S[$x]['a'] === '' || $S[$x]['b'] === '') continue;
        $k = [$S[$x]['a'], $S[$x]['b']];
        sort($k);
        $paarung[implode('|', $k)][] = $x;
    }
    foreach ($paarung as $k => $doppelt) if (count($doppelt) > 1) {
        [$a, $b] = explode('|', $k);
        $hinweis('warnung', 'Begegnung doppelt', $gid, $doppelt,
            $seiteName($a, $g['modus']) . ' gegen ' . $seiteName($b, $g['modus']) . ' ist ' . count($doppelt) . '× angelegt.', 'Begegnung doppelt');
    }
    if ($g['typ'] === 'gruppe') {
        for ($i = 0; $i < $n; $i++) for ($j = $i + 1; $j < $n; $j++) {
            $k = [$g['mitglieder'][$i], $g['mitglieder'][$j]];
            sort($k);
            if (!isset($paarung[implode('|', $k)])) $g['fehlend'][] = [$g['mitglieder'][$i], $g['mitglieder'][$j]];
        }
        if ($n < 2 && $g['bekannt']) $hinweis('warnung', 'Gruppe zu klein', $gid, [], $g['anzeige'] . ' hat ' . mehrzahl($n, 'Mitglied', 'Mitglieder') . '.');
    }
    $g['n'] = $n;
    $g['moeglich'] = $g['typ'] === 'gruppe' ? intdiv($n * ($n - 1), 2) : ($g['typ'] === '' ? count($nrs) : $g['soll']);
    $g['angelegt'] = count($nrs);
    $g['gespielt'] = count(array_filter($nrs, fn($x) => $S[$x]['gespielt']));
    $g['offen'] = $g['angelegt'] - $g['gespielt'];
    $offeneNrs = array_values(array_filter($nrs, fn($x) => !$S[$x]['gespielt']));
    $g['ohneCourt'] = array_values(array_filter($offeneNrs, fn($x) => $S[$x]['court'] === ''));
    $g['ohneZeit'] = array_values(array_filter($offeneNrs, fn($x) => $S[$x]['start'] === null));
    $g['fehlen'] = $g['typ'] === 'gruppe' ? count($g['fehlend']) : max(0, $g['moeglich'] - $g['angelegt']);
    $starts = array_filter(array_map(fn($x) => $S[$x]['start'], $nrs), fn($v) => $v !== null);
    $enden = array_filter(array_map(fn($x) => $S[$x]['ende'], $nrs), fn($v) => $v !== null);
    $g['beginn'] = $starts ? min($starts) : null;
    $g['ende'] = $enden ? max($enden) : null;
    $cs = array_values(array_unique(array_filter(array_map(fn($x) => $S[$x]['court'], $nrs), 'strlen')));
    sort($cs, SORT_NATURAL);
    $g['courts'] = $cs;
    $g['spielzeit'] = max($g['moeglich'], $g['angelegt']) * $g['dauer'];
    $g['rest'] = ($g['offen'] + $g['fehlen']) * $g['dauer'];

    if ($g['fehlend']) {
        $liste = array_map(fn($p) => $seiteName($p[0], $g['modus']) . ' – ' . $seiteName($p[1], $g['modus']), array_slice($g['fehlend'], 0, 6));
        $hinweis('warnung', 'Begegnungen fehlen', $gid, [], $g['fehlen'] . ' von ' . $g['moeglich'] . ' Begegnungen fehlen in spiele.js: '
            . implode('; ', $liste) . (count($g['fehlend']) > 6 ? ' …' : '') . ' (admin/spiele.php: "Spiele der Gruppe hinzufügen").');
    } elseif ($g['typ'] !== 'gruppe' && $g['typ'] !== '' && $g['fehlen']) {
        $hinweis('info', 'K.-o.-Spiele fehlen', $gid, [], $g['angelegt'] . ' von ' . $g['soll'] . ' Spielen der Runde sind angelegt.');
    }
    $mitSeiten = fn($x) => $S[$x]['a'] !== '' && $S[$x]['b'] !== '';
    $oc = array_values(array_filter($g['ohneCourt'], $mitSeiten));
    $oz = array_values(array_filter($g['ohneZeit'], $mitSeiten));
    if ($oc) $hinweis('warnung', 'Ohne Court', $gid, $oc, mehrzahl(count($oc), 'offenes Spiel', 'offene Spiele') . ' ohne Court: ' . nrn($oc) . '.');
    if ($oz) $hinweis('warnung', 'Ohne Startzeit', $gid, $oz, mehrzahl(count($oz), 'offenes Spiel', 'offene Spiele') . ' ohne Startzeit: ' . nrn($oz) . '.');
    if (!$g['bekannt'] && $nrs) $hinweis('fehler', 'Gruppe unbekannt', $gid, $nrs, ($gid === '' ? 'Spiele ohne Gruppe: ' : 'Gruppe "' . $gid . '" fehlt in gruppen.js: ') . nrn($nrs) . '.');
}
unset($g);

/* Paare ohne Gruppe, Spieler ohne Paar und Gruppe */
$paarGruppen = $spielerGruppen = [];
foreach ($G as $g) foreach ($g['mitglieder'] as $m) {
    if ($g['modus'] === 'doppel') {
        $paarGruppen[$m][] = $g['id'];
        foreach ($paarSpieler($m) as $p) $spielerGruppen[$p][] = $g['id'];
    } else $spielerGruppen[$m][] = $g['id'];
}
foreach ($S as $s) foreach ($s['spieler'] as $p) if (!in_array($s['gruppe'], $spielerGruppen[$p] ?? [], true)) $spielerGruppen[$p][] = $s['gruppe'];
$ohnePaarGruppe = array_values(array_filter(array_keys($PA), fn($id) => empty($paarGruppen[$id])));
if ($ohnePaarGruppe) $hinweis('info', 'Paare ohne Gruppe', '', [], mehrzahl(count($ohnePaarGruppe), 'Paar ist', 'Paare sind')
    . ' in keiner Gruppe: ' . implode(', ', array_map($paarName, $ohnePaarGruppe)) . '.');
$ohneGruppe = array_values(array_filter(array_keys($SP), fn($id) => empty($spielerGruppen[$id])));
if ($ohneGruppe) $hinweis('info', 'Spieler ohne Gruppe', '', [], mehrzahl(count($ohneGruppe), 'Spieler ist', 'Spieler sind')
    . ' in keiner Gruppe: ' . implode(', ', array_map($name, $ohneGruppe)) . '.');

$SCHWERE = ['fehler' => 0, 'warnung' => 1, 'info' => 2];
$schlimmste = function (array $hs): ?string {
    $s = null;
    foreach ($hs as [$sw]) if ($s === null || ['fehler' => 0, 'warnung' => 1, 'info' => 2][$sw] < ['fehler' => 0, 'warnung' => 1, 'info' => 2][$s]) $s = $sw;
    return $s;
};
$stilVon = ['fehler' => 'fehler', 'warnung' => 'warnung', 'info' => 'hinweis'];

/* ---------- Gemeinsame Bausteine ---------- */
$turnierTitel = x_de(x_turnier('titel')) ?: 'Pickleball-Turnier';
$unter = implode(' · ', array_filter([x_de(x_turnier('name')), x_de(x_turnier('ort')), x_de(x_turnier('datum'))])) . ' · Stand: ' . date('d.m.Y, H:i') . ' Uhr';
$kopf = fn(string $titel, string $info, array $spalten) => [
    ['z' => [$turnierTitel . ' – ' . $titel], 's' => 'titel', 'merge' => true, 'hoehe' => 30],
    ['z' => [$unter], 's' => 'untertitel', 'merge' => true, 'hoehe' => 18],
    ['z' => [$info], 's' => 'hinweis', 'merge' => true, 'hoehe' => $info === '' ? 6 : 30],
    ['z' => $spalten, 's' => 'kopf', 'hoehe' => 30],
];
$gLabel = fn(array $g) => ($g['id'] === '' ? '' : $g['id']) . ($g['anzeige'] !== $g['id'] ? ($g['id'] === '' ? '' : ' · ') . $g['anzeige'] : '')
    . ($g['beschreibung'] !== '' ? ' – ' . $g['beschreibung'] : '');
$gArt = fn(array $g) => ($g['typ'] === '' ? '' : (TYP_NAME[$g['typ']] ?? $g['typ']) . ', ') . ($g['modus'] === 'doppel' ? 'Doppel' : 'Einzel');
$zeitraum = fn(?int $a, ?int $b) => $a === null ? '' : hm($a) . '–' . hm($b);
$gruppenZeile = fn(string $text) => ['z' => [$text], 's' => 'gruppe', 'merge' => true, 'hoehe' => 22];
$leer = ['z' => [], 'hoehe' => 8];
$ergebnis = fn(array $s) => $s['gespielt'] ? $s['pa'] . ' : ' . $s['pb'] : '';
$hinweisZelle = function (array $s) use ($schlimmste, $stilVon) {
    if (!$s['hinweise']) return '';
    return ['v' => implode("\n", array_unique(array_map(fn($h) => $h[1], $s['hinweise']))), 's' => $stilVon[$schlimmste($s['hinweise'])]];
};

$blaetter = [];

/* ======================= Übersicht ======================= */
$alleSpiele = count($S);
$gespieltAlle = count(array_filter($S, fn($s) => $s['gespielt']));
$moeglichAlle = array_sum(array_column($G, 'moeglich'));
$fehlenAlle = array_sum(array_column($G, 'fehlen'));
$spielzeitAlle = array_sum(array_column($G, 'spielzeit'));
$restAlle = array_sum(array_column($G, 'rest'));
$nCourts = max(count($COURT), 1);
$starts = array_filter(array_column($S, 'start'), fn($v) => $v !== null);
$enden = array_filter(array_column($S, 'ende'), fn($v) => $v !== null);
$tBeginn = $starts ? min($starts) : null;
$tEnde = $enden ? max($enden) : null;
$offenOhneCourt = count(array_filter($S, fn($s) => !$s['gespielt'] && $s['court'] === ''));
$offenOhneZeit = count(array_filter($S, fn($s) => !$s['gespielt'] && $s['start'] === null));
$nH = array_count_values(array_column($H, 'schwere'));
$geschl = array_count_values(array_map(fn($s) => (string)($s['geschlecht'] ?? ''), $spieler));
$nGruppen = count(array_filter($G, fn($g) => $g['typ'] === 'gruppe' && $g['bekannt']));
$nKo = count(array_filter($G, fn($g) => $g['typ'] !== 'gruppe' && $g['bekannt']));

$z = $kopf('Übersicht', 'Spielplanung auf einen Blick. Dauer je Spiel nach Zählweise (ungefähr, inkl. Wechsel). '
    . 'Details zu jeder Zahl in den Blättern Hinweise, Spielplan, Zeitplan und Courts.', []);
array_pop($z);   // Kennzahlen haben keine Spaltenköpfe
$z[] = ['z' => ['Kennzahlen'], 's' => 'abschnitt', 'merge' => true, 'hoehe' => 24];
$kz = function (string $label, $wert, string $info = '', $stil = null) {
    return ['z' => [['v' => $label, 'span' => 2], ['v' => $wert, 'span' => 3, 's' => $stil], ['v' => $info, 'span' => 13, 's' => 'hinweis']], 's' => 'label', 'hoehe' => 20];
};
$z[] = $kz('Spieler', count($spieler), ($geschl['w'] ?? 0) . ' Damen · ' . ($geschl['m'] ?? 0) . ' Herren'
    . (count($spieler) - ($geschl['w'] ?? 0) - ($geschl['m'] ?? 0) ? ' · ' . (count($spieler) - ($geschl['w'] ?? 0) - ($geschl['m'] ?? 0)) . ' ohne Angabe' : ''));
$z[] = $kz('Paare', count($paare), count($ohnePaarGruppe) ? count($ohnePaarGruppe) . ' davon in keiner Gruppe' : 'alle in Gruppen');
$z[] = $kz('Gruppen und Runden', $nGruppen + $nKo, $nGruppen . ' Gruppen (jeder gegen jeden) · ' . $nKo . ' K.-o.-Runden');
$z[] = $kz('Courts', count($COURT), implode(' · ', $COURT));
$z[] = $kz('Spiele angelegt', $alleSpiele . ' von ' . $moeglichAlle, $fehlenAlle ? $fehlenAlle . ' Spiele fehlen noch in spiele.js' : 'alle Spiele angelegt', $fehlenAlle ? 'warnung' : 'ok');
$z[] = $kz('Gespielt / offen', $gespieltAlle . ' / ' . ($alleSpiele - $gespieltAlle), $alleSpiele ? round(100 * $gespieltAlle / $alleSpiele) . ' % gespielt' : '');
$z[] = $kz('Offen ohne Court / Zeit', $offenOhneCourt . ' / ' . $offenOhneZeit, 'offene Spiele, denen noch ein Court bzw. eine Startzeit fehlt', $offenOhneCourt || $offenOhneZeit ? 'warnung' : 'ok');
$z[] = $kz('Spielzeit gesamt', dauer_text($spielzeitAlle), 'Summe aller möglichen Spiele × Dauer je Spiel, davon offen: ' . dauer_text($restAlle));
$z[] = $kz('Mindestdauer bei ' . mehrzahl($nCourts, 'Court', 'Courts'), dauer_text((int)ceil($spielzeitAlle / $nCourts)),
    'wenn alle Courts ohne Leerlauf belegt sind; für die offenen Spiele: ' . dauer_text((int)ceil($restAlle / $nCourts)), 'fett');
$z[] = $kz('Geplanter Zeitraum', $tBeginn === null ? 'noch keine Zeiten' : $zeitraum($tBeginn, $tEnde),
    $tBeginn === null ? '' : 'erste Startzeit bis voraussichtliches Ende des letzten Spiels (' . dauer_text($tEnde - $tBeginn) . ')');
$z[] = $kz('Hinweise', ($nH['fehler'] ?? 0) . ' Konflikte · ' . ($nH['warnung'] ?? 0) . ' zu prüfen', 'siehe Blatt "Hinweise"',
    ($nH['fehler'] ?? 0) ? 'fehler' : (($nH['warnung'] ?? 0) ? 'warnung' : 'ok'));
$z[] = $leer;

// Gruppen-Tabelle
$z[] = ['z' => ['Gruppen und Runden'], 's' => 'abschnitt', 'merge' => true, 'hoehe' => 24];
$z[] = ['z' => ['Gruppe', 'Bezeichnung', 'Art', 'Zählweise', 'Min. je Spiel', 'Teil-nehmer', 'Spiele möglich', 'ange-legt', 'fehlen',
    'ge-spielt', 'offen', 'ohne Court', 'ohne Zeit', 'Beginn', 'Ende ca.', 'Courts', 'Spielzeit gesamt', 'davon offen'], 's' => 'kopf', 'hoehe' => 32];
foreach (['doppel' => 'Doppel', 'einzel' => 'Einzel'] as $modus => $titel) {
    $gs = array_filter($G, fn($g) => $g['modus'] === $modus);
    if (!$gs) continue;
    $z[] = $gruppenZeile($titel . '   |   ' . mehrzahl(count($gs), 'Gruppe/Runde', 'Gruppen und Runden') . ' · '
        . array_sum(array_column($gs, 'angelegt')) . ' von ' . array_sum(array_column($gs, 'moeglich')) . ' Spielen angelegt · '
        . dauer_text(array_sum(array_column($gs, 'spielzeit'))) . ' Spielzeit');
    foreach ($gs as $g) {
        $z[] = ['z' => [['v' => $g['id'] === '' ? '–' : $g['id'], 's' => 'fett'],
            trim($g['anzeige'] . ($g['beschreibung'] !== '' ? "\n" . $g['beschreibung'] : '')), $gArt($g), $g['zw'], $g['dauer'], $g['n'],
            $g['moeglich'], $g['angelegt'], ['v' => $g['fehlen'] ?: '', 's' => $g['fehlen'] ? 'warnung' : null],
            ['v' => $g['gespielt'], 's' => $g['gespielt'] ? 'ok' : null], $g['offen'],
            ['v' => count($g['ohneCourt']) ?: '', 's' => count($g['ohneCourt']) ? 'warnung' : null],
            ['v' => count($g['ohneZeit']) ?: '', 's' => count($g['ohneZeit']) ? 'warnung' : null],
            hm($g['beginn']), hm($g['ende']), implode(', ', $g['courts']), dauer_text($g['spielzeit']), $g['rest'] ? dauer_text($g['rest']) : ''],
            's' => 'daten', 'ebene' => 1];
    }
}
$z[] = ['z' => ['Summe', '', '', '', '', array_sum(array_column($G, 'n')), $moeglichAlle, $alleSpiele, $fehlenAlle ?: '', $gespieltAlle,
    $alleSpiele - $gespieltAlle, $offenOhneCourt ?: '', $offenOhneZeit ?: '', hm($tBeginn), hm($tEnde), '', dauer_text($spielzeitAlle), dauer_text($restAlle)], 's' => 'summe'];
$z[] = $leer;

// Courts-Tabelle
$CS = [];   // Kennzahlen je Court (auch für das Blatt Courts)
$fenster = $tBeginn === null ? 0 : $tEnde - $tBeginn;
foreach ($alleCourts as $c) {
    $nrs = $proCourt[$c] ?? [];
    $mz = $nachZeit($nrs);
    $leerlauf = 0;
    for ($i = 1; $i < count($mz); $i++) $leerlauf += max(0, $S[$mz[$i]]['start'] - $S[$mz[$i - 1]]['ende']);
    $belegt = array_sum(array_map(fn($x) => $S[$x]['dauer'], $mz));
    $gr = array_values(array_unique(array_map(fn($x) => $S[$x]['gruppe'], $nrs)));
    $CS[$c] = ['nrs' => $nrs, 'gespielt' => count(array_filter($nrs, fn($x) => $S[$x]['gespielt'])),
        'beginn' => $mz ? $S[$mz[0]]['start'] : null, 'ende' => $mz ? max(array_map(fn($x) => $S[$x]['ende'], $mz)) : null,
        'belegt' => $belegt, 'leerlauf' => $leerlauf, 'gruppen' => $gr, 'ohneZeit' => count($nrs) - count($mz)];
}
$z[] = ['z' => ['Courts'], 's' => 'abschnitt', 'merge' => true, 'hoehe' => 24];
$z[] = ['z' => ['Court', 'Name', ['v' => 'Gruppen', 'span' => 2], 'Spiele', 'ge-spielt', 'offen', 'ohne Zeit', 'Beginn', 'Ende ca.',
    ['v' => 'Spielzeit', 'span' => 2], ['v' => 'Leerlauf', 'span' => 2], ['v' => 'Auslastung', 'span' => 2], ['v' => '', 'span' => 2]], 's' => 'kopf', 'hoehe' => 32];
foreach ($CS as $c => $k) {
    $n = count($k['nrs']);
    $z[] = ['z' => [['v' => $c, 's' => 'fett'], $COURT[$c], ['v' => implode(', ', $k['gruppen']), 'span' => 2], $n, $k['gespielt'], $n - $k['gespielt'],
        ['v' => $k['ohneZeit'] ?: '', 's' => $k['ohneZeit'] ? 'warnung' : null], hm($k['beginn']), hm($k['ende']),
        ['v' => $k['belegt'] ? dauer_text($k['belegt']) : '', 'span' => 2], ['v' => $k['leerlauf'] ? dauer_text($k['leerlauf']) : '', 'span' => 2],
        ['v' => $fenster ? round($k['belegt'] / $fenster, 2) : '', 'span' => 2, 's' => 'prozent'], ['v' => '', 'span' => 2]], 's' => 'daten'];
}
$ohneC = count(array_filter($S, fn($s) => $s['court'] === ''));
if ($ohneC) $z[] = ['z' => [['v' => '–', 's' => 'fett'], ['v' => 'ohne Court', 's' => 'offen'], ['v' => '', 'span' => 2], $ohneC,
    count(array_filter($S, fn($s) => $s['court'] === '' && $s['gespielt'])), $offenOhneCourt, '', '', '', ['v' => '', 'span' => 2], ['v' => '', 'span' => 2], ['v' => '', 'span' => 2], ['v' => '', 'span' => 2]], 's' => 'daten'];
$z[] = ['z' => ['Auslastung = Spielzeit des Courts im gesamten geplanten Zeitraum (' . ($tBeginn === null ? 'noch keine Zeiten' : $zeitraum($tBeginn, $tEnde)) . '). Leerlauf = Lücken zwischen den Spielen eines Courts.'],
    's' => 'hinweis', 'merge' => true, 'hoehe' => 30];

$mitte = ['stil' => 'mitte'];
$blaetter[] = ['name' => 'Übersicht', 'farbe' => '1F3D5A', 'quer' => true, 'zeilen' => $z, 'spalten' => [
    ['breite' => 10], ['breite' => 26], ['breite' => 15], ['breite' => 20], ['breite' => 8] + $mitte, ['breite' => 8] + $mitte,
    ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 8] + $mitte,
    ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 10] + $mitte,
    ['breite' => 11] + $mitte, ['breite' => 11] + $mitte]];

/* ======================= Hinweise ======================= */
$z = $kopf('Hinweise zur Planung', 'Konflikte müssen gelöst werden (gleicher Court oder gleicher Spieler zur selben Zeit). '
    . '"Zu prüfen" zeigt fehlende Spiele, Courts und Startzeiten. Überschneidung = Startzeit + Dauer der Zählweise.',
    ['Art', 'Gruppe', 'Spiele', 'Hinweis']);
$titelH = ['fehler' => 'Konflikte', 'warnung' => 'Zu prüfen', 'info' => 'Zur Info'];
foreach ($titelH as $sw => $titel) {
    $hs = array_values(array_filter($H, fn($h) => $h['schwere'] === $sw));
    if (!$hs) continue;
    usort($hs, fn($x, $y) => [$x['art'], $x['gruppe'], $x['nrs'][0] ?? 0] <=> [$y['art'], $y['gruppe'], $y['nrs'][0] ?? 0]);
    $arten = array_count_values(array_column($hs, 'art'));
    $z[] = $gruppenZeile($titel . ' – ' . count($hs) . '   |   ' . implode(' · ', array_map(fn($a, $n) => "$a: $n", array_keys($arten), $arten)));
    foreach ($hs as $h) $z[] = ['z' => [['v' => $h['art'], 's' => $stilVon[$sw]], $h['gruppe'], $h['nrs'] ? implode(', ', $h['nrs']) : '', $h['text']], 's' => 'daten', 'ebene' => 1];
}
if (!$H) $z[] = ['z' => ['Keine Hinweise: alle Spiele sind angelegt, haben Court und Startzeit, ohne Überschneidungen.'], 's' => ['daten', 'ok'], 'merge' => true, 'hoehe' => 22];
$blaetter[] = ['name' => 'Hinweise', 'farbe' => ($nH['fehler'] ?? 0) ? 'E0303F' : (($nH['warnung'] ?? 0) ? 'E2A94F' : '2F9E62'),
    'fix' => 4, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z,
    'spalten' => [['breite' => 22], ['breite' => 10, 'stil' => 'mitte'], ['breite' => 12, 'stil' => 'mitte'], ['breite' => 100]]];

/* ======================= Spielplan ======================= */
$spielZeile = fn(array $s, array $vorne) => ['z' => array_merge($vorne, [
    ['v' => $s['an'] ?: '(offen)', 's' => $s['sieger'] === 'a' ? 'sieger' : ($s['an'] ? null : 'grau')],
    ['v' => $ergebnis($s), 's' => 'fett'],
    ['v' => $s['bn'] ?: '(offen)', 's' => $s['sieger'] === 'b' ? 'sieger' : ($s['bn'] ? null : 'grau')],
    ['v' => status($s)[0] . ($s['fix'] ? ' (fest)' : ''), 's' => status($s)[1]], $hinweisZelle($s)]), 's' => 'daten', 'ebene' => 1];
$z = $kopf('Spielplan nach Gruppen', 'Nr. = Reihenfolge in spiele.js · Ende ca. = Startzeit + Dauer je Spiel · '
    . 'Grüne Seite = Sieger · "fehlt" = Begegnung der Gruppe ist noch nicht angelegt · Gruppen links mit +/− ein- und ausklappen.',
    ['Nr.', 'Zeit', 'Ende ca.', 'Court', 'Seite A', 'Ergebnis', 'Seite B', 'Status', 'Hinweis']);
foreach ($G as $g) {
    if (!$g['spiele'] && !$g['fehlend']) continue;
    $z[] = $gruppenZeile($gLabel($g) . '   |   ' . implode(' · ', array_filter([
        $g['angelegt'] . ' von ' . $g['moeglich'] . ' Spielen', $g['gespielt'] . ' gespielt', $g['offen'] . ' offen',
        $g['fehlen'] ? $g['fehlen'] . ' fehlen' : '', ($g['zw'] !== '' ? $g['zw'] . ', ' : '') . 'ca. ' . $g['dauer'] . ' min je Spiel',
        $zeitraum($g['beginn'], $g['ende']), $g['courts'] ? 'Court ' . implode(', ', $g['courts']) : ''])));
    foreach ($g['spiele'] as $x) {
        $s = $S[$x];
        $z[] = $spielZeile($s, [$s['nr'], hm($s['start']), ['v' => hm($s['ende']), 's' => 'grau'], $s['court']]);
    }
    foreach ($g['fehlend'] as [$a, $b]) $z[] = ['z' => ['', '', '', '', ['v' => $seiteName($a, $g['modus']), 's' => 'grau'], 'gegen',
        ['v' => $seiteName($b, $g['modus']), 's' => 'grau'], ['v' => 'fehlt', 's' => 'warnung'], ['v' => 'noch nicht in spiele.js', 's' => 'hinweis']],
        's' => 'daten', 'ebene' => 1];
}
if (!$S && !array_filter($G, fn($g) => $g['fehlend'])) $z[] = ['z' => ['Noch keine Spiele angelegt.'], 's' => 'hinweis', 'merge' => true];
$seiten = ['breite' => 32];
$blaetter[] = ['name' => 'Spielplan', 'farbe' => '3D6488', 'fix' => 4, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z, 'spalten' => [
    ['breite' => 6] + $mitte, ['breite' => 8] + $mitte, ['breite' => 9] + $mitte, ['breite' => 8] + $mitte, $seiten,
    ['breite' => 10] + $mitte, $seiten, ['breite' => 15] + $mitte, ['breite' => 38]]];

/* ======================= Zeitplan (Startzeit × Court) ======================= */
$zCourts = $alleCourts;
if (array_filter($S, fn($s) => $s['court'] === '' && $s['start'] !== null)) $zCourts[] = '';
$zeiten = array_values(array_unique(array_filter(array_column($S, 'start'), fn($v) => $v !== null)));
sort($zeiten);
$z = $kopf('Zeitplan', 'Eine Zeile je Startzeit, eine Spalte je Court. Grün = gespielt, rot = Konflikt. '
    . 'Dauer je Spiel nach Zählweise der Gruppe.', array_merge(['Start'], array_map(fn($c) => $c === '' ? 'ohne Court' : $COURT[$c], $zCourts)));
foreach ($zeiten as $t) {
    $zeile = [['v' => hm($t), 's' => ['fett', 'mitte']]];
    foreach ($zCourts as $c) {
        $hier = array_values(array_filter($S, fn($s) => $s['start'] === $t && $s['court'] === $c));
        if (!$hier) { $zeile[] = ''; continue; }
        $text = implode("\n\n", array_map(fn($s) => 'Nr. ' . $s['nr'] . ' · ' . ($s['gruppe'] ?: '–') . ' · bis ' . hm($s['ende'])
            . "\n" . ($s['an'] ?: '(offen)') . "\n– " . ($s['bn'] ?: '(offen)') . ($s['gespielt'] ? "\n" . $ergebnis($s) : ''), $hier));
        $konflikt = array_filter($hier, fn($s) => $schlimmste($s['hinweise']) === 'fehler');
        $alleGespielt = !array_filter($hier, fn($s) => !$s['gespielt']);
        $zeile[] = ['v' => $text, 's' => $konflikt ? 'fehler' : ($alleGespielt ? ['fill' => 'E3F4EA'] : ($c === '' ? 'warnung' : null))];
    }
    $z[] = ['z' => $zeile, 's' => 'daten'];
}
if (!$zeiten) $z[] = ['z' => ['Noch keine Startzeiten eingetragen.'], 's' => 'hinweis', 'merge' => true];
$ohneZeitZeile = [['v' => 'ohne Zeit', 's' => 'offen']];
$summeZeile = ['Summe'];
foreach ($zCourts as $c) {
    $oz = array_values(array_filter(array_keys($S), fn($x) => $S[$x]['court'] === $c && $S[$x]['start'] === null && !$S[$x]['gespielt']));
    $ohneZeitZeile[] = $oz ? ['v' => mehrzahl(count($oz), 'offenes Spiel', 'offene Spiele') . ': ' . nrn($oz), 's' => 'warnung'] : '';
    $nrs = array_keys(array_filter($S, fn($s) => $s['court'] === $c));
    $belegt = array_sum(array_map(fn($x) => $S[$x]['start'] === null ? 0 : $S[$x]['dauer'], $nrs));
    $summeZeile[] = mehrzahl(count($nrs), 'Spiel', 'Spiele') . ($belegt ? ' · ' . dauer_text($belegt) : '');
}
if (count($ohneZeitZeile) > 1 && array_filter(array_slice($ohneZeitZeile, 1))) $z[] = ['z' => $ohneZeitZeile, 's' => 'daten'];
$z[] = ['z' => $summeZeile, 's' => 'summe'];
$blaetter[] = ['name' => 'Zeitplan', 'farbe' => '3D6488', 'fix' => 4, 'fixSpalten' => 1, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z,
    'spalten' => array_merge([['breite' => 9]], array_fill(0, count($zCourts), ['breite' => 34]))];

/* ======================= Courts ======================= */
$z = $kopf('Spiele je Court', 'Spiele nach Startzeit · Spielzeit = Summe der Spieldauern · Leerlauf = Lücken zwischen den Spielen · '
    . '"ohne Court" = offene Spiele, die noch einen Court brauchen.', ['Zeit', 'Ende ca.', 'Nr.', 'Gruppe', 'Seite A', 'Ergebnis', 'Seite B', 'Status', 'Hinweis']);
$courtSpiele = function (array $nrs) use (&$S): array {
    usort($nrs, fn($x, $y) => [$S[$x]['start'] === null, $S[$x]['start'], $x] <=> [$S[$y]['start'] === null, $S[$y]['start'], $y]);
    return $nrs;
};
foreach ($CS as $c => $k) {
    $n = count($k['nrs']);
    $z[] = $gruppenZeile($COURT[$c] . ($COURT[$c] !== 'Court ' . $c ? ' (' . $c . ')' : '') . '   |   ' . implode(' · ', array_filter([
        mehrzahl($n, 'Spiel', 'Spiele'), $n ? $k['gespielt'] . ' gespielt' : '', $zeitraum($k['beginn'], $k['ende']),
        $k['belegt'] ? 'Spielzeit ' . dauer_text($k['belegt']) : '', $k['leerlauf'] ? 'Leerlauf ' . dauer_text($k['leerlauf']) : '',
        $k['ohneZeit'] ? $k['ohneZeit'] . ' ohne Zeit' : '', $k['gruppen'] ? 'Gruppen ' . implode(', ', $k['gruppen']) : ''])));
    foreach ($courtSpiele($k['nrs']) as $x) {
        $s = $S[$x];
        $z[] = $spielZeile($s, [hm($s['start']), ['v' => hm($s['ende']), 's' => 'grau'], $s['nr'], $s['gruppe']]);
    }
}
$ohne = array_keys(array_filter($S, fn($s) => $s['court'] === '' && !$s['gespielt']));
if ($ohne) {
    $z[] = $gruppenZeile('ohne Court   |   ' . mehrzahl(count($ohne), 'offenes Spiel', 'offene Spiele') . ' brauchen noch einen Court');
    foreach ($courtSpiele($ohne) as $x) {
        $s = $S[$x];
        $z[] = $spielZeile($s, [hm($s['start']), ['v' => hm($s['ende']), 's' => 'grau'], $s['nr'], $s['gruppe']]);
    }
}
$blaetter[] = ['name' => 'Courts', 'farbe' => '3D6488', 'fix' => 4, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z, 'spalten' => [
    ['breite' => 8] + $mitte, ['breite' => 9] + $mitte, ['breite' => 6] + $mitte, ['breite' => 10] + $mitte, $seiten,
    ['breite' => 10] + $mitte, $seiten, ['breite' => 15] + $mitte, ['breite' => 38]]];

/* ======================= Gruppen (Mitglieder) ======================= */
$z = $kopf('Gruppen und Mitglieder', 'Je Mitglied: angelegte und gespielte Spiele, Siege, Startzeiten und Courts. '
    . 'In einer Gruppe (jeder gegen jeden) spielt jedes Mitglied gegen alle anderen; abweichende Spielzahlen sind gelb markiert.',
    ['Nr.', 'Paar / Spieler', 'ID', 'Beschreibung', 'Spiele', 'gespielt', 'Siege', 'Startzeiten', 'Courts']);
foreach ($G as $g) {
    $mitglieder = $g['mitglieder'];
    if ($g['typ'] !== 'gruppe') foreach ($g['spiele'] as $x) foreach ([$S[$x]['a'], $S[$x]['b']] as $m) if ($m !== '' && !in_array($m, $mitglieder, true)) $mitglieder[] = $m;
    if (!$mitglieder && !$g['spiele']) continue;
    $doppel = $g['modus'] === 'doppel';
    $soll = $g['typ'] === 'gruppe' ? count($mitglieder) - 1 : null;
    $z[] = $gruppenZeile($gLabel($g) . '   |   ' . implode(' · ', array_filter([
        mehrzahl(count($mitglieder), $doppel ? 'Paar' : 'Spieler', $doppel ? 'Paare' : 'Spieler'), $gArt($g),
        $g['angelegt'] . ' von ' . $g['moeglich'] . ' Spielen' . ($soll ? ', je ' . $soll : ''),
        $g['zw'], $g['typ'] === 'gruppe' && $g['weiter'] !== null ? $g['weiter'] . ' kommen weiter' : '',
        $g['gemischt'] ? 'gemischt' : '', $g['geschlossen'] ? 'geschlossen' : ''])));
    foreach ($mitglieder as $i => $m) {
        $eigene = array_values(array_filter($g['spiele'], fn($x) => $S[$x]['a'] === $m || $S[$x]['b'] === $m));
        $gesp = array_filter($eigene, fn($x) => $S[$x]['gespielt']);
        $siege = count(array_filter($eigene, fn($x) => ($S[$x]['sieger'] === 'a' && $S[$x]['a'] === $m) || ($S[$x]['sieger'] === 'b' && $S[$x]['b'] === $m)));
        $zeitenM = array_filter(array_map(fn($x) => $S[$x]['start'], $eigene), fn($v) => $v !== null);
        sort($zeitenM);
        $cs = array_values(array_unique(array_filter(array_map(fn($x) => $S[$x]['court'], $eigene), 'strlen')));
        $beschr = $doppel ? implode(' & ', array_filter(array_map(fn($p) => isset($SP[$p]) ? spieler_tipp($SP[$p]) : '', $paarSpieler($m))))
                          : (isset($SP[$m]) ? spieler_tipp($SP[$m]) : '');
        $z[] = ['z' => [$i + 1, ['v' => $seiteName($m, $doppel ? 'doppel' : 'einzel'), 's' => 'fett'], ['v' => $m, 's' => 'klein'], $beschr,
            ['v' => count($eigene), 's' => $soll !== null && count($eigene) !== $soll ? 'warnung' : null], count($gesp), $siege ?: '',
            implode(', ', array_map('hm', $zeitenM)), implode(', ', $cs)], 's' => 'daten', 'ebene' => 1];
    }
}
$blaetter[] = ['name' => 'Gruppen', 'farbe' => '6B8CA8', 'fix' => 4, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z, 'spalten' => [
    ['breite' => 6] + $mitte, ['breite' => 34], ['breite' => 20], ['breite' => 30], ['breite' => 8] + $mitte, ['breite' => 9] + $mitte,
    ['breite' => 7] + $mitte, ['breite' => 30], ['breite' => 10] + $mitte]];

/* ======================= Paare ======================= */
$z = $kopf('Paare nach Gruppe', 'Feste Paare aus paare.js, gegliedert nach ihrer Gruppe. Art: Herren, Damen oder Mixed (aus dem Geschlecht der Spieler).',
    ['Paar-ID', 'Spieler 1', 'Spieler 2', 'Beschreibung', 'Art', 'Spiele', 'gespielt']);
$paarZeile = function (string $id) use ($SP, $PA, $paarSpieler, $name, $proSpieler, $S) {
    $m = $paarSpieler($id);
    $ge = array_map(fn($p) => (string)($SP[$p]['geschlecht'] ?? ''), $m);
    sort($ge);
    $art = $ge === ['m', 'w'] ? 'Mixed' : ($ge === ['m', 'm'] ? 'Herren' : ($ge === ['w', 'w'] ? 'Damen' : ''));
    $eigene = array_keys(array_filter($S, fn($s) => $s['modus'] === 'doppel' && ($s['a'] === $id || $s['b'] === $id)));
    return ['z' => [['v' => $id, 's' => 'klein'], ['v' => $name($m[0] ?? ''), 's' => 'fett'], ['v' => $name($m[1] ?? ''), 's' => 'fett'],
        implode(' & ', array_filter(array_map(fn($p) => isset($SP[$p]) ? spieler_tipp($SP[$p]) : '', $m))), $art,
        count($eigene) ?: '', count(array_filter($eigene, fn($x) => $S[$x]['gespielt'])) ?: ''], 's' => 'daten', 'ebene' => 1];
};
foreach ($G as $g) {
    if ($g['modus'] !== 'doppel' || !$g['mitglieder']) continue;
    $ps = array_values(array_filter($g['mitglieder'], fn($id) => isset($PA[$id])));
    if (!$ps) continue;
    $z[] = $gruppenZeile($gLabel($g) . '   |   ' . mehrzahl(count($ps), 'Paar', 'Paare'));
    foreach ($ps as $id) $z[] = $paarZeile($id);
}
if ($ohnePaarGruppe) {
    $z[] = $gruppenZeile('ohne Gruppe   |   ' . mehrzahl(count($ohnePaarGruppe), 'Paar', 'Paare'));
    foreach ($ohnePaarGruppe as $id) $z[] = $paarZeile($id);
}
$z[] = ['z' => ['Summe', count($paare) . ' Paare', '', '', '', '', ''], 's' => 'summe'];
$blaetter[] = ['name' => 'Paare', 'farbe' => '6B8CA8', 'fix' => 4, 'druckkopf' => 4, 'zeilen' => $z, 'spalten' => [
    ['breite' => 20], ['breite' => 26], ['breite' => 26], ['breite' => 32], ['breite' => 9] + $mitte, ['breite' => 8] + $mitte, ['breite' => 9] + $mitte]];

/* ======================= Spieler ======================= */
$z = $kopf('Spieler', 'Nach Geschlecht und Name. Partner aus paare.js, Gruppen auch über die Paare. '
    . 'Spiele = alle angelegten Spiele des Spielers über alle Gruppen (Belastung).',
    ['Name', 'ID', 'Beschreibung', 'Alters-klasse', 'Skill', 'Partner', 'Gruppen', 'Spiele', 'ge-spielt', 'Startzeiten']);
$partner = [];
foreach ($paare as $p) {
    $m = array_values(array_map('strval', (array)($p['spieler'] ?? [])));
    foreach ($m as $i => $x) if (isset($m[1 - $i])) $partner[$x][] = $name($m[1 - $i]);
}
foreach (['w' => 'Damen', 'm' => 'Herren', '' => 'ohne Angabe'] as $ge => $titel) {
    $ps = array_values(array_filter($spieler, fn($s) => $ge === '' ? !in_array($s['geschlecht'] ?? '', ['w', 'm'], true) : ($s['geschlecht'] ?? '') === $ge));
    if (!$ps) continue;
    usort($ps, fn($x, $y) => strnatcasecmp((string)($x['name'] ?? ''), (string)($y['name'] ?? '')));
    $nSpiele = array_sum(array_map(fn($s) => count($proSpieler[(string)$s['id']] ?? []), $ps));
    $z[] = $gruppenZeile($titel . '   |   ' . count($ps) . ' Spieler · ' . mehrzahl($nSpiele, 'Spielteilnahme', 'Spielteilnahmen'));
    foreach ($ps as $s) {
        $id = (string)$s['id'];
        $eigene = $proSpieler[$id] ?? [];
        $zeitenS = array_filter(array_map(fn($x) => $S[$x]['start'], $eigene), fn($v) => $v !== null);
        sort($zeitenS);
        $gr = array_values(array_unique($spielerGruppen[$id] ?? []));
        $konflikt = array_filter($gleich, fn($namen) => in_array($name($id), $namen, true));
        $z[] = ['z' => [['v' => (string)($s['name'] ?? ''), 's' => 'fett'], ['v' => $id, 's' => 'klein'], spieler_tipp($s),
            (string)($s['altersklasse'] ?? ''), (string)($s['skill'] ?? ''), implode(', ', $partner[$id] ?? []),
            ['v' => $gr ? implode(', ', $gr) : 'keine', 's' => $gr ? null : 'grau'], count($eigene) ?: '',
            count(array_filter($eigene, fn($x) => $S[$x]['gespielt'])) ?: '',
            ['v' => implode(', ', array_map('hm', $zeitenS)), 's' => $konflikt ? 'fehler' : null]], 's' => 'daten', 'ebene' => 1];
    }
}
$z[] = ['z' => ['Summe', count($spieler) . ' Spieler', '', '', '', '', '', '', '', ''], 's' => 'summe'];
$blaetter[] = ['name' => 'Spieler', 'farbe' => '6B8CA8', 'fix' => 4, 'druckkopf' => 4, 'quer' => true, 'zeilen' => $z, 'spalten' => [
    ['breite' => 26], ['breite' => 20], ['breite' => 28], ['breite' => 9] + $mitte, ['breite' => 7] + $mitte, ['breite' => 28],
    ['breite' => 16], ['breite' => 8] + $mitte, ['breite' => 8] + $mitte, ['breite' => 26]]];

/* ---------- Ausgabe ---------- */
$datei = xlsx_erzeugen($blaetter, $turnierTitel);
$dateiname = 'turnier-' . date('Y-m-d_H-i') . '.xlsx';
header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
header('Content-Disposition: attachment; filename="' . $dateiname . '"');
header('Content-Length: ' . strlen($datei));
header('Cache-Control: no-store');
echo $datei;
