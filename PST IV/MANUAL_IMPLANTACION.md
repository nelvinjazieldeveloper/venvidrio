# Manual de implantación

## Venvidrio — Zona Caliente

| Control del documento | Valor |
|---|---|
| Tipo de documento | Manual de implantación |
| Sistema | Venvidrio — Zona Caliente |
| Arquitectura cubierta | Frontend web React/Vite, API PHP y MySQL/MariaDB |
| Entorno de referencia | Windows con XAMPP |
| Versión del documento | 1.0 |
| Fecha | 10 de noviembre de 2026 |
| Elaborado por / Aprobado por | Por completar |

## 1. Propósito

Establecer los pasos para preparar, publicar, verificar y mantener el sistema Venvidrio — Zona Caliente en un servidor Windows con XAMPP. Esta guía describe el despliegue web actual, que utiliza el frontend React y la API PHP del directorio `PHP`.

El backend Python/FastAPI y Nginx constituyen una modalidad de despliegue distinta. No se deben combinar sus instrucciones, variables de entorno ni rutas con las de XAMPP. Este manual cubre únicamente la modalidad XAMPP con API PHP.

## 2. Alcance y arquitectura

En el despliegue cubierto por este manual:

1. Apache sirve los archivos estáticos del frontend compilado.
2. Apache ejecuta la API PHP ubicada bajo `PHP`.
3. La API PHP se conecta a MySQL o MariaDB mediante PDO MySQL.
4. Ollama es un servicio opcional requerido para las funciones del asistente de IA.

El frontend usa `/PHP` como dirección predeterminada de la API. Si se publica dentro de una subcarpeta, la URL de API debe configurarse antes de compilar el frontend.

## 3. Requisitos previos

### Servidor

- Windows con una versión que reciba actualizaciones de seguridad. Evite versiones de Windows sin soporte; si no es posible actualizar, restrinja el servidor a una red interna controlada.
- XAMPP compatible con PHP 8.x y MySQL/MariaDB.
- Apache y MySQL/MariaDB instalados y habilitados para iniciar como servicios o iniciarse de forma controlada.
- Extensiones de PHP habilitadas: `pdo_mysql`, `fileinfo` y `mbstring`. Para las funciones del asistente que usan Ollama, también se requiere `curl`.
- Espacio suficiente para la aplicación, la base de datos, los archivos PDF cargados y las copias de seguridad.

### Equipo de preparación

- Node.js y npm compatibles con Vite 8 para instalar dependencias y compilar el frontend. No es necesario instalar Node.js en el servidor si solo se copiará el resultado compilado.
- Cliente MySQL o phpMyAdmin para inicializar y mantener la base de datos.
- El código fuente del proyecto, en particular `frontend`, `PHP` y `database`.

## 4. Preparación del servidor

1. Instale XAMPP desde una fuente aprobada por la organización.
2. Inicie Apache y MySQL desde el panel de XAMPP y confirme que ambos servicios quedan activos.
3. Compruebe en la configuración de PHP que las extensiones requeridas están habilitadas. Reinicie Apache después de cualquier cambio de configuración.
4. Reserve una ruta estable para publicar el sitio. En este manual se utilizará `C:\xampp\htdocs\venvidrio`.
5. Si el sistema debe ser accesible desde otros equipos, configure el nombre DNS o la dirección IP del servidor, el firewall y HTTPS antes de anunciar la URL.

> **Seguridad:** no publique en Internet la configuración predeterminada de desarrollo de XAMPP. En especial, no exponga phpMyAdmin ni permita conexiones públicas al puerto de la base de datos.

## 5. Instalación de la base de datos

### 5.1 Crear el esquema inicial

1. Abra phpMyAdmin desde el servidor o conéctese mediante un cliente MySQL autorizado.
2. Importe el archivo `database/init.sql`. Este crea la base `venvidrio`, las tablas y los datos iniciales definidos por el proyecto.
3. Revise que las tablas se hayan creado sin errores.

Si la base ya existe y contiene información, no vuelva a importar el esquema sin revisar el efecto de cada sentencia y generar primero un respaldo restaurable.

### 5.2 Crear un usuario de base de datos para la aplicación

Para un servidor, cree un usuario exclusivo para la aplicación y otorgue acceso solamente a la base `venvidrio`. Sustituya la contraseña de ejemplo por una contraseña única, larga y almacenada de forma segura.

Ejemplo para una base local:

```sql
CREATE USER 'venvidrio_app'@'127.0.0.1'
  IDENTIFIED BY 'REEMPLAZAR_POR_UNA_CLAVE_SEGURA';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX
  ON venvidrio.*
  TO 'venvidrio_app'@'127.0.0.1';
```

Los permisos requeridos pueden variar entre la inicialización, la operación y las actualizaciones. Si se separan las cuentas de operación y migración, mantenga los privilegios de administración fuera de la cuenta usada por la aplicación.

### 5.3 Configurar la conexión PHP

La API acepta las siguientes variables de entorno:

