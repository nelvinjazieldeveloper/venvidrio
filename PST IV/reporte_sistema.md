# Reporte Técnico del Sistema: Venvidrio - Zona Caliente (Hot Zone)

Este documento contiene un reporte técnico exhaustivo y a detalle del sistema **Venvidrio - Zona Caliente**, diseñado específicamente para ser consumido e interpretado de forma eficiente por otra Inteligencia Artificial (o desarrollador). 

---

## 1. Arquitectura General y Tecnologías

El sistema es una aplicación web clásica de tres capas (Cliente, Servidor de API, Base de Datos):

*   **Frontend (SPA)**: 
    *   **Tecnología**: React 19 + Vite 8.
    *   **Dependencias principales**: `react-router-dom` (para navegación interna con HashRouter), `lucide-react` (iconografía).
    *   **Enfoque de Desarrollo**: Diseño modular monolítico con la mayor parte de las pantallas principales, controladores de estado y lógica de negocio unificados en [App.jsx](file:///c:/Users/njmar/OneDrive/Documents/PST%20IV/frontend/src/App.jsx) para reducir la complejidad de la distribución física de archivos locales.
*   **Backend (REST API)**:
    *   **Framework**: FastAPI >=0.100.0.
    *   **Servidor ASGI**: Uvicorn >=0.22.0.
    *   **Modelado y validación**: Pydantic >=2.0.0.
    *   **Conector de DB**: `mysql-connector-python` (usando un pool de conexiones optimizado de tamaño 10).
*   **Base de Datos (RDBMS)**:
    *   **Motor**: MySQL 8.x / MariaDB.
    *   **Base de datos**: `venvidrio`.

---

## 2. Mapa Estructural del Repositorio

```
PST IV/
│
├── .env                        # Configuración de variables de entorno locales (puertos, credenciales)
├── .env.example                # Plantilla de variables de entorno para despliegue rápido
├── Informacion Servidor.docx   # Documento descriptivo original del entorno de despliegue
│
├── backend/                    # Servidor REST API (FastAPI)
│   ├── .env                    # Configuración interna del backend
│   ├── config.py               # Cargador de configuraciones y mapeo a clases
│   ├── database.py             # Script de pool de conexiones e inicialización/sembrado automático
│   ├── main.py                 # Puntos de acceso (endpoints) y lógica CRUD completa (1285 líneas)
│   ├── requirements.txt        # Dependencias de Python
│   ├── schemas.py              # Modelos de validación Pydantic para peticiones y respuestas
│   └── venv/                   # Entorno virtual de Python (omitido en control de versión)
│
├── database/                   # Archivos de definición de datos
│   └── init.sql                # DDL de tablas maestras, transaccionales, constraints y datos semilla (semillas)
│
└── frontend/                   # Interfaz de Usuario (React + Vite)
    ├── package.json            # Scripts de ejecución (dev, build, lint) y dependencias npm
    ├── vite.config.js          # Configuración del empaquetador Vite
    ├── index.html              # HTML base de entrada
    └── src/
        ├── main.jsx            # Punto de entrada de React
        ├── App.jsx             # Componente central, enrutador y formularios operativos (92KB)
        ├── App.css             # Estilos locales de la aplicación
        └── index.css           # Estilos CSS globales y variables de tema
```

---

## 3. Modelo de Datos (Base de Datos MySQL)

La base de datos `venvidrio` se enfoca en el registro físico de la **producción diaria**, el control de **inspecciones de calidad** a pie de máquina en zona caliente, el registro de **paradas de máquinas**, y la trazabilidad de molduras e incidentes.

### 3.1. Tablas Maestras e Independientes

1.  **`usuarios`**: Gestión de accesos y roles del sistema.
    *   `id_usuario` (INT, PK, AutoIncrement)
    *   `nombre` (VARCHAR(100)), `apellido` (VARCHAR(100))
    *   `usuario` (VARCHAR(50), UNIQUE)
    *   `clave` (VARCHAR(255))
    *   `cargo` (VARCHAR(100)), `rol` (VARCHAR(50))
    *   `estado` (ENUM('ACTIVO', 'INACTIVO'))
    *   `fecha_registro` (DATETIME, Default: Current Timestamp)

2.  **`turnos`**: Definición de bloques horarios de la planta.
    *   `id_turno` (INT, PK, AutoIncrement)
    *   `codigo_turno` (VARCHAR(20))
    *   `hora_inicio` (TIME), `hora_fin` (TIME)
    *   `descripcion` (VARCHAR(150))

3.  **`maquinas`**: Máquinas de moldura IS (Sección Individual).
    *   `id_maquina` (INT, PK, AutoIncrement)
    *   `codigo` (VARCHAR(20), UNIQUE)
    *   `descripcion` (VARCHAR(150))
    *   `cantidad_secciones` (INT)
    *   `estado` (ENUM('ACTIVA', 'INACTIVA', 'MANTENIMIENTO'))

4.  **`productos`**: Catálogo de botellas y envases producidos.
    *   `id_producto` (INT, PK, AutoIncrement)
    *   `codigo_producto` (VARCHAR(50), UNIQUE)
    *   `nombre_producto` (VARCHAR(150))
    *   `capacidad_ml` (DECIMAL(10,2))
    *   `peso_teorico` (DECIMAL(10,2))
    *   `cliente` (VARCHAR(150))
    *   `estado` (ENUM('ACTIVO', 'INACTIVO'))

5.  **`catalogo_defectos`**: Defectos de calidad tipificados y criticidad.
    *   `id_defecto` (INT, PK, AutoIncrement)
    *   `codigo_defecto` (VARCHAR(20))
    *   `nombre` (VARCHAR(150))
    *   `categoria` (VARCHAR(100))
    *   `criticidad` (ENUM('CRITICO', 'MAYOR', 'MENOR'))
    *   `estado` (ENUM('ACTIVO', 'INACTIVO'))

6.  **`inspectores`**: Personal calificado para inspecciones físicas.
    *   `id_inspector` (INT, PK, AutoIncrement)
    *   `cedula` (VARCHAR(20), UNIQUE)
    *   `nombre` (VARCHAR(100)), `apellido` (VARCHAR(100))
    *   `cargo` (VARCHAR(100)), `telefono` (VARCHAR(20)), `correo` (VARCHAR(100))
    *   `estado` (ENUM('ACTIVO', 'INACTIVO'))

7.  **`tipos_paradas`**: Clasificaciones del motivo de una parada de máquina IS.
    *   `id_tipo_parada` (INT, PK, AutoIncrement)
    *   `nombre` (VARCHAR(100)), `descripcion` (TEXT)

---

### 3.2. Tablas Dependientes y Transaccionales

8.  **`secciones`**: Secciones individuales pertenecientes a una máquina formadora.
    *   `id_seccion` (INT, PK, AutoIncrement)
    *   `id_maquina` (INT, FK -> `maquinas.id_maquina` ON DELETE CASCADE)
    *   `numero_seccion` (INT)
    *   `estado` (ENUM('ACTIVA', 'INACTIVA'))

9.  **`produccion`**: Registro principal de producción por turno.
    *   `id_produccion` (INT, PK, AutoIncrement)
    *   `fecha` (DATE)
    *   `id_turno` (INT, FK -> `turnos.id_turno`)
    *   `id_maquina` (INT, FK -> `maquinas.id_maquina`)
    *   `id_producto` (INT, FK -> `productos.id_producto`)
    *   `id_usuario` (INT, FK -> `usuarios.id_usuario`)
    *   `paletas_producidas` (DECIMAL(12,2)), `gruesas_producidas` (DECIMAL(12,2))
    *   `gruesas_empacadas` (DECIMAL(12,2)), `gruesas_retenidas` (DECIMAL(12,2))
    *   `observaciones` (TEXT)

10. **`inspecciones`**: Auditorías de control en caliente.
    *   `id_inspeccion` (INT, PK, AutoIncrement)
    *   `fecha` (DATE), `hora` (TIME)
    *   `id_turno` (INT, FK -> `turnos.id_turno`)
    *   `id_inspector` (INT, FK -> `inspectores.id_inspector`)
    *   `id_maquina` (INT, FK -> `maquinas.id_maquina`)
    *   `id_seccion` (INT, FK -> `secciones.id_seccion`)
    *   `id_producto` (INT, FK -> `productos.id_producto`)
    *   `lote` (VARCHAR(50))
    *   `temperatura_maquina` (DECIMAL(10,2))
    *   `observaciones` (TEXT)

11. **`detalle_inspeccion`**: Defectos específicos detectados en una inspección.
    *   `id_detalle` (INT, PK, AutoIncrement)
    *   `id_inspeccion` (INT, FK -> `inspecciones.id_inspeccion` ON DELETE CASCADE)
    *   `id_defecto` (INT, FK -> `catalogo_defectos.id_defecto`)
    *   `cantidad_detectada` (INT)
    *   `porcentaje_defecto` (DECIMAL(10,2))
    *   `observacion` (TEXT)

12. **`paradas`**: Registro detallado de tiempos de inactividad de las máquinas.
    *   `id_parada` (INT, PK, AutoIncrement)
    *   `fecha` (DATE)
    *   `id_turno` (INT, FK -> `turnos.id_turno`)
    *   `id_maquina` (INT, FK -> `maquinas.id_maquina`)
    *   `id_seccion` (INT, FK -> `secciones.id_seccion`)
    *   `id_tipo_parada` (INT, FK -> `tipos_paradas.id_tipo_parada`)
    *   `hora_inicio` (DATETIME), `hora_fin` (DATETIME)
    *   `minutos_parada` (INT)
    *   `descripcion` (TEXT)

13. **`acciones_correctivas`**: Acciones resultantes de inspecciones fallidas.
    *   `id_accion` (INT, PK, AutoIncrement)
    *   `fecha` (DATE)
    *   `id_inspeccion` (INT, FK -> `inspecciones.id_inspeccion` ON DELETE CASCADE)
    *   `problema_detectado` (TEXT), `accion_realizada` (TEXT)
    *   `responsable` (VARCHAR(150)), `fecha_cierre` (DATE)
    *   `estado` (ENUM('ABIERTA', 'EN_PROCESO', 'CERRADA'))

---

## 4. API Endpoints (Mapeado desde backend/main.py)

FastAPI expone una interfaz estructurada bajo el prefijo `/api`. Las respuestas exitosas devuelven JSON y los errores usan códigos HTTP estándares (401, 403, 404, 500).

| Módulo/Tag | Método | Ruta / Endpoint | Parámetros | Descripción |
| :--- | :---: | :--- | :--- | :--- |
| **Sistema** | GET | `/api/status` | Ninguno | Retorna el estatus del API y el estado de la conexión a MySQL |
| **Sistema** | GET | `/api/init-data` | Ninguno | Obtiene en una sola petición todos los catálogos y tablas maestras para poblar selectores en el Frontend |
| **Autenticación** | POST | `/api/auth/login` | JSON (`LoginRequest`) | Inicia sesión del usuario. Compara clave en texto plano |
| **Usuarios** | GET | `/api/usuarios` | Ninguno | Lista todos los usuarios registrados |
| **Usuarios** | GET | `/api/usuarios/{id}`| `id` (path) | Detalle de un usuario |
| **Usuarios** | POST | `/api/usuarios` | JSON (`UsuarioCreate`) | Crea un usuario administrador/inspector/operario |
| **Usuarios** | PUT | `/api/usuarios/{id}`| `id` (path), JSON (`UsuarioUpdate`) | Actualiza parcialmente campos del usuario |
| **Usuarios** | DELETE| `/api/usuarios/{id}`| `id` (path) | Elimina un usuario |
| **Turnos** | GET/POST/PUT/DELETE | `/api/turnos` y `/api/turnos/{id}` | Varios | Operaciones CRUD de turnos horarios |
| **Máquinas** | GET/POST/PUT/DELETE | `/api/maquinas` y `/api/maquinas/{id}` | Varios | Operaciones CRUD de máquinas IS formadoras |
| **Secciones** | GET/POST/PUT/DELETE | `/api/secciones` y `/api/secciones/{id}` | Varios | Secciones por máquina formadora |
| **Productos** | GET/POST/PUT/DELETE | `/api/productos` y `/api/productos/{id}` | Varios | Catálogo de envases (cervezas, refrescos, salsas) |
| **Catálogo Defectos** | GET/POST/PUT/DELETE | `/api/catalogo_defectos` y `/api/catalogo_defectos/{id}` | Varios | Catálogo de fallas físicas tipificadas |
| **Inspectores** | GET/POST/PUT/DELETE | `/api/inspectores` y `/api/inspectores/{id}` | Varios | Inspectores del departamento de calidad |
| **Tipos Paradas** | GET/POST/PUT/DELETE | `/api/tipos_paradas` y `/api/tipos_paradas/{id}` | Varios | Configuración de los tipos de paradas mecánicas |
| **Módulo Producción** | GET | `/api/produccion` | Filtros opcionales | Lista registros de producción por turno con joins a máquina, producto, usuario |
| **Módulo Producción** | POST | `/api/produccion` | JSON (`ProduccionCreate`) | Guarda producción del turno (paletas, gruesas, retenidos) |
| **Módulo Producción** | PUT/DELETE | `/api/produccion/{id}` | `id` (path) | Edición y eliminación de registros de producción |
| **Módulo Inspección** | GET/POST/PUT/DELETE | `/api/inspecciones` y `/api/inspecciones/{id}` | Varios | Auditorías y control en caliente de calidad de envase |
| **Módulo Inspección** | GET/POST/PUT/DELETE | `/api/detalle_inspeccion` y `/api/detalle_inspeccion/{id}` | `id_inspeccion` (query) | Detalle granular de fallas encontradas por inspección |
| **Módulo Inspección** | GET/POST/PUT/DELETE | `/api/acciones_correctivas` y `/api/acciones_correctivas/{id}` | Varios | Planes de acción sobre desviaciones en caliente |
| **Máquinas (Paradas)**| GET/POST/PUT/DELETE | `/api/paradas` y `/api/paradas/{id}` | Varios | Paradas de línea, registro de duración en minutos |

---

## 5. Diseño y Flujo del Frontend (frontend/src/App.jsx)

El Frontend está implementado como una Aplicación de una Sola Página (SPA). 

### 5.1. Flujo de Navegación y Rutas
La navegación utiliza `HashRouter` para evitar problemas de reescritura de URLs en servidores web sencillos. El enrutamiento está protegido mediante el componente `<ProtectedRoute>` que redirige a `/` (Vista de Login / Dashboard) si no hay un usuario activo en el `localStorage`.

*   `/` (Home): Si no está autenticado, muestra la pantalla de inicio de sesión. Si lo está, presenta un Dashboard ejecutivo con indicadores rápidos del estado de conexión de la base de datos, métricas generales de producción y accesos rápidos a los módulos principales.
*   `/produccion` (Producción): Pantalla operativa para añadir, editar y listar la producción por turno. Incluye cálculos automáticos de gruesas empacadas, retenidas y observaciones asociadas.
*   `/inspecciones` (Inspección en Caliente): Interfaz para registrar auditorías de calidad a secciones específicas de máquinas, vinculando los defectos críticos, mayores o menores con sus respectivas cantidades y porcentajes.
*   `/paradas` (Paradas de Máquinas): Formulario para el control de paradas de secciones o máquinas completas, indicando la hora de inicio, fin y cálculo de tiempo muerto en minutos.
*   **Vistas de Configuración (Tablas Maestras)**: Pantallas CRUD completas y simplificadas para gestionar usuarios, turnos, máquinas, productos, inspectores, tipos de parada, moldes y premoldes.

### 5.2. Características y Experiencia de Usuario
*   **Modo Oscuro/Claro**: Cuenta con un selector de tema que inyecta variablesCSS dinámicas en el elemento `:root` (`App.jsx` lee del `localStorage`).
*   **Notificaciones Emergentes**: Incluye un sistema de alertas en pantalla tipo *Toast* gestionado por estado local (`notification`), con auto-cierre de 5 segundos.
*   **Carga Perezosa e Integración Eficiente**: Para optimizar el tráfico, los datos de catálogos e inicialización se descargan una sola vez a través de `/api/init-data` al autenticarse, manteniéndose en los estados globales correspondientes.

---

## 6. Variables de Entorno y Configuración

El proyecto emplea variables de entorno administradas por archivos `.env` cargados de forma jerárquica mediante `dotenv`:

*   `API_HOST`: Interfaz de red a escuchar por el backend (por defecto `0.0.0.0` para admitir llamadas externas).
*   `API_PORT`: Puerto de escucha del backend (por defecto `8000`).
*   `MYSQL_HOST`: IP o nombre de red del servidor MySQL (por defecto `localhost`).
*   `MYSQL_PORT`: Puerto de conexión a MySQL (por defecto `3306`).
*   `MYSQL_USER`: Nombre del usuario de base de datos (por defecto `root`).
*   `MYSQL_PASSWORD`: Contraseña del usuario de base de datos (por defecto vacía).
*   `MYSQL_DATABASE`: Nombre de la base de datos a crear y utilizar (por defecto `venvidrio`).
*   `VITE_API_URL` (o variable local): URL base a la cual el frontend de React realizará las llamadas HTTP (por defecto `http://localhost:8000`).

---

## 7. Instrucciones para la Puesta en Marcha (Deployment)

### 7.1. Requisitos Previos
1.  Python 3.10 o superior instalado.
2.  Node.js v18 o superior con npm instalado.
3.  Servidor MySQL corriendo local o remotamente.

### 7.2. Configuración y Ejecución del Backend
1.  Abrir la consola en el directorio `/backend`.
2.  Instalar dependencias:
    ```bash
    pip install -r requirements.txt
    ```
3.  Verificar que los datos de acceso en `.env` (o en su defecto `config.py`) apunten correctamente al servidor MySQL activo.
4.  Lanzar el servidor ASGI:
    ```bash
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
    ```
    *Nota: En su primera ejecución, el backend se conectará a MySQL, creará automáticamente la base de datos `venvidrio`, creará todas las tablas requeridas ejecutando el archivo [init.sql](file:///c:/Users/njmar/OneDrive/Documents/PST%20IV/database/init.sql), y sembrará los registros base (como el usuario administrador `admin` con clave `admin123`).*

### 7.3. Configuración y Ejecución del Frontend
1.  Abrir la consola en el directorio `/frontend`.
2.  Instalar las dependencias de npm:
    ```bash
    npm install
    ```
3.  Ejecutar el servidor local en modo desarrollo:
    ```bash
    npm run dev
    ```
4.  El frontend se desplegará localmente, usualmente en `http://localhost:5173`. Acceder en el navegador y usar las credenciales de prueba sembradas:
    *   **Usuario**: `admin`
    *   **Contraseña**: `admin123`
