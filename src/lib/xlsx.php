<?php
/* ==========================================================================
   XLSX-DATEI OHNE FREMDBIBLIOTHEK
   Schreibt eine Excel-Datei (Office Open XML) mit mehreren Tabellenblättern,
   Formaten, verbundenen Zellen und einklappbaren Zeilengruppen.
   Braucht keine PHP-Erweiterung "zip": das ZIP-Archiv entsteht hier selbst,
   komprimiert mit gzdeflate (zlib), ohne zlib unkomprimiert.

   xlsx_erzeugen([$blatt, …]) liefert den Dateiinhalt als String.

   Blatt:
     name        Name des Tabellenblatts (höchstens 31 Zeichen)
     farbe       Farbe des Reiters, z. B. '3D6488'
     spalten     [['breite' => 12, 'stil' => 'mitte'], …]  Stil gilt für alle nicht verbundenen Zeilen
     zeilen      Liste von Zeilen (siehe unten)
     fix         so viele Zeilen oben bleiben beim Scrollen stehen
     fixSpalten  so viele Spalten links bleiben stehen
     druckkopf   Zeilen 1 bis n werden auf jeder gedruckten Seite wiederholt
     quer        true = Querformat beim Drucken
   Zeile:
     ['z' => [Zelle, …], 's' => Stil, 'merge' => true (über alle Spalten), 'ebene' => 1, 'hoehe' => 22]
     Eine leere Zeile: ['z' => []]
   Zelle:
     Wert (Text, int/float als Zahl, null = leer) oder ['v' => Wert, 's' => Stil, 'span' => Spalten]
   Stil:
     Name aus XLSX_STILE, Liste von Namen oder Array mit den Schlüsseln
     b, i, sz, farbe (Schrift), fill (Hintergrund), rahmen (Farbe aller Kanten),
     oben (Farbe der oberen Kante, kräftig), h (left|center|right), v (top|center|bottom),
     wrap, einzug, fmt (Zahlenformat, z. B. '0%').
     Zeilen-, Spalten- und Zellstil werden in dieser Reihenfolge zusammengesetzt.
   ========================================================================== */

const XLSX_STILE = [
    'titel'     => ['b' => true, 'sz' => 18, 'farbe' => '1F3D5A', 'v' => 'center'],
    'untertitel'=> ['sz' => 11, 'farbe' => '5F7689', 'i' => true],
    'abschnitt' => ['b' => true, 'sz' => 13, 'farbe' => '1F3D5A', 'v' => 'bottom'],
    'kopf'      => ['b' => true, 'farbe' => 'FFFFFF', 'fill' => '1F3D5A', 'rahmen' => '1F3D5A', 'v' => 'center', 'wrap' => true],
    'gruppe'    => ['b' => true, 'sz' => 12, 'farbe' => '1F3D5A', 'fill' => 'DCE8F2', 'rahmen' => 'B9CCDC', 'oben' => '3D6488', 'v' => 'center'],
    'daten'     => ['rahmen' => 'D9E3EA', 'v' => 'top', 'wrap' => true],
    'summe'     => ['b' => true, 'fill' => 'F1F5F9', 'rahmen' => 'B9CCDC', 'v' => 'top', 'wrap' => true],
    'label'     => ['farbe' => '5F7689', 'rahmen' => 'D9E3EA', 'v' => 'center'],
    'wert'      => ['b' => true, 'sz' => 12, 'farbe' => '16293B', 'rahmen' => 'D9E3EA', 'v' => 'center', 'wrap' => true],
    'hinweis'   => ['i' => true, 'farbe' => '5F7689', 'wrap' => true, 'v' => 'top'],
    'mitte'     => ['h' => 'center'],
    'rechts'    => ['h' => 'right'],
    'fett'      => ['b' => true],
    'klein'     => ['sz' => 9, 'farbe' => '5F7689'],
    'grau'      => ['farbe' => '8A9DAD'],
    'ok'        => ['farbe' => '1E7B47', 'b' => true],
    'offen'     => ['farbe' => 'A15C00'],
    'warnung'   => ['fill' => 'FFF1D6', 'farbe' => '8A4B00'],
    'fehler'    => ['fill' => 'FDE2E4', 'farbe' => 'B3261E', 'b' => true],
    'sieger'    => ['fill' => 'E3F4EA', 'b' => true],
    'gold'      => ['fill' => 'F8E3B5'],
    'prozent'   => ['fmt' => '0%', 'h' => 'center'],
];

function xlsx_esc(string $s): string {
    // In XML verbotene Steuerzeichen entfernen, dann maskieren
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $s) ?? '';
    return htmlspecialchars($s, ENT_QUOTES | ENT_XML1, 'UTF-8');
}

