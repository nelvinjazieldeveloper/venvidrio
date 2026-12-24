-- ==============================================================================
-- BASE DE DATOS VENVIDRIO - ZONA CALIENTE (PRODUCCIÓN E INSPECCIÓN)
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS venvidrio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE venvidrio;

-- 1. TABLAS MAESTRAS E INDEPENDIENTES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    usuario VARCHAR(50) UNIQUE NOT NULL,
    clave VARCHAR(255) NOT NULL,
    cargo VARCHAR(100),
    rol VARCHAR(50),
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fichas_fallas (
    id_ficha INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    solucion TEXT NOT NULL,
    reportado_por VARCHAR(100),
    embedding LONGTEXT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS turnos (
    id_turno INT AUTO_INCREMENT PRIMARY KEY,
    codigo_turno VARCHAR(20) NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    descripcion VARCHAR(150),
    UNIQUE KEY uq_codigo_turno (codigo_turno)
);

CREATE TABLE IF NOT EXISTS grupos (
    id_grupo INT AUTO_INCREMENT PRIMARY KEY,
    codigo_grupo VARCHAR(20) UNIQUE NOT NULL,
    descripcion VARCHAR(150),
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS maquinas (
    id_maquina INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    descripcion VARCHAR(150),
    cantidad_secciones INT,
    estado ENUM('ACTIVA','INACTIVA','MANTENIMIENTO') DEFAULT 'ACTIVA'
);

CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    codigo_producto VARCHAR(50) UNIQUE NOT NULL,
    nombre_producto VARCHAR(150) NOT NULL,
    capacidad_ml DECIMAL(10,2),
    peso_teorico DECIMAL(10,2),
    cliente VARCHAR(150),
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS moldes (
    id_molde INT AUTO_INCREMENT PRIMARY KEY,
    codigo_molde VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(150),
    fecha_instalacion DATE,
    vida_util_esperada DECIMAL(12,2) DEFAULT 500000.00,
    botellas_por_paleta INT DEFAULT 0,
    plano_pdf VARCHAR(255),
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS premoldes (
    id_premolde INT AUTO_INCREMENT PRIMARY KEY,
    codigo_premolde VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(150),
    fecha_instalacion DATE,
    vida_util_esperada DECIMAL(12,2) DEFAULT 500000.00,
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS defectos (
    id_defecto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(100),
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS catalogo_defectos (
    id_defecto INT AUTO_INCREMENT PRIMARY KEY,
    codigo_defecto VARCHAR(20),
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    descripcion TEXT,
    criticidad ENUM('CRITICO','MAYOR','MENOR') NOT NULL,
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_codigo_defecto (codigo_defecto)
);

CREATE TABLE IF NOT EXISTS tipos_paradas (
    id_tipo_parada INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    UNIQUE KEY uq_nombre_tipo_parada (nombre)
);

CREATE TABLE IF NOT EXISTS inspectores (
    id_inspector INT AUTO_INCREMENT PRIMARY KEY,
    cedula VARCHAR(20) UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    cargo VARCHAR(100),
    telefono VARCHAR(20),
    correo VARCHAR(100),
    estado ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS metas_produccion (
    id_meta INT AUTO_INCREMENT PRIMARY KEY,
    fecha_inicio DATE,
    fecha_fin DATE,
    meta_eee DECIMAL(6,2),
    meta_empaque DECIMAL(6,2),
    meta_formacion DECIMAL(6,2),
    meta_produccion DECIMAL(12,2)
);

CREATE TABLE IF NOT EXISTS reportes_generados (
    id_reporte INT AUTO_INCREMENT PRIMARY KEY,
    fecha_generacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo_reporte VARCHAR(100),
    fecha_inicio DATE,
    fecha_fin DATE,
    generado_por INT,
    ruta_archivo VARCHAR(255),
    FOREIGN KEY (generado_por) REFERENCES usuarios(id_usuario)
);

-- 2. TABLAS DE PRIMER NIVEL DE DEPENDENCIA
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS secciones (
    id_seccion INT AUTO_INCREMENT PRIMARY KEY,
    id_maquina INT NOT NULL,
    numero_seccion INT NOT NULL,
    estado ENUM('ACTIVA','INACTIVA') DEFAULT 'ACTIVA',
    UNIQUE KEY uq_maquina_seccion (id_maquina, numero_seccion),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina) ON DELETE CASCADE
);

-- 3. TABLAS TRANSACCIONALES PRINCIPALES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS produccion (
    id_produccion INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_turno INT NOT NULL,
    id_maquina INT NOT NULL,
    id_producto INT NOT NULL,
    id_molde INT,
    id_usuario INT NOT NULL,
    id_grupo INT,
    paletas_producidas DECIMAL(12,2),
    gruesas_producidas DECIMAL(12,2),
    gruesas_empacadas DECIMAL(12,2),
    gruesas_retenidas DECIMAL(12,2),
    paletas_retenidas DECIMAL(12,2),
    nros_paletas_retenidas TEXT,
    observaciones TEXT,
    FOREIGN KEY (id_turno) REFERENCES turnos(id_turno),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
    FOREIGN KEY (id_molde) REFERENCES moldes(id_molde),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_grupo) REFERENCES grupos(id_grupo)
);

CREATE TABLE IF NOT EXISTS inspecciones (
    id_inspeccion INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    id_turno INT NOT NULL,
    id_inspector INT NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_producto INT NOT NULL,
    lote VARCHAR(50),
    temperatura_maquina DECIMAL(10,2),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_turno) REFERENCES turnos(id_turno),
    FOREIGN KEY (id_inspector) REFERENCES inspectores(id_inspector),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

-- 4. TABLAS DE DETALLE Y DEPENDENCIAS SECUNDARIAS (PRODUCCIÓN)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS indicadores_eficiencia (
    id_indicador INT AUTO_INCREMENT PRIMARY KEY,
    id_produccion INT NOT NULL,
    porcentaje_formacion DECIMAL(6,2),
    porcentaje_empaque DECIMAL(6,2),
    porcentaje_retenido DECIMAL(6,2),
    eee_fisico DECIMAL(6,2),
    eee_pic DECIMAL(6,2),
    meta_eficiencia DECIMAL(6,2),
    diferencia_pic_fisico DECIMAL(6,2),
    FOREIGN KEY (id_produccion) REFERENCES produccion(id_produccion) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS retenidos (
    id_retenido INT AUTO_INCREMENT PRIMARY KEY,
    id_produccion INT NOT NULL,
    id_defecto INT NOT NULL,
    cantidad_gruesas DECIMAL(12,2),
    cantidad_paletas DECIMAL(12,2),
    porcentaje DECIMAL(6,2),
    observacion TEXT,
    FOREIGN KEY (id_produccion) REFERENCES produccion(id_produccion) ON DELETE CASCADE,
    FOREIGN KEY (id_defecto) REFERENCES defectos(id_defecto)
);

CREATE TABLE IF NOT EXISTS paradas (
    id_parada INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_turno INT NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_tipo_parada INT NOT NULL,
    hora_inicio DATETIME,
    hora_fin DATETIME,
    minutos_parada INT,
    descripcion TEXT,
    FOREIGN KEY (id_turno) REFERENCES turnos(id_turno),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_tipo_parada) REFERENCES tipos_paradas(id_tipo_parada)
);

CREATE TABLE IF NOT EXISTS eventos_operacionales (
    id_evento INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    id_turno INT,
    id_maquina INT,
    id_seccion INT,
    categoria VARCHAR(100),
    descripcion TEXT,
    usuario_registro INT,
    FOREIGN KEY (id_turno) REFERENCES turnos(id_turno),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (usuario_registro) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS comentarios_produccion (
    id_comentario INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    id_turno INT,
    id_maquina INT,
    comentario TEXT NOT NULL,
    categoria VARCHAR(100),
    usuario INT,
    FOREIGN KEY (id_turno) REFERENCES turnos(id_turno),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS cambios_moldes (
    id_cambio INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_molde INT NOT NULL,
    motivo VARCHAR(255),
    observacion TEXT,
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_molde) REFERENCES moldes(id_molde)
);

CREATE TABLE IF NOT EXISTS cambios_premoldes (
    id_cambio INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_premolde INT NOT NULL,
    motivo VARCHAR(255),
    observacion TEXT,
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_premolde) REFERENCES premoldes(id_premolde)
);

-- 5. TABLAS DE DETALLE Y DEPENDENCIAS SECUNDARIAS (INSPECCIÓN)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS detalle_inspeccion (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_inspeccion INT NOT NULL,
    id_defecto INT NOT NULL,
    cantidad_detectada INT DEFAULT 0,
    porcentaje_defecto DECIMAL(10,2),
    gruesas_retenidas DECIMAL(12,2) DEFAULT 0,
    paletas_retenidas DECIMAL(12,2) DEFAULT 0,
    nros_paletas TEXT,
    observacion TEXT,
    FOREIGN KEY (id_inspeccion) REFERENCES inspecciones(id_inspeccion) ON DELETE CASCADE,
    FOREIGN KEY (id_defecto) REFERENCES catalogo_defectos(id_defecto)
);

CREATE TABLE IF NOT EXISTS retenidos_inspeccion (
    id_retenido INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_producto INT NOT NULL,
    id_defecto INT NOT NULL,
    cantidad_gruesas DECIMAL(10,2),
    cantidad_paletas DECIMAL(10,2),
    observacion TEXT,
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
    FOREIGN KEY (id_defecto) REFERENCES catalogo_defectos(id_defecto)
);

CREATE TABLE IF NOT EXISTS acciones_correctivas (
    id_accion INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_inspeccion INT NOT NULL,
    problema_detectado TEXT NOT NULL,
    accion_realizada TEXT NOT NULL,
    responsable VARCHAR(150),
    fecha_cierre DATE,
    estado ENUM('ABIERTA', 'EN_PROCESO', 'CERRADA') DEFAULT 'ABIERTA',
    FOREIGN KEY (id_inspeccion) REFERENCES inspecciones(id_inspeccion) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS muestreos (
    id_muestreo INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad_muestra INT NOT NULL,
    piezas_conformes INT DEFAULT 0,
    piezas_defectuosas INT DEFAULT 0,
    porcentaje_defecto DECIMAL(10,2),
    observaciones TEXT,
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

CREATE TABLE IF NOT EXISTS historial_defectos (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    id_defecto INT NOT NULL,
    id_maquina INT NOT NULL,
    id_seccion INT NOT NULL,
    cantidad_detectada INT,
    porcentaje DECIMAL(10,2),
    FOREIGN KEY (id_defecto) REFERENCES catalogo_defectos(id_defecto),
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion)
);

CREATE TABLE IF NOT EXISTS evidencias_inspeccion (
    id_evidencia INT AUTO_INCREMENT PRIMARY KEY,
    id_inspeccion INT NOT NULL,
    nombre_archivo VARCHAR(255),
    ruta_archivo VARCHAR(255),
    fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_inspeccion) REFERENCES inspecciones(id_inspeccion) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comentarios_inspeccion (
    id_comentario INT AUTO_INCREMENT PRIMARY KEY,
    id_inspeccion INT NOT NULL,
    comentario TEXT NOT NULL,
    usuario_registra INT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_inspeccion) REFERENCES inspecciones(id_inspeccion) ON DELETE CASCADE,
    FOREIGN KEY (usuario_registra) REFERENCES usuarios(id_usuario)
);

-- ==============================================================================
-- MÓDULO DE MOLDERÍA: VIDA ÚTIL DE EQUIPOS (F-F221013) Y APROBACIÓN DE
-- CAMBIOS DE TRABAJO (F-F221001)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS equipos_molderia (
    id_equipo INT AUTO_INCREMENT PRIMARY KEY,
    codigo_molde VARCHAR(50) NOT NULL,
    serial VARCHAR(50) UNIQUE NOT NULL,
    tipo_equipo ENUM('Molde','Premolde','Anillo','Piston','Corona','Baffle','Fondo','Embudo','Cabeza Soplo') NOT NULL,
    proceso VARCHAR(100),
    acabado VARCHAR(100),
    vida_util_maxima_gruesas DECIMAL(12,2) NOT NULL DEFAULT 0,
    gruesas_acumuladas DECIMAL(12,2) NOT NULL DEFAULT 0,
    estado ENUM('Disponible','En Uso','Mantenimiento','Scrap') DEFAULT 'Disponible',
    plano_pdf VARCHAR(255),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS historial_vida_util (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    id_maquina INT,
    fecha_entrada DATETIME NOT NULL,
    fecha_salida DATETIME,
    gruesas_fabricadas_ciclo DECIMAL(12,2) DEFAULT 0,
    vida_util_remanente_calculada DECIMAL(12,2),
    condicion_salida VARCHAR(150),
    registrado_por_usuario_id INT,
    FOREIGN KEY (equipo_id) REFERENCES equipos_molderia(id_equipo) ON DELETE CASCADE,
    FOREIGN KEY (id_maquina) REFERENCES maquinas(id_maquina),
    FOREIGN KEY (registrado_por_usuario_id) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS aprobacion_cambio_trabajo (
    id_aprobacion INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    fecha_inspeccion DATETIME NOT NULL,
    resultado_general ENUM('Aprobado','Rechazado','Aprobado con Observaciones') DEFAULT 'Aprobado',
    observaciones TEXT,
    elaborado_por INT,
    revisado_por INT,
    aprobado_por INT,
    FOREIGN KEY (equipo_id) REFERENCES equipos_molderia(id_equipo) ON DELETE CASCADE,
    FOREIGN KEY (elaborado_por) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (revisado_por) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (aprobado_por) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS mediciones_cpk (
    id_medicion INT AUTO_INCREMENT PRIMARY KEY,
    aprobacion_id INT NOT NULL,
    componente VARCHAR(50) NOT NULL,
    variable_nombre VARCHAR(150) NOT NULL,
    valor_cpk VARCHAR(50),
    FOREIGN KEY (aprobacion_id) REFERENCES aprobacion_cambio_trabajo(id_aprobacion) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS checklist_conformidad (
    id_checklist INT AUTO_INCREMENT PRIMARY KEY,
    aprobacion_id INT NOT NULL,
    equipo_seccion VARCHAR(100) NOT NULL,
    variable_inspeccionada VARCHAR(150) NOT NULL,
    estado ENUM('Conforme','No Conforme','NA') DEFAULT 'NA',
    FOREIGN KEY (aprobacion_id) REFERENCES aprobacion_cambio_trabajo(id_aprobacion) ON DELETE CASCADE
);
