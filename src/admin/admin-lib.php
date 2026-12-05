<?php
/* ==========================================================================
   Gemeinsame Bausteine für die Seiten im Admin-Ordner
   (Daten lesen und schreiben, IDs bilden, Zugriffsschutz).
   ========================================================================== */

require_once __DIR__ . '/../configs/admin-configs.php';   // NUR_LOKAL
const PASSWORT_DATEI = __DIR__ . '/.htpasswd';   // Zeilen "benutzer:bcrypt-hash" ($2y$…), wie htpasswd -B

/* Benutzer und Passwort aus der Basic-Anmeldung des Browsers.
   Unter CGI/FPM kommt der Kopf nur über HTTP_AUTHORIZATION an (siehe admin/.htaccess). */
function basic_anmeldung(): ?array {
    if (isset($_SERVER['PHP_AUTH_USER'])) return [(string)$_SERVER['PHP_AUTH_USER'], (string)($_SERVER['PHP_AUTH_PW'] ?? '')];
    $kopf = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (stripos($kopf, 'basic ') !== 0) return null;
    $daten = base64_decode(substr($kopf, 6), true);
    if ($daten === false || strpos($daten, ':') === false) return null;
    return explode(':', $daten, 2);
}

function passwort_ok(string $benutzer, string $passwort): bool {
    if ($benutzer === '' || !is_readable(PASSWORT_DATEI)) return false;
    foreach (file(PASSWORT_DATEI, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $zeile) {
        [$name, $hash] = array_pad(explode(':', trim($zeile), 2), 2, '');
        if (hash_equals($name, $benutzer)) return password_verify($passwort, $hash);
    }
    return false;
}

function zugang_pruefen(): void {
    if (in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) return;
    // REMOTE_USER setzt nur der Webserver selbst, wenn er die Anmeldung schon geprüft hat
    if (($_SERVER['REMOTE_USER'] ?? $_SERVER['REDIRECT_REMOTE_USER'] ?? '') !== '') return;
    $anmeldung = basic_anmeldung();
    if ($anmeldung !== null && passwort_ok($anmeldung[0], $anmeldung[1])) return;
    if (is_file(PASSWORT_DATEI)) {
        header('WWW-Authenticate: Basic realm="Pickleball Turnier - Verwaltung", charset="UTF-8"');
        http_response_code(401);
        exit('Anmeldung erforderlich.');
    }
    if (NUR_LOKAL) {
        http_response_code(403);
        exit('Nur lokal erreichbar (NUR_LOKAL in configs/admin-configs.php).');
    }
}
zugang_pruefen();

require_once __DIR__ . '/../lib/js-daten.php';

session_start();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));

function csrf_ok(): bool {
    return hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''));
}

function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

/* Tooltip-Text aus der Spieler-Beschreibung (spieler.js: beschreibung).
   Für ein Paar: "Name: Beschreibung" je Spieler mit Beschreibung, eine Zeile pro Spieler. */
function spieler_tipp(array $s): string {
    return trim((string)($s['beschreibung'] ?? ''));
}
function paar_tipp(array $ids, array $SP): string {
    $zeilen = [];
    foreach ($ids as $i) {
        $t = isset($SP[$i]) ? spieler_tipp($SP[$i]) : '';
        if ($t !== '') $zeilen[] = ($SP[$i]['name'] ?? $i) . ': ' . $t;
    }
    return implode("\n", $zeilen);
}

function json_html($v): string {
    return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
}

/* Welche IDs kommen (in Anführungszeichen) in welchen Dateien vor? id -> [Dateien] */
function verwendete_ids(array $ids, array $dateien): array {
    $texte = [];
    foreach ($dateien as $d) {
        $pfad = turnier_daten_datei(basename($d));
        $texte[$d] = is_file($pfad) ? file_get_contents($pfad) : '';
    }
    $wo = [];
    foreach ($ids as $id) {
        foreach ($texte as $d => $t) {
            if (preg_match("/['\"]" . preg_quote($id, '/') . "['\"]/", $t)) $wo[$id][] = $d;
        }
    }
    return $wo;
}


/* Kopfzeile (sticky) mit Navigation zwischen den Admin-Seiten, Anzahl und Speichern.
   $werkzeuge: zusätzliche Knöpfe vor der Anzahl (z. B. Sortieren).
   Der Speichern-Knopf gehört über form="form" zum Formular der Seite. */
function admin_kopf(string $titel, string $datei, string $aktiv, string $werkzeuge = ''): void {
    $seiten = ['spieler.php' => 'Spieler', 'paare.php' => 'Paare', 'gruppen.php' => 'Gruppen', 'spiele.php' => 'Spiele', 'courts.php' => 'Courts'];
    // Personensymbole für admin.js (gleiche Formen wie in der Präsentation)
    echo '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
       . '<symbol id="ic-m" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M10 64c0-15 10-24 22-24s22 9 22 24z"/></symbol>'
       . '<symbol id="ic-w" viewBox="0 0 64 64"><path d="M18 30c0-14 6-20 14-20s14 6 14 20c0 7 2 11 5 14H13c3-3 5-7 5-14z" opacity=".55"/><circle cx="32" cy="25" r="10"/><path d="M13 64c0-14 8-22 19-22s19 8 19 22z"/></symbol>'
       . '<symbol id="ic-d" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M12 64c0-14 9-23 20-23s20 9 20 23z"/></symbol>'
       . '</defs></svg>';
    echo '<header><h1>' . h($titel) . '</h1><nav>';
    foreach ($seiten as $url => $name) {
        echo '<a href="' . h($url . turnier_query()) . '"' . ($url === $aktiv ? ' aria-current="page"' : '') . '>' . h($name) . '</a>';
    }
    echo '</nav><div class="acts">' . $werkzeuge
       . '<span class="count" id="count"></span>'
       . '<button type="submit" form="form" class="primary save">' . h($datei) . ' speichern</button>'
       . '<a class="excel" href="export.php' . h(turnier_query()) . '" download title="Alle gespeicherten Daten (Spieler, Paare, Gruppen, Spiele, Courts) als Excel-Datei herunterladen. Ungespeicherte Eingaben sind nicht enthalten.">Excel</a>'
       . '</div></header>';
}

