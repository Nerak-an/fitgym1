<?php
class Ejercicio {
    private $conn;
    private $table = "ejercicios";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function listar($filtro = null, $lugar = null, $grupo = null, $idUsuario = null) {
        $query = "SELECT * FROM " . $this->table . " WHERE activo = 1";
        $params = [];
        
        if ($idUsuario) {
            $query .= " AND (id_usuario = :id_usuario OR id_usuario IS NULL)";
            $params[':id_usuario'] = $idUsuario;
        }

        if ($filtro) {
            $query .= " AND (nombre LIKE :filtro OR descripcion LIKE :filtro)";
            $params[':filtro'] = "%$filtro%";
        }
        
        if ($grupo) {
            $query .= " AND grupo_muscular = :grupo";
            $params[':grupo'] = $grupo;
        }
        
        if ($lugar && $lugar != 'Ambos') {
            $query .= " AND (tipo_lugar = :lugar OR tipo_lugar = 'Ambos')";
            $params[':lugar'] = $lugar;
        }
        $query .= " ORDER BY grupo_muscular, nombre";
        
        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function crear($data) {
        $query = "INSERT INTO " . $this->table . " 
                  (id_usuario, nombre, descripcion, grupo_muscular, dificultad, imagen_ejercicio, video_url, tipo_lugar) 
                  VALUES (:id_usuario, :nombre, :descripcion, :grupo_muscular, :dificultad, :imagen_ejercicio, :video_url, :tipo_lugar)";
        $stmt = $this->conn->prepare($query);
        $idUsuario = $data['id_usuario'] ?? null;
        $nombre = $data['nombre'] ?? null;
        $descripcion = $data['descripcion'] ?? null;
        $grupoMuscular = $data['grupo_muscular'] ?? null;
        $dificultad = $data['dificultad'] ?? 'Principiante';
        $imagen = $data['imagen_ejercicio'] ?? null;
        $video = $data['video_url'] ?? null;
        $tipoLugar = $data['tipo_lugar'] ?? 'Ambos';

        $stmt->bindParam(":id_usuario", $idUsuario);
        $stmt->bindParam(":nombre", $nombre);
        $stmt->bindParam(":descripcion", $descripcion);
        $stmt->bindParam(":grupo_muscular", $grupoMuscular);
        $stmt->bindParam(":dificultad", $dificultad);
        $stmt->bindParam(":imagen_ejercicio", $imagen);
        $stmt->bindParam(":video_url", $video);
        $stmt->bindParam(":tipo_lugar", $tipoLugar);
        return $stmt->execute();
    }

    public function obtenerPorId($id, $idUsuario = null) {
        $query = "SELECT * FROM " . $this->table . " WHERE id_ejercicio = :id AND activo = 1";
        if ($idUsuario) {
            $query .= " AND (id_usuario = :id_usuario OR id_usuario IS NULL)";
        }
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        if ($idUsuario) {
            $stmt->bindParam(":id_usuario", $idUsuario);
        }
        $stmt->execute();
        return $stmt->fetch();
    }

    public function actualizar($id, $data, $idUsuario = null) {
        $query = "UPDATE " . $this->table . " 
                  SET nombre = :nombre, descripcion = :descripcion, grupo_muscular = :grupo_muscular,
                      dificultad = :dificultad, imagen_ejercicio = :imagen_ejercicio, video_url = :video_url, tipo_lugar = :tipo_lugar
                  WHERE id_ejercicio = :id";
        if ($idUsuario) {
            $query .= " AND (id_usuario = :id_usuario OR id_usuario IS NULL)";
        }
        $stmt = $this->conn->prepare($query);
        $nombre = $data['nombre'] ?? null;
        $descripcion = $data['descripcion'] ?? null;
        $grupoMuscular = $data['grupo_muscular'] ?? null;
        $dificultad = $data['dificultad'] ?? 'Principiante';
        $imagen = $data['imagen_ejercicio'] ?? null;
        $video = $data['video_url'] ?? null;
        $tipoLugar = $data['tipo_lugar'] ?? 'Ambos';

        $stmt->bindParam(":nombre", $nombre);
        $stmt->bindParam(":descripcion", $descripcion);
        $stmt->bindParam(":grupo_muscular", $grupoMuscular);
        $stmt->bindParam(":dificultad", $dificultad);
        $stmt->bindParam(":imagen_ejercicio", $imagen);
        $stmt->bindParam(":video_url", $video);
        $stmt->bindParam(":tipo_lugar", $tipoLugar);
        $stmt->bindParam(":id", $id);
        if ($idUsuario) {
            $stmt->bindParam(":id_usuario", $idUsuario);
        }
        return $stmt->execute();
    }

    public function eliminar($id, $idUsuario = null) {
        $query = "UPDATE " . $this->table . " SET activo = 0 WHERE id_ejercicio = :id";
        if ($idUsuario) {
            $query .= " AND (id_usuario = :id_usuario OR id_usuario IS NULL)";
        }
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        if ($idUsuario) {
            $stmt->bindParam(":id_usuario", $idUsuario);
        }
        return $stmt->execute();
    }
}
?>