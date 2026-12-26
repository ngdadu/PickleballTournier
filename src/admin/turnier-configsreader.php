<?php
require_once __DIR__ . '/../configs/turnier-configs.php';

function turnier_code(): string {
    $code = trim((string)($_GET['turnier'] ?? ''));
    if ($code === '') $code = AKTUELLES_TURNIER;
    if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $code)) {
        http_response_code(400);
        exit('Ungültiger Turniercode.');
    }
    return $code;
}

function turnier_daten_ordner(): string {
    return __DIR__ . '/../data-' . turnier_code();
}

function turnier_daten_datei(string $datei): string {
    return turnier_daten_ordner() . '/' . $datei;
}

function turnier_query(array $parameter = []): string {
    $code = turnier_code();
    $parameter = array_filter($parameter, static fn($value) => $value !== null && $value !== '');
    if ($code !== AKTUELLES_TURNIER) $parameter = ['turnier' => $code] + $parameter;
    return $parameter ? '?' . http_build_query($parameter) : '';
}

if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    header('Content-Type: application/javascript; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    echo 'window.TURNIER_DEFAULT = ' . json_encode(AKTUELLES_TURNIER) . ';';
}