| Variable | Ejemplo local | Descripción |
|---|---|---|
| `VENVIDRIO_DB_HOST` | `127.0.0.1` | Servidor de base de datos |
| `VENVIDRIO_DB_PORT` | `3306` | Puerto MySQL/MariaDB |
| `VENVIDRIO_DB_NAME` | `venvidrio` | Nombre de la base de datos |
| `VENVIDRIO_DB_USER` | `venvidrio_app` | Usuario exclusivo de la aplicación |
| `VENVIDRIO_DB_PASSWORD` | No documentar aquí | Contraseña de la base de datos |

Configure estas variables en el entorno con el que se inicia el servicio Apache y reinicie Apache para que las tome. No guarde credenciales reales en el repositorio ni en este manual.

`PHP/config.php` tiene valores predeterminados orientados a una instalación local de XAMPP (`root`, sin contraseña). No use esos valores predeterminados en un servidor compartido o accesible por la red.

### 5.4 Usuario inicial

El archivo `PHP/crear_admin_inicial.sql` crea o reactiva el usuario administrador inicial con las credenciales `admin` / `admin123`. El script también restablece esa contraseña si se ejecuta otra vez.

- Ejecútelo solo si necesita crear o recuperar ese acceso.
- No lo ejecute repetidamente ni lo deje como procedimiento de recuperación sin autorización.
- Cambie la contraseña inicial y establezca el procedimiento institucional para custodiar la cuenta.
- La autenticación implementada actualmente compara contraseñas en texto plano. Este estado debe tratarse como una limitación de seguridad importante: la instalación no debe exponerse directamente a Internet ni utilizarse con datos sensibles hasta que la autenticación sea corregida y revisada.

### 5.5 Migración opcional de planos de moldes

En una base recién creada por `database/init.sql`, la columna `plano_pdf` ya está definida. Para una base existente que no tenga esa columna, genere un respaldo y luego ejecute `PHP/migracion_planos_moldes.sql` una sola vez. El script comprueba si la columna existe antes de añadirla.

## 6. Compilación y publicación del frontend

### 6.1 Seleccionar la ruta de publicación

Para la ruta de ejemplo `C:\xampp\htdocs\venvidrio`, el sitio se abrirá como `http://NOMBRE_O_IP/venvidrio/` y la API estará en `http://NOMBRE_O_IP/venvidrio/PHP/`.

### 6.2 Compilar el frontend para la subcarpeta

En el equipo de preparación, abra PowerShell y ejecute:

```powershell
Set-Location RUTA\AL\PROYECTO\frontend
npm ci
$env:VITE_API_URL = "/venvidrio/PHP"
npm run build
Remove-Item Env:VITE_API_URL
```

El contenido compilado queda en `frontend\dist`. La dirección `VITE_API_URL` queda incorporada en la compilación; cambiarla en el servidor después no modifica los archivos generados. Para cambiar el prefijo, vuelva a compilar con la dirección correspondiente.

Si se publica en la raíz del host con la estructura esperada por el proyecto, la ruta predeterminada `/PHP` puede utilizarse y no es necesario definir `VITE_API_URL`.

### 6.3 Copiar los archivos al servidor

En `C:\xampp\htdocs\venvidrio`, disponga el contenido de esta forma:

```text
C:\xampp\htdocs\venvidrio\
├── index.html             (copiado desde frontend\dist)
├── assets\                (copiado desde frontend\dist)
├── ...                    (resto del contenido de frontend\dist)
└── PHP\
    ├── api\
    │   └── index.php
    ├── config.php
    └── uploads\
        └── moldes\
```

Copie el **contenido** de `frontend\dist`, no la carpeta `dist` como un nivel adicional. No sobrescriba archivos de otros sitios que ya existan en `htdocs`.

Mantenga juntos `PHP\api\index.php` y `PHP\config.php`. La carpeta `PHP\uploads\moldes` debe existir y permitir escritura únicamente al usuario que ejecuta Apache; allí se almacenan los planos PDF cargados.

## 7. Asistente con Ollama (opcional)

Las funciones operativas de la API no requieren Python ni Ollama. El asistente IA requiere Ollama, accesible desde el servidor, con los modelos solicitados por la aplicación:

```powershell
ollama pull nomic-embed-text
ollama pull llama3.2
```

Mantenga Ollama iniciado y limite el acceso a su puerto a los componentes autorizados. La API PHP busca `backend\embeddings.json` en la carpeta raíz del proyecto desplegado. Por ejemplo, para este manual debe estar en `C:\xampp\htdocs\venvidrio\backend\embeddings.json`. Si se publica solamente el frontend y `PHP`, el asistente no encontrará el índice de conocimiento.

Si habilita esta función, copie el archivo desde `backend` y configure Apache para denegar las solicitudes HTTP a esa carpeta, manteniendo el acceso del proceso PHP a nivel de sistema de archivos. No publique el contenido del directorio backend. FastAPI/Nginx es una arquitectura alternativa, no cubierta en este manual.

## 8. Verificación de la implantación

Realice las verificaciones desde el servidor y desde un equipo cliente autorizado:

