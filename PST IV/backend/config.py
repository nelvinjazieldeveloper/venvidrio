import os
from dotenv import load_dotenv

# Cargar variables desde archivo .env si existe, sobrescribiendo variables de entorno del sistema
load_dotenv(override=True)

class Settings:
    PROJECT_NAME: str = "PST Inventory Management API"
    PROJECT_VERSION: str = "1.0.0"

    # PostgreSQL es el motor preferido; MySQL queda como fallback.
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "127.0.0.1")
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "postgres")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "")
    POSTGRES_DATABASE: str = os.getenv("POSTGRES_DATABASE", "venvidrio")
    POSTGRES_PORT: int = int(os.getenv("POSTGRES_PORT", 5432))
    POSTGRES_CONNECT_TIMEOUT: int = int(os.getenv("POSTGRES_CONNECT_TIMEOUT", 2))

    # Configuración de MySQL para el fallback
    MYSQL_HOST: str = os.getenv("MYSQL_HOST", "localhost")
    MYSQL_USER: str = os.getenv("MYSQL_USER", "root")
    MYSQL_PASSWORD: str = os.getenv("MYSQL_PASSWORD", "")
    MYSQL_DATABASE: str = os.getenv("MYSQL_DATABASE", "venvidrio")
    MYSQL_PORT: int = int(os.getenv("MYSQL_PORT", 3306))
    
    # Configuración del servidor de desarrollo
    API_PORT: int = int(os.getenv("API_PORT", 8000))
    API_HOST: str = os.getenv("API_HOST", "0.0.0.0")

settings = Settings()
