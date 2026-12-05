<?php
/* ==========================================================================
   DATENSTAND FÜR DIE PRÄSENTATION
   Liefert einen Kennwert, der sich ändert, sobald eine Datendatei gespeichert wird
   (über die Admin-Seiten oder von Hand). Die Präsentation fragt ihn regelmäßig ab
   und lädt sich neu, wenn er sich geändert hat (neuLaden in turnier.js).

   Antwort: { "stand": "…", "zeit": "2026-12-01 15:30:12" }
   Nur lesend, deshalb auch von anderen Rechnern im Netz abrufbar (z. B. vom Beamer-Laptop).
   ========================================================================== */

const DATEN = ['turnier.js', 'spieler.js', 'paare.js', 'courts.js', 'gruppen.js', 'spiele.js'];

require __DIR__ . '/admin/turnier-configsreader.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

clearstatcache();
$teile = []; $neueste = 0;
foreach (DATEN as $d) {
    $pfad = turnier_daten_datei($d);
    if (!is_file($pfad)) { $teile[] = $d . ':-'; continue; }
    $zeit = filemtime($pfad);
    $neueste = max($neueste, $zeit);
    $teile[] = $d . ':' . $zeit . ':' . filesize($pfad);
}

echo json_encode([
    'stand' => substr(sha1(implode('|', $teile)), 0, 16),
    'zeit'  => $neueste ? date('Y-m-d H:i:s', $neueste) : null,
]);
