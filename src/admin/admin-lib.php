<?php
/* ==========================================================================
   Gemeinsame Bausteine für die Seiten im Admin-Ordner
   (Daten lesen und schreiben, IDs bilden, Zugriffsschutz).
   ========================================================================== */

const NUR_LOKAL = true;   // false = auch von anderen Rechnern erreichbar (dann z. B. per .htaccess schützen)

if (NUR_LOKAL && !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit('Nur lokal erreichbar (NUR_LOKAL in admin-lib.php).');
}

session_start();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));

function csrf_ok(): bool {
    return hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''));
}

function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function json_html($v): string {
    return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
}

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

/* Liest "window.NAME = [ … ];" aus einer Datei. Liefert [Kopfkommentar, Liste]. */
function js_daten_lesen(string $datei, string $name): array {
    $text = is_file($datei) ? file_get_contents($datei) : '';
    if (!preg_match('/window\.' . preg_quote($name, '/') . '\s*=\s*/', $text, $m, PREG_OFFSET_CAPTURE)) return ['', []];
    $kopf = substr($text, 0, $m[0][1]);
    [$wert] = JsLeser::wert($text, $m[0][1] + strlen($m[0][0]));
    return [$kopf, is_array($wert) ? array_values($wert) : []];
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
        foreach ($v as $k => $w) $t[] = (preg_match('/^[A-Za-z_$][\w$]*$/', $k) ? $k : js_str($k)) . ': ' . js_wert($w);
        return '{ ' . implode(', ', $t) . ' }';
    }
    return 'null';
}

