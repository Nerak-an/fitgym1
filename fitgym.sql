CREATE DATABASE IF NOT EXISTS fitgym CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fitgym;

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasena VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    peso_inicial DECIMAL(5,2),
    altura DECIMAL(4,2),
    foto_perfil VARCHAR(255),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE ejercicios (
    id_ejercicio INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    grupo_muscular VARCHAR(50) NOT NULL,
    dificultad ENUM('Principiante', 'Intermedio', 'Avanzado') DEFAULT 'Principiante',
    imagen_ejercicio VARCHAR(255),
    video_url VARCHAR(255),
    tipo_lugar ENUM('Hogar', 'Gimnasio', 'Ambos') DEFAULT 'Ambos',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE rutinas (
    id_rutina INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    nombre_rutina VARCHAR(100) NOT NULL,
    descripcion TEXT,
    dia_semana ENUM('Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Domingo') NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE rutina_ejercicios (
    id_rutina_ejercicio INT AUTO_INCREMENT PRIMARY KEY,
    id_rutina INT NOT NULL,
    id_ejercicio INT NOT NULL,
    series INT DEFAULT 3,
    repeticiones INT DEFAULT 10,
    peso_sugerido DECIMAL(5,2) DEFAULT 0,
    descanso_segundos INT DEFAULT 60,
    orden INT DEFAULT 1,
    FOREIGN KEY (id_rutina) REFERENCES rutinas(id_rutina) ON DELETE CASCADE,
    FOREIGN KEY (id_ejercicio) REFERENCES ejercicios(id_ejercicio) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE seguimiento (
    id_seguimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_rutina_ejercicio INT NOT NULL,
    fecha_realizacion DATE NOT NULL,
    series_completadas INT DEFAULT 0,
    repeticiones_completadas INT DEFAULT 0,
    peso_usado DECIMAL(5,2) DEFAULT 0,
    tiempo_duracion_segundos INT DEFAULT 0,
    notas TEXT,
    satisfaccion INT CHECK (satisfaccion BETWEEN 1 AND 5),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (id_rutina_ejercicio) REFERENCES rutina_ejercicios(id_rutina_ejercicio) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE pesos_semanales (
    id_peso INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    peso DECIMAL(5,2) NOT NULL,
    fecha_registro DATE NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;