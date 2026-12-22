# Facilitador de Registro de Ocorrências (FRO)

Aplicação PHP para ajudar a organizar informações em um documento auxiliar. O FRO é independente e não registra ocorrências, não envia dados à Polícia Civil e não gera protocolo policial.

## Estrutura atual

```text
.
├── app/views/home.php       # página inicial e formulário
├── database/schema.sql      # esquema vazio para futuras referências territoriais
├── public/
│   ├── assets/css/style.css
│   ├── assets/js/app.js
│   ├── .htaccess             # cabeçalhos e política de conteúdo
│   └── index.php             # entrada pública
├── .htaccess
├── index.php                 # encaminhamento para a entrada pública
└── README.md
```

Não há framework, dependência Composer ou banco conectado. O formulário mantém os dados somente na memória da página. O PDF é obtido pela impressão do navegador, usando “Salvar como PDF”; nenhum arquivo é criado no servidor. O ditado depende do suporte e das políticas do navegador.

## O que funciona nesta versão

- Formulário dividido em quatro etapas: comunicante, pessoas relacionadas, acontecimento e revisão.
- Inclusão e remoção de pessoas relacionadas.
- Entrada por texto e ditado opcional quando o navegador oferece Web Speech API.
- Revisão manual do texto, aviso de documento auxiliar e impressão para PDF.
- Layout responsivo e controles de tamanho de texto, alto contraste e leitura simplificada.
- Orientação para emergência: Polícia Militar 190 e SAMU 192.

## Limites e configurações pendentes

- **IA:** não configurada nem conectada. Não há endpoint, chave ou anonimização. O relato não é enviado a um provedor.
- **Banco e território:** o schema cria apenas tabelas vazias. A aplicação não consulta MySQL e não indica delegacias. Dados territoriais precisam ser importados de fontes oficiais e validados antes de qualquer consulta.
- **Encaminhamento:** desabilitado; não existe API ou endereço institucional autorizado configurado.
- **PDF:** usa a função de impressão do navegador. Para abrir o diálogo, use um servidor HTTP ou um navegador compatível; escolha “Salvar como PDF”. Não requer Dompdf.
- **Persistência:** atualização ou fechamento da página apaga o rascunho. Não use dados reais até avaliar o ambiente de hospedagem, inclusive seus logs e metadados.

O texto de voz pode ser processado pelo navegador ou por um serviço externo associado a ele. Não há como garantir processamento exclusivamente local.

## Executar no Windows com XAMPP e CMD

1. Instale o XAMPP para Windows e inicie o Apache no painel de controle.
2. Copie a pasta do projeto para `C:\xampp\htdocs\fro` (ou crie um link/cópia nesse local). O caminho abaixo pressupõe essa localização.
3. Abra o Prompt de Comando (CMD) e acesse `http://localhost/fro/` no navegador. O `index.php` da raiz encaminha para `public/index.php`.
4. Se quiser chamar PHP pelo CMD, localize `php.exe` em `C:\xampp\php`. Para a sessão atual do CMD, rode `set PATH=C:\xampp\php;%PATH%`; depois confira com `php -v`.
5. Não é necessário Composer nem MySQL para usar o formulário atual. O schema opcional pode ser importado no phpMyAdmin quando se for preparar a futura consulta territorial, mas sem registros de fonte e território a aplicação não deve mostrar unidades.

Se configurar o domínio para apontar diretamente a pasta `public`, a entrada poderá ser `http://localhost/` conforme a configuração do Apache. A raiz do site deve ser `public/` em produção para reduzir exposição de arquivos privados.

## Hospedagem compartilhada

- Envie os arquivos mantendo `app/` fora do document root e configure o domínio para servir `public/` como raiz.
- O PHP precisa executar a versão compatível com `declare(strict_types=1)` e `htmlspecialchars`; não há extensões específicas exigidas para os recursos atuais.
- Não publique chaves ou dados pessoais. Não há `.env` porque nenhuma integração que o consuma existe nesta versão.
- Confirme HTTPS e as configurações de logs com a hospedagem. A política de conteúdo em `public/.htaccess` permite apenas os recursos listados no próprio arquivo.
- Não anuncie integração institucional, IA, consulta territorial ou geração no servidor até que tenham sido implementadas e verificadas.

## Banco de referência futuro

`database/schema.sql` define tabelas para fontes, municípios, localidades, circunscrições, unidades policiais e associações territoriais com status de validação. O script não insere dados fictícios. Uma futura consulta deve usar PDO, parâmetros preparados e retornar somente associações validadas e vigentes.

## Verificação

A sintaxe PHP foi preparada para verificação local, mas o terminal usado durante esta alteração não tem `php` ou `composer` no PATH. Depois de instalar XAMPP, rode no CMD:

```cmd
cd /d C:\xampp\htdocs\fro
C:\xampp\php\php.exe -l index.php
C:\xampp\php\php.exe -l public\index.php
C:\xampp\php\php.exe -l app\views\home.php
```

A interface também deve ser verificada nos navegadores e dispositivos que serão suportados, especialmente ditado e impressão para PDF.
