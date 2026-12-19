<?php
// Utilidades compartidas de /api. Corre en PHP en Hostinger.
// El token de Notion va en api/config.php (copiá config.sample.php). Ese archivo NO está en el repo.

function cfg(): array {
    static $c = null;
    if ($c === null) {
        $f = __DIR__ . '/config.php';
        $c = is_file($f) ? (require $f) : [];
    }
    return is_array($c) ? $c : [];
}

function limpiar($v, int $max): string {
    $s = preg_replace('/[\x00-\x1f]/', ' ', (string)($v ?? ''));
    return mb_substr(trim($s), 0, $max);
}

function volver_a(string $to): void {
    header('Location: ' . $to, true, 303);
    exit;
}

function json_out(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function solo_post(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        http_response_code(405);
        header('Allow: POST');
        echo 'Method not allowed';
        exit;
    }
}


// Límite de envíos: permite como mucho $max en los últimos $segundos para esa clave.
// Guarda las marcas de tiempo en un archivo temporal; si no puede escribirlo, deja pasar.
function limitar(string $clave, int $max, int $segundos): bool {
    $fp = @fopen(sys_get_temp_dir() . '/mm_rl_' . hash('sha256', $clave), 'c+');
    if (!$fp) return true;
    flock($fp, LOCK_EX);
    $ahora = time();
    $marcas = array_values(array_filter(array_map('intval', explode(',', (string)stream_get_contents($fp))), fn($t) => $t > $ahora - $segundos));
    $ok = count($marcas) < $max;
    if ($ok) $marcas[] = $ahora;
    ftruncate($fp, 0); rewind($fp); fwrite($fp, implode(',', $marcas));
    flock($fp, LOCK_UN); fclose($fp);
    return $ok;
}

// Rechaza envíos que vienen de otro sitio (si el navegador informa el origen).
function mismo_origen(): bool {
    $o = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
    if ($o === '') return true;
    $host = strtolower((string)parse_url($o, PHP_URL_HOST));
    $mio = strtolower(preg_replace('/^www\\./', '', $_SERVER['HTTP_HOST'] ?? ''));
    return $host !== '' && preg_replace('/^www\\./', '', $host) === $mio;
}

// Cloudflare Turnstile: si config.php tiene 'turnstile_secret', exige el token del widget.
// Sin clave secreta no verifica (así el sitio sigue andando mientras se configura).
function turnstile_ok(): bool {
    $secret = cfg()['turnstile_secret'] ?? '';
    if ($secret === '') return true;
    $token = (string)($_POST['cf-turnstile-response'] ?? '');
    if ($token === '' || strlen($token) > 2048) return false;
    $ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_POSTFIELDS => http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '']),
    ]);
    $body = curl_exec($ch);
    curl_close($ch);
    $r = json_decode((string)$body, true);
    if (!is_array($r)) { error_log('Turnstile: sin respuesta'); return false; }
    return !empty($r['success']);
}

// Crea una página en una base de Notion. Devuelve [ok, status].
function notion_crear(string $db, array $properties): array {
    $c = cfg();
    $token = $c['notion_token'] ?? '';
    if ($token === '') { error_log('Falta notion_token en api/config.php'); return [false, 500]; }
    $base = rtrim($c['notion_api_base'] ?? 'https://api.notion.com', '/');
    $ch = curl_init($base . '/v1/pages');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $token,
            'Notion-Version: 2022-06-28',
            'Content-Type: application/json',
        ],
        CURLOPT_POSTFIELDS => json_encode(['parent' => ['database_id' => $db], 'properties' => $properties], JSON_UNESCAPED_UNICODE),
    ]);
    $body = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($status < 200 || $status >= 300) { error_log("Notion respondió $status: $body"); return [false, $status ?: 502]; }
    return [true, $status];
}

// Manda un mail de texto. Si config.php tiene 'smtp_pass', lo manda autenticado por SMTP
// desde la casilla (firmado con DKIM, no cae en spam). Si no, usa mail() del servidor.
function enviar_mail(string $para, string $asunto, string $cuerpo, string $responder_a = ''): bool {
    $c = cfg();
    $de = $c['smtp_user'] ?? $para;
    $asunto_enc = '=?UTF-8?B?' . base64_encode($asunto) . '?=';
    $cab = "From: =?UTF-8?B?" . base64_encode('Marzese Media web') . "?= <$de>\r\n"
         . ($responder_a !== '' ? "Reply-To: $responder_a\r\n" : '')
         . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64";
    $cuerpo_enc = chunk_split(base64_encode($cuerpo));
    $pass = $c['smtp_pass'] ?? '';
    if ($pass === '') return @mail($para, $asunto_enc, $cuerpo_enc, $cab, '-f' . $de);

    $host = $c['smtp_host'] ?? 'smtp.hostinger.com';
    $fp = @stream_socket_client("ssl://$host:465", $errno, $errstr, 15);
    if (!$fp) { error_log("SMTP: no conecta ($errstr)"); return @mail($para, $asunto_enc, $cuerpo_enc, $cab, '-f' . $de); }
    stream_set_timeout($fp, 15);
    $leer = function () use ($fp) { $r = ''; while (($l = fgets($fp, 515)) !== false) { $r .= $l; if (isset($l[3]) && $l[3] === ' ') break; } return $r; };
    $cmd = function (string $linea, string $espera) use ($fp, $leer) {
        if ($linea !== '') fwrite($fp, $linea . "\r\n");
        $r = $leer();
        if (strpos($r, $espera) !== 0) throw new Exception(trim($r));
    };
    try {
        $cmd('', '220');
        $cmd('EHLO ' . ($_SERVER['HTTP_HOST'] ?? 'localhost'), '250');
        $cmd('AUTH LOGIN', '334');
        $cmd(base64_encode($de), '334');
        $cmd(base64_encode($pass), '235');
        $cmd("MAIL FROM:<$de>", '250');
        $cmd("RCPT TO:<$para>", '250');
        $cmd('DATA', '354');
        $msg = "To: <$para>\r\nSubject: $asunto_enc\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . '@' . substr(strrchr($de, '@'), 1) . ">\r\n$cab\r\n\r\n$cuerpo_enc";
        $cmd(str_replace("\n.", "\n..", $msg) . "\r\n.", '250');
        fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return true;
    } catch (Exception $e) {
        error_log('SMTP: ' . $e->getMessage());
        fclose($fp);
        return @mail($para, $asunto_enc, $cuerpo_enc, $cab, '-f' . $de);
    }
}
