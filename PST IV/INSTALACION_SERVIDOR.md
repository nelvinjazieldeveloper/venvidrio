# Instalación del sistema en el servidor

Esta guía describe cómo desplegar el proyecto Venvidrio - Zona Caliente en el servidor Windows indicado en `Informacion Servidor.docx` (Windows Server 2012/R2). Incluye la API, la base de datos, el sitio web y las opciones para Ollama y la aplicación móvil.

## 1. Antes de instalar

### Compatibilidad del servidor

El backend intenta conectarse primero a PostgreSQL y, si no logra conectarse o inicializar el esquema, usa MySQL como fallback. `database/init.sql` se conserva como fuente del esquema y el backend adapta sus instrucciones MySQL al inicializar PostgreSQL.

Windows Server 2012/R2 ya no recibe soporte de seguridad general. Es preferible desplegar en una versión de Windows Server con soporte vigente. Si debe mantenerse ese servidor, úselo en una red interna controlada, limite los puertos accesibles y publique el sitio únicamente mediante HTTPS.

### Componentes

- Python 3.10 de 64 bits para el backend. La versión 3.10.11 indicada en la documentación del servidor es adecuada para este proyecto.
- PostgreSQL como base primaria, con el puerto TCP 5432 accesible desde el backend.
- MySQL o MariaDB opcional como fallback, con el puerto TCP 3306 accesible desde el backend.
- Nginx para Windows para servir el frontend y reenviar las peticiones API al backend.
- Node.js y npm en una máquina compatible para compilar el frontend y, si corresponde, la app móvil. No es necesario instalar Node.js en el servidor si se copia allí el resultado compilado.
- Ollama en el servidor únicamente si se habilita el chatbot con modelos locales.

El proyecto incluye una app Expo para Android/iOS. Esa app no se instala como servicio en el servidor: se configura con la URL pública/interna de la API y se compila/distribuye por separado.

## 2. Copiar el proyecto

1. Copie el repositorio completo a una ruta estable, por ejemplo `C:\venvidrio`.
2. Asegúrese de incluir `backend`, `database`, `frontend`, `chatbot-movil`, `backend\embeddings.json`, `backend\uploads` y el PDF del manual si se necesitará regenerar los embeddings.
3. No copie un entorno virtual (`venv`) ni `node_modules` desde otra computadora. Se crean en el entorno donde se ejecuta cada componente.
4. No publique ni comparta los archivos `.env`; contienen configuración y pueden contener credenciales.

En los comandos siguientes se usa `C:\venvidrio`. Sustituya esa ruta si instaló el proyecto en otra ubicación.

## 3. Preparar PostgreSQL y MySQL fallback

### PostgreSQL (primera opción)

Instale y arranque PostgreSQL. Cree un usuario exclusivo y la base de datos antes de iniciar la API; el backend puede crear tablas, pero no crea bases de datos PostgreSQL:

```sql
CREATE ROLE venvidrio_app LOGIN PASSWORD 'CAMBIAR_POR_UNA_CLAVE_SEGURA';
CREATE DATABASE venvidrio OWNER venvidrio_app ENCODING 'UTF8';
```

Ejecute `CREATE ROLE` y `CREATE DATABASE` desde `psql` con una cuenta administradora; `CREATE DATABASE` debe ejecutarse fuera de una transacción. Si PostgreSQL está en otro equipo, configure `POSTGRES_HOST` con su DNS/IP y permita TCP 5432 solo desde el servidor de la API. Si el host, usuario, clave o base no permiten conectar, el backend probará MySQL.

### MySQL/MariaDB (fallback)

Instale y arranque MySQL/MariaDB si desea que el servicio continúe disponible cuando PostgreSQL no responda. Para una base local, use `127.0.0.1`. Desde el cliente MySQL, cree una base y un usuario exclusivo:

```sql
CREATE DATABASE IF NOT EXISTS venvidrio
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'venvidrio_app'@'127.0.0.1' IDENTIFIED BY 'CAMBIAR_POR_UNA_CLAVE_SEGURA';
GRANT ALL PRIVILEGES ON venvidrio.* TO 'venvidrio_app'@'127.0.0.1';
```

Si MySQL está en otro equipo, cambie `MYSQL_HOST` en `backend\.env` por su DNS/IP y permita TCP 3306 solo desde el servidor de la API. No exponga ninguna base de datos a Internet.

Al iniciar, el backend intenta PostgreSQL primero y ejecuta allí el esquema convertido. Si no puede conectarse o inicializarlo, prepara la base MySQL y aplica `database/init.sql`. Los dos motores guardan datos independientes: el fallback no copia ni replica escrituras entre PostgreSQL y MySQL. Si se cambia al fallback durante una caída, los datos escritos en MySQL no se incorporan automáticamente a PostgreSQL al recuperarse. El backend permanece en el motor elegido hasta reiniciarse; al iniciar de nuevo prueba PostgreSQL primero.

## 4. Configurar e iniciar la API

Abra PowerShell:

