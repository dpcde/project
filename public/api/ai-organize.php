<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/app/bootstrap.php';
require_once dirname(__DIR__, 2) . '/app/services/ReportOrganizer.php';

$data = fro_require_post_json(50000);
$action = is_string($data['action'] ?? null) ? $data['action'] : '';
$text = is_string($data['text'] ?? null) ? trim($data['text']) : '';
if ($text === '' || strlen($text) > 48000) {
    fro_json(['error' => 'Informe um texto de até 12.000 caracteres.'], 422);
}
if ($action === 'preview') {
    fro_json(['safe_text' => ReportOrganizer::mask($text)]);
}
if ($action !== 'organize' || ($data['consent'] ?? false) !== true) {
    fro_json(['error' => 'Revise o texto e autorize explicitamente o envio para a IA.'], 422);
}
if (!fro_ai_available($config)) {
    fro_json(['error' => 'A IA está desativada ou sem configuração. Seu texto permanece nesta página.'], 503);
}

$safeText = ReportOrganizer::mask($text);
if (!hash_equals($text, $safeText)) {
    fro_json([
        'needs_review' => true,
        'safe_text' => $safeText,
        'message' => 'O servidor identificou conteúdo que deve ser mascarado. Revise o texto atualizado e autorize novamente.',
    ], 409);
}
fro_rate_limit('ai-organize', 5, 60);
try {
    $result = ReportOrganizer::organize($safeText, $config['ai']);
    fro_json(['result' => $result]);
} catch (DomainException $error) {
    fro_json(['error' => $error->getMessage()], 429);
} catch (Throwable) {
    fro_json(['error' => 'Não foi possível usar a IA agora. Seu texto continua disponível para edição manual.'], 502);
}
