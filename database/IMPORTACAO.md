# Importação e manutenção de referências territoriais

`schema.sql` cria o modelo vazio. Não inclui nomes, telefones, endereços ou associações policiais simuladas.

Se o banco já foi criado com a versão anterior do schema desta aplicação, faça backup e avalie `migrations/20261221_add_source_review.sql` antes de continuar. Essa migração redefine fontes e associações para `pending`; ela não aprova registros antigos automaticamente. Associações legadas sem `valid_from` também não serão retornadas até que uma vigência confiável seja registrada.

## Fonte e validação

1. Obtenha uma publicação oficial que descreva explicitamente a relação usada. A divisão territorial ISP/CISP não deve ser tratada automaticamente como uma circunscrição oficial de delegacia sem confirmação da fonte responsável.
2. Registre em `source_registry` o nome, URL direta, data de publicação (quando houver), data em que foi consultada, data de validação, prazo interno de revisão, situação e notas da verificação.
3. Insira municípios, unidades, circunscrições e localidades com códigos oficiais disponíveis e respectivas fontes.
4. Crie associação em `territorial_assignments` com `valid_from` conhecido, `valid_until` se houver, `validated_at` e status inicial `pending`.
5. Outra revisão deve conferir a localidade, circunscrição, unidade, vigência e fonte. Só então pode alterar a situação para `validated` e preencher `validated_at`. Se houver dúvida, conflito ou dados desatualizados, mantenha `pending` ou marque `rejected`.
6. Ao corrigir uma relação, preserve o registro anterior com seu período de validade e crie nova versão. Não apague o histórico sem motivo documentado.

O endpoint exige fonte validada em todas as referências com data de validação não futura e prazo de revisão ainda vigente, associação validada com data de validação, início de vigência já ocorrido, prazo final ainda válido (ou sem prazo final) e uma única correspondência. Defina o prazo interno de revisão conforme a frequência de atualização da fonte; não é uma validade oficial publicada. Resultado ausente ou ambíguo não confirma uma unidade. A equipe responsável precisa voltar a `pending` informações cuja fonte ou validade tenha ficado desatualizada.

## phpMyAdmin

Use a conta autorizada no cPanel e importe `schema.sql` somente em banco novo. Para carregamento de dados verificados, utilize planilha interna revisada, prepare os INSERTs com códigos/fonte conferidos e mantenha a situação `pending` até concluir a validação. Não publique credenciais de banco ou um endpoint de importação na web. A manutenção deve ocorrer no phpMyAdmin com acesso autenticado e restrito.

Não há arquivos CSV de exemplo preenchidos porque não foi fornecida uma base oficial validada. Isso evita que dados ilustrativos sejam confundidos com dados institucionais.
