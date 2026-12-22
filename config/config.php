<?php
declare(strict_types=1);

$projectRoot = dirname(__DIR__);
$localFile = $projectRoot . '/.env';
if (is_file($localFile) && is_readable($localFile)) {
    foreach (file($localFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$name, $value] = explode('=', $line, 2);
        $name = trim($name);
        $value = trim(trim($value), "\"'");
        if ($name !== '' && getenv($name) === false) {
            putenv($name . '=' . $value);
            $_ENV[$name] = $value;
        }
    }
}

return [
    'environment' => getenv('APP_ENV') ?: 'development',
    'debug' => (getenv('APP_ENV') ?: 'development') !== 'production' && (getenv('APP_DEBUG') ?: 'false') === 'true',
    'database' => [
        'host' => getenv('DB_HOST') ?: '',
        'name' => getenv('DB_NAME') ?: '',
        'user' => getenv('DB_USER') ?: '',
        'password' => getenv('DB_PASSWORD') ?: '',
        'port' => (int) (getenv('DB_PORT') ?: 3306),
    ],
    'ai' => [
        'enabled' => (getenv('AI_ENABLED') ?: 'false') === 'true',
        'api_key' => getenv('GEMINI_API_KEY') ?: '',
        'model' => getenv('GEMINI_MODEL') ?: '',
    ],
    'email_forwarding_enabled' => (getenv('EMAIL_FORWARDING_ENABLED') ?: 'false') === 'true',
];
