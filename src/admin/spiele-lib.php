<?php
/* ==========================================================================
   GEMEINSAME FUNKTIONEN FÜR SPIELE (admin/spiele.php und admin/quick.php)
   Gruppen mit Modus, Mitgliedern und Zählweise, ein Spiel aus spiele.js lesen,
   spiele.js schreiben (nach Gruppen geordnet, mit Zwischenüberschriften).
   ========================================================================== */

/* Gruppen aus gruppen.js: id -> [id, typ, modus, gemischt, name, anzeige, mitglieder, punkte, zaehlweise] */
function spiele_gruppen(array $gruppenRoh, array $spieleRoh = []): array {
    $TYPNAME = ['gruppe' => 'Gruppe', 'achtelfinale' => 'Achtelfinale', 'viertelfinale' => 'Viertelfinale',
                'halbfinale' => 'Halbfinale', 'platz3' => 'Spiel um Platz 3', 'finale' => 'Finale'];
    // Zählweisen aus turnier.js: eine Seite muss mindestens deren Punktzahl erreichen
    $ZW = zaehlweisen_lesen();
    $ZW_STD = zaehlweise_standard($ZW);
    $GR = [];
    foreach ($gruppenRoh as $g) {
        if (!is_array($g) || !isset($g['id'])) continue;
        $modus = preg_match('/^(d|p)/i', (string)($g['modus'] ?? '')) || isset($g['paare']) ? 'doppel' : 'einzel';
        $typ = (string)($g['typ'] ?? 'gruppe');
        $anzeige = $g['anzeige'] ?? '';
        $GR[(string)$g['id']] = [
            'id' => (string)$g['id'], 'typ' => $typ, 'modus' => $modus, 'gemischt' => !empty($g['gemischt']),
            'name' => ($TYPNAME[$typ] ?? $typ) . ($typ === 'gruppe' ? ' ' . $g['id'] : ' (' . $g['id'] . ')'),
            'anzeige' => trim((string)(is_array($anzeige) ? ($anzeige['de'] ?? reset($anzeige)) : $anzeige)),
            'mitglieder' => array_values(array_map('strval', (array)($g['paare'] ?? $g['spieler'] ?? []))),
            'punkte' => $ZW[(string)($g['zaehlweise'] ?? '')]['punkte'] ?? $ZW[$ZW_STD]['punkte'] ?? 0,
            'zaehlweise' => $ZW[(string)($g['zaehlweise'] ?? '')]['anzeige'] ?? $ZW[$ZW_STD]['anzeige'] ?? '',
        ];
    }
    $vorgaenger = [];
    foreach ($gruppenRoh as $g) {
        if (!is_array($g) || !isset($g['id'])) continue;
        foreach ((array)($g['weiterNach'] ?? []) as $ziel) {
            $gid = trim((string)($ziel['gruppe'] ?? ''));
            if ($gid !== '' && isset($GR[$gid])) $vorgaenger[$gid][(string)$g['id']] = true;
        }
    }
    $koTeilnehmer = [];
    foreach ($spieleRoh as $spiel) {
        if (!is_array($spiel) || !isset($GR[$spiel['gruppe'] ?? '']) || $GR[$spiel['gruppe']]['typ'] === 'gruppe') continue;
        foreach (['a', 'b'] as $seite) {
            $id = $spiel[$seite] ?? null;
            if (is_string($id) && $id !== '') $koTeilnehmer[(string)$spiel['gruppe']][$id] = true;
        }
    }
    foreach ($GR as $gid => &$g) {
        if ($g['typ'] === 'gruppe') continue;
        $mitglieder = [];
        foreach (array_keys($vorgaenger[$gid] ?? []) as $quelle) {
            if (($GR[$quelle]['modus'] ?? '') !== $GR[$gid]['modus']) continue;
            $mitglieder = array_merge(
                $mitglieder,
                $GR[$quelle]['typ'] === 'gruppe'
                    ? $GR[$quelle]['mitglieder']
                    : array_keys($koTeilnehmer[$quelle] ?? [])
            );
        }
        $g['mitglieder'] = array_values(array_unique($mitglieder));
    }
    unset($g);
    return $GR;
}

