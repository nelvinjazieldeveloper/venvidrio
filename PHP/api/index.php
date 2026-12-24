<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';
date_default_timezone_set('America/Caracas');

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

final class ApiException extends RuntimeException
{
    public $status;

    public function __construct(int $status, string $message)
    {
        parent::__construct($message);
        $this->status = $status;
    }
}

function respond($data, int $status = 200)
{
    http_response_code($status);
    if ($status !== 204) {
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    exit;
}

function fail(int $status, string $message)
{
    throw new ApiException($status, $message);
}

function requestBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail(400, 'El cuerpo de la solicitud debe ser JSON válido.');
    }
    return $data;
}

function routeParts(): array
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    if (!preg_match('#/api(?:/|$)(.*)$#', $path, $match)) {
        return [];
    }
    $tail = trim($match[1], '/');
    return $tail === '' ? [] : explode('/', $tail);
}

function dbRows(PDO $pdo, string $sql, array $params = []): array
{
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    return $statement->fetchAll();
}

function dbRow(PDO $pdo, string $sql, array $params = [])
{
    $statement = $pdo->prepare($sql);
    $statement->execute($params);
    $row = $statement->fetch();
    return $row === false ? null : $row;
}

function publicRow($row)
{
    if ($row !== null) {
        unset($row['clave']);
    }
    return $row;
}

function attachApprovalDetails(PDO $pdo, array $row): array
{
    $row['mediciones'] = dbRows($pdo, 'SELECT * FROM mediciones_cpk WHERE aprobacion_id = ? ORDER BY id_medicion', [$row['id_aprobacion']]);
    $row['checklist'] = dbRows($pdo, 'SELECT * FROM checklist_conformidad WHERE aprobacion_id = ? ORDER BY id_checklist', [$row['id_aprobacion']]);
    return $row;
}

function withEquipmentLife(array $row): array
{
    $row['vida_util_remanente'] = round(max(0, (float)($row['vida_util_maxima_gruesas'] ?? 0) - (float)($row['gruesas_acumuladas'] ?? 0)), 2);
    return $row;
}

