<?php
declare(strict_types=1);

// Override these values with environment variables on the XAMPP server.
const DB_HOST_DEFAULT = '127.0.0.1';
const DB_PORT_DEFAULT = '3306';
const DB_NAME_DEFAULT = 'venvidrio';
const DB_USER_DEFAULT = 'root';
const DB_PASS_DEFAULT = '';

function database(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = getenv('VENVIDRIO_DB_HOST') ?: DB_HOST_DEFAULT;
    $port = getenv('VENVIDRIO_DB_PORT') ?: DB_PORT_DEFAULT;
    $name = getenv('VENVIDRIO_DB_NAME') ?: DB_NAME_DEFAULT;
    $user = getenv('VENVIDRIO_DB_USER') ?: DB_USER_DEFAULT;
    $password = getenv('VENVIDRIO_DB_PASSWORD');
    if ($password === false) {
        $password = DB_PASS_DEFAULT;
    }

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
    $connection = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $connection;
}