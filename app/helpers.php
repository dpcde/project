<?php
declare(strict_types=1);

function fro_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function fro_base_url(): string
{
    $override = getenv('FRO_PUBLIC_BASE');
    if ($override !== false && $override !== '') {
        return rtrim($override, '/');
    }
    $scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
    $scriptDirectory = rtrim(str_replace('\\', '/', dirname($scriptName)), '/');
    if ($scriptDirectory === '.') {
        $scriptDirectory = '';
    }
    $executedFile = realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? ''));
    $wrapperFile = realpath(dirname(__DIR__) . '/index.php');
    if ($executedFile !== false && $wrapperFile !== false && $executedFile === $wrapperFile) {
        return ($scriptDirectory ?: '') . '/public';
    }
    return $scriptDirectory;
}

function fro_url(string $path = ''): string
{
    return fro_base_url() . ($path === '' ? '' : '/' . ltrim($path, '/'));
}

function fro_ai_available(array $config): bool
{
    return $config['ai']['enabled'] && $config['ai']['api_key'] !== '' && $config['ai']['model'] !== '' && extension_loaded('curl');
}

function fro_database_available(array $config): bool
{
    return $config['database']['host'] !== '' && $config['database']['name'] !== '' && $config['database']['user'] !== '' && extension_loaded('pdo_mysql');
}

function fro_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fro_require_post_json(int $maxBytes = 16000): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        fro_json(['error' => 'Método não permitido.'], 405);
    }
    $contentType = strtolower(trim(explode(';', (string) ($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
    if ($contentType !== 'application/json') {
        fro_json(['error' => 'Formato de solicitação inválido.'], 415);
    }
    $length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length < 1 || $length > $maxBytes) {
        fro_json(['error' => 'O conteúdo enviado está vazio ou excede o limite.'], 413);
    }
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    $originHost = parse_url($origin, PHP_URL_HOST);
    $originScheme = parse_url($origin, PHP_URL_SCHEME);
    $originPort = parse_url($origin, PHP_URL_PORT);
    $requestAuthority = '//' . (string) ($_SERVER['HTTP_HOST'] ?? '');
    $requestHost = parse_url($requestAuthority, PHP_URL_HOST);
    $requestPort = parse_url($requestAuthority, PHP_URL_PORT);
    $expectedScheme = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
    $expectedPort = $expectedScheme === 'https' ? 443 : 80;
    $originPort = is_int($originPort) ? $originPort : $expectedPort;
    $requestPort = is_int($requestPort) ? $requestPort : $expectedPort;
    if ($origin === '' || !is_string($originHost) || !is_string($requestHost)
        || strtolower($originHost) !== strtolower($requestHost)
        || $originPort !== $requestPort
        || strtolower((string) $originScheme) !== $expectedScheme) {
        fro_json(['error' => 'Origem da solicitação não permitida.'], 403);
    }
    $token = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if (!isset($_SESSION['fro_csrf']) || !hash_equals((string) $_SESSION['fro_csrf'], $token)) {
        fro_json(['error' => 'A sessão expirou. Atualize a página e tente novamente.'], 403);
    }
    $raw = file_get_contents('php://input');
    if (!is_string($raw) || strlen($raw) > $maxBytes) {
        fro_json(['error' => 'O conteúdo enviado excede o limite.'], 413);
    }
    $data = json_decode($raw, true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
        fro_json(['error' => 'Não foi possível ler os dados enviados.'], 400);
    }
    return $data;
}

function fro_rate_limit(string $key, int $limit = 5, int $windowSeconds = 60): void
{
    $now = time();
    $entries = $_SESSION['fro_rate'][$key] ?? [];
    $entries = array_values(array_filter(is_array($entries) ? $entries : [], static fn ($time): bool => is_int($time) && $time > $now - $windowSeconds));
    if (count($entries) >= $limit) {
        fro_json(['error' => 'Muitas tentativas em pouco tempo. Aguarde um minuto e tente novamente.'], 429);
    }
    $entries[] = $now;
    $_SESSION['fro_rate'][$key] = $entries;
}
