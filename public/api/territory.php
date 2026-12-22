<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/app/bootstrap.php';
require_once dirname(__DIR__, 2) . '/app/repositories/TerritoryRepository.php';

$data = fro_require_post_json(4000);
$municipality = is_string($data['municipality'] ?? null) ? trim($data['municipality']) : '';
$locality = is_string($data['locality'] ?? null) ? trim($data['locality']) : '';
if ($municipality === '' || strlen($municipality) > 560 || strlen($locality) > 640) {
    fro_json(['status' => 'unconfirmed', 'message' => 'Informe um município e, se souber, o bairro ou localidade.'], 422);
}
if (!fro_database_available($config)) {
    fro_json(['status' => 'unavailable', 'message' => 'A base territorial oficial não está configurada. Confirme pelos canais oficiais da Polícia Civil do RJ.']);
}
try {
    $repository = new TerritoryRepository(fro_db($config));
    fro_json($repository->findValidatedUnit($municipality, $locality));
} catch (Throwable) {
    fro_json(['status' => 'unavailable', 'message' => 'Não foi possível consultar a base territorial. Confirme pelos canais oficiais da Polícia Civil do RJ.'], 503);
}
