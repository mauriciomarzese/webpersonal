<?php
// Leads del formulario de calificación /diagnostico/ (POST /api/diagnostico).
require __DIR__ . '/_lib.php';
solo_post();

$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) json_out(['ok' => false], 400);
if (limpiar($d['web'] ?? '', 200) !== '') json_out(['ok' => true]); // trampa para robots

$califica = ($d['resultado'] ?? '') === 'Califica';
$nombre = limpiar($d['nombre'] ?? '', 80);
$tel = limpiar($d['tel'] ?? '', 30);
if ($califica && (mb_strlen($nombre) < 2 || strlen(preg_replace('/\D/', '', $tel)) < 8)) json_out(['ok' => false], 400);

$props = [
    'Nombre'    => ['title' => [['text' => ['content' => $nombre !== '' ? $nombre : 'Sin datos']]]],
    'Resultado' => ['select' => ['name' => $califica ? 'Califica' : 'No califica']],
    'Rubro'     => ['rich_text' => [['text' => ['content' => limpiar($d['rubro'] ?? '', 200)]]]],
    'Origen'    => ['rich_text' => [['text' => ['content' => limpiar($d['origen'] ?? '', 200)]]]],
    'Fecha'     => ['date' => ['start' => gmdate('c')]],
];
if ($tel !== '') $props['WhatsApp'] = ['phone_number' => $tel];

$opciones = [
    'Ubicación'            => ['ubicacion', ['Catamarca', 'Otra provincia']],
    'Ganancia por venta'   => ['ganancia', ['Menos de $50.000', 'Entre $50.000 y $175.000', 'Más de $175.000']],
    'Presupuesto $700.000' => ['presupuesto', ['Sí', 'No']],
    'Aparece en videos'    => ['camara', ['Sí', 'No']],
    'Atención WhatsApp'    => ['atencion', ['Sí', 'No']],
];
foreach ($opciones as $col => [$campo, $lista]) {
    $v = $d[$campo] ?? null;
    if (is_string($v) && in_array($v, $lista, true)) $props[$col] = ['select' => ['name' => $v]];
}

$db = cfg()['leads_db'] ?? '9b181d3231d74518b6aa3240ae8e2d95';
[$ok] = notion_crear($db, $props);
if (!$ok) json_out(['ok' => false], 502);
json_out(['ok' => true]);