/* Ein Spiel aus spiele.js in die Form der Seite bringen */
function spiel_lesen($x): ?array {
    if (!is_array($x)) return null;
    $seite = fn($v) => is_string($v) ? $v : (is_array($v) ? implode('+', $v) : '');
    $p = $x['punkte'] ?? null;
    return [
        'gruppe' => (string)($x['gruppe'] ?? ''), 'court' => isset($x['court']) && $x['court'] !== null ? (string)$x['court'] : '',
        'spielDatum' => isset($x['spielDatum']) && is_string($x['spielDatum']) ? $x['spielDatum'] : '',
        'zeit' => isset($x['zeit']) && is_string($x['zeit']) ? $x['zeit'] : '',
        'a' => $seite($x['a'] ?? null), 'b' => $seite($x['b'] ?? null),
        'pa' => is_array($p) && isset($p[0]) ? (int)$p[0] : 0, 'pb' => is_array($p) && isset($p[1]) ? (int)$p[1] : 0,
        'fix' => !empty($x['punktefix']),
    ];
}

function spiele_schreiben(string $datei, string $kopf, array $liste, array $GR): bool {
    // nach der Reihenfolge der Gruppen in gruppen.js ordnen (innerhalb einer Gruppe bleibt die Reihenfolge)
    $rang = array_flip(array_keys($GR));
    $idx = array_keys($liste);
    usort($idx, fn($i, $j) => [$rang[$liste[$i]['gruppe']], $i] <=> [$rang[$liste[$j]['gruppe']], $j]);
    $zeilen = []; $modus = null; $gruppe = null;
    foreach ($idx as $i) {
        $x = $liste[$i]; $g = $GR[$x['gruppe']];
        if ($g['modus'] !== $modus) {
            $modus = $g['modus'];
            $zeilen[] = ['k' => ($zeilen ? "\n" : '') . '  /* ================= ' . ($modus === 'doppel' ? 'PAARE' : 'EINZEL') . ' ================= */'];
        }
        if ($x['gruppe'] !== $gruppe) {
            $gruppe = $x['gruppe'];
            $zeilen[] = ['k' => "\n  /* ---------- " . $g['name'] . ' ---------- */'];
        }
        $t = ['gruppe: ' . js_str($x['gruppe']), 'modus: ' . js_str($g['modus'])];
        if ($x['court'] !== '') $t[] = 'court: ' . js_str($x['court']);
        if ($x['spielDatum'] !== '') $t[] = 'spielDatum: ' . js_str($x['spielDatum']);
        if ($x['zeit'] !== '') $t[] = 'zeit: ' . js_str($x['zeit']);
        $t[] = 'a: ' . ($x['a'] !== '' ? js_str($x['a']) : 'null');
        $t[] = 'b: ' . ($x['b'] !== '' ? js_str($x['b']) : 'null');
        $t[] = 'punkte: [' . $x['pa'] . ', ' . $x['pb'] . ']';
        if (!empty($x['fix'])) $t[] = 'punktefix: true';   // Punkte auf meinspiel.php nicht änderbar
        $zeilen[] = ['s' => '  { ' . implode(', ', $t) . ' }'];
    }
    $letztes = null;
    foreach ($zeilen as $i => $z) if (isset($z['s'])) $letztes = $i;
    $text = '';
    foreach ($zeilen as $i => $z) $text .= isset($z['s']) ? $z['s'] . ($i === $letztes ? '' : ',') . "\n" : $z['k'] . "\n";
    $inhalt = ($kopf !== '' ? $kopf : "/* SPIELE (erzeugt von spiele.php) */\n") . "window.SPIELE = [\n" . $text . "];\n";
    return datei_schreiben($datei, $inhalt);
}

/* Rang je Seite in den Gruppen (typ "gruppe") wie in der Präsentation (praesentation.js, standings):
   Sieg 2 Punkte, bei Gleichstand direkter Vergleich, Punktdifferenz, erzielte Punkte, Name;
   rangliste in gruppen.js (punkte, rang) geht vor.
   Liefert gruppe -> [seite -> rang], nur für Seiten mit beendetem Spiel oder manuellem Rang. */
function gruppen_raenge(array $gruppenRoh, array $GR, array $liste, array $SP, array $PA): array {
    $tabelle = gruppen_tabellen($gruppenRoh, $GR, $liste, $SP, $PA);
    $raenge = [];
    foreach ($tabelle as $gid => $rows) foreach ($rows as $r) {
        if ($r['gp'] > 0 || $r['manual'] !== null) $raenge[$gid][$r['k']] = $r['rank'];
    }
    return $raenge;
}