/* Spaltenbuchstaben: 0 -> A, 25 -> Z, 26 -> AA */
function xlsx_spalte(int $i): string {
    $s = '';
    for ($i++; $i > 0; $i = intdiv($i - 1, 26)) $s = chr(65 + ($i - 1) % 26) . $s;
    return $s;
}

/* Blattname: höchstens 31 Zeichen, ohne : \ / ? * [ ] */
function xlsx_blattname(string $name, array &$belegt): string {
    $n = mb_substr(trim(preg_replace('/[:\\\\\/?*\[\]]/', ' ', $name)) ?: 'Tabelle', 0, 31);
    $basis = $n;
    for ($k = 2; in_array(mb_strtolower($n), $belegt, true); $k++) $n = mb_substr($basis, 0, 28) . ' ' . $k;
    $belegt[] = mb_strtolower($n);
    return $n;
}

/* Stil (Name, Namensliste oder Array) als Array */
function xlsx_stil($s): array {
    if ($s === null || $s === '' || $s === []) return [];
    if (is_string($s)) return XLSX_STILE[$s] ?? [];
    if (array_is_list($s)) { $out = []; foreach ($s as $t) $out = array_merge($out, xlsx_stil($t)); return $out; }
    return $s;
}

/* Sammelt Schriften, Füllungen, Rahmen und Zellformate; gibt Formatnummern (s="…") aus */
final class XlsxStile {
    private array $fonts = ['<font><sz val="11"/><name val="Calibri"/></font>' => 0];
    private array $fills = ['<fill><patternFill patternType="none"/></fill>' => 0, '<fill><patternFill patternType="gray125"/></fill>' => 1];
    private array $borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>' => 0];
    private array $fmts = [];
    private array $xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' => 0];

    private static function nr(array &$liste, string $xml): int {
        if (!isset($liste[$xml])) $liste[$xml] = count($liste);
        return $liste[$xml];
    }

    public function index(array $st): int {
        if (!$st) return 0;
        $font = '<font>' . (!empty($st['b']) ? '<b/>' : '') . (!empty($st['i']) ? '<i/>' : '')
              . '<sz val="' . (float)($st['sz'] ?? 11) . '"/>'
              . (isset($st['farbe']) ? '<color rgb="FF' . $st['farbe'] . '"/>' : '') . '<name val="Calibri"/></font>';
        $fill = isset($st['fill'])
            ? '<fill><patternFill patternType="solid"><fgColor rgb="FF' . $st['fill'] . '"/><bgColor indexed="64"/></patternFill></fill>'
            : '<fill><patternFill patternType="none"/></fill>';
        $r = $st['rahmen'] ?? null;
        $kante = fn($n, $farbe, $art = 'thin') => $farbe ? "<$n style=\"$art\"><color rgb=\"FF$farbe\"/></$n>" : "<$n/>";
        $border = '<border>' . $kante('left', $r) . $kante('right', $r)
                . (isset($st['oben']) ? $kante('top', $st['oben'], 'medium') : $kante('top', $r))
                . $kante('bottom', $r) . '<diagonal/></border>';
        $fmt = 0;
        if (isset($st['fmt'])) {
            $fmt = ['0' => 1, '0.00' => 2, '0%' => 9][$st['fmt']] ?? null;
            if ($fmt === null) $fmt = 164 + self::nr($this->fmts, $st['fmt']);
        }
        $ausr = '';
        foreach (['h' => 'horizontal', 'v' => 'vertical'] as $k => $a) if (isset($st[$k])) $ausr .= " $a=\"{$st[$k]}\"";
        if (!empty($st['wrap'])) $ausr .= ' wrapText="1"';
        if (!empty($st['einzug'])) $ausr .= ' indent="' . (int)$st['einzug'] . '"';
        $xf = '<xf numFmtId="' . $fmt . '" fontId="' . self::nr($this->fonts, $font) . '" fillId="' . self::nr($this->fills, $fill)
            . '" borderId="' . self::nr($this->borders, $border) . '" xfId="0" applyFont="1" applyFill="1" applyBorder="1"'
            . ($fmt ? ' applyNumberFormat="1"' : '') . ($ausr ? ' applyAlignment="1"><alignment' . $ausr . '/></xf>' : '/>');
        return self::nr($this->xfs, $xf);
    }

