<?php
require_once __DIR__ . '/../models/PesoSemanal.php';

class PesoController {
    private $db;
    private $peso;

    public function __construct($db) {
        $this->db = $db;
        $this->peso = new PesoSemanal($db);
    }

    public function handleRequest($method, $id = null) {
        switch ($method) {
            case 'GET':
                if ($id) {
                    // No implementado para obtener por ID individual
                    echo json_encode(["error" => "Use id_usuario para listar"]);
                } else {
                    $id_usuario = $_GET['id_usuario'] ?? null;
                    if (isset($_GET['ultimo']) && $_GET['ultimo'] == '1') {
                        echo json_encode($this->peso->obtenerUltimo($id_usuario));
                    } else {
                        echo json_encode($this->peso->listarPorUsuario($id_usuario));
                    }
                }
                break;

            case 'POST':
                $data = $_POST;
                if ($this->peso->registrar($data)) {
                    echo json_encode(["success" => true, "message" => "Peso registrado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al registrar"]);
                }
                break;

            case 'PUT':
                parse_str(file_get_contents("php://input"), $data);
                if ($this->peso->actualizar($id, $data)) {
                    echo json_encode(["success" => true, "message" => "Peso actualizado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al actualizar"]);
                }
                break;

            case 'DELETE':
                if ($this->peso->eliminar($id)) {
                    echo json_encode(["success" => true, "message" => "Peso eliminado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al eliminar"]);
                }
                break;
        }
    }
}
?>