/* Vollständige Gruppentabelle in derselben Reihenfolge und mit denselben Werten wie die Präsentation. */
function gruppen_tabellen(array $gruppenRoh, array $GR, array $liste, array $SP, array $PA): array {
    $roh = [];
    foreach ($gruppenRoh as $g) if (is_array($g) && isset($g['id'])) $roh[(string)$g['id']] = $g;
    $tabellen = [];
    foreach ($GR as $gid => $g) {
        if ($g['typ'] !== 'gruppe') continue;
        $spiele = array_values(array_filter($liste, fn($x) => $x['gruppe'] === $gid && $x['a'] !== '' && $x['b'] !== ''));
        $fertig = array_values(array_filter($spiele, fn($x) => $x['pa'] > 0 || $x['pb'] > 0));
        $z = [];
        $zeile = function (string $k) use (&$z) { if (!isset($z[$k])) $z[$k] = ['k' => $k, 'gp' => 0, 'w' => 0, 'l' => 0, 'pts' => 0, 'diff' => 0, 'scored' => 0, 'direct' => 0, 'manual' => null]; };
        foreach ($g['mitglieder'] as $m) $zeile($m);
        foreach ($spiele as $x) { $zeile($x['a']); $zeile($x['b']); }
        foreach ($fertig as $x) {
            foreach ([[$x['a'], $x['pa'], $x['pb']], [$x['b'], $x['pb'], $x['pa']]] as [$k, $eigen, $gegner]) {
                $z[$k]['gp']++; $z[$k]['scored'] += $eigen; $z[$k]['diff'] += $eigen - $gegner;
                if ($eigen > $gegner) { $z[$k]['w']++; $z[$k]['pts'] += 2; }
                elseif ($eigen < $gegner) $z[$k]['l']++;
            }
        }
        // manuelle Korrekturen: [{ id, punkte, rang }] oder { id: { punkte, rang } }
        $rl = $roh[$gid]['rangliste'] ?? [];
        $over = [];
        if (is_array($rl)) foreach ($rl as $key => $v) if (is_array($v)) $over[(string)($v['id'] ?? $key)] = $v;
        foreach ($z as $k => &$r) {
            $o = $over[$k] ?? [];
            if (isset($o['punkte']) && is_numeric($o['punkte'])) $r['pts'] = (float)$o['punkte'];
            if (isset($o['rang']) && is_numeric($o['rang'])) $r['manual'] = (int)$o['rang'];
        }
        unset($r);
        foreach ($z as $k => &$r) {
            foreach ($fertig as $x) {
                if ($x['a'] === $k && $z[$x['b']]['pts'] == $r['pts']) $r['direct'] += $x['pa'] > $x['pb'] ? 2 : 0;
                elseif ($x['b'] === $k && $z[$x['a']]['pts'] == $r['pts']) $r['direct'] += $x['pb'] > $x['pa'] ? 2 : 0;
            }
        }
        unset($r);
        $name = fn($k) => seite_name($g['modus'], $k, $SP, $PA);
        $rows = array_values($z);
        usort($rows, fn($p, $q) => [$q['pts'], $q['direct'], $q['diff'], $q['scored']] <=> [$p['pts'], $p['direct'], $p['diff'], $p['scored']]
                                   ?: strnatcasecmp($name($p['k']), $name($q['k'])));
        foreach ($rows as $i => &$r) $r['auto'] = $i + 1;
        unset($r);
        usort($rows, fn($p, $q) => [$p['manual'] ?? $p['auto'], $p['auto']] <=> [$q['manual'] ?? $q['auto'], $q['auto']]);
        foreach ($rows as $i => &$r) {
            $r['rank'] = $r['manual'] ?? $i + 1;
            $r['name'] = $name($r['k']);
        }
        unset($r);
        $tabellen[$gid] = $rows;
    }
    return $tabellen;
}

/* Anzeigename einer Seite: Paar "Name & Name" oder Spieler, sonst die ID */
function seite_name(string $modus, string $id, array $SP, array $PA): string {
    if ($modus === 'doppel') return isset($PA[$id]) ? implode(' & ', array_map(fn($s) => $SP[$s]['name'] ?? $s, (array)$PA[$id]['spieler'])) : $id;
    return $SP[$id]['name'] ?? $id;
}
