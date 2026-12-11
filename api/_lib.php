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
