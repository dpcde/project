<?php
declare(strict_types=1);

$projectRoot = dirname(__DIR__);
require $projectRoot . '/app/bootstrap.php';

$pageTitle = 'FRO — Facilitador de Registro de Ocorrências';
$aiEnabled = fro_ai_available($config);

require $projectRoot . '/app/views/home.php';
