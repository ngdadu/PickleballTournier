<?php
/* ==========================================================================
   ÄNDERUNGSWUNSCH EINES SPIELERS (für meinspiel.php)

   GET  spieler-aenderung.php?id=<spieler-id>
        Liefert die Daten für das Bearbeiten-Fenster: den Entwurf aus
        data/spieler-change/<id>.js, sonst die Angaben aus spieler.js.
   POST (JSON) { aktion: 'speichern' | 'loeschen', id, name, beschreibung, altersklasse, skill }
        Speichert oder löscht den Entwurf. spieler.js wird nie verändert.

   GET  spieler-aenderung.php?neu=1
        Auswahllisten und Stichtag für das Anmelden einer neuen Person.
   POST (JSON) { aktion: 'neu', name, geschlecht, beschreibung, altersklasse, skill }
        Meldet eine Person an, die es in spieler.js noch nicht gibt. Sie landet in
        data/spieler-neu/<id>.js und wird in admin/spieler.php übernommen oder gelöscht.

   GET  spieler-aenderung.php?liste=1
        Alle offenen Änderungswünsche und Anmeldungen (für die Personensuche in meinspiel.php).
   GET  spieler-aenderung.php?neu_id=<id>
        Daten einer angemeldeten neuen Person für das Bearbeiten-Fenster.
   POST (JSON) { aktion: 'neu_speichern', neu_id, name, geschlecht, beschreibung, altersklasse, skill }
        Ändert die Anmeldung. Bei einem anderen Namen entsteht eine neue ID: die Datei wird
        unter dem neuen Namen gespeichert und die alte gelöscht. Antwort enthält die (neue) id.
   POST (JSON) { aktion: 'neu_loeschen', neu_id }
        Zieht die Anmeldung zurück (Datei in data/spieler-neu wird gelöscht).

   Name/Neuanmeldung nutzen aenderungenBis, Beschreibung/Altersklasse/Skill nutzen angabenBis.
   Antworten: { ok: true, … } oder { ok: false, fehler: 'SCHLUESSEL' }
   ========================================================================== */

require __DIR__ . '/lib/aenderungen.php';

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
    [, $spieler] = js_liste_lesen(turnier_daten_datei('spieler.js'), 'SPIELER');
} catch (RuntimeException $e) {
    antwort(['ok' => false, 'fehler' => 'DATEN_FEHLER'], 500);
}
$SP = array_column($spieler, null, 'id');
[$altersklassen, $skills] = spieler_auswahl();
// Vorhandene Werte bleiben wählbar, auch wenn sie in turnier.js fehlen
$altersklassen = array_values(array_unique(array_merge($altersklassen, array_filter(array_map('strval', array_column($spieler, 'altersklasse'))))));
$skills = array_values(array_unique(array_merge($skills, array_filter(array_map('strval', array_column($spieler, 'skill'))))));

