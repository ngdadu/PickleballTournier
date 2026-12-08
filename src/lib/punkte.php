<?php
/* ==========================================================================
   PUNKTE-ENTWÜRFE (Ergebnisse, die Spieler auf meinspiel.php eintragen)

   Ein Entwurf liegt als data/spiele-punkte/<gruppe>_<seite a>_<seite b>.js und
   enthält window.SPIEL_PUNKTE = { gruppe, a, b, punkte: [a, b], zeit }.
   spiele.js bleibt unverändert, bis der Entwurf in admin/spiele.php übernommen
   oder gelöscht wird. Seite a und b stehen wie in spiele.js (Spieler-ID im Einzel,
   Paar-ID im Doppel).

   Eintragen lassen sich Punkte nur, wenn das Spiel Gruppe, Seite A, Seite B, Court und
   eine Startzeit (nicht 00:00) hat und punktefix nicht gesetzt ist (oder die Punkte noch 0 : 0 sind).
   ========================================================================== */

require_once __DIR__ . '/js-daten.php';

const PUNKTE_MAX = 500;   // höchstens so viele offene Entwürfe
function punkte_ordner(): string { return turnier_daten_ordner() . '/spiele-punkte'; }

/* Seite eines Spiels als Text: ID, sonst '' (Seiten aus mehreren IDs sind nicht eintragbar) */
function punkte_seite($v): string {
    return is_string($v) ? $v : '';
}

function punkte_schluessel(string $g, string $a, string $b): string {
    return $g . '|' . $a . '|' . $b;
}

/* Dateiname aus Gruppe und Seiten; nur Buchstaben, Ziffern, - und _ */
function punkte_datei(string $g, string $a, string $b): ?string {
    foreach ([$g, $a, $b] as $t) if (!preg_match('/^[A-Za-z0-9_-]{1,80}$/', $t)) return null;
    return punkte_ordner() . '/' . $g . '_' . $a . '_' . $b . '.js';
}