```powershell
Set-Location C:\venvidrio\backend
py -3.10 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Cree `C:\venvidrio\backend\.env` con los valores del entorno. Ejemplo con ambas bases locales:

```dotenv
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5432
POSTGRES_USER=venvidrio_app
POSTGRES_PASSWORD=CLAVE_POSTGRES
POSTGRES_DATABASE=venvidrio
POSTGRES_CONNECT_TIMEOUT=2

MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=venvidrio_app
MYSQL_PASSWORD=CLAVE_MYSQL
MYSQL_DATABASE=venvidrio
API_HOST=127.0.0.1
API_PORT=8000
```

Use claves reales y distintas para cada motor. El backend carga `backend/.env`; no almacene este archivo en control de versiones. `API_HOST` y `API_PORT` existen en la configuración, pero la dirección de escucha efectiva la determina el comando de Uvicorn. Para el despliegue detrás de Nginx, inicie la API solo en la interfaz local:

```powershell
Set-Location C:\venvidrio\backend
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Mantenga este proceso ejecutándose. Para operación permanente, configúrelo como servicio de Windows con un administrador de servicios (por ejemplo, NSSM), usando:

- Ejecutable: `C:\venvidrio\backend\.venv\Scripts\python.exe`
- Argumentos: `-m uvicorn main:app --host 127.0.0.1 --port 8000`
- Directorio de inicio: `C:\venvidrio\backend`
- Inicio automático y reinicio si el proceso falla

No use `--reload` en el servidor. El backend sirve los archivos cargados desde `/uploads`; conserve la carpeta `backend\uploads` y haga copias de seguridad.

## 5. Configurar y publicar el frontend web

La web se compila en una máquina con una versión de Node.js compatible con Vite 8. En esa máquina:

1. Cree `frontend/.env.production` antes de compilar. Si el sitio y la API se publican con el mismo host y Nginx reenvía `/api` al backend, use el origen del sitio, sin `/api` ni barra final:

   ```dotenv
   VITE_API_URL=http://NOMBRE_O_IP_DEL_SERVIDOR
   ```

   Si hay HTTPS, use `https://NOMBRE_DEL_SERVIDOR`. Para publicar la API en un host/puerto independiente, indique aquí su URL completa, por ejemplo `https://api.ejemplo.com`.

2. Compile y copie el directorio generado al servidor:

   ```powershell
   Set-Location ruta\al\proyecto\frontend
   npm install
   npm run build
   ```

   El resultado queda en `frontend\dist`. Copie su contenido, por ejemplo, a `C:\venvidrio\frontend\dist` en el servidor. `VITE_API_URL` queda incorporada en los archivos generados durante el build; cambiar el `.env` en el servidor después de compilar no cambia la URL.

3. Configure Nginx para servir `dist` y reenviar la API y los archivos subidos al backend. Ejemplo de bloque `server` para HTTP interno:

   ```nginx
   server {
       listen 80;
       server_name _;
       root C:/venvidrio/frontend/dist;
       index index.html;
       client_max_body_size 20m;

       location / {
           try_files $uri $uri/ /index.html;
       }

       location /api/ {
           proxy_pass http://127.0.0.1:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }

       location /uploads/ {
           proxy_pass http://127.0.0.1:8000;
       }

       location /docs {
           proxy_pass http://127.0.0.1:8000;
       }

       location /openapi.json {
           proxy_pass http://127.0.0.1:8000;
       }
   }
   ```

   Valide la configuración con `nginx.exe -t` y recargue Nginx. La sintaxis de rutas de Windows debe usar `/` dentro de `nginx.conf`. Para acceso desde otras computadoras, permita en el firewall solo el puerto web (80/443); mantenga 8000 cerrado al exterior porque Nginx se comunica con Uvicorn por loopback.

Si no se usa Nginx y se accede directamente a Uvicorn, el backend debe escuchar en `0.0.0.0`, el firewall debe permitir el puerto 8000 desde la red autorizada y `VITE_API_URL` debe apuntar a `http://IP_O_DNS_DEL_SERVIDOR:8000`. No combine esta modalidad con el ejemplo de Nginx sin ajustar la URL.

## 6. URLs `localhost`: qué cambiar y qué dejar

`localhost` siempre significa “esta misma computadora”. En el navegador de cada usuario o en un teléfono, no apunta al servidor. Use el nombre DNS/IP asignado al servidor para las direcciones que consumen los clientes.

