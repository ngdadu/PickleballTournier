<?php
/* ==========================================================================
   ÄNDERUNGSWÜNSCHE DER SPIELER (Entwürfe)
   Spieler können auf meinspiel.php Name, Beschreibung, Altersklasse und Skill
   selbst ändern. Die Änderung landet nicht in spieler.js, sondern als Entwurf in
   data/spieler-change/<spieler-id>.js. Erst in admin/spieler.php wird sie
   übernommen oder gelöscht.

   Stichtage in data/turnier.js:
       aenderungenBis: '2026-12-15'  Name und Neuanmeldung
       angabenBis: '2026-12-25'      Beschreibung, Altersklasse und Skill
   ========================================================================== */

require_once __DIR__ . '/js-daten.php';

date_default_timezone_set('Europe/Berlin');

const AENDERUNG_FELDER = ['name', 'beschreibung', 'altersklasse', 'skill'];
const MAX_NAME = 40;          // Zeichen
const MAX_BESCHREIBUNG = 60;  // Zeichen, einzeilig

function aenderung_ordner(): string { return turnier_daten_ordner() . '/spieler-change'; }

/* Nur IDs aus Kleinbuchstaben, Ziffern und Bindestrichen werden zu Dateinamen */
function aenderung_datei(string $id): ?string {
    return preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $id) && strlen($id) <= 80 ? aenderung_ordner() . '/' . $id . '.js' : null;
}