$resources = [
    'usuarios' => ['table' => 'usuarios', 'pk' => 'id_usuario', 'order' => 'id_usuario DESC', 'sql' => 'SELECT id_usuario, nombre, apellido, usuario, cargo, rol, estado, fecha_registro FROM usuarios'],
    'turnos' => ['table' => 'turnos', 'pk' => 'id_turno', 'sql' => 'SELECT * FROM turnos'],
    'grupos' => ['table' => 'grupos', 'pk' => 'id_grupo', 'order' => 'codigo_grupo', 'sql' => 'SELECT * FROM grupos'],
    'maquinas' => ['table' => 'maquinas', 'pk' => 'id_maquina', 'order' => 'codigo', 'sql' => 'SELECT * FROM maquinas'],
    'secciones' => ['table' => 'secciones', 'pk' => 'id_seccion', 'order' => 'm.codigo, s.numero_seccion', 'sql' => 'SELECT s.id_seccion, s.id_maquina, s.numero_seccion, s.estado, m.codigo AS maquina_codigo FROM secciones s JOIN maquinas m ON s.id_maquina = m.id_maquina'],
    'productos' => ['table' => 'productos', 'pk' => 'id_producto', 'order' => 'codigo_producto', 'sql' => 'SELECT * FROM productos'],
    'moldes' => ['table' => 'moldes', 'pk' => 'id_molde', 'order' => 'codigo_molde', 'sql' => 'SELECT * FROM moldes'],
    'premoldes' => ['table' => 'premoldes', 'pk' => 'id_premolde', 'order' => 'codigo_premolde', 'sql' => 'SELECT * FROM premoldes'],
    'cambios_moldes' => ['table' => 'cambios_moldes', 'pk' => 'id_cambio', 'order' => 'c.fecha DESC', 'sql' => 'SELECT c.*, m.codigo AS maquina_codigo, s.numero_seccion, md.codigo_molde AS molde_codigo FROM cambios_moldes c JOIN maquinas m ON c.id_maquina = m.id_maquina JOIN secciones s ON c.id_seccion = s.id_seccion JOIN moldes md ON c.id_molde = md.id_molde'],
    'cambios_premoldes' => ['table' => 'cambios_premoldes', 'pk' => 'id_cambio', 'order' => 'c.fecha DESC', 'sql' => 'SELECT c.*, m.codigo AS maquina_codigo, s.numero_seccion, p.codigo_premolde AS premolde_codigo FROM cambios_premoldes c JOIN maquinas m ON c.id_maquina = m.id_maquina JOIN secciones s ON c.id_seccion = s.id_seccion JOIN premoldes p ON c.id_premolde = p.id_premolde'],
    'equipos_molderia' => ['table' => 'equipos_molderia', 'pk' => 'id_equipo', 'order' => 'codigo_molde', 'sql' => 'SELECT * FROM equipos_molderia'],
    'historial_vida_util' => ['table' => 'historial_vida_util', 'pk' => 'id_historial', 'order' => 'h.fecha_entrada DESC', 'sql' => 'SELECT h.*, e.codigo_molde AS equipo_codigo, e.serial AS equipo_serial, m.codigo AS maquina_codigo, u.nombre AS registrado_por_nombre FROM historial_vida_util h JOIN equipos_molderia e ON h.equipo_id = e.id_equipo LEFT JOIN maquinas m ON h.id_maquina = m.id_maquina LEFT JOIN usuarios u ON h.registrado_por_usuario_id = u.id_usuario'],
    'aprobacion_cambio_trabajo' => ['table' => 'aprobacion_cambio_trabajo', 'pk' => 'id_aprobacion', 'order' => 'a.fecha_inspeccion DESC', 'sql' => 'SELECT a.*, e.codigo_molde AS equipo_codigo, e.serial AS equipo_serial, ue.nombre AS elaborado_por_nombre, ur.nombre AS revisado_por_nombre, ua.nombre AS aprobado_por_nombre FROM aprobacion_cambio_trabajo a JOIN equipos_molderia e ON a.equipo_id = e.id_equipo LEFT JOIN usuarios ue ON a.elaborado_por = ue.id_usuario LEFT JOIN usuarios ur ON a.revisado_por = ur.id_usuario LEFT JOIN usuarios ua ON a.aprobado_por = ua.id_usuario'],
    'catalogo_defectos' => ['table' => 'catalogo_defectos', 'pk' => 'id_defecto', 'order' => 'codigo_defecto', 'sql' => 'SELECT * FROM catalogo_defectos'],
    'inspectores' => ['table' => 'inspectores', 'pk' => 'id_inspector', 'order' => 'cedula', 'sql' => 'SELECT * FROM inspectores'],
    'tipos_paradas' => ['table' => 'tipos_paradas', 'pk' => 'id_tipo_parada', 'order' => 'nombre', 'sql' => 'SELECT * FROM tipos_paradas'],
    'produccion' => ['table' => 'produccion', 'pk' => 'id_produccion', 'order' => 'p.fecha DESC, p.id_produccion DESC', 'sql' => 'SELECT p.*, t.codigo_turno AS turno_codigo, m.codigo AS maquina_codigo, pr.nombre_producto AS producto_nombre, u.usuario AS usuario_nombre, mo.codigo_molde AS molde_codigo, g.codigo_grupo AS grupo_codigo FROM produccion p JOIN turnos t ON p.id_turno = t.id_turno JOIN maquinas m ON p.id_maquina = m.id_maquina JOIN productos pr ON p.id_producto = pr.id_producto JOIN usuarios u ON p.id_usuario = u.id_usuario LEFT JOIN moldes mo ON p.id_molde = mo.id_molde LEFT JOIN grupos g ON p.id_grupo = g.id_grupo'],
    'inspecciones' => ['table' => 'inspecciones', 'pk' => 'id_inspeccion', 'order' => 'i.fecha DESC, i.hora DESC', 'sql' => "SELECT i.id_inspeccion, i.fecha, CAST(i.hora AS CHAR) AS hora, i.id_turno, i.id_inspector, i.id_maquina, i.id_seccion, i.id_producto, i.lote, i.temperatura_maquina, i.observaciones, i.created_at, t.codigo_turno AS turno_codigo, CONCAT(ins.nombre, ' ', ins.apellido) AS inspector_nombre, m.codigo AS maquina_codigo, s.numero_seccion AS seccion_numero, pr.nombre_producto AS producto_nombre FROM inspecciones i JOIN turnos t ON i.id_turno = t.id_turno JOIN inspectores ins ON i.id_inspector = ins.id_inspector JOIN maquinas m ON i.id_maquina = m.id_maquina JOIN secciones s ON i.id_seccion = s.id_seccion JOIN productos pr ON i.id_producto = pr.id_producto"],
    'detalle_inspeccion' => ['table' => 'detalle_inspeccion', 'pk' => 'id_detalle', 'sql' => 'SELECT d.*, c.nombre AS defecto_nombre, c.criticidad AS defecto_criticidad FROM detalle_inspeccion d JOIN catalogo_defectos c ON d.id_defecto = c.id_defecto'],
    'acciones_correctivas' => ['table' => 'acciones_correctivas', 'pk' => 'id_accion', 'order' => 'fecha DESC', 'sql' => 'SELECT * FROM acciones_correctivas'],
    'paradas' => ['table' => 'paradas', 'pk' => 'id_parada', 'order' => 'p.fecha DESC, p.id_parada DESC', 'sql' => 'SELECT p.id_parada, p.fecha, p.id_turno, p.id_maquina, p.id_seccion, p.id_tipo_parada, p.hora_inicio, p.hora_fin, p.minutos_parada, p.descripcion, t.codigo_turno AS turno_codigo, m.codigo AS maquina_codigo, s.numero_seccion AS seccion_numero, tp.nombre AS tipo_parada_nombre FROM paradas p JOIN turnos t ON p.id_turno = t.id_turno JOIN maquinas m ON p.id_maquina = m.id_maquina JOIN secciones s ON p.id_seccion = s.id_seccion JOIN tipos_paradas tp ON p.id_tipo_parada = tp.id_tipo_parada'],
];

function listResource(PDO $pdo, string $slug, array $resource, array $query = []): array
{
    $sql = $resource['sql'];
    $params = [];
    if ($slug === 'detalle_inspeccion' && !empty($query['id_inspeccion'])) {
        $sql .= ' WHERE d.id_inspeccion = ?';
        $params[] = (int)$query['id_inspeccion'];
    }
    if (!empty($resource['order'])) {
        $sql .= ' ORDER BY ' . $resource['order'];
    }
    $rows = dbRows($pdo, $sql, $params);
    if ($slug === 'equipos_molderia') {
        $rows = array_map('withEquipmentLife', $rows);
    } elseif ($slug === 'moldes' || $slug === 'premoldes') {
        $rows = array_map(function (array $row) use ($pdo, $slug): array {
            return calculateToolLife($pdo, $row, $slug === 'premoldes');
        }, $rows);
    } elseif ($slug === 'aprobacion_cambio_trabajo') {
        $rows = array_map(function (array $row) use ($pdo): array {
            return attachApprovalDetails($pdo, $row);
        }, $rows);
    }
    return array_map(static function (array $row): array {
        return publicRow($row) ?: [];
    }, $rows);
}

