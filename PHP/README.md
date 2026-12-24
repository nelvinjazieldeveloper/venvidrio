# API PHP para XAMPP

La API PHP reemplaza el backend FastAPI y conserva las rutas `/api/...` usadas por el frontend. Está escrita para PHP 7.0.32 o superior con `pdo_mysql`, `fileinfo`, `mbstring` y, para el chatbot, `curl` habilitados en XAMPP. PHP 7.0 está fuera de soporte de seguridad; para un servidor expuesto se recomienda actualizar PHP.

## Instalación

1. Inicie Apache y MySQL desde el panel de XAMPP.
2. En phpMyAdmin, importe `database/init.sql` para crear la base `venvidrio` y sus tablas. Si ya existe, haga primero un respaldo.
3. Para usar la configuración predeterminada, copie el contenido de `frontend/dist` a `C:\xampp\htdocs\` y esta carpeta `PHP` como `C:\xampp\htdocs\PHP\`. Deben quedar `C:\xampp\htdocs\index.html` y `C:\xampp\htdocs\PHP\api\index.php`.
4. Abra el sitio en `http://localhost/`. El frontend usa `/PHP` como base de API por defecto. Si publica todo bajo una carpeta, por ejemplo `C:\xampp\htdocs\venvidrio\`, compile con `VITE_API_URL=/venvidrio/PHP` en `frontend/.env.production` antes de ejecutar `npm run build`.
5. Para habilitar el chatbot, cree `C:\xampp\htdocs\PHP\data\` y copie `backend\embeddings.json` del repositorio a `C:\xampp\htdocs\PHP\data\embeddings.json`. La carpeta `PHP/data` bloquea el acceso HTTP directo al archivo. Como alternativa, configure `VENVIDRIO_CHAT_KNOWLEDGE_PATH` en Apache con la ruta absoluta al JSON fuera de `htdocs`.

Para crear o restablecer el acceso inicial, importe `PHP/crear_admin_inicial.sql` desde phpMyAdmin. Las credenciales son `admin` / `admin123`; al volver a ejecutar el script se restablece esa contraseña y se activa la cuenta. Cámbiela después del primer inicio de sesión.

Para mostrar y guardar planos PDF en el catálogo de Moldes, importe una vez `PHP/migracion_planos_moldes.sql` desde phpMyAdmin. En instalaciones nuevas, `database/init.sql` ya crea esa columna.

La configuración por defecto asume MySQL local de XAMPP, base `venvidrio`, usuario `root` y contraseña vacía. Para otro usuario/contraseña, configure las variables de entorno de Apache `VENVIDRIO_DB_HOST`, `VENVIDRIO_DB_PORT`, `VENVIDRIO_DB_NAME`, `VENVIDRIO_DB_USER` y `VENVIDRIO_DB_PASSWORD`.

La carpeta `PHP/uploads/moldes` debe permitir escritura al usuario que ejecuta Apache. Los archivos PDF se guardan allí y se publican bajo `/PHP/uploads/moldes/`.

## Chatbot

El resto de la API funciona sin Python ni Ollama. Las rutas `/api/chat` y la generación de embeddings de `/api/fichas-fallas` requieren Ollama en `127.0.0.1:11434` y los modelos `nomic-embed-text` y `llama3.2`. El manual se carga desde `PHP/data/embeddings.json`, desde `backend/embeddings.json` si está disponible, o desde la ruta definida en `VENVIDRIO_CHAT_KNOWLEDGE_PATH`. Si no se encuentra el archivo y aún no hay fichas de fallas guardadas en la base de datos, `/api/chat` devuelve un error HTTP 503 con instrucciones.

Compruebe la instalación en `http://localhost/PHP/api/status` (o ajuste la URL si publicó el sitio en una subcarpeta). Debe responder `status: online` y `db_connected: true`.