$offizielle = fn(array $s) => [
    'name' => (string)($s['name'] ?? ''), 'beschreibung' => (string)($s['beschreibung'] ?? ''),
    'altersklasse' => (string)($s['altersklasse'] ?? ''), 'skill' => (string)($s['skill'] ?? ''),
];

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['liste'])) {
    $entwuerfe = array_intersect_key(aenderungen_alle(), $SP);
    antwort(['ok' => true, 'offen' => angaben_offen(), 'entwuerfe' => (object)$entwuerfe, 'neue' => array_values(neue_alle())]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['neu_id'])) {
    $n = neu_lesen((string)$_GET['neu_id']);
    if (!$n) antwort(['ok' => false, 'fehler' => 'ANMELDUNG_UNBEKANNT'], 404);
    antwort([
        'ok' => true, 'id' => $n['id'], 'offen' => angaben_offen(), 'name_offen' => aenderungen_offen(),
        'bis' => angaben_bis(), 'name_bis' => aenderungen_bis(), 'zeit' => $n['zeit'],
        'daten' => $n, 'altersklassen' => $altersklassen, 'skills' => $skills,
        'max' => ['name' => MAX_NAME, 'beschreibung' => MAX_BESCHREIBUNG],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['neu'])) {
    antwort([
        'ok' => true, 'offen' => aenderungen_offen(), 'bis' => aenderungen_bis(),
        'altersklassen' => $altersklassen, 'skills' => $skills,
        'max' => ['name' => MAX_NAME, 'beschreibung' => MAX_BESCHREIBUNG],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = (string)($_GET['id'] ?? '');
    if (!isset($SP[$id])) antwort(['ok' => false, 'fehler' => 'SPIELER_UNBEKANNT'], 404);
    $entwurf = aenderung_lesen($id);
    antwort([
        'ok' => true, 'id' => $id, 'offen' => angaben_offen(), 'name_offen' => aenderungen_offen(),
        'bis' => angaben_bis(), 'name_bis' => aenderungen_bis(),
        'entwurf' => $entwurf !== null, 'zeit' => $entwurf['zeit'] ?? '',
        'daten' => $entwurf ? array_intersect_key($entwurf, array_flip(AENDERUNG_FELDER)) : $offizielle($SP[$id]),
        'offiziell' => $offizielle($SP[$id]),
        // Name nur frei änderbar, solange die ID keiner Zuordnung angehört (sonst nur die Schreibweise)
        'zugeordnet' => spieler_zugeordnet($id),
        'altersklassen' => $altersklassen, 'skills' => $skills,
        'max' => ['name' => MAX_NAME, 'beschreibung' => MAX_BESCHREIBUNG],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') antwort(['ok' => false, 'fehler' => 'METHODE'], 405);

$d = json_decode(file_get_contents('php://input', false, null, 0, 8192) ?: '', true);
if (!is_array($d)) antwort(['ok' => false, 'fehler' => 'ANFRAGE_UNGUELTIG'], 400);

// Neue Person anmelden
if (($d['aktion'] ?? '') === 'neu') {
    if (!aenderungen_offen()) antwort(['ok' => false, 'fehler' => 'FRIST_VORBEI', 'bis' => aenderungen_bis()], 403);
    [$werte, $fehler] = aenderung_pruefen($d, $altersklassen, $skills);
    if ($fehler) antwort(['ok' => false, 'fehler' => $fehler], 422);
    $g = (string)($d['geschlecht'] ?? '');
    if ($g !== 'w' && $g !== 'm') antwort(['ok' => false, 'fehler' => 'GESCHLECHT_FEHLT'], 422);
    $basis = slug($werte['name']);
    if ($basis === '') antwort(['ok' => false, 'fehler' => 'NAME_FEHLT'], 422);
    // Gibt es die Person schon (gleicher Name ohne Akzente)? Dann nicht neu anlegen
    foreach ($spieler as $s) {
        if (slug((string)($s['name'] ?? '')) === $basis) antwort(['ok' => false, 'fehler' => 'SPIELER_EXISTIERT'], 409);
    }
    $neue = neue_alle();
    foreach ($neue as $n) {
        if (slug($n['name']) === $basis) antwort(['ok' => false, 'fehler' => 'SCHON_ANGEMELDET'], 409);
    }
    if (count($neue) >= NEU_MAX) antwort(['ok' => false, 'fehler' => 'ZU_VIELE'], 429);
    // Dateiname: ID wie in admin/spieler.php, nicht belegt von Spielern oder anderen Anmeldungen
    $belegt = array_fill_keys(array_merge(array_column($spieler, 'id'), array_keys($neue)), true);
    $neuId = freie_id($basis, $belegt);
    if ($neuId === null) antwort(['ok' => false, 'fehler' => 'ZU_VIELE'], 429);
    if (!neu_schreiben($neuId, $werte + ['geschlecht' => $g])) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
    antwort(['ok' => true, 'neu' => true, 'id' => $neuId, 'daten' => neu_lesen($neuId)]);
}

// Angemeldete neue Person ändern oder die Anmeldung zurückziehen
if (in_array($d['aktion'] ?? '', ['neu_speichern', 'neu_loeschen'], true)) {
    $nid = (string)($d['neu_id'] ?? '');
    $n = neu_lesen($nid);
    if (!$n) antwort(['ok' => false, 'fehler' => 'ANMELDUNG_UNBEKANNT'], 404);
    if ($d['aktion'] === 'neu_loeschen' && !angaben_offen()) antwort(['ok' => false, 'fehler' => 'FRIST_VORBEI', 'bis' => angaben_bis()], 403);
    if ($d['aktion'] === 'neu_speichern' && !angaben_offen()) antwort(['ok' => false, 'fehler' => 'FRIST_VORBEI', 'bis' => angaben_bis()], 403);
    if ($d['aktion'] === 'neu_loeschen') {
        if (!neu_loeschen($nid)) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
        antwort(['ok' => true, 'geloescht' => true, 'id' => $nid]);
    }
    [$werte, $fehler] = aenderung_pruefen($d, $altersklassen, $skills);
    if ($fehler) antwort(['ok' => false, 'fehler' => $fehler], 422);
    $g = (string)($d['geschlecht'] ?? '');
    if ($g !== 'w' && $g !== 'm') antwort(['ok' => false, 'fehler' => 'GESCHLECHT_FEHLT'], 422);
    // Neuer Name: gleiche Prüfungen wie beim Anmelden, ID und Datei folgen dem Namen
    $basis = slug($werte['name']);
    if ($basis === '') antwort(['ok' => false, 'fehler' => 'NAME_FEHLT'], 422);
    $zielId = $nid;
    if ($basis !== slug($n['name'])) {
        if (!aenderungen_offen()) antwort(['ok' => false, 'fehler' => 'NAME_GESPERRT', 'bis' => aenderungen_bis()], 403);
        foreach ($spieler as $s) {
            if (slug((string)($s['name'] ?? '')) === $basis) antwort(['ok' => false, 'fehler' => 'SPIELER_EXISTIERT'], 409);
        }
        $andere = array_diff_key(neue_alle(), [$nid => true]);
        foreach ($andere as $o) {
            if (slug($o['name']) === $basis) antwort(['ok' => false, 'fehler' => 'SCHON_ANGEMELDET'], 409);
        }
        $belegt = array_fill_keys(array_merge(array_column($spieler, 'id'), array_keys($andere)), true);
        $zielId = freie_id($basis, $belegt);
        if ($zielId === null) antwort(['ok' => false, 'fehler' => 'ZU_VIELE'], 429);
    }
    if (!neu_schreiben($zielId, $werte + ['geschlecht' => $g])) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
    if ($zielId !== $nid) neu_loeschen($nid);   // alte Datei unter dem alten Namen entfernen
    antwort(['ok' => true, 'id' => $zielId, 'umbenannt' => $zielId !== $nid, 'daten' => neu_lesen($zielId)]);
}

$id = (string)($d['id'] ?? '');
if (!isset($SP[$id]) || !aenderung_datei($id)) antwort(['ok' => false, 'fehler' => 'SPIELER_UNBEKANNT'], 404);
if (!angaben_offen()) antwort(['ok' => false, 'fehler' => 'FRIST_VORBEI', 'bis' => angaben_bis()], 403);

$aktion = (string)($d['aktion'] ?? '');
if ($aktion === 'loeschen') {
    if (!aenderung_loeschen($id)) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
    antwort(['ok' => true, 'entwurf' => false, 'daten' => $offizielle($SP[$id])]);
}
if ($aktion !== 'speichern') antwort(['ok' => false, 'fehler' => 'AKTION_UNBEKANNT'], 400);

[$werte, $fehler] = aenderung_pruefen($d, $altersklassen, $skills);
if ($fehler) antwort(['ok' => false, 'fehler' => $fehler], 422);
if (!aenderungen_offen() && (string)$werte['name'] !== (string)$SP[$id]['name']) {
    antwort(['ok' => false, 'fehler' => 'NAME_GESPERRT', 'bis' => aenderungen_bis()], 403);
}
// Zugeordnete Spieler (Paare, Gruppen, Spiele) dürfen den Namen nur so ändern, dass die ID gleich bleibt
if (!namensaenderung_erlaubt($id, (string)$SP[$id]['name'], $werte['name'])) antwort(['ok' => false, 'fehler' => 'NAME_GESPERRT'], 422);
// Keine Abweichung von spieler.js: Entwurf entfernen statt eine leere Änderung zu speichern
if ($werte == $offizielle($SP[$id])) {
    aenderung_loeschen($id);
    antwort(['ok' => true, 'entwurf' => false, 'unveraendert' => true, 'daten' => $werte]);
}
if (!aenderung_schreiben($id, $werte)) antwort(['ok' => false, 'fehler' => 'SCHREIBFEHLER'], 500);
antwort(['ok' => true, 'entwurf' => true, 'zeit' => date('Y-m-d H:i'), 'daten' => $werte]);
