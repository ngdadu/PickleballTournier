<?php
require __DIR__ . '/../src/admin/spiele-lib.php';

function js_str(string $value): string { return json_encode($value); }
function datei_schreiben(string $datei, string $inhalt): bool {
    $GLOBALS['geschrieben'] = $inhalt;
    return true;
}

$spiel = spiel_lesen(['gruppe' => 'A', 'spielDatum' => '2026-12-26', 'a' => 'a', 'b' => 'b', 'punkte' => [0, 0]]);
if ($spiel['spielDatum'] !== '2026-12-26') throw new RuntimeException('Spieldatum wurde nicht gelesen');
$gruppen = ['A' => ['modus' => 'einzel', 'name' => 'Gruppe A']];
spiele_schreiben('', '', [$spiel], $gruppen);
if (strpos($geschrieben, 'spielDatum: "2026-12-26"') === false) throw new RuntimeException('Spieldatum wurde nicht gespeichert');
$spiel['spielDatum'] = '';
spiele_schreiben('', '', [$spiel], $gruppen);
if (strpos($geschrieben, 'spielDatum:') !== false) throw new RuntimeException('Leeres Spieldatum wurde gespeichert');
if (spiel_lesen([])['spielDatum'] !== '') throw new RuntimeException('Alte Spiele ohne Spieldatum werden nicht unterstützt');
echo "Spieldatum-Roundtrip erfolgreich\n";
