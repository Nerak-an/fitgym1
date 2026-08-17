<?php
class Rutina {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function crear($data) {
        $query = "INSERT INTO rutinas (id_usuario, nombre_rutina, descripcion, dia_semana) 
                  VALUES (:id_usuario, :nombre_rutina, :descripcion, :dia_semana)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $data['id_usuario']);
        $stmt->bindParam(":nombre_rutina", $data['nombre_rutina']);
        $stmt->bindParam(":descripcion", $data['descripcion']);
        $stmt->bindParam(":dia_semana", $data['dia_semana']);
        
        if ($stmt->execute()) {
            return $this->conn->lastInsertId();
        }
        return false;
    }

    public function agregarEjercicio($data) {
        $query = "INSERT INTO rutina_ejercicios 
                  (id_rutina, id_ejercicio, series, repeticiones, peso_sugerido, descanso_segundos, orden) 
                  VALUES (:id_rutina, :id_ejercicio, :series, :repeticiones, :peso_sugerido, :descanso_segundos, :orden)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_rutina", $data['id_rutina']);
        $stmt->bindParam(":id_ejercicio", $data['id_ejercicio']);
        $stmt->bindParam(":series", $data['series']);
        $stmt->bindParam(":repeticiones", $data['repeticiones']);
        $stmt->bindParam(":peso_sugerido", $data['peso_sugerido']);
        $stmt->bindParam(":descanso_segundos", $data['descanso_segundos']);
        $stmt->bindParam(":orden", $data['orden']);
        return $stmt->execute();
    }

    public function listarPorUsuario($id_usuario) {
        $query = "SELECT r.*, COUNT(re.id_rutina_ejercicio) as total_ejercicios 
                  FROM rutinas r 
                  LEFT JOIN rutina_ejercicios re ON r.id_rutina = re.id_rutina 
                  WHERE r.id_usuario = :id_usuario AND r.activo = 1 
                  GROUP BY r.id_rutina 
                  ORDER BY FIELD(r.dia_semana, 'Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Domingo')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerDetalle($id_rutina) {
        $query = "SELECT re.*, e.nombre as ejercicio_nombre, e.imagen_ejercicio, e.grupo_muscular, e.dificultad, e.video_url
                  FROM rutina_ejercicios re
                  JOIN ejercicios e ON re.id_ejercicio = e.id_ejercicio
                  WHERE re.id_rutina = :id_rutina
                  ORDER BY re.orden";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_rutina", $id_rutina);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerPorId($id) {
        $query = "SELECT * FROM rutinas WHERE id_rutina = :id AND activo = 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function actualizar($id, $data) {
        $query = "UPDATE rutinas 
                  SET nombre_rutina = :nombre_rutina, descripcion = :descripcion, dia_semana = :dia_semana 
                  WHERE id_rutina = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":nombre_rutina", $data['nombre_rutina']);
        $stmt->bindParam(":descripcion", $data['descripcion']);
        $stmt->bindParam(":dia_semana", $data['dia_semana']);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

    public function eliminar($id) {
        $query = "UPDATE rutinas SET activo = 0 WHERE id_rutina = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

    public function eliminarEjercicioRutina($id_rutina_ejercicio) {
        $query = "DELETE FROM rutina_ejercicios WHERE id_rutina_ejercicio = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id_rutina_ejercicio);
        return $stmt->execute();
    }

    public function actualizarEjercicioRutina($id, $data) {
        $query = "UPDATE rutina_ejercicios 
                  SET series = :series, repeticiones = :repeticiones, peso_sugerido = :peso_sugerido, 
                      descanso_segundos = :descanso_segundos, orden = :orden 
                  WHERE id_rutina_ejercicio = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":series", $data['series']);
        $stmt->bindParam(":repeticiones", $data['repeticiones']);
        $stmt->bindParam(":peso_sugerido", $data['peso_sugerido']);
        $stmt->bindParam(":descanso_segundos", $data['descanso_segundos']);
        $stmt->bindParam(":orden", $data['orden']);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }
}
?>