| Ubicación | Uso | Acción en el servidor |
| --- | --- | --- |
| `frontend/src/App.jsx` | URL base de la API web; tiene el fallback `http://localhost:8000`. | No edite el fallback para cada despliegue. Defina `VITE_API_URL` en `frontend/.env.production` antes de `npm run build`, o compile con la variable equivalente. Con Nginx, use el origen del sitio, por ejemplo `https://sistema.ejemplo.com`. |
| `chatbot-movil/src/app/index.tsx` | URL de API móvil escrita directamente en el código (`10.0.2.2` para emulador Android y `localhost` para otros casos). | Para una app instalada en un teléfono, reemplace esa constante por la URL del servidor accesible desde el dispositivo, por ejemplo `https://sistema.ejemplo.com`, y vuelva a compilar/distribuir la app. `10.0.2.2` solo sirve para el emulador Android conectado al backend local de desarrollo. |
| `backend/.env` (`POSTGRES_HOST`, `MYSQL_HOST`) | PostgreSQL primario y MySQL fallback. | Configure cada host por separado. Use `127.0.0.1` para el motor local o el DNS/IP de su servidor de base de datos. PostgreSQL se intenta primero. |
| `backend/chatbot_service.py` | Llamadas del backend a Ollama (`localhost:11434`, embeddings y chat). | Déjelo local si Ollama está instalado en el mismo servidor. Si Ollama está en otra máquina, cambie las dos URL a su host interno y configure Ollama/firewall para aceptar esa conexión. No use la URL pública del frontend aquí. |
| `backend/generate_embeddings.py` | URL de Ollama al regenerar `embeddings.json`. | Solo cámbiela si ejecutará ese script y Ollama está en otro host. No se necesita regenerar embeddings si se conserva el archivo existente y el manual no cambia. |

El `.env.example` de la raíz es una plantilla, no la configuración activa de todos los componentes. El backend carga `backend/.env`; Vite carga las variables de su directorio (`frontend/.env.production` para el build de producción). La app móvil, en el estado actual, no lee `VITE_API_URL`.

Si Ollama está en otro equipo, además de actualizar las URL del backend, configúrelo para escuchar en una interfaz alcanzable y limite el puerto 11434 al servidor API. La configuración actual no admite una URL Ollama por variable de entorno: se editan las constantes indicadas arriba.

## 7. Chatbot local (opcional)

En el servidor donde se ejecuta el backend, instale e inicie Ollama. Descargue los modelos que el código solicita:

```powershell
ollama pull nomic-embed-text
ollama pull llama3.2
```

Verifique que Ollama responde en `http://127.0.0.1:11434` desde el propio servidor. El backend espera los endpoints `/api/embeddings` y `/v1/chat/completions`. Mantenga Ollama ejecutándose como servicio junto con la API.

El repositorio ya incluye `backend/embeddings.json`. Para regenerarlo a partir del PDF, ejecute `backend/generate_embeddings.py` con Ollama activo y PyMuPDF instalado (`python -m pip install pymupdf`). Esto puede tardar varios minutos. Si solo se despliega el chatbot y no cambia el manual, conserve el JSON existente.

## 8. Aplicación móvil (opcional)

1. En `chatbot-movil/src/app/index.tsx`, configure `API_BASE_URL` con el host público/interno que puedan alcanzar los teléfonos. No use `localhost` ni `10.0.2.2` en una app instalada en dispositivos reales.
2. Compile la aplicación Expo con el flujo de Android/iOS utilizado por el equipo (local o EAS) y distribuya el artefacto generado a los dispositivos.
3. Para producción, use HTTPS. Android/iOS pueden bloquear tráfico HTTP sin cifrar según la configuración de la app y del sistema.

La app móvil es el chatbot Expo; no reemplaza ni contiene el sitio de gestión web.

## 9. Verificación y puesta en marcha

1. Compruebe que PostgreSQL está iniciado y que la cuenta configurada puede conectarse a `venvidrio`. Si no está disponible, confirme también MySQL/MariaDB si se espera fallback.
2. Inicie la API y abra en el servidor `http://127.0.0.1:8000/api/status`. Debe responder con `status: online` y `db_connected: true`.
3. Abra `http://NOMBRE_O_IP_DEL_SERVIDOR/api/status` desde un equipo cliente. Si usa Nginx, debe llegar a la misma API sin exponer el puerto 8000.
4. Abra la URL del sitio y pruebe inicio de sesión, lectura de catálogos, creación/consulta de registros y acceso a archivos subidos.
5. Si habilitó el chatbot, envíe una consulta y compruebe que Ollama tiene ambos modelos cargados.
6. Revise los registros de Uvicorn/Nginx y las reglas de Firewall de Windows ante errores de conexión.

El archivo `database/init.sql` crea un usuario inicial `admin` con clave `admin123`. Cámbiela o desactive esa cuenta antes de que el sistema sea usado con datos reales. La autenticación actual compara claves en texto plano; este proyecto necesita endurecimiento de seguridad antes de exponerse a Internet. No publique la API, PostgreSQL, MySQL u Ollama directamente en Internet.

## 10. Actualizaciones y respaldos

- Antes de actualizar, haga un respaldo de la base de datos, `backend/uploads`, los archivos `.env` y `backend/embeddings.json`.
- Para un cambio web, vuelva a compilar con la URL correcta, sustituya `frontend/dist` y recargue Nginx.
- Para un cambio de backend, actualice el código/dependencias en el entorno virtual y reinicie el servicio Uvicorn.
- No vuelva a inicializar ni sobrescriba una base de datos de producción sin validar previamente el SQL y contar con un respaldo restaurable.
