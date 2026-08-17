<?php
require_once __DIR__ . '/../models/Rutina.php';

class RutinaController {
    private $db;
    private $rutina;

    public function __construct($db) {
        $this->db = $db;
        $this->rutina = new Rutina($db);
    }

    public function handleRequest($method, $id = null) {
        switch ($method) {
            case 'GET':
                if ($id) {
                    if (isset($_GET['detalle']) && $_GET['detalle'] == '1') {
                        $detalle = $this->rutina->obtenerDetalle($id);
                        echo json_encode($detalle);
                    } else {
                        $result = $this->rutina->obtenerPorId($id);
                        echo json_encode($result ?: ["error" => "Rutina no encontrada"]);
                    }
                } else {
                    $id_usuario = $_GET['id_usuario'] ?? null;
                    if ($id_usuario) {
                        echo json_encode($this->rutina->listarPorUsuario($id_usuario));
                    } else {
                        echo json_encode(["error" => "id_usuario requerido"]);
                    }
                }
                break;

            case 'POST':
                if (isset($_POST['action']) && $_POST['action'] === 'agregar_ejercicio') {
                    $this->agregarEjercicio();
                } else {
                    $this->crear();
                }
                break;

            case 'PUT':
                parse_str(file_get_contents("php://input"), $data);
                if (isset($data['action']) && $data['action'] === 'actualizar_ejercicio') {
                    $this->rutina->actualizarEjercicioRutina($id, $data);
                    echo json_encode(["success" => true, "message" => "Ejercicio de rutina actualizado"]);
                } else {
                    if ($this->rutina->actualizar($id, $data)) {
                        echo json_encode(["success" => true, "message" => "Rutina actualizada"]);
                    } else {
                        echo json_encode(["success" => false, "message" => "Error al actualizar"]);
                    }
                }
                break;

            case 'DELETE':
                if (isset($_GET['tipo']) && $_GET['tipo'] === 'ejercicio') {
                    $this->rutina->eliminarEjercicioRutina($id);
                    echo json_encode(["success" => true, "message" => "Ejercicio eliminado de rutina"]);
                } else {
                    if ($this->rutina->eliminar($id)) {
                        echo json_encode(["success" => true, "message" => "Rutina eliminada"]);
                    } else {
                        echo json_encode(["success" => false, "message" => "Error al eliminar"]);
                    }
                }
                break;
        }
    }

    private function crear() {
        $data = $_POST;
        $id = $this->rutina->crear($data);
        if ($id) {
            echo json_encode(["success" => true, "message" => "Rutina creada", "id_rutina" => $id]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al crear rutina"]);
        }
    }

    private function agregarEjercicio() {
        $data = $_POST;
        if ($this->rutina->agregarEjercicio($data)) {
            echo json_encode(["success" => true, "message" => "Ejercicio agregado a rutina"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al agregar ejercicio"]);
        }
    }
}
?>