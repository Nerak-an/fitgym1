<?php
require_once __DIR__ . '/../models/Usuario.php';

class UsuarioController {
    private $db;
    private $usuario;

    public function __construct($db) {
        $this->db = $db;
        $this->usuario = new Usuario($db);
    }

    public function handleRequest($method, $id = null) {
        switch ($method) {
            case 'GET':
                if ($id) {
                    $result = $this->usuario->obtenerPorId($id);
                    echo json_encode($result ?: ["error" => "Usuario no encontrado"]);
                } else {
                    echo json_encode($this->usuario->listar());
                }
                break;

            case 'POST':
                if (isset($_POST['action']) && $_POST['action'] === 'login') {
                    $this->login();
                } else {
                    $this->crear();
                }
                break;

            case 'PUT':
                parse_str(file_get_contents("php://input"), $data);
                if ($this->usuario->actualizar($id, $data)) {
                    echo json_encode(["success" => true, "message" => "Usuario actualizado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al actualizar"]);
                }
                break;

            case 'DELETE':
                if ($this->usuario->eliminar($id)) {
                    echo json_encode(["success" => true, "message" => "Usuario eliminado"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al eliminar"]);
                }
                break;
        }
    }

    private function login() {
        $correo = $_POST['correo'] ?? '';
        $contrasena = $_POST['contrasena'] ?? '';
        
        $usuario = $this->usuario->login($correo, $contrasena);
        if ($usuario) {
            echo json_encode(["success" => true, "usuario" => $usuario]);
        } else {
            echo json_encode(["success" => false, "message" => "Credenciales incorrectas"]);
        }
    }

    private function crear() {
        $data = $_POST;
        $imagen = $this->subirImagen();
        $data['foto_perfil'] = $imagen ?: null;
        $mensaje = null;
        
        if ($this->usuario->crear($data, $mensaje)) {
            echo json_encode(["success" => true, "message" => "Cuenta creada correctamente"]);
        } else {
            echo json_encode(["success" => false, "message" => $mensaje ?: "Error al crear usuario"]);
        }
    }

    private function subirImagen() {
        if (isset($_FILES['foto']) && $_FILES['foto']['error'] == 0) {
            $directorio = __DIR__ . '/../uploads/perfiles/';
            if (!is_dir($directorio)) mkdir($directorio, 0777, true);
            
            $nombreArchivo = uniqid() . '_' . basename($_FILES['foto']['name']);
            $rutaCompleta = $directorio . $nombreArchivo;
            
            $tiposPermitidos = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (in_array($_FILES['foto']['type'], $tiposPermitidos)) {
                if (move_uploaded_file($_FILES['foto']['tmp_name'], $rutaCompleta)) {
                    return 'api/uploads/perfiles/' . $nombreArchivo;
                }
            }
        }
        return null;
    }
}
?>