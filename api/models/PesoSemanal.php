<?php
class PesoSemanal {
    private $conn;
    private $table = "pesos_semanales";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function registrar($data) {
        $query = "INSERT INTO " . $this->table . " (id_usuario, peso, fecha_registro) 
                  VALUES (:id_usuario, :peso, :fecha_registro)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $data['id_usuario']);
        $stmt->bindParam(":peso", $data['peso']);
        $stmt->bindParam(":fecha_registro", $data['fecha_registro']);
        return $stmt->execute();
    }

    public function listarPorUsuario($id_usuario) {
        $query = "SELECT * FROM " . $this->table . " 
                  WHERE id_usuario = :id_usuario 
                  ORDER BY fecha_registro DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerUltimo($id_usuario) {
        $query = "SELECT * FROM " . $this->table . " 
                  WHERE id_usuario = :id_usuario 
                  ORDER BY fecha_registro DESC LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function actualizar($id, $data) {
        $query = "UPDATE " . $this->table . " 
                  SET peso = :peso, fecha_registro = :fecha_registro 
                  WHERE id_peso = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":peso", $data['peso']);
        $stmt->bindParam(":fecha_registro", $data['fecha_registro']);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

    public function eliminar($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id_peso = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }
}
?>