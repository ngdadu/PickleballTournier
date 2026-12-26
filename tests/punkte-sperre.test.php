<?php
require __DIR__ . '/../src/lib/punkte.php';

$spiel = ['gruppe' => 'A', 'a' => 'anna', 'b' => 'berta', 'spielDatum' => '2026-12-27', 'punkte' => [0, 0]];
$spiele = [
    $spiel + ['zeit' => '10:00'],
    ['spielDatum' => '2026-12-27', 'zeit' => '09:00'],
    ['spielDatum' => '2026-12-27', 'zeit' => '00:00'],
    ['spielDatum' => '2026-12-26', 'zeit' => '07:00'],
];
$zeit = fn(string $value) => new DateTimeImmutable($value, new DateTimeZone('Europe/Berlin'));
if (punkte_tagesbeginn($spiel, $spiele) !== '2026-12-27 09:00') throw new RuntimeException('Falscher erster Spielbeginn');
if (punkte_sperre($spiel, $spiele, $zeit('2026-12-27 08:59')) !== 'SPIELTAG_NICHT_BEGONNEN') throw new RuntimeException('Eingabe vor Tagesbeginn erlaubt');
if (punkte_sperre($spiel, $spiele, $zeit('2026-12-27 09:00')) !== '') throw new RuntimeException('Eingabe bei Tagesbeginn gesperrt');
if (punkte_sperre($spiel, $spiele, $zeit('2026-12-28 12:00')) !== '') throw new RuntimeException('Eingabe nach dem Spieltag gesperrt');
if (punkte_sperre($spiel + ['punktefix' => true], $spiele, $zeit('2026-12-27 10:00')) !== 'PUNKTE_FIX') throw new RuntimeException('Fixierte Punkte nicht gesperrt');
$spiel['punkte'] = [11, 8];
if (punkte_sperre($spiel, $spiele, $zeit('2026-12-27 10:00')) !== '') throw new RuntimeException('Nicht fixiertes Ergebnis gesperrt');
foreach (['', '2026-02-29', '2026-12-28'] as $datum) {
    $ohne = $spiel; $ohne['spielDatum'] = $datum;
    if (punkte_sperre($ohne, $spiele, $zeit('2026-12-28 12:00')) !== 'SPIELTAG_UNBEKANNT') throw new RuntimeException('Fehlender Spielbeginn nicht gesperrt');
}
if (punkte_sperre($spiel, [['spielDatum' => '2026-12-27', 'zeit' => '00:00']], $zeit('2026-12-27 12:00')) !== 'SPIELTAG_UNBEKANNT') throw new RuntimeException('00:00 darf nicht als Spielbeginn gelten');
unset($spiel['b']);
if (punkte_sperre($spiel, $spiele, $zeit('2026-12-27 10:00')) !== 'SPIEL_UNVOLLSTAENDIG') throw new RuntimeException('Unvollständiges Spiel nicht gesperrt');
echo "Punktesperre erfolgreich geprüft\n";
