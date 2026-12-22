# FRO — Facilitador de Registro de Ocorrências

Ferramenta independente para organizar informações e produzir um documento auxiliar. O FRO não registra boletins, não encaminha relatos à Polícia Civil e não gera protocolo policial.

## Estrutura

```text
.
├── app/
│   ├── .htaccess
│   ├── bootstrap.php
│   ├── database.php
│   ├── helpers.php
│   ├── repositories/TerritoryRepository.php
│   ├── services/ReportOrganizer.php
│   └── views/home.php
├── config/
│   ├── .htaccess
│   └── config.php
├── database/
│   ├── .htaccess
│   ├── IMPORTACAO.md
│   ├── migrations/20261221_add_source_review.sql
│   └── schema.sql
├── public/
│   ├── api/ai-organize.php
│   ├── api/territory.php
│   ├── assets/css/style.css
│   ├── assets/js/app.js
│   ├── .htaccess
│   └── index.php
├── .env.example
├── .gitignore
├── .htaccess
├── HOSTGATOR.md
├── index.php
└── README.md
```

O PHP deve ser 8.0 ou superior. Não há Composer obrigatório, Node.js, serviço contínuo nem biblioteca de PDF. As extensões `curl` e `pdo_mysql` são necessárias somente para habilitar IA e consulta territorial, respectivamente.

## Funcionalidades

- Formulário em quatro etapas e inclusão/remoção de pessoas relacionadas.
- Ditado opcional com `SpeechRecognition` quando suportado; o texto continua editável.
- Revisão manual do documento e impressão A4 para salvar como PDF no navegador.
- Preservação da edição final ao voltar às etapas anteriores.
- Consulta territorial por município e localidade. Só retorna correspondência única quando fontes e associação estiverem validadas, com vigência ativa e prazo interno de revisão ainda vigente. Sem esses dados, explica que não foi possível confirmar.
- Integração opcional com Gemini via PHP/cURL. Desativada por padrão e sem chave no repositório. A pessoa revisa a prévia e confirma antes de enviar apenas o relato ao provedor.
- Nenhum relato, documento ou dados pessoais são inseridos no MySQL ou salvos em `localStorage`/`sessionStorage`.

O formulário usa um cookie técnico de sessão para CSRF e limite de chamadas; o rascunho não é colocado nesse cookie nem na sessão PHP. O limite atual da integração de IA é cinco chamadas por minuto por sessão.

O mascaramento de valores pessoais preenchidos e de telefone, e-mail e números comuns de documentos é uma medida auxiliar e pode falhar. A tela pede que a pessoa remova nomes, endereços e outros identificadores antes de autorizar. O conteúdo processado pelo provedor externo fica sujeito às políticas dele; não se promete anonimato completo.

O ditado pode ser processado pelo navegador ou por serviços externos ligados a ele. O FRO não controla esse processamento.

## Configuração local

1. Instale o XAMPP para Windows e inicie o Apache.
2. Copie a pasta para `C:\xampp\htdocs\fro`.
3. Acesse `http://localhost/fro/`. O ponto de entrada da raiz resolve CSS, JavaScript e APIs para `public/`.
4. Para rodar os comandos PHP pelo CMD, use `C:\xampp\php\php.exe` ou adicione `C:\xampp\php` ao `PATH` da sessão.
5. Copie `.env.example` para `.env` na raiz privada do projeto e configure somente os recursos desejados. O `.env` não deve ser versionado nem colocado dentro de `public/`.
6. Sem configuração de banco ou IA, o formulário e a impressão continuam disponíveis. A IA depende de `curl`; o território depende de `pdo_mysql` e das tabelas com dados oficiais verificados.

## Configuração privada

`config/config.php` lê variáveis de ambiente do servidor e, no desenvolvimento local, um `.env` ao lado de `config/`. Variáveis de ambiente do servidor têm precedência. Em produção, mantenha o `.env` fora de `public_html`.

Variáveis disponíveis:

- `APP_ENV=production` e `APP_DEBUG=false`.
- `FRO_PUBLIC_BASE=` somente se precisar substituir o cálculo automático do prefixo público.
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
- `AI_ENABLED=false`, `GEMINI_API_KEY=` e `GEMINI_MODEL=`.
- `EMAIL_FORWARDING_ENABLED=false` (reservado; não existe encaminhamento implementado).

Para habilitar Gemini, configure chave e modelo no servidor, confirme cURL, então mude `AI_ENABLED=true`. O endpoint usa REST `generateContent`, TLS verificado e cabeçalho `x-goog-api-key`; a chave não chega ao navegador. Consulte a documentação do [Gemini API](https://ai.google.dev/gemini-api/docs/get-started). A configuração deve permanecer desligada até o responsável revisar custos, limites, retenção e políticas do provedor.

## Banco territorial

Importe `database/schema.sql` pelo phpMyAdmin em uma base nova. Para a estrutura anterior já existente, revise a migração em `database/migrations/`; ela redefine associações para `pending` para nova validação. O schema cria apenas tabelas vazias, sem delegacias ou associações fictícias. Consulte [`database/IMPORTACAO.md`](database/IMPORTACAO.md) antes de inserir fontes e associações. O acesso usa PDO, prepared statements nativos, charset `utf8mb4` e conexão não persistente.

## Hospedagem HostGator Plano P

Siga o guia [`HOSTGATOR.md`](HOSTGATOR.md). A organização recomendada mantém `app/`, `config/` e `database/` em `/home/usuario/`, e copia somente o conteúdo de `public/` para `public_html/`. Isso mantém os arquivos PHP privados e usa o `public/index.php` como entrada. A HostGator documenta versões PHP disponíveis por plano; confirme no cPanel antes do deploy e selecione PHP 8.x. Veja [versões de software da HostGator](https://suporte.hostgator.com.br/hc/pt-br/articles/30820193707155-Vers%C3%B5es-dos-principais-softwares-da-HostGator).

## Verificações

Na raiz do projeto, no CMD:

```cmd
C:\xampp\php\php.exe -l index.php
C:\xampp\php\php.exe -l public\index.php
C:\xampp\php\php.exe -l app\bootstrap.php
C:\xampp\php\php.exe -l app\helpers.php
C:\xampp\php\php.exe -l app\database.php
C:\xampp\php\php.exe -l app\services\ReportOrganizer.php
C:\xampp\php\php.exe -l app\repositories\TerritoryRepository.php
C:\xampp\php\php.exe -l app\views\home.php
C:\xampp\php\php.exe -l public\api\ai-organize.php
C:\xampp\php\php.exe -l public\api\territory.php
```

O XAMPP local permite testar o site, mas a consulta territorial precisa de um MySQL com o schema. Não há dados oficiais neste repositório para validar um resultado de delegacia. O endpoint retorna `unavailable` sem configuração. A integração Gemini retorna `503` sem chave/configuração. Os erros enviados ao navegador não incluem caminhos ou exceções internas.

Antes de usar com relatos reais, verifique HTTPS, políticas de hospedagem e do provedor externo, extensões PHP, logs e os fluxos em navegadores com e sem ditado.
