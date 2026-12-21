<?php
declare(strict_types=1);
$pageTitle = 'FRO — Facilitador de Registro de Ocorrências';
?><!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f7f6">
  <meta name="description" content="Organize seu relato com calma e consulte os canais oficiais. O FRO é uma plataforma independente.">
  <title><?= htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') ?></title>
  <link rel="stylesheet" href="assets/css/style.css">
  <script src="assets/js/app.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header">
    <a class="brand" href="#inicio" aria-label="FRO, início"><span class="brand-mark" aria-hidden="true">F</span><span>FRO <small>Facilitador de Registro de Ocorrências</small></span></a>
    <nav aria-label="Navegação principal"><a href="#orientacoes">Orientações</a><a href="#privacidade">Privacidade</a><button class="settings-link" type="button" data-open-settings>Acessibilidade</button></nav>
  </header>

  <main id="conteudo">
    <section class="hero" id="inicio">
      <div class="hero-copy"><p class="eyebrow">Uma plataforma independente para o RJ</p><h1>Conte o que aconteceu.<br><em>Organize no seu tempo.</em></h1><p class="lead">O FRO ajuda você a reunir as informações do seu relato e se preparar para procurar os canais oficiais.</p><div class="hero-actions"><a class="button primary" href="#triagem">Começar meu relato <span aria-hidden="true">→</span></a><a class="text-link" href="#orientacoes">Ver orientações</a></div></div>
      <aside class="urgent-card" aria-labelledby="urgent-title"><span class="urgent-icon" aria-hidden="true">!</span><div><h2 id="urgent-title">Precisa de ajuda agora?</h2><p>Se há perigo imediato, afaste-se para um local seguro e ligue para a Polícia Militar pelo <a href="tel:190">190</a>. Se alguém precisa de atendimento médico, ligue para o <a href="tel:192">SAMU 192</a>.</p><small>Não é necessário concluir este formulário em uma emergência.</small></div></aside>
    </section>

    <section class="trust-strip" aria-label="Como funciona"><div><span>01</span><p><b>Você conta</b><br>por texto ou voz</p></div><div><span>02</span><p><b>Você organiza</b><br>e revisa as informações</p></div><div><span>03</span><p><b>Você escolhe</b><br>como seguir</p></div></section>

    <section class="section" id="triagem"><div class="section-heading"><p class="eyebrow">Antes de começar</p><h2>Vamos ver qual orientação pode ajudar</h2><p>Estas perguntas não fazem uma avaliação policial ou jurídica. Você pode consultar as orientações sem responder.</p></div>
      <div class="triage-card" id="triage-card"><fieldset><legend>Existe perigo imediato para você ou outra pessoa?</legend><div class="choice-row"><label><input type="radio" name="danger" value="yes"> Sim</label><label><input type="radio" name="danger" value="no"> Não</label><label><input type="radio" name="danger" value="unknown"> Não sei</label></div></fieldset><div class="triage-result" id="triage-result" aria-live="polite">Se houver risco agora, priorize sua segurança e ligue para <a href="tel:190">190</a>.</div><button class="button primary" type="button" id="begin-report">Continuar para o relato</button></div>
    </section>

    <section class="section section-soft" id="orientacoes"><div class="section-heading"><p class="eyebrow">Central de orientação</p><h2>O que você gostaria de relatar?</h2><p>As categorias ajudam a organizar a conversa. Elas não são uma classificação jurídica.</p></div>
      <div class="topic-grid">
        <button class="topic" data-topic="Furto"><span class="topic-icon">01</span><b>Furto ou roubo</b><span>Conte o que foi levado e como aconteceu.</span><span class="arrow">↗</span></button>
        <button class="topic" data-topic="Ameaça ou agressão"><span class="topic-icon">02</span><b>Ameaça ou agressão</b><span>Informe quando e onde ocorreu, se souber.</span><span class="arrow">↗</span></button>
        <button class="topic" data-topic="Violência doméstica"><span class="topic-icon">03</span><b>Violência doméstica</b><span>Você pode buscar orientação especializada.</span><span class="arrow">↗</span></button>
        <button class="topic" data-topic="Fraude ou estelionato"><span class="topic-icon">04</span><b>Fraude ou estelionato</b><span>Reúna datas, valores e registros disponíveis.</span><span class="arrow">↗</span></button>
        <button class="topic" data-topic="Perda ou extravio"><span class="topic-icon">05</span><b>Perda ou extravio</b><span>Descreva o item ou documento e quando percebeu.</span><span class="arrow">↗</span></button>
        <button class="topic" data-topic="Outra situação"><span class="topic-icon">06</span><b>Outra situação</b><span>Você pode contar com suas próprias palavras.</span><span class="arrow">↗</span></button>
      </div>
      <p class="official-note"><b>Precisa registrar oficialmente?</b> O FRO não envia ocorrências à Polícia Civil. Consulte a <a href="https://delegaciaonline.pcivil.rj.gov.br/" target="_blank" rel="noopener noreferrer">Delegacia Online oficial do RJ</a> para verificar os serviços disponíveis.</p>
    </section>

    <section class="section" id="assistente"><div class="section-heading"><p class="eyebrow">Seu relato</p><h2>Conte do jeito que for mais fácil</h2><p>Não precisa usar termos jurídicos nem saber todos os detalhes. Você pode deixar informações desconhecidas em branco.</p></div>
      <div class="assistant-layout"><div class="chat-card"><div class="chat-top"><div><span class="status-dot"></span> Rascunho desta sessão</div><button type="button" class="quiet-button" id="clear-report">Apagar rascunho</button></div><div class="prompt-card"><span class="prompt-label">Para começar</span><p>O que aconteceu? Se lembrar, conte também quando e onde.</p></div><div class="messages" id="messages" aria-live="polite" aria-relevant="additions"><p class="empty-chat">Seu texto aparece aqui para você revisar.</p></div><div class="composer"><label for="report-text" class="sr-only">Escreva o que aconteceu</label><textarea id="report-text" rows="2" maxlength="12000" placeholder="Escreva com suas palavras…"></textarea><div class="composer-actions"><button type="button" class="icon-button" id="voice-button" aria-label="Iniciar ditado por voz" title="Ditado por voz">◉</button><span id="voice-status" class="voice-status" aria-live="polite">Texto ou voz, você escolhe.</span><button class="button primary send-button" id="send-message" type="button">Adicionar ao relato <span aria-hidden="true">↑</span></button></div></div></div>
      <aside class="guide-card"><h3>Você pode incluir</h3><ul><li>O que aconteceu e como se desenvolveu</li><li>Quando aconteceu, mesmo que aproximado</li><li>Onde aconteceu</li><li>Quem estava presente ou testemunhou</li><li>Ferimentos, danos ou bens envolvidos</li><li>Registros que você pode apresentar depois</li></ul><p class="small-callout">Não inclua senhas ou dados de cartão. Não precisa informar dados de outras pessoas que você não conhece.</p></aside></div>
      <div class="next-step"><div><span class="step-label">Próximo passo</span><h3>Revise e organize as informações</h3><p>A organização automática ainda não está configurada. Seu relato continua disponível nesta página para você revisar e copiar.</p></div><button class="button secondary" type="button" id="review-report">Revisar meu texto</button></div>
      <div class="review-panel" id="review-panel" hidden><label for="review-text">Seu rascunho</label><textarea id="review-text" rows="8" maxlength="12000"></textarea><p class="inline-notice">Esta plataforma não enviou seu texto para processamento externo. A organização automática ficará disponível quando um serviço de IA for configurado com anonimização validada.</p><button class="button secondary" type="button" id="copy-report">Copiar texto</button><span id="copy-status" role="status"></span></div>
    </section>

    <section class="privacy-band" id="privacidade"><div><p class="eyebrow">Privacidade primeiro</p><h2>Seu rascunho fica nesta página.</h2></div><p>Esta versão não cria conta e não grava relatos no banco de dados ou no armazenamento do navegador. Ao atualizar ou fechar a página, o rascunho é apagado. Não digite dados pessoais: a integração de IA ainda não está habilitada.</p><a href="#privacidade-detalhes">Entenda os limites desta versão <span aria-hidden="true">↓</span></a></section>
    <section class="section privacy-details" id="privacidade-detalhes"><div class="section-heading"><p class="eyebrow">Transparência</p><h2>O que esta versão faz — e o que ainda não faz</h2></div><div class="detail-grid"><article><h3>Não é registro oficial</h3><p>O FRO é independente. O documento que venha a ser produzido não será boletim oficial nem protocolo policial.</p></article><article><h3>Sem envio automático</h3><p>Nada é encaminhado à Polícia Civil, delegacias ou outros órgãos. Acesse os canais oficiais por conta própria.</p></article><article><h3>Serviços em preparação</h3><p>IA, PDF e consulta de circunscrição dependem de configuração e fontes oficiais verificadas. Não estão disponíveis nesta versão.</p></article></div></section>
  </main>
  <footer><a class="brand footer-brand" href="#inicio"><span class="brand-mark" aria-hidden="true">F</span><span>FRO <small>Plataforma independente</small></span></a><p>Uma ferramenta de apoio à organização de informações.<br>Em emergência, ligue <a href="tel:190">190</a>.</p><a href="https://delegaciaonline.pcivil.rj.gov.br/" target="_blank" rel="noopener noreferrer">Delegacia Online oficial ↗</a></footer>
  <dialog id="settings-dialog" aria-labelledby="settings-title"><div class="dialog-head"><h2 id="settings-title">Acessibilidade</h2><button type="button" class="close-dialog" data-close-settings aria-label="Fechar configurações">×</button></div><p>Ajuste a apresentação para esta sessão.</p><label for="font-size">Tamanho do texto <span id="font-size-value">100%</span></label><input id="font-size" type="range" min="90" max="125" step="5" value="100"><label class="toggle-row"><input type="checkbox" id="contrast-toggle"> Alto contraste</label><p class="dialog-footnote">Também é possível ampliar pelo navegador. Os controles do site podem ser usados pelo teclado.</p></dialog>
</body>
</html>