function getResource(PDO $pdo, string $slug, array $resource, int $id): array
{
    $alias = [
        'secciones' => 's', 'cambios_moldes' => 'c', 'cambios_premoldes' => 'c',
        'historial_vida_util' => 'h', 'aprobacion_cambio_trabajo' => 'a',
        'produccion' => 'p', 'inspecciones' => 'i', 'detalle_inspeccion' => 'd', 'paradas' => 'p',
    ][$slug] ?? null;
    $column = ($alias === null ? '' : $alias . '.') . $resource['pk'];
    $row = dbRow($pdo, $resource['sql'] . ' WHERE ' . $column . ' = ?' . (!empty($resource['order']) ? ' LIMIT 1' : ''), [$id]);
    if ($row === null) {
        fail(404, "Registro no encontrado en '{$resource['table']}' con {$resource['pk']}={$id}.");
    }
    if ($slug === 'equipos_molderia') {
        $row = withEquipmentLife($row);
    } elseif ($slug === 'moldes' || $slug === 'premoldes') {
        $row = calculateToolLife($pdo, $row, $slug === 'premoldes');
    } elseif ($slug === 'aprobacion_cambio_trabajo') {
        $row = attachApprovalDetails($pdo, $row);
    }
    return publicRow($row) ?? [];
}

function tableColumns(PDO $pdo, string $table): array
{
    static $cache = [];
    if (!isset($cache[$table])) {
        $cache[$table] = array_column(dbRows($pdo, "SHOW COLUMNS FROM `{$table}`"), 'Field');
    }
    return $cache[$table];
}

function writableData(PDO $pdo, string $table, string $primaryKey, array $data): array
{
    $columns = array_diff(tableColumns($pdo, $table), [$primaryKey]);
    return array_intersect_key($data, array_flip($columns));
}

function saveResource(PDO $pdo, string $slug, array $resource, array $data, $id = null): array
{
    $table = $resource['table'];
    $pk = $resource['pk'];
    $values = writableData($pdo, $table, $pk, $data);
    if ($id === null && !$values) {
        fail(422, 'No se recibieron campos válidos para crear el registro.');
    }
    if ($id !== null && getOptionalRow($pdo, $table, $pk, $id) === null) {
        fail(404, "Registro no encontrado en '{$table}' con {$pk}={$id}.");
    }

    if ($values) {
        $fields = array_keys($values);
        if ($id === null) {
            $quoted = array_map(static function (string $field): string {
                return '`' . $field . '`';
            }, $fields);
            $placeholders = array_fill(0, count($fields), '?');
            $statement = $pdo->prepare('INSERT INTO `' . $table . '` (' . implode(', ', $quoted) . ') VALUES (' . implode(', ', $placeholders) . ')');
            $statement->execute(array_values($values));
            $id = (int)$pdo->lastInsertId();
        } else {
            $assignments = array_map(static function (string $field): string {
                return '`' . $field . '` = ?';
            }, $fields);
            $statement = $pdo->prepare('UPDATE `' . $table . '` SET ' . implode(', ', $assignments) . ' WHERE `' . $pk . '` = ?');
            $statement->execute(array_merge(array_values($values), [$id]));
        }
    }
    return getResource($pdo, $slug, $resource, $id);
}

function getOptionalRow(PDO $pdo, string $table, string $pk, int $id)
{
    return dbRow($pdo, "SELECT * FROM `{$table}` WHERE `{$pk}` = ?", [$id]);
}

function calculateToolLife(PDO $pdo, array $row, bool $premold): array
{
    $expected = (float)($row['vida_util_esperada'] ?? 500000);
    $produced = 0.0;
    if (!$premold) {
        $result = dbRow($pdo, 'SELECT COALESCE(SUM(gruesas_producidas), 0) AS total FROM produccion WHERE id_molde = ?', [$row['id_molde']]);
        $produced = (float)($result['total'] ?? 0);
    } else {
        $changes = dbRows($pdo, 'SELECT fecha, id_maquina, id_seccion FROM cambios_premoldes WHERE id_premolde = ? ORDER BY fecha', [$row['id_premolde']]);
        foreach ($changes as $index => $change) {
            $start = $change['fecha'];
            $end = $changes[$index + 1]['fecha'] ?? date('Y-m-d');
            $machine = dbRow($pdo, 'SELECT cantidad_secciones FROM maquinas WHERE id_maquina = ?', [$change['id_maquina']]);
            $sections = max(1, (int)($machine['cantidad_secciones'] ?? 1));
            $sum = dbRow($pdo, 'SELECT COALESCE(SUM(gruesas_producidas), 0) AS total FROM produccion WHERE id_maquina = ? AND fecha >= ? AND fecha <= ?', [$change['id_maquina'], $start, $end]);
            $produced += (float)($sum['total'] ?? 0) / $sections;
        }
    }
    $row['produccion_estimada'] = round($produced, 2);
    $row['vida_util_restante_estimada'] = round(max(0, $expected - $produced), 2);
    return $row;
}

