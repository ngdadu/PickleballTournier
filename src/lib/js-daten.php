<?php
/* ==========================================================================
   Lesen und Schreiben der JavaScript-Datendateien (data/*.js).
   Wird von den Admin-Seiten und von spieler-aenderung.php benutzt.
   ========================================================================== */

/* ---------- Kleiner Leser für JavaScript-Daten ----------
   Versteht Objekte { key: … }, Listen [ … ], Texte '…' / "…", Zahlen, true, false, null
   sowie Kommentare und Kommas am Ende. Mehr steht in den Datendateien nicht. */
final class JsLeser {
    private int $i = 0;
    private int $n;
    public function __construct(private string $s) { $this->n = strlen($s); }

    public static function wert(string $s, int $start): array {
        $l = new self($s); $l->i = $start;
        $v = $l->lies();
        return [$v, $l->i];
    }
    private function leer(): void {
        while ($this->i < $this->n) {
            $c = $this->s[$this->i];
            if (ctype_space($c)) { $this->i++; continue; }
            if ($c === '/' && ($this->s[$this->i + 1] ?? '') === '/') { $e = strpos($this->s, "\n", $this->i); $this->i = $e === false ? $this->n : $e + 1; continue; }
            if ($c === '/' && ($this->s[$this->i + 1] ?? '') === '*') { $e = strpos($this->s, '*/', $this->i + 2); $this->i = $e === false ? $this->n : $e + 2; continue; }
            break;
        }
    }
    private function fehler(string $was): never {
        $zeile = substr_count(substr($this->s, 0, $this->i), "\n") + 1;
        throw new RuntimeException($was . ' (Zeile ' . $zeile . ')');
    }
    private function lies() {
        $this->leer();
        $c = $this->s[$this->i] ?? '';
        if ($c === '{') return $this->objekt();
        if ($c === '[') return $this->liste();
        if ($c === "'" || $c === '"') return $this->text();
        if (preg_match('/\G-?\d+(\.\d+)?/', $this->s, $m, 0, $this->i)) { $this->i += strlen($m[0]); return $m[0] + 0; }
        if (preg_match('/\G(true|false|null|undefined)\b/', $this->s, $m, 0, $this->i)) {
            $this->i += strlen($m[0]);
            return ['true' => true, 'false' => false, 'null' => null, 'undefined' => null][$m[0]];
        }
        $this->fehler('Unerwartetes Zeichen "' . $c . '"');
    }
    private function text(): string {
        $q = $this->s[$this->i++]; $out = '';
        while ($this->i < $this->n && $this->s[$this->i] !== $q) {
            $c = $this->s[$this->i++];
            if ($c === '\\') {
                $e = $this->s[$this->i++] ?? '';
                $out .= ['n' => "\n", 't' => "\t", 'r' => "\r"][$e] ?? $e;
            } else $out .= $c;
        }
        if ($this->i >= $this->n) $this->fehler('Text ohne Ende');
        $this->i++;
        return $out;
    }
    private function liste(): array {
        $this->i++; $out = [];
        while (true) {
            $this->leer();
            if (($this->s[$this->i] ?? '') === ']') { $this->i++; return $out; }
            $out[] = $this->lies();
            $this->leer();
            $c = $this->s[$this->i] ?? '';
            if ($c === ',') { $this->i++; continue; }
            if ($c !== ']') $this->fehler('"," oder "]" erwartet');
        }
    }
    private function objekt(): array {
        $this->i++; $out = [];
        while (true) {
            $this->leer();
            $c = $this->s[$this->i] ?? '';
            if ($c === '}') { $this->i++; return $out; }
            if ($c === "'" || $c === '"') $k = $this->text();
            elseif (preg_match('/\G[A-Za-z_$][\w$]*/', $this->s, $m, 0, $this->i)) { $k = $m[0]; $this->i += strlen($k); }
            else $this->fehler('Schlüssel erwartet');
            $this->leer();
            if (($this->s[$this->i] ?? '') !== ':') $this->fehler('":" erwartet');
            $this->i++;
            $out[$k] = $this->lies();
            $this->leer();
            $c = $this->s[$this->i] ?? '';
            if ($c === ',') { $this->i++; continue; }
            if ($c !== '}') $this->fehler('"," oder "}" erwartet');
        }
    }
}

require_once __DIR__ . '/../admin/turnier-configsreader.php';

function ids_aus_slugs($wert) {
    if (!is_array($wert)) return $wert;
    if (array_key_exists('slug', $wert) && !array_key_exists('id', $wert)) {
        $wert['id'] = $wert['slug'];
        unset($wert['slug']);
    }
    foreach ($wert as $key => $teil) $wert[$key] = ids_aus_slugs($teil);
    return $wert;
}

/* Liest "window.NAME = [ … ];" aus einer Datei. Liefert [Kopfkommentar, Liste]. */
function js_daten_lesen(string $datei, string $name): array {
    $text = is_file($datei) ? file_get_contents($datei) : '';
    if (!preg_match('/window\.' . preg_quote($name, '/') . '\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) return ['', []];
    $kopf = substr($text, 0, $m[0][1]);
    [$wert] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0]));
    return [$kopf, is_array($wert) ? array_values(ids_aus_slugs($wert)) : []];
}

/* Wie js_daten_lesen, aber nur Einträge mit id (für spieler.js und paare.js) */
function js_liste_lesen(string $datei, string $name): array {
    [$kopf, $liste] = js_daten_lesen($datei, $name);
    return [$kopf, array_values(array_filter($liste, fn($o) => is_array($o) && isset($o['id']) && is_string($o['id'])))];
}

