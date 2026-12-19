<?php
// Formulario de /contacto/ (POST /api/contacto): guarda la consulta en Notion y manda un aviso por mail.
require __DIR__ . '/_lib.php';
solo_post();

$volver = fn(string $q) => volver_a("/contacto/?$q#formulario");

// Campo trampa para robots: si viene completo, se ignora sin avisar.
if (limpiar($_POST['web'] ?? '', 200) !== '') $volver('ok=1');

// Límites: 5 envíos por hora por IP y 60 por hora en total; y solo desde este mismo sitio.
if (!mismo_origen()) $volver('ok=1');
if (!limitar('c-ip:' . ($_SERVER['REMOTE_ADDR'] ?? ''), 5, 3600) || !limitar('c-total', 60, 3600)) $volver('e=2');
// Verificación de Cloudflare Turnstile (si está configurada).
if (!turnstile_ok()) $volver('e=4');

$servicios = ['Creación de contenido', 'Meta Ads', 'Diseño web', 'Marketing digital integral', 'Consultoría o mentoría', 'No sé todavía'];

$nombre   = limpiar($_POST['nombre'] ?? '', 80);
$correo   = strtolower(limpiar($_POST['correo'] ?? '', 120));
$whatsapp = limpiar($_POST['whatsapp'] ?? '', 30);
$empresa  = limpiar($_POST['empresa'] ?? '', 100);
$servicio = limpiar($_POST['servicio'] ?? '', 60);
$mensaje  = mb_substr(trim(preg_replace('/[\x00-\x09\x0b-\x1f]/', ' ', (string)($_POST['mensaje'] ?? ''))), 0, 1800);

// Robots: un nombre con links (http, www., .com) se ignora sin avisar.
if (preg_match('/https?:|www\.|\.com/i', $nombre)) $volver('ok=1');
// WhatsApp obligatorio: al menos 8 dígitos (número con código de área).
if (strlen(preg_replace('/\D/', '', $whatsapp)) < 8) $volver('e=3');
if (!preg_match('/^[0-9 +()\-]{8,30}$/', $whatsapp)) $volver('e=3');

if (mb_strlen($nombre) < 2 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $correo)
    || mb_strlen($empresa) < 2 || !in_array($servicio, $servicios, true)
    || mb_strlen($mensaje) < 5 || ($_POST['ok'] ?? '') !== '1') $volver('e=1');

$txt = fn(string $s) => ['rich_text' => $s === '' ? [] : [['text' => ['content' => $s]]]];
$props = [
    'Nombre'   => ['title' => [['text' => ['content' => $nombre]]]],
    'Email'    => ['email' => $correo],
    'Empresa'  => $txt($empresa),
    'Servicio' => ['select' => ['name' => $servicio]],
    'Mensaje'  => $txt($mensaje),
    'Fecha'    => ['date' => ['start' => gmdate('c')]],
];
if ($whatsapp !== '') $props['WhatsApp'] = ['phone_number' => $whatsapp];

$db = cfg()['consultas_db'] ?? '433a8671475a8108ad23c131f3d290a4';
[$guardada] = notion_crear($db, $props);

// Aviso por mail (aunque Notion falle, así la consulta no se pierde).
$para = cfg()['aviso_mail'] ?? 'info@marzesemedia.com';
$cuerpo = "Nueva consulta desde marzesemedia.com/contacto/\n\n"
    . "Nombre: $nombre\nEmail: $correo\nWhatsApp: " . ($whatsapp ?: '-') . "\nEmpresa: " . ($empresa ?: '-')
    . "\nServicio: $servicio\n\nMensaje:\n$mensaje\n\n"
    . ($guardada ? 'Quedó guardada en Notion (Consultas web).' : 'ATENCIÓN: no se pudo guardar en Notion.') . "\n";
$enviado = enviar_mail($para, "Consulta web: $nombre ($servicio)", $cuerpo, $correo);

if (!$guardada && !$enviado) $volver('e=2');
$volver('ok=1');