function punkte_datei_lesen(string $datei): ?array {
    if (!is_file($datei)) return null;
    $text = file_get_contents($datei);
    if (!preg_match('/window\.SPIEL_PUNKTE\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) return null;
    try { [$w] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { return null; }
    if (!is_array($w) || !is_array($w['punkte'] ?? null) || count($w['punkte']) !== 2) return null;
    $out = ['gruppe' => (string)($w['gruppe'] ?? ''), 'a' => (string)($w['a'] ?? ''), 'b' => (string)($w['b'] ?? ''),
            'pa' => (int)$w['punkte'][0], 'pb' => (int)$w['punkte'][1], 'zeit' => (string)($w['zeit'] ?? '')];
    return $out['gruppe'] !== '' && $out['a'] !== '' && $out['b'] !== '' ? $out : null;
}

/* Entwurf zu einem Spiel oder null (der Inhalt muss zum Dateinamen passen) */
function punkte_lesen(string $g, string $a, string $b): ?array {
    $datei = punkte_datei($g, $a, $b);
    $e = $datei ? punkte_datei_lesen($datei) : null;
    return $e && $e['gruppe'] === $g && $e['a'] === $a && $e['b'] === $b ? $e : null;
}

/* Alle Entwürfe: "gruppe|a|b" -> Entwurf */
function punkte_alle(): array {
    $out = [];
    foreach (glob(punkte_ordner() . '/*.js') ?: [] as $datei) {
        $e = punkte_datei_lesen($datei);
        // nur Dateien, deren Name zum Inhalt passt (so lassen sie sich auch wieder löschen)
        if ($e && punkte_datei($e['gruppe'], $e['a'], $e['b']) === punkte_ordner() . '/' . basename($datei)) $out[punkte_schluessel($e['gruppe'], $e['a'], $e['b'])] = $e;
    }
    ksort($out);
    return $out;
}

function punkte_schreiben(string $g, string $a, string $b, int $pa, int $pb): bool {
    $datei = punkte_datei($g, $a, $b);
    if (!$datei) return false;
    if (!is_dir(punkte_ordner()) && !mkdir(punkte_ordner(), 0775, true)) return false;
    $wert = ['gruppe' => $g, 'a' => $a, 'b' => $b, 'punkte' => [$pa, $pb], 'zeit' => date('Y-m-d H:i')];
    $inhalt = "/* Punkte-Entwurf (aus meinspiel.php).\n"
            . "   Wird in admin/spiele.php übernommen oder gelöscht, spiele.js bleibt bis dahin unverändert. */\n"
            . 'window.SPIEL_PUNKTE = ' . js_wert($wert) . ";\n";
    $tmp = $datei . '.tmp';
    if (file_put_contents($tmp, $inhalt, LOCK_EX) === false) return false;
    return rename($tmp, $datei);
}

function punkte_loeschen(string $g, string $a, string $b): bool {
    $datei = punkte_datei($g, $a, $b);
    return $datei && (!is_file($datei) || unlink($datei));
}

/* Punktzahl, die eine Seite mindestens erreichen muss (Zählweise der Gruppe, sonst Standard) */
function gruppe_zielpunkte(array $gruppe, array $ZW): int {
    $z = (string)($gruppe['zaehlweise'] ?? '');
    return (int)($ZW[$z]['punkte'] ?? $ZW[zaehlweise_standard($ZW)]['punkte'] ?? 0);
}

/* Eingegebene Punkte prüfen: ganze Zahlen 0–99, nicht 0 : 0, kein Unentschieden,
   eine Seite mit mindestens $ziel Punkten. Liefert [pa, pb, Fehlerschlüssel oder ''] */
function punkte_pruefen($pa, $pb, int $ziel): array {
    $zahl = fn($v) => is_int($v) ? $v : (is_string($v) && preg_match('/^\d{1,2}$/', trim($v)) ? (int)trim($v) : null);
    $a = $zahl($pa); $b = $zahl($pb);
    if ($a === null || $b === null || $a > 99 || $b > 99 || $a < 0 || $b < 0) return [0, 0, 'PUNKTE_UNGUELTIG'];
    if ($a === 0 && $b === 0) return [0, 0, 'PUNKTE_FEHLEN'];
    if ($a === $b) return [$a, $b, 'UNENTSCHIEDEN'];
    if ($ziel && max($a, $b) < $ziel) return [$a, $b, 'ZU_WENIG'];
    return [$a, $b, ''];
}

/* Minuten nach der Startzeit, ab denen Punkte eintragbar sind (punkteNachMinuten in turnier.js, Standard 20) */
function punkte_nach_minuten(): int {
    $text = is_file(turnier_daten_datei('turnier.js')) ? file_get_contents(turnier_daten_datei('turnier.js')) : '';
    return preg_match('/^\s*punkteNachMinuten\s*:\s*(\d+)/m', $text, $m) ? (int)$m[1] : 20;
}

/* Uhrzeit HH:mm, ab der Punkte für das Spiel eintragbar sind ('' ohne gültige Startzeit) */
function punkte_ab(array $spiel): string {
    $zeit = isset($spiel['zeit']) && is_string($spiel['zeit']) ? $spiel['zeit'] : '';
    if ($zeit === '00:00' || !preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $zeit, $m)) return '';
    $min = min(23 * 60 + 59, (int)$m[1] * 60 + (int)$m[2] + punkte_nach_minuten());
    return sprintf('%02d:%02d', intdiv($min, 60), $min % 60);
}

/* Warum ein Spieler für dieses Spiel (Eintrag aus spiele.js) keine Punkte eintragen darf:
   '' = erlaubt, sonst SPIEL_UNVOLLSTAENDIG, ZEIT_FEHLT, ZU_FRUEH oder PUNKTE_FIX */
function punkte_sperre(array $spiel): string {
    foreach (['gruppe', 'a', 'b', 'court'] as $k) {
        if (!isset($spiel[$k]) || !is_scalar($spiel[$k]) || (string)$spiel[$k] === '') return 'SPIEL_UNVOLLSTAENDIG';
    }
    if (!is_string($spiel['a']) || !is_string($spiel['b'])) return 'SPIEL_UNVOLLSTAENDIG';
    // Startzeit muss feststehen (fehlt oder 00:00 = noch unbekannt)
    $zeit = isset($spiel['zeit']) && is_string($spiel['zeit']) ? $spiel['zeit'] : '';
    if ($zeit === '00:00' || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $zeit)) return 'ZEIT_FEHLT';
    // erst punkteNachMinuten nach dem Start (Uhrzeit des Servers, Europe/Berlin)
    if (date('H:i') < punkte_ab($spiel)) return 'ZU_FRUEH';
    $p = $spiel['punkte'] ?? null;
    $nullNull = !is_array($p) || ((int)($p[0] ?? 0) === 0 && (int)($p[1] ?? 0) === 0);
    return empty($spiel['punktefix']) || $nullNull ? '' : 'PUNKTE_FIX';
}

function punkte_eintragbar(array $spiel): bool {
    return punkte_sperre($spiel) === '';
}
