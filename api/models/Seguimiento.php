<?php
class Seguimiento {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function registrar($data) {
        $query = "INSERT INTO seguimiento 
                  (id_usuario, id_rutina_ejercicio, fecha_realizacion, series_completadas, 
                   repeticiones_completadas, peso_usado, tiempo_duracion_segundos, notas, satisfaccion) 
                  VALUES (:id_usuario, :id_rutina_ejercicio, :fecha_realizacion, :series_completadas, 
                          :repeticiones_completadas, :peso_usado, :tiempo_duracion_segundos, :notas, :satisfaccion)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $data['id_usuario']);
        $stmt->bindParam(":id_rutina_ejercicio", $data['id_rutina_ejercicio']);
        $stmt->bindParam(":fecha_realizacion", $data['fecha_realizacion']);
        $stmt->bindParam(":series_completadas", $data['series_completadas']);
        $stmt->bindParam(":repeticiones_completadas", $data['repeticiones_completadas']);
        $stmt->bindParam(":peso_usado", $data['peso_usado']);
        $stmt->bindParam(":tiempo_duracion_segundos", $data['tiempo_duracion_segundos']);
        $stmt->bindParam(":notas", $data['notas']);
        $stmt->bindParam(":satisfaccion", $data['satisfaccion']);
        return $stmt->execute();
    }

    public function obtenerHistorial($id_usuario, $fecha_inicio = null, $fecha_fin = null) {
        $query = "SELECT s.*, e.nombre as ejercicio_nombre, e.imagen_ejercicio, r.nombre_rutina
                  FROM seguimiento s
                  JOIN rutina_ejercicios re ON s.id_rutina_ejercicio = re.id_rutina_ejercicio
                  JOIN ejercicios e ON re.id_ejercicio = e.id_ejercicio
                  JOIN rutinas r ON re.id_rutina = r.id_rutina
                  WHERE s.id_usuario = :id_usuario";
        if ($fecha_inicio && $fecha_fin) {
            $query .= " AND s.fecha_realizacion BETWEEN :fecha_inicio AND :fecha_fin";
        }
        $query .= " ORDER BY s.fecha_realizacion DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        if ($fecha_inicio && $fecha_fin) {
            $stmt->bindParam(":fecha_inicio", $fecha_inicio);
            $stmt->bindParam(":fecha_fin", $fecha_fin);
        }
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerEstadisticasSemanales($id_usuario, $fecha_inicio, $fecha_fin) {
        $query = "SELECT 
                    DATE(s.fecha_realizacion) as fecha,
                    COUNT(*) as total_ejercicios,
                    SUM(s.series_completadas) as total_series,
                    AVG(s.satisfaccion) as satisfaccion_promedio,
                    SUM(s.tiempo_duracion_segundos) as tiempo_total
                  FROM seguimiento s
                  WHERE s.id_usuario = :id_usuario 
                    AND s.fecha_realizacion BETWEEN :fecha_inicio AND :fecha_fin
                  GROUP BY DATE(s.fecha_realizacion)
                  ORDER BY fecha";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        $stmt->bindParam(":fecha_inicio", $fecha_inicio);
        $stmt->bindParam(":fecha_fin", $fecha_fin);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerProgresoPeso($id_usuario, $id_ejercicio) {
        $query = "SELECT s.fecha_realizacion, s.peso_usado, s.repeticiones_completadas
                  FROM seguimiento s
                  JOIN rutina_ejercicios re ON s.id_rutina_ejercicio = re.id_rutina_ejercicio
                  WHERE s.id_usuario = :id_usuario AND re.id_ejercicio = :id_ejercicio
                  ORDER BY s.fecha_realizacion";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id_usuario", $id_usuario);
        $stmt->bindParam(":id_ejercicio", $id_ejercicio);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function obtenerPorId($id) {
        $query = "SELECT * FROM seguimiento WHERE id_seguimiento = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function actualizar($id, $data) {
        $query = "UPDATE seguimiento 
                  SET series_completadas = :series_completadas, repeticiones_completadas = :repeticiones_completadas,
                      peso_usado = :peso_usado, tiempo_duracion_segundos = :tiempo_duracion_segundos, 
                      notas = :notas, satisfaccion = :satisfaccion 
                  WHERE id_seguimiento = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":series_completadas", $data['series_completadas']);
        $stmt->bindParam(":repeticiones_completadas", $data['repeticiones_completadas']);
        $stmt->bindParam(":peso_usado", $data['peso_usado']);
        $stmt->bindParam(":tiempo_duracion_segundos", $data['tiempo_duracion_segundos']);
        $stmt->bindParam(":notas", $data['notas']);
        $stmt->bindParam(":satisfaccion", $data['satisfaccion']);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

    public function eliminar($id) {
        $query = "DELETE FROM seguimiento WHERE id_seguimiento = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }
}
?>