/* Gemeinsames Aussehen der Admin-Seiten */
function admin_css(): string {
    return <<<CSS
  :root{--court:#3d6488;--deep:#1f3d5a;--paper:#f8fbfd;--ink:#16293b;--muted:#5f7689;--rule:#d9e3ea;--red:#e0303f;--tint:#e4eef6}
  *{box-sizing:border-box}
  body{margin:0;background:#eef3f7;color:var(--ink);font:16px/1.4 "Segoe UI",Arial,sans-serif}
  header{position:sticky;top:0;z-index:10;background:var(--deep);color:#fff;padding:14px 24px;display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;box-shadow:0 4px 14px rgba(12,26,40,.25)}
  header h1{margin:0;font-size:22px;font-weight:600}
  header nav{display:flex;gap:4px;flex:1}
  header nav a{color:#d3e2ee;text-decoration:none;padding:6px 12px}
  header nav a:hover{background:rgba(255,255,255,.1)}
  header nav a[aria-current]{background:var(--court);color:#fff}
  header .acts{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  header .count{color:#d3e2ee;font-size:14px}
  header .ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
  header .ghost:hover{background:rgba(255,255,255,.1)}
  header .primary{background:var(--court);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
  header .primary:hover{background:#4d79a3}
  /* Speichern: hervorgehoben in Gold (Akzentfarbe der Präsentation) mit 3D-Kante, gedrückt sinkt er ein */
  header .save{position:relative;padding:8px 18px;border-radius:7px;font-weight:700;letter-spacing:.01em;color:#3b2708;
    background:linear-gradient(#f6d58f,#e2a94f);border:1px solid #f9e2ad;text-shadow:0 1px 0 rgba(255,255,255,.45);
    box-shadow:0 4px 0 #a8742f,0 7px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.6);
    transform:translateY(-2px);transition:transform .08s,box-shadow .08s,filter .15s}
  header .save:hover{background:linear-gradient(#f9dfa3,#e8b35c);filter:brightness(1.03)}
  header .save:active{transform:translateY(2px);box-shadow:0 0 0 #a8742f,0 2px 5px rgba(0,0,0,.3),inset 0 2px 4px rgba(120,80,20,.35)}
  header .save:focus-visible{outline:3px solid #fff;outline-offset:3px}
  /* Excel-Export: grün (Excel-Farbe), gleiche 3D-Form wie Speichern */
  header .excel{display:inline-flex;align-items:center;padding:8px 16px;border-radius:7px;font-weight:700;font-size:15px;color:#fff;text-decoration:none;
    background:linear-gradient(#2f9e62,#1d7044);border:1px solid #5cc28a;text-shadow:0 1px 0 rgba(0,0,0,.3);
    box-shadow:0 4px 0 #0f4a2b,0 7px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35);
    transform:translateY(-2px);transition:transform .08s,box-shadow .08s,filter .15s}
  header .excel:hover{filter:brightness(1.1)}
  header .excel:active{transform:translateY(2px);box-shadow:0 0 0 #0f4a2b,0 2px 5px rgba(0,0,0,.3),inset 0 2px 4px rgba(0,0,0,.3)}
  header .excel:focus-visible{outline:3px solid #fff;outline-offset:3px}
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
  .del{background:none;color:var(--red);padding:2px 10px;font-size:30px;font-weight:800;line-height:1}
  .del:hover{color:#a3101e}
  .lock.used{font-size:13px;color:var(--muted);font-style:italic;white-space:nowrap;cursor:help}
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
  .list li small.ds{font-family:inherit;font-size:13px;max-width:60%;overflow:hidden;text-overflow:ellipsis}
  .list li mark{background:none;color:var(--court);font-weight:700}
  .list .none{color:var(--muted);cursor:default}
  @media(max-width:720px){
    header{padding:8px 10px;gap:6px}
    header h1{font-size:18px;flex-basis:100%}
    header nav{flex:1 1 100%;overflow-x:auto;gap:4px;scrollbar-width:none}
    header nav a{flex:none;padding:8px 12px;white-space:nowrap}
    /* Filter, Werkzeuge und Speichern umbrechen bei Bedarf in eine zweite Zeile statt über den Rand zu ragen */
    header .acts{flex:1 1 100%;flex-wrap:wrap;gap:8px;padding:2px 0 6px}   /* Platz für die 3D-Kante des Speichern-Knopfs */
    header .acts>*{min-width:0}
    header .acts .filter{flex:1 1 140px}
    header .acts button{flex:1 1 auto;min-width:0;min-height:40px;padding:6px 10px;line-height:1.2}
    header .count{display:none}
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
    /* schmal: Beschreibung bzw. ID als zweite Zeile unter dem Namen, damit der Name ganz lesbar bleibt */
    .list li{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;row-gap:1px}
    .list li small,.list li small.ds{grid-column:2;max-width:none;overflow:hidden;text-overflow:ellipsis}
    .list li .nm{white-space:normal;line-height:1.3}
    .list .none{display:block}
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
