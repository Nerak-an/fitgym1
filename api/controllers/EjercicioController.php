<?php
require_once __DIR__ . '/../models/Ejercicio.php';

class EjercicioController {
    private $db;
    private $ejercicio;

    public function __construct($db) {
        $this->db = $db;
        $this->ejercicio = new Ejercicio($db);
    }

    public function handleRequest($method, $id = null) {
        switch ($method) {
            case 'GET':
                if ($id) {
                    $idUsuario = $_GET['id_usuario'] ?? null;
                    $result = $this->ejercicio->obtenerPorId($id, $idUsuario);
                    echo json_encode($result ?: ["error" => "Ejercicio no encontrado"]);
                } else {
                    $filtro = $_GET['filtro'] ?? null;
                    $lugar = $_GET['lugar'] ?? null;
                    $grupo = $_GET['grupo'] ?? null;
                    $idUsuario = $_GET['id_usuario'] ?? null;
                    $result = $this->ejercicio->listar($filtro, $lugar, $grupo, $idUsuario);
                    echo json_encode($result);
                }
                break;

            case 'POST':
                $data = $_POST;
                $imagen = $this->subirImagen();
                if ($imagen) {
                    $data['imagen_ejercicio'] = $imagen;
                }
                
                if ($this->ejercicio->crear($data)) {
                    echo json_encode(["success" => true, "message" => "Ejercicio creado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al crear"]);
                }
                break;

            case 'PUT':
                $data = $_POST;
                $imagen = $this->subirImagen();
                if ($imagen) {
                    $data['imagen_ejercicio'] = $imagen;
                } elseif (isset($data['imagen_actual'])) {
                    $data['imagen_ejercicio'] = $data['imagen_actual'];
                }

                $idUsuario = $data['id_usuario'] ?? null;
                if ($this->ejercicio->actualizar($id, $data, $idUsuario)) {
                    echo json_encode(["success" => true, "message" => "Ejercicio actualizado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al actualizar"]);
                }
                break;

            case 'DELETE':
                $idUsuario = $_GET['id_usuario'] ?? null;
                if ($this->ejercicio->eliminar($id, $idUsuario)) {
                    echo json_encode(["success" => true, "message" => "Ejercicio eliminado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al eliminar"]);
                }
                break;
        }
    }

    private function subirImagen() {
        if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] == 0) {
            $directorio = __DIR__ . '/../uploads/ejercicios/';
            if (!is_dir($directorio)) mkdir($directorio, 0777, true);
            
            $nombreArchivo = uniqid() . '_' . basename($_FILES['imagen']['name']);
            $rutaCompleta = $directorio . $nombreArchivo;
            
            $tiposPermitidos = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (in_array($_FILES['imagen']['type'], $tiposPermitidos)) {
                if (move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaCompleta)) {
                    return 'api/uploads/ejercicios/' . $nombreArchivo;
                }
            }
        }
        return null;
    }
}
?>