/* Entwurf eines Spielers oder null */
function aenderung_lesen(string $id): ?array {
    $datei = aenderung_datei($id);
    if (!$datei || !is_file($datei)) return null;
    $text = file_get_contents($datei);
    if (!preg_match('/window\.SPIELER_AENDERUNG\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) return null;
    try { [$wert] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { return null; }
    if (!is_array($wert)) return null;
    $out = ['id' => $id, 'zeit' => (string)($wert['zeit'] ?? '')];
    foreach (AENDERUNG_FELDER as $f) $out[$f] = (string)($wert[$f] ?? '');
    return $out;
}

/* Alle Entwürfe: id -> Entwurf */
function aenderungen_alle(): array {
    $out = [];
    foreach (glob(aenderung_ordner() . '/*.js') ?: [] as $datei) {
        $id = basename($datei, '.js');
        $a = aenderung_lesen($id);
        if ($a) $out[$id] = $a;
    }
    ksort($out);
    return $out;
}

function aenderung_schreiben(string $id, array $d): bool {
    $datei = aenderung_datei($id);
    if (!$datei) return false;
    if (!is_dir(aenderung_ordner()) && !mkdir(aenderung_ordner(), 0775, true)) return false;
    $wert = ['id' => $id];
    foreach (AENDERUNG_FELDER as $f) $wert[$f] = (string)($d[$f] ?? '');
    $wert['zeit'] = date('Y-m-d H:i');
    $inhalt = "/* Änderungswunsch für " . $id . " (aus meinspiel.php).\n"
            . "   Wird in admin/spieler.php übernommen oder gelöscht, spieler.js bleibt bis dahin unverändert. */\n"
            . 'window.SPIELER_AENDERUNG = ' . js_wert($wert) . ";\n";
    $tmp = $datei . '.tmp';
    if (file_put_contents($tmp, $inhalt, LOCK_EX) === false) return false;
    return rename($tmp, $datei);
}

function aenderung_loeschen(string $id): bool {
    $datei = aenderung_datei($id);
    return $datei && (!is_file($datei) || unlink($datei));
}

/* ---------- Neue Personen (Anmeldungen aus meinspiel.php) ----------
   Liegen als data/spieler-neu/<id>.js, bis sie in admin/spieler.php übernommen oder gelöscht werden. */
const NEU_MAX = 200;   // höchstens so viele offene Anmeldungen
function neu_ordner(): string { return turnier_daten_ordner() . '/spieler-neu'; }

function neu_datei(string $id): ?string {
    return preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $id) && strlen($id) <= 80 ? neu_ordner() . '/' . $id . '.js' : null;
}

function neu_lesen(string $id): ?array {
    $datei = neu_datei($id);
    if (!$datei || !is_file($datei)) return null;
    $text = file_get_contents($datei);
    if (!preg_match('/window\.SPIELER_NEU\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) return null;
    try { [$wert] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { return null; }
    if (!is_array($wert)) return null;
    $out = ['id' => $id, 'zeit' => (string)($wert['zeit'] ?? ''), 'geschlecht' => (string)($wert['geschlecht'] ?? '')];
    foreach (AENDERUNG_FELDER as $f) $out[$f] = (string)($wert[$f] ?? '');
    return $out;
}

/* Alle Anmeldungen: id -> Daten, älteste zuerst */
function neue_alle(): array {
    $out = [];
    foreach (glob(neu_ordner() . '/*.js') ?: [] as $datei) {
        $n = neu_lesen(basename($datei, '.js'));
        if ($n) $out[$n['id']] = $n;
    }
    uasort($out, fn($a, $b) => strcmp($a['zeit'], $b['zeit']) ?: strcmp($a['id'], $b['id']));
    return $out;
}

function neu_schreiben(string $id, array $d): bool {
    $datei = neu_datei($id);
    if (!$datei) return false;
    if (!is_dir(neu_ordner()) && !mkdir(neu_ordner(), 0775, true)) return false;
    $wert = ['id' => $id, 'name' => (string)$d['name'], 'geschlecht' => (string)$d['geschlecht']];
    foreach (['beschreibung', 'altersklasse', 'skill'] as $f) $wert[$f] = (string)($d[$f] ?? '');
    $wert['zeit'] = date('Y-m-d H:i');
    $inhalt = "/* Neue Person (Anmeldung aus meinspiel.php).\n"
            . "   Wird in admin/spieler.php in spieler.js übernommen oder gelöscht. */\n"
            . 'window.SPIELER_NEU = ' . js_wert($wert) . ";\n";
    $tmp = $datei . '.tmp';
    if (file_put_contents($tmp, $inhalt, LOCK_EX) === false) return false;
    return rename($tmp, $datei);
}

function neu_loeschen(string $id): bool {
    $datei = neu_datei($id);
    return $datei && (!is_file($datei) || unlink($datei));
}

/* Auswahllisten für Altersklasse und Skill aus data/turnier.js (altersklassen, skills) */
function spieler_auswahl(): array {
    $text = is_file(turnier_daten_datei('turnier.js')) ? file_get_contents(turnier_daten_datei('turnier.js')) : '';
    $liste = function (string $key) use ($text): array {
        // nur echte Einträge am Zeilenanfang, nicht Erwähnungen in Kommentaren
        if (!preg_match('/^\s*' . $key . '\s*:\s*/m', $text, $m, PREG_OFFSET_CAPTURE)) return [];
        try { [$werte] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { return []; }
        return array_values(array_filter(array_map('strval', (array)$werte), fn($v) => $v !== ''));
    };
    return [$liste('altersklassen'), $liste('skills')];
}

function turnier_stichtag(string $key): string {
    $text = is_file(turnier_daten_datei('turnier.js')) ? file_get_contents(turnier_daten_datei('turnier.js')) : '';
    if (preg_match('/\b' . preg_quote($key, '/') . '\s*:\s*[\'"](\d{4}-\d{2}-\d{2})[\'"]/', $text, $m)) return $m[1];
    return '';
}

function aenderungen_bis(): string { return turnier_stichtag('aenderungenBis'); }
function angaben_bis(): string { return turnier_stichtag('angabenBis') ?: aenderungen_bis(); }

/* Sind Änderungen heute noch erlaubt? Ohne Stichtag: nein. */
function aenderungen_offen(): bool {
    $bis = aenderungen_bis();
    return $bis !== '' && date('Y-m-d') <= $bis;
}

function angaben_offen(): bool {
    $bis = angaben_bis();
    return $bis !== '' && date('Y-m-d') <= $bis;
}

/* Ist die Spieler-ID schon zugeordnet (paare.js, gruppen.js oder spiele.js)? */
function spieler_zugeordnet(string $id): bool {
    foreach (['paare.js', 'gruppen.js', 'spiele.js'] as $d) {
        $pfad = turnier_daten_datei($d);
        if (is_file($pfad) && preg_match("/['\"]" . preg_quote($id, '/') . "['\"]/", file_get_contents($pfad))) return true;
    }
    return false;
}

/* Darf der Name von $alt auf $neu geändert werden?
   Ja, wenn die ID noch keiner Zuordnung angehört oder die Änderung die ID nicht ändert
   (nur Akzente, Groß-/Kleinschreibung oder Leerzeichen). */
function namensaenderung_erlaubt(string $id, string $alt, string $neu): bool {
    return slug($neu) === slug($alt) || !spieler_zugeordnet($id);
}

/* Eingaben prüfen und bereinigen. Liefert [Daten, Fehlertext oder ''] */
function aenderung_pruefen(array $d, array $altersklassen, array $skills): array {
    $name = trim(preg_replace('/\s+/u', ' ', (string)($d['name'] ?? '')));
    $text = trim(preg_replace('/\s+/u', ' ', (string)($d['beschreibung'] ?? '')));   // einzeilig
    $ak = (string)($d['altersklasse'] ?? '');
    $sk = (string)($d['skill'] ?? '');
    if ($name === '') return [[], 'NAME_FEHLT'];
    if (mb_strlen($name) > MAX_NAME) return [[], 'NAME_ZU_LANG'];
    if (mb_strlen($text) > MAX_BESCHREIBUNG) return [[], 'TEXT_ZU_LANG'];
    if ($ak !== '' && !in_array($ak, $altersklassen, true)) return [[], 'ALTERSKLASSE_UNGUELTIG'];
    if ($sk !== '' && !in_array($sk, $skills, true)) return [[], 'SKILL_UNGUELTIG'];
    return [['name' => $name, 'beschreibung' => $text, 'altersklasse' => $ak, 'skill' => $sk], ''];
}
