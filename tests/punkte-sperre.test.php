<?php
require __DIR__ . '/../src/lib/punkte.php';

$spiel = ['gruppe' => 'A', 'a' => 'anna', 'b' => 'berta', 'punkte' => [0, 0]];
foreach (['23:59', '00:00', '', null] as $zeit) {
    $beispiel = $spiel;
    if ($zeit !== null) $beispiel['zeit'] = $zeit;
    if (punkte_sperre($beispiel) !== '') throw new RuntimeException('Startzeit darf die Eingabe nicht sperren');
}
if (punkte_sperre($spiel + ['punktefix' => true]) !== 'PUNKTE_FIX') {
    throw new RuntimeException('Fixierte Punkte müssen auch bei 0:0 gesperrt sein');
}
$spiel['punkte'] = [11, 8];
if (punkte_sperre($spiel + ['punktefix' => true]) !== 'PUNKTE_FIX') {
    throw new RuntimeException('Fixierte Ergebnisse müssen gesperrt sein');
}
if (punkte_sperre($spiel) !== '') throw new RuntimeException('Nicht fixierte Ergebnisse müssen bearbeitbar sein');
unset($spiel['b']);
if (punkte_sperre($spiel) !== 'SPIEL_UNVOLLSTAENDIG') {
    throw new RuntimeException('Ohne beide Teilnehmer darf keine Eingabe erfolgen');
}
echo "Punktesperre erfolgreich geprüft\n";
