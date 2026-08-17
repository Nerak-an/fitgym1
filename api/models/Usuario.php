<?php
class Usuario {
    private $conn;
    private $table = "usuarios";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function crear($data, &$mensaje = null) {
        $query = "INSERT INTO " . $this->table . " 
                  (nombre, apellido, correo, contrasena, fecha_nacimiento, peso_inicial, altura, foto_perfil) 
                  VALUES (:nombre, :apellido, :correo, :contrasena, :fecha_nacimiento, :peso_inicial, :altura, :foto_perfil)";
        
        try {
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(":nombre", $data['nombre']);
            $stmt->bindParam(":apellido", $data['apellido']);
            $stmt->bindParam(":correo", $data['correo']);
            $contrasena = password_hash($data['contrasena'], PASSWORD_BCRYPT);
            $stmt->bindParam(":contrasena", $contrasena);
            $fechaNacimiento = $data['fecha_nacimiento'] ?? null;
            $pesoInicial = $data['peso_inicial'] ?? null;
            $altura = $data['altura'] ?? null;
            $fotoPerfil = $data['foto_perfil'] ?? null;
            $stmt->bindParam(":fecha_nacimiento", $fechaNacimiento);
            $stmt->bindParam(":peso_inicial", $pesoInicial);
            $stmt->bindParam(":altura", $altura);
            $stmt->bindParam(":foto_perfil", $fotoPerfil);
            
            return $stmt->execute();
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) {
                $mensaje = 'El correo ya está registrado';
            } else {
                $mensaje = 'No se pudo crear el usuario';
            }
            return false;
        }
    }

    public function login($correo, $contrasena) {
        $query = "SELECT id_usuario, nombre, apellido, correo, contrasena, foto_perfil, fecha_registro 
                  FROM " . $this->table . " WHERE correo = :correo AND activo = 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":correo", $correo);
        $stmt->execute();
        
        $usuario = $stmt->fetch();
        if ($usuario && password_verify($contrasena, $usuario['contrasena'])) {
            unset($usuario['contrasena']);
            return $usuario;
        }
        return false;
    }

    public function obtenerPorId($id) {
        $query = "SELECT id_usuario, nombre, apellido, correo, fecha_nacimiento, peso_inicial, altura, foto_perfil, fecha_registro 
                  FROM " . $this->table . " WHERE id_usuario = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function actualizar($id, $data) {
        $query = "UPDATE " . $this->table . " 
                  SET nombre = :nombre, apellido = :apellido, fecha_nacimiento = :fecha_nacimiento, 
                      peso_inicial = :peso_inicial, altura = :altura, foto_perfil = :foto_perfil 
                  WHERE id_usuario = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":nombre", $data['nombre']);
        $stmt->bindParam(":apellido", $data['apellido']);
        $stmt->bindParam(":fecha_nacimiento", $data['fecha_nacimiento']);
        $stmt->bindParam(":peso_inicial", $data['peso_inicial']);
        $stmt->bindParam(":altura", $data['altura']);
        $stmt->bindParam(":foto_perfil", $data['foto_perfil']);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

    public function listar() {
        $query = "SELECT id_usuario, nombre, apellido, correo, foto_perfil, fecha_registro 
                  FROM " . $this->table . " WHERE activo = 1 ORDER BY fecha_registro DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function eliminar($id) {
        $query = "UPDATE " . $this->table . " SET activo = 0 WHERE id_usuario = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }
}
?>