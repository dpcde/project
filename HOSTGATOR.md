# Publicação no HostGator Plano P

## 1. Preparar arquivos

Na conta cPanel, o diretório público padrão é `public_html`. Envie para `/home/USUARIO/` os diretórios `app/` e `config/`, além de `database/` se precisar do schema. Copie **o conteúdo** de `public/` para `/home/USUARIO/public_html/` (incluindo `index.php`, `.htaccess`, `assets/` e `api/`). Não coloque `app/`, `config/`, `.env` ou `database/` dentro de `public_html`.

A entrada em `public_html/index.php` procura `../app/bootstrap.php`. Se escolher outro layout, mantenha `app/` e `config/` como irmãs de `public_html`, ou ajuste essa referência e `config/config.php` de forma coerente.

## 2. Selecionar PHP e conferir extensões

No cPanel, abra a ferramenta de seleção de versão PHP do domínio, escolha uma versão PHP 8.x oferecida e confira `curl` e `pdo_mysql`. JSON faz parte das versões PHP suportadas. Não publique uma página `phpinfo()`; remova qualquer arquivo temporário desse tipo após diagnóstico.

A lista da HostGator varia conforme plano/servidor. Consulte a documentação atual de [versões de software](https://suporte.hostgator.com.br/hc/pt-br/articles/30820193707155-Vers%C3%B5es-dos-principais-softwares-da-HostGator) e [configurações PHP](https://suporte.hostgator.com.br/hc/pt-br/articles/30818470707219-Como-funcionam-as-configura%C3%A7%C3%B5es-do-PHP); a lista de extensões efetivamente habilitadas no cPanel da conta é a referência final.

## 3. Banco de referência

1. No cPanel, crie um banco MySQL e um usuário dedicado.
2. Associe o usuário da aplicação ao banco e conceda somente `SELECT`. O endpoint público só executa consultas de leitura. O responsável pode usar sua conta cPanel/phpMyAdmin autorizada para a manutenção administrativa, sem criar rota de escrita pública.
3. No phpMyAdmin, selecione o banco vazio, use Importar e carregue `database/schema.sql`.
4. Copie `.env.example` para `.env` em `/home/USUARIO/.env`. Preencha `DB_HOST`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` com os nomes completos mostrados no cPanel; mantenha o arquivo fora de `public_html`.
5. O schema não contém dados. Siga `database/IMPORTACAO.md`; não marque associações como validadas sem fonte e conferência registradas.

Sem banco ou sem associações validadas e vigentes, o formulário continua funcionando e a tela explica que não há unidade confirmada.

## 4. HTTPS e IA opcional

Ative/force HTTPS pelas configurações SSL/HTTPS do cPanel ou do domínio e acesse o site somente em `https://`. Confirme que o cookie de sessão recebe `Secure` em HTTPS.

Para Gemini, confirme que cURL está ativo, configure `GEMINI_API_KEY` e `GEMINI_MODEL` em `.env` ou no ambiente PHP privado, e então defina `AI_ENABLED=true`. A chave não deve ser colocada em arquivos de `public_html`, JavaScript ou repositório. Não habilite a integração antes de avaliar termos, retenção, custos e limites do provedor. Sem chave, o formulário manual continua disponível.

`EMAIL_FORWARDING_ENABLED` permanece `false`; o código não possui canal de envio institucional.

## 5. Verificar depois do envio

- Abra a URL HTTPS e confirme que CSS, JavaScript e navegação carregam.
- Teste as quatro etapas, adicionar/remover pessoas, voltar depois de editar o relato, controles de acessibilidade e impressão.
- Sem banco, teste que a consulta responde sem indicar uma unidade. Com banco, teste também localidades ausentes, associação `pending`, associação vencida e caso ambíguo.
- Sem IA, confirme que o campo manual segue funcionando. Com integração habilitada, teste prévia, desmarcar consentimento, falha/timeout e aceite manual da sugestão.
- Tente abrir diretamente `.env`, `database/schema.sql`, `config/config.php` e `app/bootstrap.php` via HTTP. Os arquivos devem estar fora do document root; os arquivos sensíveis do root local também têm bloqueio Apache.
- Verifique erros pelo recurso de erros/logs do cPanel sem copiar conteúdo de relatos para tickets ou logs. O FRO não registra o corpo das requisições, mas a hospedagem controla seus próprios logs técnicos.

## 6. Atualizar com segurança

Envie os novos arquivos de `app/` e o conteúdo atualizado de `public/` sem substituir o `.env` privado. Faça backup do schema e das referências administrativas antes de atualizar a estrutura SQL. Não importe o schema sobre tabelas existentes sem revisar `database/migrations/`; `schema.sql` é destinado a uma base vazia.

Não use permissões `777`. Mantenha arquivos privados com permissões restritas à conta da hospedagem (por exemplo, diretórios `750` e arquivos `640`, conforme o ambiente permitir). Não deixe cópias de backup, logs ou arquivos temporários em `public_html`.