1. En XAMPP, confirme que Apache y MySQL/MariaDB están activos.
2. Abra `http://localhost/venvidrio/PHP/api/status` en el servidor.
3. Confirme que la respuesta indica `status: online` y `db_connected: true`.
4. Desde un equipo cliente, abra `http://NOMBRE_O_IP/venvidrio/`.
5. Compruebe que carga la pantalla de acceso y que no hay errores de recursos o llamadas a la API en el navegador.
6. Inicie sesión con una cuenta autorizada.
7. Compruebe la lectura de catálogos y una operación de consulta; para pruebas de escritura, use datos de prueba acordados y compruebe su persistencia.
8. Si se usan planos PDF, pruebe una carga y una lectura, y confirme que el archivo queda en `PHP\uploads\moldes`.
9. Si se habilitó el asistente, realice una consulta de prueba y revise los registros de PHP y Ollama ante cualquier error.
10. Repita las pruebas después de reiniciar Apache y MySQL/MariaDB para comprobar que los servicios y la configuración persisten.

Para publicar bajo una ruta diferente de `/venvidrio`, recompile con el prefijo correcto y actualice todas las URL de comprobación.

## 9. Seguridad y operación

- Use HTTPS para el acceso de usuarios y limite el servicio a las redes autorizadas.
- Mantenga PHP, XAMPP, MySQL/MariaDB y Windows actualizados.
- Use una cuenta de base de datos exclusiva; evite `root` y contraseñas vacías.
- Restrinja permisos de escritura a `PHP\uploads\moldes` y valide el acceso a los archivos almacenados.
- No exponga phpMyAdmin, MySQL/MariaDB ni Ollama a redes públicas.
- No publique archivos `.env`, contraseñas, respaldos ni archivos de configuración con credenciales en el directorio web.
- La autenticación actual usa contraseñas en texto plano. Antes de utilizar el sistema con usuarios o datos reales, planifique y aplique un cambio de autenticación con almacenamiento seguro de contraseñas y una revisión de seguridad.
- Documente responsables de operación, contacto de soporte, URL oficial y procedimiento de recuperación antes de habilitar el servicio.

## 10. Respaldo, actualización y recuperación

### Respaldo

Defina un calendario aprobado y almacene copias en una ubicación protegida, distinta del servidor. Incluya como mínimo:

- Base de datos `venvidrio`.
- `PHP\uploads\moldes`.
- `backend\embeddings.json`, si el asistente IA está habilitado.
- Configuración de Apache y variables de entorno necesarias para recuperar el servicio.
- Versión exacta del código y del frontend compilado que se encuentra en producción.

Compruebe periódicamente que se puede restaurar una copia en un entorno de prueba.

### Actualización

1. Avise a los usuarios y establezca una ventana de mantenimiento.
2. Respalde la base de datos, los archivos subidos y la versión actualmente publicada.
3. Revise los cambios de esquema o migraciones antes de ejecutarlos.
4. Compile el frontend con la URL correcta de la API.
5. Sustituya de forma controlada los archivos de frontend y PHP, sin borrar archivos subidos ni configuraciones locales.
6. Reinicie Apache si cambió PHP, sus variables de entorno o su configuración.
7. Repita las verificaciones de la sección 8.
8. Si la verificación falla, restaure la versión anterior y los datos desde las copias verificadas.

## 11. Diagnóstico básico

| Síntoma | Comprobación inicial |
|---|---|
| `localhost` carga la página de XAMPP, no Venvidrio | Confirme la ubicación del `index.html` y la URL de la subcarpeta. |
| La API devuelve `404` | Confirme que `PHP\api\index.php` está bajo la ruta publicada y que `VITE_API_URL` coincide con esa ruta. |
| La API devuelve error de conexión a base de datos | Revise el servicio MySQL/MariaDB, el nombre de la base, los permisos y las variables de entorno de Apache. |
| La página carga, pero faltan estilos o scripts | Confirme que copió todo el contenido de `frontend\dist` y que no se publicó dentro de un nivel extra `dist`. |
| No se pueden guardar planos PDF | Revise que `PHP\uploads\moldes` exista y tenga permisos de escritura para Apache. |
| El asistente no responde | Compruebe Ollama, ambos modelos, conectividad local y la disponibilidad de `backend\embeddings.json`. |
| Los cambios de URL no surten efecto | Vuelva a compilar el frontend con la variable `VITE_API_URL` correcta y vuelva a publicar los archivos generados. |

## 12. Criterio de aceptación

La implantación puede considerarse lista para pruebas funcionales cuando:

- La API responde en la ruta publicada y confirma conexión a la base de datos.
- El frontend carga desde la URL acordada y puede comunicarse con la API.
- Los usuarios de prueba autorizados pueden iniciar sesión y recorrer los módulos previstos.
- Las cargas de archivos requeridas funcionan y quedan en el directorio esperado.
- Los respaldos y responsables de operación están definidos.

La disponibilidad técnica no equivale a aprobación para exponer el servicio o almacenar datos reales. La limitación actual de autenticación descrita en este manual debe resolverse antes de ese uso.