function ollama(string $path, array $payload)
{
    if (!function_exists('curl_init')) {
        return null;
    }
    $baseUrl = getenv('VENVIDRIO_OLLAMA_HOST') ?: (getenv('OLLAMA_HOST') ?: 'http://127.0.0.1:11434');
    $handle = curl_init(rtrim($baseUrl, '/') . $path);
    curl_setopt_array($handle, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_CONNECTTIMEOUT => 1,
        CURLOPT_TIMEOUT => 25,
    ]);
    $response = curl_exec($handle);
    $status = (int)curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    curl_close($handle);
    if (!is_string($response) || $status < 200 || $status >= 300) {
        return null;
    }
    $decoded = json_decode($response, true);
    return is_array($decoded) ? $decoded : null;
}

function normalizeKeywords(string $text): array
{
    $clean = mb_strtolower($text, 'UTF-8');
    $clean = str_replace(['á', 'é', 'í', 'ó', 'ú', 'ü'], ['a', 'e', 'i', 'o', 'u', 'u'], $clean);
    preg_match_all('/[a-z0-9]+/u', $clean, $matches);
    $stopwords = [
        'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'a', 'al', 'en', 'con',
        'por', 'para', 'como', 'que', 'cual', 'donde', 'cuando', 'es', 'son', 'se', 'me', 'mi',
        'su', 'sus', 'tu', 'tus', 'y', 'o', 'si', 'no', 'este', 'esta', 'estos', 'estas', 'sobre',
        'entre', 'hacer', 'solucionar', 'corregir', 'reparar', 'arreglar', 'maquina', 'vidrio'
    ];
    $words = [];
    foreach ($matches[0] ?? [] as $w) {
        if (mb_strlen($w, 'UTF-8') >= 3 && !in_array($w, $stopwords, true)) {
            $words[] = $w;
        }
    }
    return array_values(array_unique($words));
}

function scoreChunk(string $question, string $chunk): float
{
    $qWords = normalizeKeywords($question);
    if (!$qWords) {
        return 0.0;
    }
    $cNormalized = mb_strtolower($chunk, 'UTF-8');
    $cNormalized = str_replace(['á', 'é', 'í', 'ó', 'ú', 'ü'], ['a', 'e', 'i', 'o', 'u', 'u'], $cNormalized);
    $matched = 0;
    foreach ($qWords as $word) {
        if (strpos($cNormalized, $word) !== false) {
            $matched++;
        }
    }
    $score = $matched / count($qWords);

    $qClean = implode(' ', $qWords);
    if (mb_strlen($qClean, 'UTF-8') >= 6 && strpos($cNormalized, $qClean) !== false) {
        $score += 0.4;
    }
    return $score;
}

function synthesizeAutonomousAnswer(string $question, array $manual, array $knowledge): string
{
    $qLower = trim(mb_strtolower($question, 'UTF-8'));
    $qClean = str_replace(['¿', '?', '¡', '!', '.', ','], '', $qLower);

    if (in_array($qClean, ['hola', 'buen dia', 'buenos dias', 'buenas tardes', 'buenas noches', 'saludos', 'hola asistente', 'que tal'], true)) {
        return "¡Hola! Soy el Asistente Técnico Virtual de la Zona Caliente en Venvidrio.\n\n"
            . "¿En qué procedimiento o defecto de producción te puedo asistir hoy? Puedes consultarme sobre:\n"
            . "• **Roturas y defectos** (rotura de cuello, fondo, cuerpo).\n"
            . "• **Ajustes y herramental** (cambio de premolde, molde, desajuste de pistón).\n"
            . "• **Condiciones de proceso** (temperatura Forehearth, temporizadores de lubricación, presión de asentamiento).\n"
            . "• **Fichas de fallas** reportadas en planta.";
    }

    if (in_array($qClean, ['quien eres', 'que haces', 'para que sirves', 'ayuda', 'como me ayudas'], true)) {
        return "Soy el **Asistente Técnico Especializado para Operadores de Venvidrio**.\n\n"
            . "Mi objetivo es apoyar al personal en el diagnóstico rápido de defectos de envases de vidrio, guiar paso a paso en intervenciones operativas basadas en el **Manual de Procedimientos de Producción (F-M184001)** y consultar las fichas de experiencias reportadas en planta.\n\n"
            . "Escribe tu consulta o describe el defecto observado en máquina para darte las acciones correctivas inmediatas.";
    }

    if (in_array($qClean, ['gracias', 'muchas gracias', 'vale gracias', 'ok gracias', 'listo gracias'], true)) {
        return "¡Con gusto! Recuerda siempre confirmar toda intervención en máquina caliente con el supervisor de turno y utilizar tu equipo de protección térmica. Si surge otra duda durante el turno, aquí estaré.";
    }

    $bestChunks = [];
    $chunks = $manual['chunks'] ?? [];
    foreach ($chunks as $chunk) {
        $score = scoreChunk($question, $chunk);
        if ($score >= 0.25) {
            $bestChunks[] = ['score' => $score, 'text' => trim($chunk)];
        }
    }
    usort($bestChunks, static function (array $a, array $b): int {
        return $b['score'] <=> $a['score'];
    });

    $bestFichas = [];
    foreach ($knowledge as $entry) {
        $text = "{$entry['titulo']} {$entry['descripcion']} {$entry['solucion']}";
        $score = scoreChunk($question, $text);
        if ($score >= 0.25) {
            $bestFichas[] = ['score' => $score, 'entry' => $entry];
        }
    }
    usort($bestFichas, static function (array $a, array $b): int {
        return $b['score'] <=> $a['score'];
    });

    if (empty($bestChunks) && empty($bestFichas)) {
        return "No he encontrado un procedimiento específico en el Manual de Producción de Venvidrio ni en las fichas registradas para esa consulta.\n\n"
            . "Por favor, verifica los términos técnicos utilizados (por ejemplo: *'rotura de cuello'*, *'cambio de premolde'*, *'temperatura forehearth'*, *'mecanismo de pistón'*, *'lubricación'*) o consulta directamente con el supervisor del área caliente.";
    }

    $output = "### 📋 Diagnóstico y Procedimiento Operativo (Manual Venvidrio F-M184001)\n\n";

    if (!empty($bestChunks)) {
        $primaryChunk = $bestChunks[0]['text'];
        $primaryChunk = preg_replace('/^GUÍA PRACTICA PARA CORREGIR DEFECTOS.*?APÉNDICE\s*/uis', '', $primaryChunk);
        $output .= trim($primaryChunk) . "\n\n";
    }

    if (!empty($bestFichas)) {
        $ficha = $bestFichas[0]['entry'];
        $output .= "---\n### 🛠️ Ficha de Experiencia Reportada en Planta\n";
        $output .= "**Defecto:** " . htmlspecialchars($ficha['titulo'], ENT_QUOTES, 'UTF-8') . "\n";
        $output .= "**Descripción:** " . htmlspecialchars($ficha['descripcion'], ENT_QUOTES, 'UTF-8') . "\n";
        $output .= "**Solución aplicada:** " . htmlspecialchars($ficha['solucion'], ENT_QUOTES, 'UTF-8') . "\n\n";
        $output .= "*Nota: Esta ficha corresponde a una experiencia reportada por operadores. Confirme la intervención con el procedimiento oficial y el supervisor responsable.*\n\n";
    }

    $output .= "⚠️ **Precaución de Seguridad:** Antes de realizar ajustes mecánicos o cambios de herramental, recuerde cortar la caída de gota en la sección correspondiente (botón 'Vidrio' en la caja Soc) y verificar el estado de parada de la sección.";

    return $output;
}