/* PHP-Wert als JavaScript-Text (Listen und Objekte in einer Zeile) */
function js_wert($v): string {
    if (is_string($v)) return js_str($v);
    if (is_bool($v)) return $v ? 'true' : 'false';
    if ($v === null) return 'null';
    if (is_int($v) || is_float($v)) return (string)$v;
    if (is_array($v)) {
        if (array_is_list($v)) return '[' . implode(', ', array_map('js_wert', $v)) . ']';
        $t = [];
        foreach ($v as $k => $w) {
            $gespeichert = $k === 'id' ? 'slug' : $k;
            $t[] = (preg_match('/^[A-Za-z_$][\w$]*$/', $gespeichert) ? $gespeichert : js_str($gespeichert)) . ': ' . js_wert($w);
        }
        return '{ ' . implode(', ', $t) . ' }';
    }
    return 'null';
}

function js_str(string $s): string {
    return "'" . str_replace(["\\", "'", "\r", "\n"], ["\\\\", "\\'", '', ' '], $s) . "'";
}

function auffuellen(string $t, int $breite): string {
    return $t . str_repeat(' ', max(0, $breite - mb_strlen($t)));
}

/* Datei schreiben: alte Fassung als .bak sichern, dann über eine Zwischendatei ersetzen */
function datei_schreiben(string $datei, string $inhalt): bool {
    if (is_file($datei)) copy($datei, $datei . '.bak');
    $tmp = $datei . '.tmp';
    if (file_put_contents($tmp, $inhalt, LOCK_EX) === false) return false;
    return rename($tmp, $datei);
}

/* ID-Teil aus Text: Akzente weg, Kleinbuchstaben, alles andere wird zu Bindestrichen.
   Gleiche Regeln wie slug() im Browser-Skript der Admin-Seiten. */
function slug(string $text): string {
    $s = mb_strtolower(trim($text), 'UTF-8');
    $s = strtr($s, ['ä' => 'ae', 'ö' => 'oe', 'ü' => 'ue', 'ß' => 'ss', 'đ' => 'd']);
    if (class_exists('Normalizer')) {
        $s = preg_replace('/\p{Mn}+/u', '', Normalizer::normalize($s, Normalizer::FORM_D));
    } else {
        $map = [
            'a' => 'àáảãạăằắẳẵặâầấẩẫậå', 'e' => 'èéẻẽẹêềếểễệë', 'i' => 'ìíỉĩịîï',
            'o' => 'òóỏõọôồốổỗộơờớởỡợø', 'u' => 'ùúủũụưừứửữựû', 'y' => 'ỳýỷỹỵÿ',
            'c' => 'ç', 'n' => 'ñ',
        ];
        foreach ($map as $ziel => $zeichen) {
            foreach (preg_split('//u', $zeichen, -1, PREG_SPLIT_NO_EMPTY) as $z) $s = str_replace($z, $ziel, $s);
        }
    }
    return trim(preg_replace('/[^a-z0-9]+/', '-', $s), '-');
}

/* Freie ID: basis, sonst basis-a … basis-z. null, wenn alle belegt sind. */
function freie_id(string $basis, array &$belegt): ?string {
    $id = $basis;
    for ($k = 0; isset($belegt[$id]) && $k < 26; $k++) $id = $basis . '-' . chr(97 + $k);
    if (isset($belegt[$id])) return null;
    $belegt[$id] = true;
    return $id;
}

/* Zählweisen aus turnier.js (zaehlweisen): id -> [id, standard, punkte, dauer (Minuten, 0 = ohne Angabe), anzeige "<name> (<punkte>)", info] */
function zaehlweisen_lesen(): array {
    $text = is_file(turnier_daten_datei('turnier.js')) ? file_get_contents(turnier_daten_datei('turnier.js')) : '';
    if (!preg_match('/^\s*zaehlweisen\s*:\s*/m', $text, $m, PREG_OFFSET_CAPTURE)) return [];
    try { [$liste] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0])); } catch (RuntimeException $e) { return []; }
    $liste = ids_aus_slugs($liste);
    $out = [];
    foreach ((array)$liste as $z) {
        if (!is_array($z) || !isset($z['id']) || (string)$z['id'] === '') continue;
        $name = is_array($z['name'] ?? null) ? (string)($z['name']['de'] ?? reset($z['name'])) : (string)($z['name'] ?? $z['id']);
        $punkte = isset($z['punkte']) ? (int)$z['punkte'] : 0;
        $out[(string)$z['id']] = [
            'id' => (string)$z['id'], 'standard' => !empty($z['standard']), 'punkte' => $punkte,
            'dauer' => isset($z['dauer']) ? (int)$z['dauer'] : 0,
            'anzeige' => $name . ($punkte ? ' (' . $punkte . ')' : ''),
            'info' => ($punkte ? $punkte . ' Punkte' : '') . (isset($z['vorsprung']) ? ', ' . (int)$z['vorsprung'] . ' Vorsprung' : ''),
        ];
    }
    return $out;
}

/* ID der Standard-Zählweise (standard: true, sonst die erste) */
function zaehlweise_standard(array $ZW): string {
    foreach ($ZW as $z) if ($z['standard']) return $z['id'];
    return $ZW ? (string)array_key_first($ZW) : '';
}
