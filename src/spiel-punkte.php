<?php
/* ==========================================================================
   PUNKTE EINES SPIELS EINTRAGEN (für meinspiel.php)

   GET  spiel-punkte.php?liste=1
        Alle offenen Punkte-Entwürfe: { ok, entwuerfe: [{ gruppe, a, b, pa, pb, zeit }] }
   GET  spiel-punkte.php?gruppe=<id>&a=<id>&b=<id>
        Daten für das Punkte-Fenster: Zielpunktzahl der Zählweise, ob eintragbar,
        die Punkte aus spiele.js und ein vorhandener Entwurf.
   POST (JSON) { aktion: 'speichern' | 'loeschen', gruppe, a, b, pa, pb }
        Speichert den Entwurf in data/spiele-punkte/<gruppe>_<a>_<b>.js oder löscht ihn.
        spiele.js wird nie verändert; übernommen wird in admin/spiele.php.

   Eintragbar ist ein Spiel, wenn Gruppe, Seite A, Seite B, Court und Startzeit (nicht 00:00) feststehen,
   seit dem Start mindestens punkteNachMinuten (turnier.js, Standard 20) vergangen sind und
   punktefix nicht gesetzt ist oder die Punkte noch 0 : 0 sind.
   Gültig sind nur ganze Zahlen von 0 bis 99, nicht 0 : 0, kein Unentschieden, und eine
   Seite muss mindestens die Punktzahl der Zählweise der Gruppe erreichen.
   Antworten: { ok: true, … } oder { ok: false, fehler: 'SCHLUESSEL' }
   ========================================================================== */

require __DIR__ . '/lib/punkte.php';

date_default_timezone_set('Europe/Berlin');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function antwort(array $daten, int $status = 200): never {
    http_response_code($status);
    echo json_encode($daten, JSON_UNESCAPED_UNICODE);
    exit;
}

// Anfragen von fremden Seiten ablehnen (Origin muss zum eigenen Server passen)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) . (parse_url($origin, PHP_URL_PORT) ? ':' . parse_url($origin, PHP_URL_PORT) : '') !== ($_SERVER['HTTP_HOST'] ?? '')) {
    antwort(['ok' => false, 'fehler' => 'FREMDE_SEITE'], 403);
}

try {
    [, $spiele] = js_daten_lesen(turnier_daten_datei('spiele.js'), 'SPIELE');
    [, $gruppen] = js_daten_lesen(turnier_daten_datei('gruppen.js'), 'GRUPPEN');
} catch (RuntimeException $e) {
    antwort(['ok' => false, 'fehler' => 'DATEN_FEHLER'], 500);
}
$GR = [];
foreach ($gruppen as $g) if (is_array($g) && isset($g['id'])) $GR[(string)$g['id']] = $g;
$ZW = zaehlweisen_lesen();

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['liste'])) {
    antwort(['ok' => true, 'entwuerfe' => array_values(punkte_alle())]);
}

/* Das Spiel aus spiele.js mit genau dieser Gruppe und diesen Seiten */
function spiel_finden(array $spiele, string $g, string $a, string $b): ?array {
    foreach ($spiele as $x) {
        if (is_array($x) && (string)($x['gruppe'] ?? '') === $g && punkte_seite($x['a'] ?? null) === $a && punkte_seite($x['b'] ?? null) === $b) return $x;
    }
    return null;
}

$d = $_SERVER['REQUEST_METHOD'] === 'POST'
    ? json_decode(file_get_contents('php://input', false, null, 0, 4096) ?: '', true)
    : $_GET;
if (!is_array($d)) antwort(['ok' => false, 'fehler' => 'ANFRAGE_UNGUELTIG'], 400);
$g = (string)($d['gruppe'] ?? ''); $a = (string)($d['a'] ?? ''); $b = (string)($d['b'] ?? '');
$spiel = $a !== '' && $b !== '' && punkte_datei($g, $a, $b) ? spiel_finden($spiele, $g, $a, $b) : null;
if (!$spiel || !isset($GR[$g])) antwort(['ok' => false, 'fehler' => 'SPIEL_UNBEKANNT'], 404);
$ziel = gruppe_zielpunkte($GR[$g], $ZW);
$p = is_array($spiel['punkte'] ?? null) ? $spiel['punkte'] : [0, 0];
$offiziell = [(int)($p[0] ?? 0), (int)($p[1] ?? 0)];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $e = punkte_lesen($g, $a, $b);
    antwort([
        'ok' => true, 'eintragbar' => punkte_eintragbar($spiel), 'sperre' => punkte_sperre($spiel), 'ab' => punkte_ab($spiel), 'ziel' => $ziel,
        'punkte' => $offiziell, 'entwurf' => $e ? ['pa' => $e['pa'], 'pb' => $e['pb'], 'zeit' => $e['zeit']] : null,
    ]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') antwort(['ok' => false, 'fehler' => 'METHODE'], 405);
if (punkte_sperre($spiel) !== '') antwort(['ok' => false, 'fehler' => punkte_sperre($spiel), 'ab' => punkte_ab($spiel)], 403);

$aktion = (string)($d['aktion'] ?? '');
if ($aktion === 'loeschen') {
    if (!punkte_loeschen($g, $a, $b)) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
    antwort(['ok' => true, 'entwurf' => null]);
}
if ($aktion !== 'speichern') antwort(['ok' => false, 'fehler' => 'AKTION_UNBEKANNT'], 400);

[$pa, $pb, $fehler] = punkte_pruefen($d['pa'] ?? null, $d['pb'] ?? null, $ziel);
if ($fehler) antwort(['ok' => false, 'fehler' => $fehler, 'ziel' => $ziel], 422);
// Gleich wie in spiele.js: kein Entwurf nötig
if ([$pa, $pb] === $offiziell) {
    punkte_loeschen($g, $a, $b);
    antwort(['ok' => true, 'entwurf' => null, 'unveraendert' => true]);
}
if (!punkte_lesen($g, $a, $b) && count(glob(punkte_ordner() . '/*.js') ?: []) >= PUNKTE_MAX) antwort(['ok' => false, 'fehler' => 'ZU_VIELE'], 429);
if (!punkte_schreiben($g, $a, $b, $pa, $pb)) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
antwort(['ok' => true, 'entwurf' => ['pa' => $pa, 'pb' => $pb, 'zeit' => date('Y-m-d H:i')]]);