    public function xml(): string {
        $fmts = '';
        foreach ($this->fmts as $code => $i) $fmts .= '<numFmt numFmtId="' . (164 + $i) . '" formatCode="' . xlsx_esc($code) . '"/>';
        $teil = fn($tag, $liste) => "<$tag count=\"" . count($liste) . '">' . implode('', array_keys($liste)) . "</$tag>";
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . ($fmts ? '<numFmts count="' . count($this->fmts) . '">' . $fmts . '</numFmts>' : '')
            . $teil('fonts', $this->fonts) . $teil('fills', $this->fills) . $teil('borders', $this->borders)
            . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            . $teil('cellXfs', $this->xfs)
            . '<cellStyles count="1"><cellStyle name="Standard" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    }
}

function xlsx_blatt(array $b, XlsxStile $stile): string {
    $spalten = array_values($b['spalten'] ?? []);
    $nSp = max(count($spalten), 1);
    $zeilen = array_values($b['zeilen'] ?? []);
    $fix = (int)($b['fix'] ?? 0);
    $fixSp = (int)($b['fixSpalten'] ?? 0);
    $gliederung = false;
    foreach ($zeilen as $z) if (!empty($z['ebene'])) { $gliederung = true; break; }

    $daten = '';
    $merges = [];
    foreach ($zeilen as $k => $z) {
        $r = $k + 1;
        $zs = xlsx_stil($z['s'] ?? null);
        $zellen = array_values($z['z'] ?? []);
        $attr = ' r="' . $r . '"';
        if (!empty($z['hoehe'])) $attr .= ' ht="' . (float)$z['hoehe'] . '" customHeight="1"';
        if (!empty($z['ebene'])) $attr .= ' outlineLevel="' . (int)$z['ebene'] . '"';
        $out = '';
        if (!empty($z['merge'])) {
            // Eine Zelle über die ganze Breite, die übrigen Zellen tragen nur den Stil (Rahmen, Hintergrund)
            $c = $zellen[0] ?? null;
            $st = $stile->index(array_merge($zs, is_array($c) && !array_is_list($c) ? xlsx_stil($c['s'] ?? null) : []));
            $out .= xlsx_zelle('A' . $r, is_array($c) && !array_is_list($c) ? ($c['v'] ?? null) : $c, $st);
            for ($i = 1; $i < $nSp; $i++) $out .= '<c r="' . xlsx_spalte($i) . $r . '" s="' . $st . '"/>';
            if ($nSp > 1) $merges[] = 'A' . $r . ':' . xlsx_spalte($nSp - 1) . $r;
        } elseif ($zellen) {
            $sp = 0;
            foreach ($zellen as $c) {
                $istSpec = is_array($c) && !array_is_list($c);
                $v = $istSpec ? ($c['v'] ?? null) : $c;
                $span = $istSpec ? max(1, (int)($c['span'] ?? 1)) : 1;
                $st = $stile->index(array_merge($zs, xlsx_stil($spalten[$sp]['stil'] ?? null), $istSpec ? xlsx_stil($c['s'] ?? null) : []));
                $out .= xlsx_zelle(xlsx_spalte($sp) . $r, $v, $st);
                for ($i = 1; $i < $span; $i++) $out .= '<c r="' . xlsx_spalte($sp + $i) . $r . '" s="' . $st . '"/>';
                if ($span > 1) $merges[] = xlsx_spalte($sp) . $r . ':' . xlsx_spalte($sp + $span - 1) . $r;
                $sp += $span;
            }
        }
        $daten .= '<row' . $attr . ($out === '' ? '/>' : '>' . $out . '</row>');
    }

    $xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
         . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
         . '<sheetPr>' . (isset($b['farbe']) ? '<tabColor rgb="FF' . $b['farbe'] . '"/>' : '')
         // Gruppenzeile steht über den eingeklappten Zeilen
         . '<outlinePr summaryBelow="0"/><pageSetUpPr fitToPage="1"/></sheetPr>'
         . '<sheetViews><sheetView workbookViewId="0" zoomScale="100">';
    if ($fix || $fixSp) {
        $tl = xlsx_spalte($fixSp) . ($fix + 1);
        $pane = $fix && $fixSp ? 'bottomRight' : ($fix ? 'bottomLeft' : 'topRight');
        $xml .= '<pane' . ($fixSp ? ' xSplit="' . $fixSp . '"' : '') . ($fix ? ' ySplit="' . $fix . '"' : '')
              . ' topLeftCell="' . $tl . '" activePane="' . $pane . '" state="frozen"/><selection pane="' . $pane . '" activeCell="' . $tl . '" sqref="' . $tl . '"/>';
    }
    $xml .= '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"' . ($gliederung ? ' outlineLevelRow="1"' : '') . '/>';
    if ($spalten) {
        $xml .= '<cols>';
        foreach ($spalten as $i => $s) $xml .= '<col min="' . ($i + 1) . '" max="' . ($i + 1) . '" width="' . (float)($s['breite'] ?? 12) . '" customWidth="1"/>';
        $xml .= '</cols>';
    }
    $xml .= '<sheetData>' . $daten . '</sheetData>';
    if ($merges) $xml .= '<mergeCells count="' . count($merges) . '"><mergeCell ref="' . implode('"/><mergeCell ref="', $merges) . '"/></mergeCells>';
    return $xml . '<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
        . '<pageSetup paperSize="9" orientation="' . (!empty($b['quer']) ? 'landscape' : 'portrait') . '" fitToWidth="1" fitToHeight="0"/>'
        . '<headerFooter><oddFooter>&amp;L&amp;A&amp;RSeite &amp;P von &amp;N</oddFooter></headerFooter></worksheet>';
}

function xlsx_zelle(string $ref, $v, int $st): string {
    $s = $st ? ' s="' . $st . '"' : '';
    if ($v === null || $v === '') return '<c r="' . $ref . '"' . $s . '/>';
    if (is_int($v) || is_float($v)) return '<c r="' . $ref . '"' . $s . '><v>' . $v . '</v></c>';
    if (is_bool($v)) $v = $v ? 'ja' : '';
    return '<c r="' . $ref . '"' . $s . ' t="inlineStr"><is><t xml:space="preserve">' . xlsx_esc((string)$v) . '</t></is></c>';
}

function xlsx_erzeugen(array $blaetter, string $titel = ''): string {
    $belegt = [];
    $stile = new XlsxStile();
    $blattDateien = [];
    $wbBlaetter = $wbRels = $ctBlaetter = $namen = '';
    foreach (array_values($blaetter) as $i => $b) {
        $n = $i + 1;
        $name = xlsx_blattname((string)($b['name'] ?? 'Tabelle ' . $n), $belegt);
        $blattDateien["xl/worksheets/sheet$n.xml"] = xlsx_blatt($b, $stile);
        $wbBlaetter .= '<sheet name="' . xlsx_esc($name) . '" sheetId="' . $n . '" r:id="rId' . $n . '"/>';
        $wbRels .= '<Relationship Id="rId' . $n . '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' . $n . '.xml"/>';
        $ctBlaetter .= '<Override PartName="/xl/worksheets/sheet' . $n . '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
        if (!empty($b['druckkopf'])) {
            $namen .= '<definedName name="_xlnm.Print_Titles" localSheetId="' . $i . '">\'' . xlsx_esc(str_replace("'", "''", $name)) . '\'!$1:$' . (int)$b['druckkopf'] . '</definedName>';
        }
    }
    $nStil = count($blaetter) + 1;
    $kopf = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    $dateien = [
        '[Content_Types].xml' => $kopf . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            . '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
            . $ctBlaetter . '</Types>',
        '_rels/.rels' => $kopf . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            . '</Relationships>',
        'docProps/core.xml' => $kopf . '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
            . '<dc:title>' . xlsx_esc($titel !== '' ? $titel : 'Pickleball Turnier') . '</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">' . gmdate('Y-m-d\TH:i:s\Z') . '</dcterms:created></cp:coreProperties>',
        'xl/workbook.xml' => $kopf . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets>' . $wbBlaetter . '</sheets>' . ($namen ? '<definedNames>' . $namen . '</definedNames>' : '') . '</workbook>',
        'xl/_rels/workbook.xml.rels' => $kopf . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' . $wbRels
            . '<Relationship Id="rId' . $nStil . '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    ] + $blattDateien;
    // Formate erst nach allen Blättern bekannt
    $dateien['xl/styles.xml'] = $stile->xml();
    return xlsx_zip($dateien);
}

/* ZIP-Archiv aus [Pfad => Inhalt] */
function xlsx_zip(array $dateien): string {
    $daten = $verzeichnis = '';
    $t = getdate();
    $dosZeit = ($t['hours'] << 11) | ($t['minutes'] << 5) | intdiv($t['seconds'], 2);
    $dosDatum = (max($t['year'] - 1980, 0) << 9) | ($t['mon'] << 5) | $t['mday'];
    $packen = function_exists('gzdeflate');
    foreach ($dateien as $pfad => $inhalt) {
        $crc = crc32($inhalt);
        $roh = strlen($inhalt);
        $z = $packen ? gzdeflate($inhalt, 6) : $inhalt;
        $methode = $packen ? 8 : 0;
        // Bit 11 (0x0800): Dateinamen in UTF-8
        $kopf = pack('vvvvvVVVvv', 20, 0x0800, $methode, $dosZeit, $dosDatum, $crc, strlen($z), $roh, strlen($pfad), 0);
        $offset = strlen($daten);
        $daten .= "PK\x03\x04" . $kopf . $pfad . $z;
        $verzeichnis .= "PK\x01\x02" . pack('vvvvvvVVVvvvvvVV', 20, 20, 0x0800, $methode, $dosZeit, $dosDatum, $crc, strlen($z), $roh, strlen($pfad), 0, 0, 0, 0, 0, $offset) . $pfad;
    }
    return $daten . $verzeichnis . "PK\x05\x06" . pack('vvvvVVv', 0, 0, count($dateien), count($dateien), strlen($verzeichnis), strlen($daten), 0);
}
