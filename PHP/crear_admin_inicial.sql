USE venvidrio;

INSERT INTO usuarios (
    nombre,
    apellido,
    usuario,
    clave,
    cargo,
    rol,
    estado
)
VALUES (
    'Administrador',
    'Sistema',
    'admin',
    'admin123',
    'Super Administrador',
    'Administrador',
    'ACTIVO'
)
ON DUPLICATE KEY UPDATE
    clave = VALUES(clave),
    rol = 'Administrador',
    estado = 'ACTIVO';