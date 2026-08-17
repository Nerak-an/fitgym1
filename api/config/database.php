<?php
class Database {
    private $host = "localhost";
    private $db_name = "fitgym";
    private $username = "root";
    private $password = "";
    private $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4",
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            $this->ensureExerciseUserColumn();
        } catch(PDOException $e) {
            echo json_encode(["error" => "Error de conexion: " . $e->getMessage()]);
            exit;
        }
        return $this->conn;
    }

    private function ensureExerciseUserColumn() {
        try {
            $stmt = $this->conn->query("SHOW COLUMNS FROM ejercicios LIKE 'id_usuario'");
            if ($stmt->fetch() === false) {
                $this->conn->exec("ALTER TABLE ejercicios ADD COLUMN id_usuario INT NULL");
            }
        } catch (PDOException $e) {
            // Ignorar si la tabla no existe o ya fue creada.
        }
    }
}
?>