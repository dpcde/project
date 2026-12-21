# FRO — Facilitador de Registro de Ocorrências

Primeira versão para hospedagem PHP compartilhada. A pasta `public/` contém a aplicação web; o `index.php` da raiz encaminha a página inicial para ela. Nenhuma base de dados ou dependência Composer é necessária nesta etapa.

## Disponível

- Página inicial responsiva, orientações por categoria e triagem simples de emergência.
- Rascunho temporário em memória na aba, entrada por texto e Web Speech API quando suportada.
- Revisão/cópia do texto e ajustes básicos de acessibilidade.
- Direcionamento ao canal oficial da Delegacia Online. Não há envio de ocorrência.

## Limitações explícitas

IA, anonimização de dados livres, geração de PDF, consulta territorial e encaminhamento por e-mail não estão habilitados. Não insira dados pessoais neste rascunho. O conteúdo não persiste no navegador, mas a hospedagem e os provedores de rede podem manter metadados técnicos conforme suas configurações. O ditado pode ser processado pelo navegador ou por serviços externos do navegador.

O `public/.htaccess` define cabeçalhos e política de conteúdo para Apache. Confirme que o domínio serve a pasta `public/` como raiz do site. A página usa fontes do Google Fonts, com fontes locais de sistema como alternativa.

## Próximas etapas técnicas

1. Verificar e versionar orientações oficiais atuais para delimitar triagem e requisitos.
2. Definir e validar estratégia de anonimização antes de qualquer integração Gemini; não basta remover CPF por expressão regular.
3. Adicionar endpoint PHP com limite de entrada, validação, proteção CSRF, gestão de chaves somente no servidor e logs sem conteúdo sensível.
4. Instalar Dompdf via Composer e gerar PDF apenas após revisão, sem arquivo persistente.
5. Importar dados territoriais oficiais e validar a correspondência CISP/delegacia antes de expor resultados.

Não são criadas tabelas para usuários, relatos ou documentos pessoais. Nenhum dado institucional de delegacia é inventado.
