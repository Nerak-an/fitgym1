<?php
require_once __DIR__ . '/../models/Seguimiento.php';

class SeguimientoController {
    private $db;
    private $seguimiento;

    public function __construct($db) {
        $this->db = $db;
        $this->seguimiento = new Seguimiento($db);
    }

    public function handleRequest($method, $id = null) {
        switch ($method) {
            case 'GET':
                if ($id) {
                    $result = $this->seguimiento->obtenerPorId($id);
                    echo json_encode($result ?: ["error" => "Registro no encontrado"]);
                } else {
                    $id_usuario = $_GET['id_usuario'] ?? null;
                    $fecha_inicio = $_GET['fecha_inicio'] ?? null;
                    $fecha_fin = $_GET['fecha_fin'] ?? null;
                    
                    if (isset($_GET['tipo']) && $_GET['tipo'] === 'estadisticas') {
                        echo json_encode($this->seguimiento->obtenerEstadisticasSemanales($id_usuario, $fecha_inicio, $fecha_fin));
                    } elseif (isset($_GET['id_ejercicio'])) {
                        echo json_encode($this->seguimiento->obtenerProgresoPeso($id_usuario, $_GET['id_ejercicio']));
                    } else {
                        echo json_encode($this->seguimiento->obtenerHistorial($id_usuario, $fecha_inicio, $fecha_fin));
                    }
                }
                break;

            case 'POST':
                $data = $_POST;
                if ($this->seguimiento->registrar($data)) {
                    echo json_encode(["success" => true, "message" => "Seguimiento registrado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al registrar"]);
                }
                break;

            case 'PUT':
                parse_str(file_get_contents("php://input"), $data);
                if ($this->seguimiento->actualizar($id, $data)) {
                    echo json_encode(["success" => true, "message" => "Seguimiento actualizado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al actualizar"]);
                }
                break;

            case 'DELETE':
                if ($this->seguimiento->eliminar($id)) {
                    echo json_encode(["success" => true, "message" => "Seguimiento eliminado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al eliminar"]);
                }
                break;
        }
    }
}
?>