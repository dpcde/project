CREATE TABLE source_registry (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(180) NOT NULL,
  url VARCHAR(500) NOT NULL,
  published_at DATE NULL,
  retrieved_at DATE NOT NULL,
  validated_at DATE NULL,
  validation_review_due DATE NULL,
  validation_status ENUM('pending', 'validated', 'rejected') NOT NULL DEFAULT 'pending',
  notes TEXT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE municipalities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_id BIGINT UNSIGNED NOT NULL,
  official_code VARCHAR(32) NOT NULL,
  name VARCHAR(140) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_municipality_code (source_id, official_code),
  CONSTRAINT fk_municipality_source FOREIGN KEY (source_id) REFERENCES source_registry (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE police_units (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_id BIGINT UNSIGNED NOT NULL,
  official_code VARCHAR(40) NOT NULL,
  name VARCHAR(180) NOT NULL,
  address VARCHAR(300) NULL,
  phone VARCHAR(100) NULL,
  official_url VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_police_unit_code (source_id, official_code),
  CONSTRAINT fk_police_unit_source FOREIGN KEY (source_id) REFERENCES source_registry (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE police_districts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_id BIGINT UNSIGNED NOT NULL,
  official_code VARCHAR(40) NOT NULL,
  name VARCHAR(180) NOT NULL,
  unit_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_district_code (source_id, official_code),
  CONSTRAINT fk_district_source FOREIGN KEY (source_id) REFERENCES source_registry (id),
  CONSTRAINT fk_district_unit FOREIGN KEY (unit_id) REFERENCES police_units (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE localities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  municipality_id BIGINT UNSIGNED NOT NULL,
  source_id BIGINT UNSIGNED NOT NULL,
  official_code VARCHAR(50) NULL,
  name VARCHAR(160) NOT NULL,
  PRIMARY KEY (id),
  KEY ix_locality_name (municipality_id, name),
  CONSTRAINT fk_locality_municipality FOREIGN KEY (municipality_id) REFERENCES municipalities (id),
  CONSTRAINT fk_locality_source FOREIGN KEY (source_id) REFERENCES source_registry (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE territorial_assignments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  locality_id BIGINT UNSIGNED NOT NULL,
  district_id BIGINT UNSIGNED NOT NULL,
  source_id BIGINT UNSIGNED NOT NULL,
  validation_status ENUM('pending', 'validated', 'rejected') NOT NULL DEFAULT 'pending',
  valid_from DATE NOT NULL,
  valid_until DATE NULL,
  validated_at DATE NULL,
  PRIMARY KEY (id),
  KEY ix_assignment_version (locality_id, district_id, source_id, valid_from),
  KEY ix_assignment_lookup (locality_id, validation_status),
  CONSTRAINT fk_assignment_locality FOREIGN KEY (locality_id) REFERENCES localities (id),
  CONSTRAINT fk_assignment_district FOREIGN KEY (district_id) REFERENCES police_districts (id),
  CONSTRAINT fk_assignment_source FOREIGN KEY (source_id) REFERENCES source_registry (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
