<?php
declare(strict_types=1);

final class TerritoryRepository
{
    public function __construct(private PDO $db)
    {
    }

    public function findValidatedUnit(string $municipality, string $locality): array
    {
        if ($locality === '') {
            return ['status' => 'unconfirmed', 'message' => 'Informe o bairro ou localidade para procurar uma associação territorial validada.'];
        }
        $sql = <<<'SQL'
SELECT DISTINCT
    unit.official_code AS unit_code,
    unit.name AS unit_name,
    unit.address AS unit_address,
    unit.phone AS unit_phone,
    unit.official_url AS unit_url,
    source.name AS source_name,
    source.url AS source_url,
    source.retrieved_at AS source_retrieved_at,
    source.validated_at AS source_validated_at,
    source.validation_review_due AS source_validation_review_due,
    assignment.valid_from,
    assignment.valid_until,
    assignment.validated_at AS assignment_validated_at
FROM localities AS locality
JOIN municipalities AS municipality ON municipality.id = locality.municipality_id
JOIN territorial_assignments AS assignment ON assignment.locality_id = locality.id
JOIN police_districts AS district ON district.id = assignment.district_id
JOIN police_units AS unit ON unit.id = district.unit_id
JOIN source_registry AS source ON source.id = assignment.source_id
JOIN source_registry AS locality_source ON locality_source.id = locality.source_id
JOIN source_registry AS municipality_source ON municipality_source.id = municipality.source_id
JOIN source_registry AS district_source ON district_source.id = district.source_id
JOIN source_registry AS unit_source ON unit_source.id = unit.source_id
WHERE LOWER(TRIM(municipality.name)) = LOWER(TRIM(:municipality))
  AND LOWER(TRIM(locality.name)) = LOWER(TRIM(:locality))
  AND assignment.validation_status = 'validated'
  AND assignment.validated_at IS NOT NULL
  AND assignment.validated_at <= CURRENT_DATE()
  AND source.validation_status = 'validated'
  AND source.validated_at IS NOT NULL
  AND source.validated_at <= CURRENT_DATE()
  AND source.validation_review_due >= CURRENT_DATE()
  AND locality_source.validation_status = 'validated'
  AND locality_source.validated_at IS NOT NULL
  AND locality_source.validated_at <= CURRENT_DATE()
  AND locality_source.validation_review_due >= CURRENT_DATE()
  AND municipality_source.validation_status = 'validated'
  AND municipality_source.validated_at IS NOT NULL
  AND municipality_source.validated_at <= CURRENT_DATE()
  AND municipality_source.validation_review_due >= CURRENT_DATE()
  AND district_source.validation_status = 'validated'
  AND district_source.validated_at IS NOT NULL
  AND district_source.validated_at <= CURRENT_DATE()
  AND district_source.validation_review_due >= CURRENT_DATE()
  AND unit_source.validation_status = 'validated'
  AND unit_source.validated_at IS NOT NULL
  AND unit_source.validated_at <= CURRENT_DATE()
  AND unit_source.validation_review_due >= CURRENT_DATE()
  AND assignment.valid_from <= CURRENT_DATE()
  AND (assignment.valid_until IS NULL OR assignment.valid_until >= CURRENT_DATE())
ORDER BY source.retrieved_at DESC
SQL;
        $statement = $this->db->prepare($sql);
        $statement->execute(['municipality' => $municipality, 'locality' => $locality]);
        $rows = $statement->fetchAll();
        if (count($rows) !== 1) {
            return ['status' => 'unconfirmed', 'message' => 'Não foi possível confirmar uma única unidade responsável com dados territoriais validados e vigentes. Consulte os canais oficiais da Polícia Civil do RJ.'];
        }
        $row = $rows[0];
        return [
            'status' => 'confirmed',
            'unit' => [
                'name' => $row['unit_name'],
                'address' => $row['unit_address'],
                'phone' => $row['unit_phone'],
                'official_url' => $row['unit_url'],
            ],
            'source' => [
                'name' => $row['source_name'],
                'url' => $row['source_url'],
                'retrieved_at' => $row['source_retrieved_at'],
                'validated_at' => $row['source_validated_at'],
                'validation_review_due' => $row['source_validation_review_due'],
                'valid_from' => $row['valid_from'],
                'valid_until' => $row['valid_until'],
                'assignment_validated_at' => $row['assignment_validated_at'],
            ],
        ];
    }
}