function cosineSimilarity(array $left, array $right): float
{
    $dot = 0.0;
    $leftMagnitude = 0.0;
    $rightMagnitude = 0.0;
    $length = min(count($left), count($right));
    for ($index = 0; $index < $length; $index++) {
        $a = (float)$left[$index];
        $b = (float)$right[$index];
        $dot += $a * $b;
        $leftMagnitude += $a * $a;
        $rightMagnitude += $b * $b;
    }
    if ($leftMagnitude <= 0 || $rightMagnitude <= 0) {
        return 0;
    }
    return $dot / (sqrt($leftMagnitude) * sqrt($rightMagnitude));
}

function keywordSimilarity(string $question, string $text): float
{
    preg_match_all('/[a-z0-9áéíóúüñ]+/iu', mb_strtolower($question, 'UTF-8'), $questionMatches);
    preg_match_all('/[a-z0-9áéíóúüñ]+/iu', mb_strtolower($text, 'UTF-8'), $textMatches);
    $words = array_unique($questionMatches[0] ?? []);
    return $words ? count(array_intersect($words, array_unique($textMatches[0] ?? []))) / count($words) : 0;
}

function chatAnswer(PDO $pdo, string $question): string
{
    $knowledge = dbRows($pdo, 'SELECT titulo, descripcion, solucion, embedding FROM fichas_fallas ORDER BY id_ficha DESC');
    foreach ($knowledge as &$entry) {
        $entry['embedding'] = $entry['embedding'] ? json_decode($entry['embedding'], true) : null;
    }
    unset($entry);

    $configuredManualPath = getenv('VENVIDRIO_CHAT_KNOWLEDGE_PATH');
    $manualPath = $configuredManualPath !== false && trim($configuredManualPath) !== ''
        ? $configuredManualPath
        : __DIR__ . '/../data/embeddings.json';
    if (!is_file($manualPath)) {
        $manualPath = dirname(__DIR__, 2) . '/backend/embeddings.json';
    }
    $manual = is_file($manualPath) ? json_decode((string)file_get_contents($manualPath), true) : null;
    if (!$manual && !$knowledge) {
        fail(503, 'No se encontró el manual del chatbot ni hay fichas de fallas. Copie embeddings.json en PHP/data/ o configure VENVIDRIO_CHAT_KNOWLEDGE_PATH.');
    }

    // Intentar con Ollama si está disponible
    $embeddingResult = ollama('/api/embeddings', ['model' => 'nomic-embed-text', 'prompt' => $question]);
    $queryEmbedding = $embeddingResult['embedding'] ?? [];

    // SI NO HAY OLLAMA (servidor Windows 7 de 32 bits aislado): responder con el motor autónomo local
    if (!$queryEmbedding) {
        return synthesizeAutonomousAnswer($question, $manual, $knowledge);
    }

    $manualChunks = [];
    foreach (($manual['embeddings'] ?? []) as $index => $vector) {
        if (!isset($manual['chunks'][$index])) {
            continue;
        }
        $manualChunks[] = [cosineSimilarity($queryEmbedding, $vector), $manual['chunks'][$index]];
    }
    usort($manualChunks, static function (array $a, array $b): int {
        return $b[0] <=> $a[0];
    });
    $manualChunks = array_slice(array_column($manualChunks, 1), 0, 3);

    $knowledgeChunks = [];
    foreach ($knowledge as $entry) {
        $text = "Falla reportada: {$entry['titulo']}\nDescripción: {$entry['descripcion']}\nSolución aplicada: {$entry['solucion']}";
        $score = is_array($entry['embedding']) ? cosineSimilarity($queryEmbedding, $entry['embedding']) : keywordSimilarity($question, $text);
        if ($score >= 0.25) {
            $knowledgeChunks[] = [$score, $text];
        }
    }
    usort($knowledgeChunks, static function (array $a, array $b): int {
        return $b[0] <=> $a[0];
    });
    $knowledgeChunks = array_slice(array_column($knowledgeChunks, 1), 0, 3);

    $prompt = "Eres un asistente experto para operadores de máquinas de vidrio en Venvidrio.\n"
        . "Usa únicamente el manual y las fichas relevantes. Las fichas son experiencias reportadas por trabajadores, no procedimientos oficiales; indícalo y recomienda confirmar intervenciones con el procedimiento oficial y el personal responsable. Si la respuesta no aparece en estas fuentes, indícalo sin inventar.\n\n"
        . "--- FRAGMENTOS DEL MANUAL ---\n" . ($manualChunks ? implode("\n...\n", $manualChunks) : 'Sin fragmentos relevantes del manual.')
        . "\n\n--- FICHAS DE FALLAS REPORTADAS ---\n" . ($knowledgeChunks ? implode("\n...\n", $knowledgeChunks) : 'Sin fichas relevantes.')
        . "\n\nPregunta del operador: {$question}\nRespuesta experta:";
    $completion = ollama('/v1/chat/completions', ['model' => 'llama3.2', 'messages' => [['role' => 'user', 'content' => $prompt]], 'temperature' => 0.3]);
    return $completion['choices'][0]['message']['content'] ?? synthesizeAutonomousAnswer($question, $manual, $knowledge);
}

