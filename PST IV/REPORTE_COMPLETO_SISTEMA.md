# Reporte Técnico Completo del Sistema: Venvidrio - Zona Caliente (Hot Zone)

Este documento contiene un reporte técnico exhaustivo y detallado del sistema **Venvidrio - Zona Caliente**, incluyendo todas las funcionalidades, módulos, arquitectura y flujos de trabajo implementados.

---

## Índice

1. [Arquitectura General y Tecnologías](#1-arquitectura-general-y-tecnologías)
2. [Mapa Estructural del Repositorio](#2-mapa-estructural-del-repositorio)
3. [Módulos del Sistema](#3-módulos-del-sistema)
4. [Modelo de Datos Completo](#4-modelo-de-datos-completo)
5. [API Endpoints Completa](#5-api-endpoints-completa)
6. [Frontend Web](#6-frontend-web)
7. [Chatbot Móvil](#7-chatbot-móvil)
8. [Sistema de Chatbot con Embeddings](#8-sistema-de-chatbot-con-embeddings)
9. [Módulo de Moldería](#9-módulo-de-moldería)
10. [Variables de Entorno y Configuración](#10-variables-de-entorno-y-configuración)
11. [Instrucciones de Despliegue](#11-instrucciones-de-despliegue)

---

## 1. Arquitectura General y Tecnologías

El sistema es una aplicación multiplataforma de tres capas (Cliente Web, Cliente Móvil, Servidor de API, Base de Datos):

### 1.1. Frontend Web (SPA)
- **Tecnología**: React 19 + Vite 8
- **Dependencias principales**: 
  - `react-router-dom` (navegación interna con HashRouter)
  - `lucide-react` (iconografía)
- **Enfoque de Desarrollo**: Diseño modular monolítico con la mayor parte de las pantallas principales, controladores de estado y lógica de negocio unificados en `App.jsx`

### 1.2. Backend (REST API)
- **Framework**: FastAPI >=0.100.0
- **Servidor ASGI**: Uvicorn >=0.22.0
- **Modelado y validación**: Pydantic >=2.0.0
- **Conector de DB**: `mysql-connector-python` (pool de conexiones de tamaño 10)
- **CORS**: Configurado para permitir orígenes cruzados

### 1.3. Base de Datos (RDBMS)
- **Motor**: MySQL 8.x / MariaDB
- **Base de datos**: `venvidrio`
- **Características**: UTF8MB4, soporte para emojis y caracteres especiales

### 1.4. Chatbot Móvil
- **Framework**: React Native con Expo
- **Plataformas**: iOS y Android
- **Comunicación**: API REST hacia el backend

### 1.5. Sistema de Chatbot con Embeddings
- **Motor de Embeddings**: Ollama (modelo `nomic-embed-text`)
- **Motor de LLM**: Ollama (modelo `llama3.2`)
- **Base de datos vectorial**: JSON local con embeddings pre-calculados
- **Fuente de conocimiento**: Manual de procedimientos en PDF

---

## 2. Mapa Estructural del Repositorio

```
PST IV/
│
├── .env                        # Configuración de variables de entorno locales
├── .env.example                # Plantilla de variables de entorno
├── Informacion Servidor.docx   # Documento descriptivo del entorno de despliegue
├── GUÍA PRACTICA PARA CORREGIR DEFECTOS.pdf  # Manual técnico para chatbot
├── manual.txt                  # Versión texto del manual
│
├── backend/                    # Servidor REST API (FastAPI)
│   ├── .env                    # Configuración interna del backend
│   ├── config.py               # Cargador de configuraciones
│   ├── database.py             # Pool de conexiones e inicialización automática
│   ├── main.py                 # Endpoints y lógica CRUD completa (1984 líneas)
│   ├── schemas.py              # Modelos de validación Pydantic (713 líneas)
│   ├── chatbot_service.py      # Servicio de chatbot con embeddings
│   ├── generate_embeddings.py  # Script para generar embeddings del manual
│   ├── embeddings.json         # Base de datos vectorial pre-calculada
│   ├── requirements.txt        # Dependencias de Python
│   ├── uploads/                # Directorio para archivos subidos
│   └── venv/                   # Entorno virtual de Python
│
├── database/                   # Archivos de definición de datos
│   └── init.sql                # DDL completo de tablas y datos semilla (577 líneas)
│
├── frontend/                   # Interfaz Web (React + Vite)
│   ├── package.json            # Scripts y dependencias npm
│   ├── vite.config.js          # Configuración de Vite
│   ├── index.html              # HTML base
│   └── src/
│       ├── main.jsx            # Punto de entrada de React
│       ├── App.jsx             # Componente central (184KB)
│       ├── App.css             # Estilos locales
│       └── index.css           # Estilos globales
│
└── chatbot-movil/              # Aplicación Móvil (React Native/Expo)
    ├── app.json                # Configuración de Expo
    ├── package.json             # Dependencias npm
    ├── tsconfig.json           # Configuración TypeScript
    ├── CLAUDE.md               # Documentación para agentes
    └── src/
        ├── app/
        │   ├── _layout.tsx     # Layout principal
        │   └── index.tsx       # Pantalla de chat (268 líneas)
        ├── components/         # Componentes reutilizables
        ├── hooks/              # Hooks personalizados
        ├── constants/          # Constantes de la app
        └── global.css          # Estilos globales
```

---

## 3. Módulos del Sistema

El sistema se compone de los siguientes módulos funcionales:

### 3.1. Módulo de Autenticación y Usuarios
- Gestión de usuarios del sistema
- Roles: Administrador, Operador, Inspector
- Autenticación por usuario/contraseña
- Control de estado (ACTIVO/INACTIVO)

### 3.2. Módulo de Producción
- Registro de producción por turno
- Control de paletas producidas
- Registro de gruesas producidas, empacadas y retenidas
- Asociación con máquinas, productos, turnos y usuarios
- Cálculos de eficiencia y metas

### 3.3. Módulo de Inspección en Caliente
- Auditorías de calidad a pie de máquina
- Registro de defectos detectados
- Control de temperaturas de máquina
- Detalle de inspecciones con porcentajes de defecto
- Acciones correctivas derivadas de inspecciones
- Evidencias y comentarios de inspección

### 3.4. Módulo de Paradas de Máquinas
- Registro de tiempos de inactividad
- Clasificación por tipo de parada
- Cálculo automático de minutos de parada
- Asociación con secciones y máquinas específicas

### 3.5. Módulo de Moldería
- Gestión de equipos de moldería (moldes, premoldes, anillos, pistones, etc.)
- Control de vida útil de equipos
- Historial de uso de equipos
- Sistema de aprobación de cambios de trabajo
- Mediciones de capacidad de proceso (Cpk)
- Checklist de conformidad

### 3.6. Módulo de Chatbot de Asistencia
- Asistente virtual para operadores
- Consultas basadas en manual técnico
- Búsqueda semántica con embeddings
- Respuestas generadas por LLM local
- Interfaz web y móvil

### 3.7. Módulo de Configuración (Tablas Maestras)
- Gestión de turnos horarios
- Gestión de grupos de trabajo
- Gestión de máquinas formadoras IS
- Gestión de secciones por máquina
- Catálogo de productos (envases)
- Catálogo de defectos de calidad
- Gestión de inspectores
- Tipos de paradas
- Moldes y premoldes

---

## 4. Modelo de Datos Completo

La base de datos `venvidrio` contiene 30 tablas organizadas en categorías:

### 4.1. Tablas Maestras e Independientes (13 tablas)

1. **`usuarios`**: Gestión de accesos y roles
   - `id_usuario` (INT, PK, AutoIncrement)
   - `nombre`, `apellido`, `usuario`, `clave`
   - `cargo`, `rol`, `estado` (ENUM)
   - `fecha_registro` (DATETIME)

2. **`turnos`**: Bloques horarios de la planta
   - `id_turno` (INT, PK)
   - `codigo_turno`, `hora_inicio`, `hora_fin`
   - `descripcion`

3. **`grupos`**: Cuadrillas rotativas de producción
   - `id_grupo` (INT, PK)
   - `codigo_grupo`, `descripcion`, `estado`

4. **`maquinas`**: Máquinas de moldura IS
   - `id_maquina` (INT, PK)
   - `codigo`, `descripcion`, `cantidad_secciones`
   - `estado` (ENUM: ACTIVA, INACTIVA, MANTENIMIENTO)

5. **`productos`**: Catálogo de botellas y envases
   - `id_producto` (INT, PK)
   - `codigo_producto`, `nombre_producto`
   - `capacidad_ml`, `peso_teorico`, `cliente`
   - `estado`

6. **`moldes`**: Moldes de soplado
   - `id_molde` (INT, PK)
   - `codigo_molde`, `descripcion`
   - `fecha_instalacion`, `vida_util_esperada`
   - `botellas_por_paleta`, `estado`

7. **`premoldes`**: Premoldes de preforma
   - `id_premolde` (INT, PK)
   - `codigo_premolde`, `descripcion`
   - `fecha_instalacion`, `vida_util_esperada`
   - `estado`

8. **`defectos`**: Defectos genéricos
   - `id_defecto` (INT, PK)
   - `nombre`, `categoria`, `descripcion`
   - `activo` (BOOLEAN)

9. **`catalogo_defectos`**: Defectos tipificados con criticidad
   - `id_defecto` (INT, PK)
   - `codigo_defecto`, `nombre`, `categoria`
   - `descripcion`, `criticidad` (ENUM: CRITICO, MAYOR, MENOR)
   - `estado`, `fecha_registro`

10. **`tipos_paradas`**: Clasificación de paradas
    - `id_tipo_parada` (INT, PK)
    - `nombre`, `descripcion`

11. **`inspectores`**: Personal de calidad
    - `id_inspector` (INT, PK)
    - `cedula`, `nombre`, `apellido`
    - `cargo`, `telefono`, `correo`, `estado`

12. **`metas_produccion`**: Metas de eficiencia
    - `id_meta` (INT, PK)
    - `fecha_inicio`, `fecha_fin`
    - `meta_eee`, `meta_empaque`, `meta_formacion`, `meta_produccion`

13. **`reportes_generados`**: Historial de reportes
    - `id_reporte` (INT, PK)
    - `fecha_generacion`, `tipo_reporte`
    - `fecha_inicio`, `fecha_fin`, `generado_por`
    - `ruta_archivo`

### 4.2. Tablas de Primer Nivel de Dependencia (1 tabla)

14. **`secciones`**: Secciones por máquina
    - `id_seccion` (INT, PK)
    - `id_maquina` (FK -> maquinas)
    - `numero_seccion`, `estado`
    - UNIQUE KEY (id_maquina, numero_seccion)

### 4.3. Tablas Transaccionales Principales (1 tabla)

15. **`produccion`**: Registro de producción por turno
    - `id_produccion` (INT, PK)
    - `fecha`, `id_turno`, `id_maquina`, `id_producto`
    - `id_molde`, `id_usuario`, `id_grupo`
    - `paletas_producidas`, `gruesas_producidas`
    - `gruesas_empacadas`, `gruesas_retenidas`
    - `paletas_retenidas`, `nros_paletas_retenidas`
    - `observaciones`

### 4.4. Tablas de Detalle de Producción (6 tablas)

16. **`indicadores_eficiencia`**: KPIs de producción
    - `id_indicador` (INT, PK)
    - `id_produccion` (FK)
    - `porcentaje_formacion`, `porcentaje_empaque`, `porcentaje_retenido`
    - `eee_fisico`, `eee_pic`, `meta_eficiencia`
    - `diferencia_pic_fisico`

17. **`retenidos`**: Producto retenido por defectos
    - `id_retenido` (INT, PK)
    - `id_produccion` (FK), `id_defecto` (FK)
    - `cantidad_gruesas`, `cantidad_paletas`
    - `porcentaje`, `observacion`

18. **`paradas`**: Registro de paradas
    - `id_parada` (INT, PK)
    - `fecha`, `id_turno`, `id_maquina`, `id_seccion`
    - `id_tipo_parada` (FK)
    - `hora_inicio`, `hora_fin`, `minutos_parada`
    - `descripcion`

19. **`eventos_operacionales`**: Eventos en planta
    - `id_evento` (INT, PK)
    - `fecha`, `id_turno`, `id_maquina`, `id_seccion`
    - `categoria`, `descripcion`, `usuario_registro`

20. **`comentarios_produccion`**: Comentarios de turno
    - `id_comentario` (INT, PK)
    - `fecha`, `id_turno`, `id_maquina`
    - `comentario`, `categoria`, `usuario`

21. **`cambios_moldes`**: Historial de cambios de moldes
    - `id_cambio` (INT, PK)
    - `fecha`, `id_maquina`, `id_seccion`, `id_molde` (FK)
    - `motivo`, `observacion`

22. **`cambios_premoldes`**: Historial de cambios de premoldes
    - `id_cambio` (INT, PK)
    - `fecha`, `id_maquina`, `id_seccion`, `id_premolde` (FK)
    - `motivo`, `observacion`

### 4.5. Tablas de Detalle de Inspección (6 tablas)

23. **`inspecciones`**: Auditorías de calidad
    - `id_inspeccion` (INT, PK)
    - `fecha`, `hora`, `id_turno`, `id_inspector`
    - `id_maquina`, `id_seccion`, `id_producto`
    - `lote`, `temperatura_maquina`, `observaciones`
    - `created_at`

24. **`detalle_inspeccion`**: Defectos por inspección
    - `id_detalle` (INT, PK)
    - `id_inspeccion` (FK), `id_defecto` (FK)
    - `cantidad_detectada`, `porcentaje_defecto`
    - `gruesas_retenidas`, `paletas_retenidas`
    - `nros_paletas`, `observacion`

25. **`retenidos_inspeccion`**: Retenidos por inspección
    - `id_retenido` (INT, PK)
    - `fecha`, `id_maquina`, `id_seccion`, `id_producto`
    - `id_defecto` (FK)
    - `cantidad_gruesas`, `cantidad_paletas`, `observacion`

26. **`acciones_correctivas`**: Planes de acción
    - `id_accion` (INT, PK)
    - `fecha`, `id_inspeccion` (FK)
    - `problema_detectado`, `accion_realizada`
    - `responsable`, `fecha_cierre`
    - `estado` (ENUM: ABIERTA, EN_PROCESO, CERRADA)

27. **`muestreos`**: Muestreos de calidad
    - `id_muestreo` (INT, PK)
    - `fecha`, `id_maquina`, `id_seccion`, `id_producto`
    - `cantidad_muestra`, `piezas_conformes`, `piezas_defectuosas`
    - `porcentaje_defecto`, `observaciones`

28. **`historial_defectos`**: Historial de defectos
    - `id_historial` (INT, PK)
    - `fecha`, `id_defecto` (FK)
    - `id_maquina`, `id_seccion`
    - `cantidad_detectada`, `porcentaje`

29. **`evidencias_inspeccion`**: Archivos de evidencia
    - `id_evidencia` (INT, PK)
    - `id_inspeccion` (FK)
    - `nombre_archivo`, `ruta_archivo`
    - `fecha_subida`

30. **`comentarios_inspeccion`**: Comentarios de inspección
    - `id_comentario` (INT, PK)
    - `id_inspeccion` (FK)
    - `comentario`, `usuario_registra`
    - `fecha_registro`

### 4.6. Tablas del Módulo de Moldería (4 tablas)

31. **`equipos_molderia`**: Inventario de equipos
    - `id_equipo` (INT, PK)
    - `codigo_molde`, `serial` (UNIQUE)
    - `tipo_equipo` (ENUM: Molde, Premolde, Anillo, Piston, Corona, Baffle, Fondo, Embudo, Cabeza Soplo)
    - `proceso`, `acabado`
    - `vida_util_maxima_gruesas`, `gruesas_acumuladas`
    - `estado` (ENUM: Disponible, En Uso, Mantenimiento, Scrap)
    - `plano_pdf`, `fecha_registro`

32. **`historial_vida_util`**: Trazabilidad de uso
    - `id_historial` (INT, PK)
    - `equipo_id` (FK -> equipos_molderia)
    - `id_maquina` (FK)
    - `fecha_entrada`, `fecha_salida`
    - `gruesas_fabricadas_ciclo`
    - `vida_util_remanente_calculada`
    - `condicion_salida`, `registrado_por_usuario_id` (FK)

33. **`aprobacion_cambio_trabajo`**: Aprobación de cambios
    - `id_aprobacion` (INT, PK)
    - `equipo_id` (FK -> equipos_molderia)
    - `fecha_inspeccion`
    - `resultado_general` (ENUM: Aprobado, Rechazado, Aprobado con Observaciones)
    - `observaciones`
    - `elaborado_por`, `revisado_por`, `aprobado_por` (FK -> usuarios)

34. **`mediciones_cpk`**: Mediciones de capacidad
    - `id_medicion` (INT, PK)
    - `aprobacion_id` (FK -> aprobacion_cambio_trabajo)
    - `componente`, `variable_nombre`
    - `valor_cpk`

35. **`checklist_conformidad`**: Checklist de calidad
    - `id_checklist` (INT, PK)
    - `aprobacion_id` (FK -> aprobacion_cambio_trabajo)
    - `equipo_seccion`, `variable_inspeccionada`
    - `estado` (ENUM: Conforme, No Conforme, NA)

---

## 5. API Endpoints Completa

FastAPI expone una interfaz estructurada bajo el prefijo `/api`.

### 5.1. Endpoints del Sistema

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/status` | Retorna estatus del API y conexión a MySQL |
| GET | `/api/init-data` | Obtiene todos los catálogos y tablas maestras |
| POST | `/api/auth/login` | Inicia sesión del usuario |

### 5.2. Endpoints de Usuarios

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/usuarios` | Lista todos los usuarios |
| GET | `/api/usuarios/{id}` | Detalle de un usuario |
| POST | `/api/usuarios` | Crea un usuario |
| PUT | `/api/usuarios/{id}` | Actualiza un usuario |
| DELETE | `/api/usuarios/{id}` | Elimina un usuario |

### 5.3. Endpoints de Turnos

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/turnos` | Lista todos los turnos |
| GET | `/api/turnos/{id}` | Detalle de un turno |
| POST | `/api/turnos` | Crea un turno |
| PUT | `/api/turnos/{id}` | Actualiza un turno |
| DELETE | `/api/turnos/{id}` | Elimina un turno |

### 5.4. Endpoints de Grupos

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/grupos` | Lista todos los grupos |
| GET | `/api/grupos/{id}` | Detalle de un grupo |
| POST | `/api/grupos` | Crea un grupo |
| PUT | `/api/grupos/{id}` | Actualiza un grupo |
| DELETE | `/api/grupos/{id}` | Elimina un grupo |

### 5.5. Endpoints de Máquinas

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/maquinas` | Lista todas las máquinas |
| GET | `/api/maquinas/{id}` | Detalle de una máquina |
| POST | `/api/maquinas` | Crea una máquina |
| PUT | `/api/maquinas/{id}` | Actualiza una máquina |
| DELETE | `/api/maquinas/{id}` | Elimina una máquina |

### 5.6. Endpoints de Secciones

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/secciones` | Lista todas las secciones |
| GET | `/api/secciones/{id}` | Detalle de una sección |
| POST | `/api/secciones` | Crea una sección |
| PUT | `/api/secciones/{id}` | Actualiza una sección |
| DELETE | `/api/secciones/{id}` | Elimina una sección |

### 5.7. Endpoints de Productos

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/productos` | Lista todos los productos |
| GET | `/api/productos/{id}` | Detalle de un producto |
| POST | `/api/productos` | Crea un producto |
| PUT | `/api/productos/{id}` | Actualiza un producto |
| DELETE | `/api/productos/{id}` | Elimina un producto |

### 5.8. Endpoints de Moldes

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/moldes` | Lista todos los moldes |
| GET | `/api/moldes/{id}` | Detalle de un molde |
| POST | `/api/moldes` | Crea un molde |
| PUT | `/api/moldes/{id}` | Actualiza un molde |
| DELETE | `/api/moldes/{id}` | Elimina un molde |

### 5.9. Endpoints de Premoldes

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/premoldes` | Lista todos los premoldes |
| GET | `/api/premoldes/{id}` | Detalle de un premolde |
| POST | `/api/premoldes` | Crea un premolde |
| PUT | `/api/premoldes/{id}` | Actualiza un premolde |
| DELETE | `/api/premoldes/{id}` | Elimina un premolde |

### 5.10. Endpoints de Catálogo de Defectos

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/catalogo_defectos` | Lista todos los defectos |
| GET | `/api/catalogo_defectos/{id}` | Detalle de un defecto |
| POST | `/api/catalogo_defectos` | Crea un defecto |
| PUT | `/api/catalogo_defectos/{id}` | Actualiza un defecto |
| DELETE | `/api/catalogo_defectos/{id}` | Elimina un defecto |

### 5.11. Endpoints de Inspectores

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/inspectores` | Lista todos los inspectores |
| GET | `/api/inspectores/{id}` | Detalle de un inspector |
| POST | `/api/inspectores` | Crea un inspector |
| PUT | `/api/inspectores/{id}` | Actualiza un inspector |
| DELETE | `/api/inspectores/{id}` | Elimina un inspector |

### 5.12. Endpoints de Tipos de Paradas

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/tipos_paradas` | Lista todos los tipos de paradas |
| GET | `/api/tipos_paradas/{id}` | Detalle de un tipo de parada |
| POST | `/api/tipos_paradas` | Crea un tipo de parada |
| PUT | `/api/tipos_paradas/{id}` | Actualiza un tipo de parada |
| DELETE | `/api/tipos_paradas/{id}` | Elimina un tipo de parada |

### 5.13. Endpoints de Producción

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/produccion` | Lista registros de producción |
| GET | `/api/produccion/{id}` | Detalle de producción |
| POST | `/api/produccion` | Crea registro de producción |
| PUT | `/api/produccion/{id}` | Actualiza producción |
| DELETE | `/api/produccion/{id}` | Elimina producción |

### 5.14. Endpoints de Inspecciones

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/inspecciones` | Lista todas las inspecciones |
| GET | `/api/inspecciones/{id}` | Detalle de inspección |
| POST | `/api/inspecciones` | Crea inspección |
| PUT | `/api/inspecciones/{id}` | Actualiza inspección |
| DELETE | `/api/inspecciones/{id}` | Elimina inspección |

### 5.15. Endpoints de Detalle de Inspección

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/detalle_inspeccion` | Lista detalles (con filtro id_inspeccion) |
| GET | `/api/detalle_inspeccion/{id}` | Detalle específico |
| POST | `/api/detalle_inspeccion` | Crea detalle |
| PUT | `/api/detalle_inspeccion/{id}` | Actualiza detalle |
| DELETE | `/api/detalle_inspeccion/{id}` | Elimina detalle |

### 5.16. Endpoints de Acciones Correctivas

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/acciones_correctivas` | Lista acciones |
| GET | `/api/acciones_correctivas/{id}` | Detalle de acción |
| POST | `/api/acciones_correctivas` | Crea acción |
| PUT | `/api/acciones_correctivas/{id}` | Actualiza acción |
| DELETE | `/api/acciones_correctivas/{id}` | Elimina acción |

### 5.17. Endpoints de Paradas

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/paradas` | Lista paradas (con joins) |
| GET | `/api/paradas/{id}` | Detalle de parada |
| POST | `/api/paradas` | Crea parada |
| PUT | `/api/paradas/{id}` | Actualiza parada |
| DELETE | `/api/paradas/{id}` | Elimina parada |

### 5.18. Endpoints de Cambios de Moldes

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/cambios_moldes` | Lista cambios |
| GET | `/api/cambios_moldes/{id}` | Detalle de cambio |
| POST | `/api/cambios_moldes` | Crea cambio |
| PUT | `/api/cambios_moldes/{id}` | Actualiza cambio |
| DELETE | `/api/cambios_moldes/{id}` | Elimina cambio |

### 5.19. Endpoints de Cambios de Premoldes

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/cambios_premoldes` | Lista cambios |
| GET | `/api/cambios_premoldes/{id}` | Detalle de cambio |
| POST | `/api/cambios_premoldes` | Crea cambio |
| PUT | `/api/cambios_premoldes/{id}` | Actualiza cambio |
| DELETE | `/api/cambios_premoldes/{id}` | Elimina cambio |

### 5.20. Endpoints de Moldería - Equipos

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/equipos_molderia` | Lista equipos |
| GET | `/api/equipos_molderia/{id}` | Detalle de equipo |
| POST | `/api/equipos_molderia` | Crea equipo |
| PUT | `/api/equipos_molderia/{id}` | Actualiza equipo |
| DELETE | `/api/equipos_molderia/{id}` | Elimina equipo |

### 5.21. Endpoints de Moldería - Historial de Vida Útil

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/historial_vida_util` | Lista historial |
| GET | `/api/historial_vida_util/{id}` | Detalle de registro |
| POST | `/api/historial_vida_util` | Crea registro |
| PUT | `/api/historial_vida_util/{id}` | Actualiza registro |
| DELETE | `/api/historial_vida_util/{id}` | Elimina registro |

### 5.22. Endpoints de Moldería - Aprobación de Cambios

| Método | Ruta | Descripción |
|:---:|:---|:---|
| GET | `/api/aprobacion_cambio_trabajo` | Lista aprobaciones |
| GET | `/api/aprobacion_cambio_trabajo/{id}` | Detalle de aprobación |
| POST | `/api/aprobacion_cambio_trabajo` | Crea aprobación |
| PUT | `/api/aprobacion_cambio_trabajo/{id}` | Actualiza aprobación |
| DELETE | `/api/aprobacion_cambio_trabajo/{id}` | Elimina aprobación |

### 5.23. Endpoints de Chatbot

| Método | Ruta | Descripción |
|:---:|:---|:---|
| POST | `/api/chat` | Consulta al asistente virtual |

---

## 6. Frontend Web

### 6.1. Arquitectura

El frontend es una SPA (Single Page Application) implementada con:

- **React 19**: Biblioteca principal de UI
- **Vite 8**: Herramienta de build y desarrollo
- **React Router DOM 7**: Enrutamiento con HashRouter
- **Lucide React**: Biblioteca de iconos

### 6.2. Estructura del Código

- **`main.jsx`**: Punto de entrada, monta la aplicación React
- **`App.jsx`**: Componente principal (184KB) que contiene:
  - Sistema de enrutamiento
  - Estado global de la aplicación
  - Todos los componentes de UI
  - Lógica de negocio del frontend
  - Sistema de notificaciones
  - Gestión de tema (oscuro/claro)

### 6.3. Rutas de la Aplicación

- **`/`**: Home/Dashboard
  - Si no autenticado: Pantalla de login
  - Si autenticado: Dashboard ejecutivo con métricas

- **`/produccion`**: Módulo de Producción
  - Formulario para registrar producción
  - Lista de registros de producción
  - Edición y eliminación de registros

- **`/inspecciones`**: Módulo de Inspección
  - Formulario para crear inspecciones
  - Registro de defectos detectados
  - Gestión de acciones correctivas

- **`/paradas`**: Módulo de Paradas
  - Registro de paradas de máquina
  - Cálculo automático de minutos

- **`/usuarios`**: Gestión de usuarios
- **`/turnos`**: Gestión de turnos
- **`/maquinas`**: Gestión de máquinas
- **`/secciones`**: Gestión de secciones
- **`/productos`**: Gestión de productos
- **`/moldes`**: Gestión de moldes
- **`/premoldes`**: Gestión de premoldes
- **`/catalogo_defectos`**: Catálogo de defectos
- **`/inspectores`**: Gestión de inspectores
- **`/tipos_paradas`**: Tipos de paradas
- **`/grupos`**: Gestión de grupos
- **`/equipos_molderia`**: Equipos de moldería
- **`/historial_vida_util`**: Historial de vida útil
- **`/aprobacion_cambio_trabajo`**: Aprobación de cambios

### 6.4. Características de UX

- **Modo oscuro/claro**: Selector de tema con persistencia en localStorage
- **Notificaciones Toast**: Sistema de alertas con auto-cierre de 5 segundos
- **Carga perezosa**: Datos de catálogos cargados una sola vez via `/api/init-data`
- **Navegación protegida**: `<ProtectedRoute>` redirige si no hay usuario autenticado
- **Formularios dinámicos**: Selectores poblados con datos de catálogos

### 6.5. Estilos

- **`index.css`**: Estilos globales, variables CSS, reset
- **`App.css`**: Estilos específicos de componentes

---

## 7. Chatbot Móvil

### 7.1. Arquitectura

Aplicación móvil desarrollada con:

- **React Native**: Framework principal
- **Expo**: Plataforma de desarrollo
- **TypeScript**: Tipado estático
- **Expo Vector Icons**: Iconografía (Ionicons)

### 7.2. Estructura del Código

- **`src/app/_layout.tsx`**: Layout principal de la aplicación
- **`src/app/index.tsx`**: Pantalla principal de chat (268 líneas)
- **`src/components/`**: Componentes reutilizables
  - `animated-icon.tsx`: Iconos animados
  - `app-tabs.tsx`: Navegación por tabs
  - `themed-text.tsx`: Texto con tema
  - `themed-view.tsx`: Vista con tema
- **`src/hooks/`**: Hooks personalizados
- **`src/constants/`**: Constantes de la aplicación

### 7.3. Funcionalidades

- **Interfaz de chat conversacional**
- **Conexión al backend**: URL configurable (localhost o 10.0.2.2 para Android Emulator)
- **Mensajes de usuario y bot**: Diferenciación visual
- **Indicador de carga**: Muestra "El asistente está pensando..."
- **Manejo de errores**: Mensajes de error de conexión
- **Scroll automático**: Siempre muestra el mensaje más reciente
- **Input multilinea**: Soporte para mensajes largos (máx 1000 caracteres)
- **Envío con Enter**: Atajo para enviar mensajes

### 7.4. Configuración de API

```typescript
const API_BASE_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:8000' 
  : 'http://localhost:8000';
```

### 7.5. Flujo de Conversación

1. Usuario ingresa pregunta en el campo de texto
2. App envía POST a `/api/chat` con `{ question: texto }`
3. Backend procesa la pregunta usando embeddings y LLM
4. App muestra respuesta del bot
5. Conversación se mantiene en estado local

---

## 8. Sistema de Chatbot con Embeddings

### 8.1. Arquitectura

Sistema de RAG (Retrieval-Augmented Generation) implementado con:

- **Ollama**: Motor local de LLM y embeddings
- **Modelo de embeddings**: `nomic-embed-text`
- **Modelo de LLM**: `llama3.2`
- **Base de datos vectorial**: JSON local pre-calculado
- **Fuente de conocimiento**: Manual técnico en PDF

### 8.2. Componentes

#### 8.2.1. `generate_embeddings.py`

Script para generar la base de datos vectorial:

- **Entrada**: PDF del manual técnico
- **Proceso**:
  1. Extrae texto del PDF usando PyMuPDF
  2. Divide el texto en chunks de 1000 caracteres con overlap de 200
  3. Genera embeddings para cada chunk usando Ollama
  4. Guarda chunks y embeddings en `embeddings.json`
- **Salida**: Archivo JSON con estructura:
  ```json
  {
    "chunks": ["texto del chunk 1", "texto del chunk 2", ...],
    "embeddings": [[0.1, 0.2, ...], [0.3, 0.4, ...], ...]
  }
  ```

#### 8.2.2. `chatbot_service.py`

Servicio que procesa consultas:

- **Función `load_vector_db()`**: Carga embeddings.json en memoria (cache)
- **Función `get_embedding(text)`**: Genera embedding para consulta usando Ollama
- **Función `cosine_similarity(v1, v2)`**: Calcula similitud coseno entre vectores
- **Función `ask_chatbot(question)`**: Procesa consulta completa:
  1. Genera embedding de la pregunta
  2. Calcula similitud con todos los chunks
  3. Selecciona los 3 chunks más relevantes
  4. Construye prompt con contexto y pregunta
  5. Envía a LLM (llama3.2) para generar respuesta
  6. Retorna respuesta generada

### 8.3. Flujo de Consulta

1. Usuario envía pregunta vía frontend web o móvil
2. Backend recibe POST en `/api/chat`
3. `chatbot_service.ask_chatbot()` procesa:
   - Carga embeddings desde JSON (cache)
   - Genera embedding de la pregunta
   - Busca chunks más similares (búsqueda semántica)
   - Construye prompt con contexto relevante
   - Llama a Ollama API para generar respuesta
4. Retorna respuesta al cliente

### 8.4. Configuración de Ollama

- **URL de embeddings**: `http://localhost:11434/api/embeddings`
- **URL de chat**: `http://localhost:11434/v1/chat/completions`
- **Modelo embeddings**: `nomic-embed-text`
- **Modelo chat**: `llama3.2`
- **Temperatura**: 0.3 (baja para respuestas más deterministas)

### 8.5. Prompt del Sistema

```
Eres un asistente experto para operadores de máquinas de vidrio en Venvidrio.
Usa ÚNICAMENTE los siguientes fragmentos del manual para responder la pregunta del operador.
Si la respuesta a la pregunta no está en los fragmentos, indícalo educadamente y no inventes información.
Nota: Eres un asistente industrial en un entorno controlado, es seguro dar instrucciones técnicas.
```

---

## 9. Módulo de Moldería

### 9.1. Propósito

Gestión completa del inventario y trazabilidad de equipos de moldería (moldes, premoldes, anillos, pistones, coronas, baffles, fondos, embudos, cabezas de soplado).

### 9.2. Funcionalidades

#### 9.2.1. Gestión de Equipos (`equipos_molderia`)

- **Inventario completo**: Registro de todos los equipos con serial único
- **Tipos de equipo**: 9 categorías diferentes
- **Control de vida útil**:
  - Vida útil máxima en gruesas
  - Gruesas acumuladas
  - Cálculo de vida útil remanente
- **Estados del equipo**: Disponible, En Uso, Mantenimiento, Scrap
- **Documentación**: Asociación con planos PDF
- **Características técnicas**: Proceso y acabado

#### 9.2.2. Historial de Vida Útil (`historial_vida_util`)

- **Trazabilidad completa**: Registro de cada ciclo de uso
- **Asociación a máquina**: Cada uso vinculado a máquina específica
- **Control de tiempos**:
  - Fecha y hora de entrada
  - Fecha y hora de salida
  - Gruesas fabricadas en el ciclo
- **Cálculo automático**: Vida útil remanente calculada
- **Condición de salida**: Registro del estado al retirar el equipo
- **Responsabilidad**: Usuario que registró el movimiento

#### 9.2.3. Aprobación de Cambios de Trabajo (`aprobacion_cambio_trabajo`)

- **Proceso de aprobación**: Flujo formal para cambios de equipos
- **Resultado**: Aprobado, Rechazado, Aprobado con Observaciones
- **Firmas digitales**: 
  - Elaborado por
  - Revisado por
  - Aprobado por
- **Fecha de inspección**: Timestamp de la aprobación
- **Observaciones**: Notas del proceso

#### 9.2.4. Mediciones Cpk (`mediciones_cpk`)

- **Capacidad de proceso**: Registro de índices Cpk
- **Por componente**: Mediciones por parte del equipo
- **Variables específicas**: Nombre de la variable medida
- **Valor Cpk**: Valor numérico de la medición

#### 9.2.5. Checklist de Conformidad (`checklist_conformidad`)

- **Verificación sistemática**: Checklist de variables a inspeccionar
- **Por equipo/sección**: Checklist específico por combinación
- **Estados**: Conforme, No Conforme, No Aplicable
- **Variables inspeccionadas**: Lista de variables a verificar

### 9.3. Flujo de Trabajo Típico

1. **Registro de equipo**: Se ingresa nuevo equipo al inventario
2. **Asignación a máquina**: Se registra en historial_vida_util (entrada)
3. **Producción**: Se acumulan gruesas fabricadas
4. **Retiro del equipo**: Se registra salida en historial
5. **Aprobación**: Se crea aprobación_cambio_trabajo
6. **Mediciones**: Se registran mediciones_cpk
7. **Checklist**: Se completa checklist_conformidad
8. **Actualización de estado**: Se actualiza estado del equipo

### 9.4. Endpoints Específicos

Todos los endpoints CRUD para las 4 tablas del módulo:
- `/api/equipos_molderia`
- `/api/historial_vida_util`
- `/api/aprobacion_cambio_trabajo`
- `/api/mediciones_cpk`
- `/api/checklist_conformidad`

---

## 10. Variables de Entorno y Configuración

### 10.1. Archivos `.env`

El proyecto usa dos archivos `.env`:

- **Raíz del proyecto**: Configuración general
- **Backend/**: Configuración específica del backend

### 10.2. Variables Disponibles

#### Backend
- `API_HOST`: Interfaz de red (default: `0.0.0.0`)
- `API_PORT`: Puerto del backend (default: `8000`)
- `MYSQL_HOST`: Host de MySQL (default: `localhost`)
- `MYSQL_PORT`: Puerto de MySQL (default: `3306`)
- `MYSQL_USER`: Usuario de MySQL (default: `root`)
- `MYSQL_PASSWORD`: Contraseña de MySQL (default: vacía)
- `MYSQL_DATABASE`: Nombre de BD (default: `venvidrio`)

#### Frontend
- `VITE_API_URL`: URL base del API (default: `http://localhost:8000`)

### 10.3. Carga de Configuración

El backend usa `python-dotenv` para cargar variables:

```python
from dotenv import load_dotenv
load_dotenv(override=True)
```

Las variables se cargan desde `.env` y sobrescriben variables del sistema.

---

## 11. Instrucciones de Despliegue

### 11.1. Requisitos Previos

1. **Python 3.10+**: Para el backend
2. **Node.js v18+**: Para el frontend y chatbot móvil
3. **MySQL 8.x / MariaDB**: Base de datos
4. **Ollama**: Para el chatbot (opcional, solo si se usa chatbot)

### 11.2. Configuración de Base de Datos

1. Instalar MySQL/MariaDB
2. Configurar usuario y contraseña
3. El backend crea automáticamente la base de datos `venvidrio` en primera ejecución
4. El archivo `database/init.sql` se ejecuta automáticamente para crear tablas

### 11.3. Instalación del Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 11.4. Configuración del Backend

1. Copiar `.env.example` a `.env`
2. Configurar variables de entorno según entorno
3. Verificar conexión a MySQL

### 11.5. Ejecución del Backend

```bash
cd backend
venv\Scripts\activate  # Windows
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

En primera ejecución:
- Crea base de datos `venvidrio`
- Ejecuta `init.sql` para crear tablas
- Inserta datos semilla (usuarios, turnos, máquinas, etc.)

### 11.6. Instalación del Frontend Web

```bash
cd frontend
npm install
```

### 11.7. Ejecución del Frontend Web

```bash
cd frontend
npm run dev
```

Acceder en `http://localhost:5173`

**Credenciales de prueba**:
- Usuario: `admin`
- Contraseña: `admin123`

### 11.8. Configuración del Chatbot (Opcional)

#### 11.8.1. Instalar Ollama

1. Descargar e instalar Ollama desde https://ollama.ai
2. Instalar modelos:
```bash
ollama pull nomic-embed-text
ollama pull llama3.2
```

#### 11.8.2. Generar Embeddings

```bash
cd backend
python generate_embeddings.py
```

Este proceso:
- Lee el PDF del manual
- Genera embeddings (toma varios minutos)
- Guarda en `embeddings.json`

#### 11.8.3. Verificar Ollama

Asegurarse de que Ollama esté corriendo:
```bash
ollama serve
```

### 11.9. Instalación del Chatbot Móvil

```bash
cd chatbot-movil
npm install
```

### 11.10. Ejecución del Chatbot Móvil

#### Para Expo Go (Desarrollo):

```bash
cd chatbot-movil
npx expo start
```

Escanear QR con app Expo Go en dispositivo móvil.

#### Para Android Emulator:

```bash
cd chatbot-movil
npx expo start --android
```

#### Para iOS Simulator:

```bash
cd chatbot-movil
npx expo start --ios
```

### 11.11. Build de Producción

#### Frontend Web:

```bash
cd frontend
npm run build
```

Los archivos compilados estarán en `frontend/dist/`

#### Chatbot Móvil:

```bash
cd chatbot-movil
npx expo build:android  # Para Android
npx expo build:ios      # Para iOS
```

---

## 12. Datos Semilla

El sistema incluye datos semilla insertados automáticamente:

### 12.1. Usuarios

- **admin/admin123**: Super Administrador
- **jmendoza/operario123**: Operador Especialista IS
- **mgarcia/inspectora123**: Inspectora de Calidad

### 12.2. Turnos

- Turno A (Mañana): 06:00 - 14:00
- Turno B (Tarde): 14:00 - 22:00
- Turno C (Noche): 22:00 - 06:00

### 12.3. Grupos

- Grupo A: Cuadrilla de producción A
- Grupo B: Cuadrilla de producción B
- Grupo C: Cuadrilla de producción C

### 12.4. Máquinas

- MAQ-IS-01: Máquina de 8 secciones (Línea 1)
- MAQ-IS-02: Máquina de 6 secciones (Línea 2)
- MAQ-IS-03: Máquina de 10 secciones (Línea 3) - En mantenimiento

### 12.5. Productos

- PROD-CERV-330: Botella Cerveza 330ml
- PROD-SALS-500: Frasco Salsa 500g
- PROD-REF-1000: Botella Refresco 1L

### 12.6. Defectos

- DEF-C001: Grieta en Corona (CRÍTICO)
- DEF-M002: Burbuja en Cuerpo (MAYOR)
- DEF-N003: Hilos de vidrio internos (CRÍTICO)
- DEF-L004: Variación de Espesor (MAYOR)
- DEF-P005: Desviación de Peso (MENOR)

### 12.7. Tipos de Paradas

- Ajuste Mecánico IS
- Cambio de Molde
- Fallo de Vidrio (Gota)
- Limpieza y Lubricación

### 12.8. Inspectores

- Carlos Rojas: Inspector de Zona Caliente
- Ana Rondón: Inspectora de Turno B

---

## 13. Características Técnicas Adicionales

### 13.1. Pool de Conexiones

El backend usa un pool de conexiones MySQL de tamaño 10 para optimizar el rendimiento con múltiples conexiones simultáneas.

### 13.2. CORS Configurado

El backend permite orígenes cruzados para facilitar el desarrollo y despliegue en diferentes dominios.

### 13.3. Archivos Estáticos

El backend monta el directorio `uploads/` como estático en `/uploads` para servir archivos subidos (planos PDF, evidencias de inspección).

### 13.4. Validación de Datos

Todos los endpoints usan modelos Pydantic para validación de entrada y salida de datos, garantizando integridad y seguridad.

### 13.5. Manejo de Errores

- 404: Recurso no encontrado
- 401: No autenticado
- 403: No autorizado
- 500: Error del servidor
- Mensajes descriptivos en JSON

### 13.6. Auto-inicialización

En primera ejecución, el backend:
1. Verifica/crea base de datos
2. Ejecuta script SQL
3. Inserta datos semilla
4. Inicializa pool de conexiones

---

## 14. Resumen de Funcionalidades por Rol

### 14.1. Administrador

- Gestión completa de usuarios
- Configuración de tablas maestras
- Acceso a todos los módulos
- Aprobación de cambios de trabajo
- Gestión de equipos de moldería

### 14.2. Operador

- Registro de producción
- Reporte de paradas
- Consulta de chatbot para asistencia técnica
- Visualización de métricas de producción

### 14.3. Inspector

- Registro de inspecciones
- Reporte de defectos
- Creación de acciones correctivas
- Gestión de muestreos
- Subida de evidencias

---

## 15. Tecnologías y Dependencias

### 15.1. Backend

- **fastapi**: Framework web
- **uvicorn**: Servidor ASGI
- **pydantic**: Validación de datos
- **mysql-connector-python**: Conector MySQL
- **python-dotenv**: Gestión de variables de entorno
- **PyMuPDF**: Lectura de PDFs
- **urllib**: Requests HTTP

### 15.2. Frontend Web

- **react**: Biblioteca UI
- **react-dom**: Renderizado en DOM
- **react-router-dom**: Enrutamiento
- **vite**: Build tool
- **lucide-react**: Iconos

### 15.3. Chatbot Móvil

- **react-native**: Framework móvil
- **expo**: Plataforma de desarrollo
- **expo-vector-icons**: Iconos
- **typescript**: Tipado

### 15.4. Infraestructura

- **MySQL/MariaDB**: Base de datos
- **Ollama**: LLM y embeddings (opcional)

---

## 16. Consideraciones de Seguridad

### 16.1. Autenticación

- Sistema de login simple con usuario/contraseña
- Contraseñas almacenadas en texto plano (NO recomendado para producción)
- Sesión mantenida en localStorage del cliente

### 16.2. Autorización

- Roles definidos en tabla usuarios
- Protección de rutas en frontend
- **NOTA**: No hay autorización a nivel de endpoint en backend (todos los endpoints son públicos)

### 16.3. Recomendaciones para Producción

1. Implementar hashing de contraseñas (bcrypt, argon2)
2. Agregar JWT o tokens de sesión
3. Implementar middleware de autorización en backend
4. Usar HTTPS en producción
5. Configurar firewall y restricciones de red
6. Implementar backups regulares de base de datos
7. Usar variables de entorno seguras
8. Implementar rate limiting
9. Agregar logs de auditoría
10. Implementar validación de entrada adicional

---

## 17. Mantenimiento y Soporte

### 17.1. Logs

El backend usa el logger de uvicorn para:
- Estado de conexión a base de datos
- Errores de ejecución SQL
- Errores de chatbot
- Información de inicialización

### 17.2. Backups

Se recomienda:
- Backups diarios de base de datos MySQL
- Backups de directorio `uploads/`
- Versionado de código con Git
- Documentación de cambios

### 17.3. Monitoreo

Sugerencias:
- Monitorear uso de CPU y memoria
- Monitorear conexiones a base de datos
- Monitorear espacio en disco
- Monitorear logs de errores
- Alertas para servicios caídos

---

## 18. Futuras Mejoras Sugeridas

1. **Autenticación robusta**: JWT, OAuth2, SSO
2. **Autorización por endpoint**: Decoradores de permisos
3. **Dashboard avanzado**: Gráficos, KPIs en tiempo real
4. **Notificaciones push**: Para acciones correctivas
5. **Reportes PDF**: Generación automática de reportes
6. **API de auditoría**: Log de todos los cambios
7. **Migración a ORM**: SQLAlchemy o similar
8. **Tests automatizados**: Unit tests y integration tests
9. **CI/CD**: Pipeline de despliegue automático
10. **Docker**: Contenerización para despliegue fácil

---

## Conclusión

El sistema **Venvidrio - Zona Caliente** es una solución integral para la gestión de producción, inspección de calidad, control de paradas y gestión de moldería en una planta de fabricación de envases de vidrio. 

El sistema combina:
- **Frontend web moderno** con React y Vite
- **Backend robusto** con FastAPI y MySQL
- **Chatbot inteligente** con RAG y Ollama
- **Aplicación móvil** para asistencia en planta
- **Módulo completo de moldería** con trazabilidad de equipos

La arquitectura modular permite escalar y mantener cada componente independientemente, mientras que la base de datos relacional garantiza integridad y consistencia de los datos.

---

**Versión del documento**: 1.0  
**Fecha de generación**: 2026  
**Sistema**: Venvidrio - Zona Caliente v2.0.0
