-- Atualização conservadora do schema anterior do FRO.
-- Execute somente se o banco já contém a versão anterior de database/schema.sql.
-- Todas as relações voltam a pending para nova revisão; nenhum dado é inventado.

ALTER TABLE source_registry
  ADD COLUMN validated_at DATE NULL AFTER retrieved_at,
  ADD COLUMN validation_review_due DATE NULL AFTER validated_at;

ALTER TABLE source_registry
  MODIFY validation_status ENUM('pending', 'validated', 'rejected') NOT NULL DEFAULT 'pending';

ALTER TABLE territorial_assignments
  DROP INDEX uq_assignment_version,
  ADD INDEX ix_assignment_version (locality_id, district_id, source_id, valid_from);

UPDATE source_registry
SET validation_status = 'pending', validated_at = NULL, validation_review_due = NULL;

UPDATE territorial_assignments
SET validation_status = 'pending', validated_at = NULL;