/* Welche IDs kommen (in Anführungszeichen) in welchen Dateien vor? id -> [Dateien] */
function verwendete_ids(array $ids, array $dateien): array {
    $texte = [];
    foreach ($dateien as $d) $texte[$d] = is_file(__DIR__ . '/' . $d) ? file_get_contents(__DIR__ . '/' . $d) : '';
    $wo = [];
    foreach ($ids as $id) {
        foreach ($texte as $d => $t) {
            if (preg_match("/['\"]" . preg_quote($id, '/') . "['\"]/", $t)) $wo[$id][] = $d;
        }
    }
    return $wo;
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

/* Kopfzeile mit Navigation zwischen den Admin-Seiten */
function admin_kopf(string $titel, string $datei, string $aktiv): void {
    $seiten = ['spieler.php' => 'Spieler', 'paare.php' => 'Paare', 'gruppen.php' => 'Gruppen', 'spiele.php' => 'Spiele'];
    // Personensymbole für admin.js (gleiche Formen wie in der Präsentation)
    echo '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
       . '<symbol id="ic-m" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M10 64c0-15 10-24 22-24s22 9 22 24z"/></symbol>'
       . '<symbol id="ic-w" viewBox="0 0 64 64"><path d="M18 30c0-14 6-20 14-20s14 6 14 20c0 7 2 11 5 14H13c3-3 5-7 5-14z" opacity=".55"/><circle cx="32" cy="25" r="10"/><path d="M13 64c0-14 8-22 19-22s19 8 19 22z"/></symbol>'
       . '<symbol id="ic-d" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M12 64c0-14 9-23 20-23s20 9 20 23z"/></symbol>'
       . '</defs></svg>';
    echo '<header><h1>' . h($titel) . '</h1><nav>';
    foreach ($seiten as $url => $name) {
        echo '<a href="' . h($url) . '"' . ($url === $aktiv ? ' aria-current="page"' : '') . '>' . h($name) . '</a>';
    }
    echo '</nav><span class="file">Datei: ' . h($datei) . '</span></header>';
}

/* Gemeinsames Aussehen der Admin-Seiten */
function admin_css(): string {
    return <<<CSS
  :root{--court:#3d6488;--deep:#1f3d5a;--paper:#f8fbfd;--ink:#16293b;--muted:#5f7689;--rule:#d9e3ea;--red:#e0303f;--tint:#e4eef6}
  *{box-sizing:border-box}
  body{margin:0;background:#eef3f7;color:var(--ink);font:16px/1.4 "Segoe UI",Arial,sans-serif}
  header{background:var(--deep);color:#fff;padding:14px 24px;display:flex;align-items:center;gap:24px;flex-wrap:wrap}
  header h1{margin:0;font-size:22px;font-weight:600}
  header nav{display:flex;gap:4px;flex:1}
  header nav a{color:#d3e2ee;text-decoration:none;padding:6px 12px}
  header nav a:hover{background:rgba(255,255,255,.1)}
  header nav a[aria-current]{background:var(--court);color:#fff}
  header .file{color:#d3e2ee;font-size:14px}
  main{max-width:1100px;margin:24px auto;padding:0 16px}
  .msg{padding:10px 14px;margin-bottom:16px;border-left:4px solid var(--court);background:var(--tint)}
  .msg.err{border-color:var(--red);background:#fbe6e8}
  .box{background:var(--paper);box-shadow:0 6px 20px rgba(12,26,40,.12);overflow-x:auto}
  table{width:100%;border-collapse:collapse;min-width:820px}
  th{background:var(--deep);color:#d3e2ee;text-align:left;font-weight:600;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:10px 12px}
  td{padding:8px 12px;border-bottom:1px solid var(--rule);vertical-align:middle}
  tr.neu td{background:#fffbe6}
  input[type=text]{width:100%;padding:7px 9px;border:1px solid #b8c8cf;font:inherit;background:#fff}
  select{padding:6px 8px;border:1px solid #b8c8cf;font:inherit;background:#fff}
  .id{font-family:Consolas,monospace;font-size:14px;color:var(--muted);white-space:nowrap}
  .id .chg{color:var(--court)}
  .lock{font-size:12px;color:var(--muted)}
  button{font:inherit;padding:8px 16px;border:0;cursor:pointer}
  .primary{background:var(--court);color:#fff}
  .primary:hover{background:var(--deep)}
  .ghost{background:#fff;color:var(--deep);border:1px solid #b8c8cf}
  .del{background:none;color:var(--red);padding:6px 8px;font-size:20px;line-height:1}
  .del:disabled{color:#c4cdd4;cursor:not-allowed}
  .bar{display:flex;gap:10px;justify-content:space-between;padding:14px 12px;flex-wrap:wrap}
  .count{color:var(--muted);align-self:center}
  /* Auswahlfeld (admin.js) */
  .pick{position:relative;display:flex;align-items:center;min-width:0}
  .pick .ico{position:absolute;left:7px;top:50%;transform:translateY(-50%);pointer-events:none;display:flex;gap:2px}
  .pick input{padding-left:40px}
  .pick.two input{padding-left:66px}
  .pick input.bad{border-color:var(--red);background:#fdf0f1}
  .av{display:inline-block;flex:none;width:26px;height:26px;border-radius:50%;overflow:hidden;background:#e3eaf0;color:#9aabb8;vertical-align:middle}
  .av svg,.av img{display:block;width:100%;height:100%;fill:currentColor;object-fit:contain}
  .av-m{background:#d3e2ef;color:#3d6488}
  .av-w{background:#f6dadd;color:#c22e3c}
  .av-m,.av-w{background:transparent}
  .av-d{background:#e3e7ea;color:#5f7689}
  .list{position:fixed;z-index:20;max-height:300px;overflow-y:auto;margin:0;padding:4px 0;list-style:none;background:#fff;border:1px solid #b8c8cf;box-shadow:0 10px 24px rgba(12,26,40,.18)}
  .list li{display:flex;align-items:center;gap:10px;padding:6px 10px;cursor:pointer}
  .list li[aria-selected=true]{background:var(--tint)}
  .list li .icons{display:flex;gap:2px;flex:none}
  .list li .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .list li small{color:var(--muted);font-family:Consolas,monospace;font-size:12px;white-space:nowrap}
  .list li mark{background:none;color:var(--court);font-weight:700}
  .list .none{color:var(--muted);cursor:default}
  @media(max-width:720px){
    header{padding:12px;gap:8px}
    header h1{font-size:20px;flex-basis:100%}
    header nav{flex:1 1 100%;overflow-x:auto;gap:4px}
    header nav a{flex:none;padding:10px 12px;white-space:nowrap}
    header .file{font-size:12px}
    main{margin:14px auto;padding:0 10px}
    .box{overflow:visible}
    table,thead,tbody,tr,th,td{display:block}
    table{min-width:0!important}
    thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    tbody{padding:8px}
    tr{margin-bottom:10px;background:#fff;border:1px solid var(--rule);box-shadow:0 2px 6px rgba(12,26,40,.08)}
    tr.neu td{background:#fffbe6}
    td{display:grid;grid-template-columns:minmax(88px,30%) minmax(0,1fr);align-items:center;gap:8px;padding:8px 10px}
    td::before{content:attr(data-label);color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
    td[data-label=""]::before{display:none}
    td.g{display:block}
    td.g::before{display:block;margin-bottom:4px}
    td .pick,input[type=text],select{min-width:0}
    input[type=text],select{font-size:16px;min-height:44px}
    button{min-height:44px}
    .del{min-width:44px}
    .bar{flex-direction:column;align-items:stretch;padding:10px;gap:8px}
    .bar>*,.bar span{width:100%}
    .bar span{display:flex;flex-direction:column;gap:8px}
    .bar button{width:100%}
    .count{text-align:center}
    .list{max-width:calc(100vw - 20px)}
    .side{min-width:0;width:auto}
    td.amp{display:none}
    td.sc{display:flex;gap:6px;flex-wrap:wrap}
    td.sc::before{flex:1 0 100%;display:block}
    td.sc input{width:64px;min-height:44px;font-size:18px}
    td.g label{display:inline-flex;align-items:center;min-height:36px;margin-right:8px}
    .id{overflow-wrap:anywhere}
  }
CSS;
}
