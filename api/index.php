<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/controllers/UsuarioController.php';
require_once __DIR__ . '/controllers/EjercicioController.php';
require_once __DIR__ . '/controllers/RutinaController.php';
require_once __DIR__ . '/controllers/SeguimientoController.php';
require_once __DIR__ . '/controllers/PesoController.php';

$database = new Database();
$db = $database->getConnection();

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = str_replace('/fitgym/api/', '', $uri);
$parts = explode('/', $uri);
$recurso = $parts[0] ?? '';
$id = isset($parts[1]) && is_numeric($parts[1]) ? $parts[1] : null;
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST' && isset($_POST['_method']) && in_array(strtoupper($_POST['_method']), ['PUT', 'DELETE'])) {
    $method = strtoupper($_POST['_method']);
}

switch ($recurso) {
    case 'usuarios':
        $controller = new UsuarioController($db);
        $controller->handleRequest($method, $id);
        break;
    
    case 'ejercicios':
        $controller = new EjercicioController($db);
        $controller->handleRequest($method, $id);
        break;
        
    case 'rutinas':
        $controller = new RutinaController($db);
        $controller->handleRequest($method, $id);
        break;
        
    case 'seguimiento':
        $controller = new SeguimientoController($db);
        $controller->handleRequest($method, $id);
        break;

    case 'pesos':
        $controller = new PesoController($db);
        $controller->handleRequest($method, $id);
        break;
        
    default:
        echo json_encode(["error" => "Recurso no encontrado"]);
        break;
}
?>