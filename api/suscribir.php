<?php
// Guarda en Notion los contactos de /recursos/<slug>/ (POST /api/suscribir).
require __DIR__ . '/_lib.php';
solo_post();

$slug = strtolower(preg_replace('/[^a-z0-9-]/', '', strtolower(limpiar($_POST['r'] ?? '', 80))));
$volver = function (int $e) use ($slug) {
    volver_a($slug !== '' ? "/recursos/$slug/?e=$e" : '/recursos/');
};

// Campo trampa para robots: si viene completo, se ignora sin avisar.
if (limpiar($_POST['web'] ?? '', 200) !== '') volver_a("/recursos/gracias/?r=$slug");

// Límites: 5 envíos por hora por IP y 100 por hora en total; y solo desde este mismo sitio.
if (!mismo_origen()) volver_a("/recursos/gracias/?r=$slug");
if (!limitar('ip:' . ($_SERVER['REMOTE_ADDR'] ?? ''), 5, 3600) || !limitar('total', 100, 3600)) $volver(2);
// Verificación de Cloudflare Turnstile (si está configurada).
if (!turnstile_ok()) $volver(3);

$nombre = limpiar($_POST['nombre'] ?? '', 80);
$correo = strtolower(limpiar($_POST['correo'] ?? '', 120));
$titulo = limpiar($_POST['t'] ?? '', 120) ?: $slug;
// Robots: un nombre con links (http, www., .com) se ignora sin avisar.
if (preg_match('/https?:|www\.|\.com/i', $nombre)) volver_a("/recursos/gracias/?r=$slug");
if ($slug === '' || mb_strlen($nombre) < 2 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $correo) || ($_POST['ok'] ?? '') !== '1') $volver(1);

$db = cfg()['contactos_db'] ?? '5047ac4e9e0840188c3e42ace5026d74';
[$ok] = notion_crear($db, [
    'Nombre'  => ['title' => [['text' => ['content' => $nombre]]]],
    'Correo'  => ['email' => $correo],
    'Recurso' => ['rich_text' => [['text' => ['content' => $titulo]]]],
    'Fecha'   => ['date' => ['start' => gmdate('c')]],
]);
if (!$ok) $volver(2);
volver_a("/recursos/gracias/?r=$slug");