function insertApprovalChildren(PDO $pdo, int $id, string $table, string $foreignKey, array $rows, array $allowed)
{
    foreach ($rows as $row) {
        if (!is_array($row)) {
            continue;
        }
        $values = array_intersect_key($row, array_flip($allowed));
        if (!$values) {
            continue;
        }
        $fields = array_keys($values);
        $columns = array_merge([$foreignKey], $fields);
        $quoted = array_map(static function (string $field): string {
            return '`' . $field . '`';
        }, $columns);
        $statement = $pdo->prepare('INSERT INTO `' . $table . '` (' . implode(', ', $quoted) . ') VALUES (' . implode(', ', array_fill(0, count($columns), '?')) . ')');
        $statement->execute(array_merge([$id], array_values($values)));
    }
}

function saveApproval(PDO $pdo, array $resource, array $data, $id = null): array
{
    $pdo->beginTransaction();
    try {
        $measurementRows = $data['mediciones'] ?? null;
        $checklistRows = $data['checklist'] ?? null;
        unset($data['mediciones'], $data['checklist']);
        $row = saveResource($pdo, 'aprobacion_cambio_trabajo', $resource, $data, $id);
        $approvalId = (int)$row['id_aprobacion'];
        if ($id === null || is_array($measurementRows)) {
            $statement = $pdo->prepare('DELETE FROM mediciones_cpk WHERE aprobacion_id = ?');
            $statement->execute([$approvalId]);
            insertApprovalChildren($pdo, $approvalId, 'mediciones_cpk', 'aprobacion_id', $measurementRows ?? [], ['componente', 'variable_nombre', 'valor_cpk']);
        }
        if ($id === null || is_array($checklistRows)) {
            $statement = $pdo->prepare('DELETE FROM checklist_conformidad WHERE aprobacion_id = ?');
            $statement->execute([$approvalId]);
            insertApprovalChildren($pdo, $approvalId, 'checklist_conformidad', 'aprobacion_id', $checklistRows ?? [], ['equipo_seccion', 'variable_inspeccionada', 'estado']);
        }
        $pdo->commit();
        return attachApprovalDetails($pdo, getResource($pdo, 'aprobacion_cambio_trabajo', $resource, $approvalId));
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }
}

