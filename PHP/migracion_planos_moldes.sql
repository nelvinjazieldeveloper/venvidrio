USE venvidrio;

SET @plano_pdf_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'moldes'
      AND COLUMN_NAME = 'plano_pdf'
);

SET @plano_pdf_migration = IF(
    @plano_pdf_exists = 0,
    'ALTER TABLE moldes ADD COLUMN plano_pdf VARCHAR(255) NULL',
    'SELECT ''La columna plano_pdf ya existe'' AS resultado'
);

PREPARE add_plano_pdf FROM @plano_pdf_migration;
EXECUTE add_plano_pdf;
DEALLOCATE PREPARE add_plano_pdf;