try {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        respond(null, 204);
    }

    $parts = routeParts();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $slug = $parts[0] ?? '';
    $id = isset($parts[1]) && ctype_digit($parts[1]) ? (int)$parts[1] : null;
    $pdo = database();

    if ($slug === '' && $method === 'GET') {
        respond(['name' => 'Venvidrio Zona Caliente API', 'status' => 'online']);
    }
    if ($slug === 'status' && $method === 'GET') {
        respond(['status' => 'online', 'db_connected' => true, 'version' => '2.0.0', 'project_name' => 'Venvidrio Zona Caliente API', 'timestamp' => date('c')]);
    }
    if ($slug === 'init-data' && $method === 'GET') {
        $data = [];
        foreach (['usuarios', 'turnos', 'grupos', 'maquinas', 'secciones', 'productos', 'catalogo_defectos', 'inspectores', 'tipos_paradas', 'cambios_moldes', 'cambios_premoldes', 'moldes', 'premoldes', 'equipos_molderia'] as $key) {
            $data[$key] = listResource($pdo, $key, $resources[$key]);
        }
        respond($data);
    }
    if ($slug === 'auth' && ($parts[1] ?? '') === 'login' && $method === 'POST') {
        $body = requestBody();
        $user = dbRow($pdo, 'SELECT * FROM usuarios WHERE usuario = ? LIMIT 1', [(string)($body['usuario'] ?? '')]);
        if (!$user || !hash_equals((string)$user['clave'], (string)($body['clave'] ?? ''))) {
            fail(401, 'Usuario o contraseña incorrectos.');
        }
        if ($user['estado'] !== 'ACTIVO') {
            fail(403, 'El usuario se encuentra inactivo. Contacte al administrador.');
        }
        unset($user['clave'], $user['fecha_registro']);
        respond($user);
    }
    if ($slug === 'chat' && $method === 'POST') {
        $question = trim((string)(requestBody()['question'] ?? ''));
        if ($question === '' || mb_strlen($question, 'UTF-8') > 1000) {
            fail(422, 'La pregunta es obligatoria y no puede superar 1000 caracteres.');
        }
        respond(['answer' => chatAnswer($pdo, $question)]);
    }
    if ($slug === 'fichas-fallas' && $method === 'GET') {
        $rows = dbRows($pdo, 'SELECT id_ficha, titulo, descripcion, solucion, reportado_por, fecha_registro FROM fichas_fallas ORDER BY id_ficha DESC');
        respond(array_map('publicRow', $rows));
    }
    if ($slug === 'fichas-fallas' && $method === 'POST') {
        $body = requestBody();
        $title = trim((string)($body['titulo'] ?? ''));
        $description = trim((string)($body['descripcion'] ?? ''));
        $solution = trim((string)($body['solucion'] ?? ''));
        $reporter = trim((string)($body['reportado_por'] ?? ''));
        if (mb_strlen($title, 'UTF-8') < 3 || mb_strlen($description, 'UTF-8') < 10 || mb_strlen($solution, 'UTF-8') < 10) {
            fail(422, 'Completa el nombre, la descripción y la solución de la falla.');
        }
        $embeddingResponse = ollama('/api/embeddings', ['model' => 'nomic-embed-text', 'prompt' => "Falla: {$title}\nDescripción: {$description}\nSolución aplicada: {$solution}"]);
        $embedding = $embeddingResponse['embedding'] ?? null;
        $statement = $pdo->prepare('INSERT INTO fichas_fallas (titulo, descripcion, solucion, reportado_por, embedding) VALUES (?, ?, ?, ?, ?)');
        $statement->execute([$title, $description, $solution, $reporter !== '' ? $reporter : null, $embedding ? json_encode($embedding) : null]);
        respond(['id_ficha' => (int)$pdo->lastInsertId(), 'message' => 'Ficha guardada correctamente.'], 201);
    }
    if (!isset($resources[$slug])) {
        fail(404, 'Ruta API no encontrada.');
    }

    $resource = $resources[$slug];
    if (in_array($slug, ['equipos_molderia', 'moldes'], true) && $id !== null && ($parts[2] ?? '') === 'upload' && ($parts[3] ?? '') === 'plano_pdf' && $method === 'POST') {
        $uploadTable = $slug === 'moldes' ? 'moldes' : 'equipos_molderia';
        $uploadPrimaryKey = $slug === 'moldes' ? 'id_molde' : 'id_equipo';
        $record = getOptionalRow($pdo, $uploadTable, $uploadPrimaryKey, $id);
        if (!$record) {
            fail(404, $slug === 'moldes' ? 'Molde no encontrado.' : 'Equipo de moldería no encontrado.');
        }
        $file = $_FILES['file'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            fail(400, 'No se recibió el archivo PDF.');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        if ($mime !== 'application/pdf') {
            fail(400, 'El plano del molde debe ser un archivo PDF.');
        }
        $uploadDirectory = dirname(__DIR__) . '/uploads/moldes';
        if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0775, true) && !is_dir($uploadDirectory)) {
            fail(500, 'No se pudo crear la carpeta de planos.');
        }
        $filename = $id . '_' . bin2hex(random_bytes(16)) . '.pdf';
        if (!move_uploaded_file($file['tmp_name'], $uploadDirectory . '/' . $filename)) {
            fail(500, 'No se pudo guardar el plano PDF.');
        }
        $statement = $pdo->prepare("UPDATE `{$uploadTable}` SET plano_pdf = ? WHERE `{$uploadPrimaryKey}` = ?");
        $statement->execute([$filename, $id]);
        respond(getResource($pdo, $slug, $resource, $id));
    }

    if ($slug === 'aprobacion_cambio_trabajo' && in_array($method, ['POST', 'PUT'], true)) {
        if ($method === 'PUT' && $id === null) {
            fail(404, 'Se requiere el identificador de la aprobación.');
        }
        respond(saveApproval($pdo, $resource, requestBody(), $method === 'PUT' ? $id : null), $method === 'POST' ? 201 : 200);
    }
    if ($slug === 'historial_vida_util' && $method === 'POST') {
        $body = requestBody();
        $pdo->beginTransaction();
        try {
            $equipment = getOptionalRow($pdo, 'equipos_molderia', 'id_equipo', (int)($body['equipo_id'] ?? 0));
            if (!$equipment) {
                fail(404, 'Equipo de moldería no encontrado.');
            }
            if (in_array($equipment['estado'], ['Mantenimiento', 'Scrap'], true)) {
                fail(400, "El equipo {$equipment['serial']} no puede ser asignado desde su estado actual.");
            }
            if ((float)$equipment['vida_util_maxima_gruesas'] - (float)$equipment['gruesas_acumuladas'] <= 0) {
                fail(400, "El equipo {$equipment['serial']} no tiene vida útil remanente disponible.");
            }
            $approval = dbRow($pdo, 'SELECT resultado_general FROM aprobacion_cambio_trabajo WHERE equipo_id = ? ORDER BY fecha_inspeccion DESC LIMIT 1', [(int)$body['equipo_id']]);
            if (!$approval || $approval['resultado_general'] === 'Rechazado') {
                fail(400, "El equipo {$equipment['serial']} no cuenta con una aprobación vigente para su montaje.");
            }
            $saved = saveResource($pdo, $slug, $resource, $body);
            $statement = $pdo->prepare("UPDATE equipos_molderia SET estado = 'En Uso' WHERE id_equipo = ?");
            $statement->execute([(int)$body['equipo_id']]);
            $pdo->commit();
            respond(getResource($pdo, $slug, $resource, (int)$saved['id_historial']), 201);
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
    }
    if ($slug === 'historial_vida_util' && $method === 'PUT' && $id !== null) {
        $body = requestBody();
        $actual = getOptionalRow($pdo, 'historial_vida_util', 'id_historial', $id);
        if (!$actual) {
            fail(404, "Registro no encontrado en 'historial_vida_util'.");
        }
        $pdo->beginTransaction();
        try {
            saveResource($pdo, $slug, $resource, $body, $id);
            if (!empty($body['fecha_salida']) && array_key_exists('gruesas_fabricadas_ciclo', $body)) {
                $equipmentId = (int)($body['equipo_id'] ?? $actual['equipo_id']);
                $statement = $pdo->prepare("UPDATE equipos_molderia SET gruesas_acumuladas = gruesas_acumuladas + ?, estado = 'Disponible' WHERE id_equipo = ?");
                $statement->execute([(float)$body['gruesas_fabricadas_ciclo'], $equipmentId]);
                $equipment = getOptionalRow($pdo, 'equipos_molderia', 'id_equipo', $equipmentId);
                $remaining = round(max(0, (float)$equipment['vida_util_maxima_gruesas'] - (float)$equipment['gruesas_acumuladas']), 2);
                $statement = $pdo->prepare('UPDATE historial_vida_util SET vida_util_remanente_calculada = ? WHERE id_historial = ?');
                $statement->execute([$remaining, $id]);
            }
            $pdo->commit();
            respond(getResource($pdo, $slug, $resource, $id));
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
    }
    if ($slug === 'produccion' && in_array($method, ['POST', 'PUT'], true)) {
        $body = requestBody();
        $targetFecha = $body['fecha'] ?? null;
        $targetTurno = isset($body['id_turno']) ? (int)$body['id_turno'] : null;
        if ($method === 'PUT' && $id !== null) {
            $existing = getOptionalRow($pdo, 'produccion', 'id_produccion', $id);
            if ($existing) {
                if ($targetFecha === null) $targetFecha = $existing['fecha'];
                if ($targetTurno === null) $targetTurno = (int)$existing['id_turno'];
            }
        }
        if ($targetFecha !== null && $targetTurno !== null) {
            $today = date('Y-m-d');
            if ($targetFecha > $today) {
                fail(400, 'No está permitido registrar producción para una fecha futura.');
            }
            if ($targetFecha === $today) {
                $shift = dbRow($pdo, 'SELECT hora_inicio, hora_fin FROM turnos WHERE id_turno = ?', [$targetTurno]);
                if ($shift) {
                    $curMin = (int)date('H') * 60 + (int)date('i');
                    $partsIni = explode(':', $shift['hora_inicio']);
                    $iniMin = (int)$partsIni[0] * 60 + (int)$partsIni[1];
                    $partsFin = explode(':', $shift['hora_fin']);
                    $finMin = (int)$partsFin[0] * 60 + (int)$partsFin[1];

                    $isCurrent = false;
                    if ($iniMin === $finMin) {
                        $isCurrent = true;
                    } elseif ($iniMin < $finMin) {
                        $isCurrent = ($curMin >= $iniMin && $curMin < $finMin);
                    } else {
                        $isCurrent = ($curMin >= $iniMin || $curMin < $finMin);
                    }

                    if (!$isCurrent) {
                        if ($iniMin < $finMin) {
                            if ($curMin < $iniMin) {
                                fail(400, 'No está permitido registrar producción para un turno futuro.');
                            }
                        } else {
                            fail(400, 'No está permitido registrar producción para un turno futuro.');
                        }
                    }
                }
            }
        }
    }

    if ($method === 'GET') {
        if ($id !== null) {
            respond(getResource($pdo, $slug, $resource, $id));
        }
        respond(listResource($pdo, $slug, $resource, $_GET));
    }
    if ($method === 'POST' && $id === null) {
        respond(saveResource($pdo, $slug, $resource, requestBody()), 201);
    }
    if ($method === 'PUT' && $id !== null) {
        respond(saveResource($pdo, $slug, $resource, requestBody(), $id));
    }
    if ($method === 'DELETE' && $id !== null) {
        if (getOptionalRow($pdo, $resource['table'], $resource['pk'], $id) === null) {
            fail(404, "Registro no encontrado en '{$resource['table']}'.");
        }
        $statement = $pdo->prepare('DELETE FROM `' . $resource['table'] . '` WHERE `' . $resource['pk'] . '` = ?');
        $statement->execute([$id]);
        respond(null, 204);
    }
    fail(405, 'Método HTTP no permitido para esta ruta.');
} catch (ApiException $error) {
    respond(['detail' => $error->getMessage()], $error->status);
} catch (PDOException $error) {
    $status = substr((string)$error->getCode(), 0, 2) === '23' ? 400 : 500;
    respond(['detail' => $status === 400 ? 'La operación viola una regla de la base de datos.' : 'Error de base de datos. Verifique la conexión y el esquema importado.'], $status);
} catch (Throwable $error) {
    respond(['detail' => 'Error interno del servidor.'], 500);
}