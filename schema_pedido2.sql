

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS Calificaciones;
DROP TABLE IF EXISTS Alumno_Grados;
DROP TABLE IF EXISTS Materias;
DROP TABLE IF EXISTS Grados;

CREATE TABLE Grados (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(32) NOT NULL COMMENT 'Código corto del grado (ej. 1PRIM)',
  nombre VARCHAR(120) NOT NULL COMMENT 'Nombre legible del grado',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_grados_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Materias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_grado INT UNSIGNED NOT NULL,
  nombre VARCHAR(200) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_materias_grado_nombre (id_grado, nombre),
  KEY idx_materias_grado (id_grado),
  CONSTRAINT fk_materias_grado
    FOREIGN KEY (id_grado) REFERENCES Grados (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Alumno_Grados (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  alumno_id INT UNSIGNED NOT NULL,
  id_grado INT UNSIGNED NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_alumno_grados_alumno (alumno_id),
  KEY idx_alumno_grados_grado (id_grado),
  CONSTRAINT fk_alumno_grados_alumno
    FOREIGN KEY (alumno_id) REFERENCES Alumnos (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_alumno_grados_grado
    FOREIGN KEY (id_grado) REFERENCES Grados (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Calificaciones (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  alumno_id INT UNSIGNED NOT NULL COMMENT 'FK a Alumnos.id',
  id_materia INT UNSIGNED NOT NULL,
  mes TINYINT UNSIGNED NOT NULL COMMENT 'Mes calendario 1-12',
  calificacion DECIMAL(4, 2) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_calif_alumno_materia_mes (alumno_id, id_materia, mes),
  KEY idx_calif_materia (id_materia),
  KEY idx_calif_mes (mes),
  CONSTRAINT fk_calificaciones_alumno
    FOREIGN KEY (alumno_id) REFERENCES Alumnos (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_calificaciones_materia
    FOREIGN KEY (id_materia) REFERENCES Materias (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_calif_mes CHECK (mes BETWEEN 1 AND 12),
  CONSTRAINT chk_calif_valor CHECK (calificacion >= 0 AND calificacion <= 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_grados_listar $$
CREATE PROCEDURE sp_grados_listar()
BEGIN
  SELECT g.id AS Id, g.codigo AS Codigo, g.nombre AS Nombre
  FROM Grados g
  ORDER BY g.id;
END $$

DROP PROCEDURE IF EXISTS sp_alumnos_activos_listar $$
CREATE PROCEDURE sp_alumnos_activos_listar()
BEGIN
  SELECT
    a.id_alumno AS IdAlumno,
    TRIM(CONCAT(
      a.nombre, ' ',
      a.apellido_paterno, ' ',
      IFNULL(NULLIF(TRIM(a.apellido_materno), ''), '')
    )) AS NombreCompleto
  FROM Alumnos a
  WHERE a.estatus = 'activo' COLLATE utf8mb4_unicode_ci
  ORDER BY a.id_alumno;
END $$

DROP PROCEDURE IF EXISTS sp_alumno_grado_listar $$
CREATE PROCEDURE sp_alumno_grado_listar()
BEGIN
  SELECT
    ag.id AS Id,
    ag.alumno_id AS AlumnoId,
    a.id_alumno AS IdAlumno,
    TRIM(CONCAT(
      a.nombre, ' ',
      a.apellido_paterno, ' ',
      IFNULL(NULLIF(TRIM(a.apellido_materno), ''), '')
    )) AS NombreCompleto,
    ag.id_grado AS IdGrado,
    g.codigo AS CodigoGrado,
    g.nombre AS NombreGrado,
    ag.activo AS Activo,
    a.estatus AS EstatusAlumno
  FROM Alumno_Grados ag
  INNER JOIN Alumnos a ON a.id = ag.alumno_id
  INNER JOIN Grados g ON g.id = ag.id_grado
  ORDER BY a.id_alumno;
END $$

DROP PROCEDURE IF EXISTS sp_alumno_grado_upsert $$
CREATE PROCEDURE sp_alumno_grado_upsert(
  IN p_id_alumno VARCHAR(64),
  IN p_id_grado INT UNSIGNED,
  IN p_activo TINYINT(1)
)
BEGIN
  DECLARE v_alumno_id INT UNSIGNED DEFAULT NULL;

  IF p_id_grado IS NULL OR p_id_grado < 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Grado inválido';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM Grados g WHERE g.id = p_id_grado) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El grado no existe';
  END IF;

  SELECT a.id INTO v_alumno_id
  FROM Alumnos a
  WHERE a.id_alumno = p_id_alumno COLLATE utf8mb4_unicode_ci
  LIMIT 1;

  IF v_alumno_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Alumno no encontrado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM Alumnos a
    WHERE a.id = v_alumno_id AND a.estatus = 'activo' COLLATE utf8mb4_unicode_ci
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se puede inscribir un alumno con estatus activo';
  END IF;

  INSERT INTO Alumno_Grados (alumno_id, id_grado, activo)
  VALUES (v_alumno_id, p_id_grado, IFNULL(p_activo, 1))
  ON DUPLICATE KEY UPDATE
    id_grado = VALUES(id_grado),
    activo = VALUES(activo),
    actualizado_en = CURRENT_TIMESTAMP;

  SELECT
    ag.id AS Id,
    ag.alumno_id AS AlumnoId,
    a.id_alumno AS IdAlumno,
    TRIM(CONCAT(
      a.nombre, ' ',
      a.apellido_paterno, ' ',
      IFNULL(NULLIF(TRIM(a.apellido_materno), ''), '')
    )) AS NombreCompleto,
    ag.id_grado AS IdGrado,
    g.codigo AS CodigoGrado,
    g.nombre AS NombreGrado,
    ag.activo AS Activo,
    a.estatus AS EstatusAlumno
  FROM Alumno_Grados ag
  INNER JOIN Alumnos a ON a.id = ag.alumno_id
  INNER JOIN Grados g ON g.id = ag.id_grado
  WHERE ag.alumno_id = v_alumno_id;
END $$

DROP PROCEDURE IF EXISTS sp_alumno_grado_eliminar $$
CREATE PROCEDURE sp_alumno_grado_eliminar(IN p_id INT UNSIGNED)
BEGIN
  IF p_id IS NULL OR p_id < 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Identificador de inscripción inválido';
  END IF;

  DELETE FROM Alumno_Grados WHERE id = p_id;

  IF ROW_COUNT() = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Inscripción no encontrada';
  END IF;
END $$

DROP PROCEDURE IF EXISTS sp_calificaciones_reticula $$
CREATE PROCEDURE sp_calificaciones_reticula(
  IN p_id_alumno VARCHAR(64),
  IN p_mes TINYINT UNSIGNED
)
BEGIN
  DECLARE v_alumno_id INT UNSIGNED DEFAULT NULL;
  DECLARE v_id_grado INT UNSIGNED DEFAULT NULL;

  IF p_mes IS NULL OR p_mes < 1 OR p_mes > 12 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Mes inválido: debe estar entre 1 y 12';
  END IF;

  SELECT a.id INTO v_alumno_id
  FROM Alumnos a
  WHERE a.id_alumno = p_id_alumno COLLATE utf8mb4_unicode_ci
  LIMIT 1;

  IF v_alumno_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Alumno no encontrado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM Alumnos a
    WHERE a.id = v_alumno_id AND a.estatus = 'activo' COLLATE utf8mb4_unicode_ci
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El alumno no está activo';
  END IF;

  SELECT ag.id_grado INTO v_id_grado
  FROM Alumno_Grados ag
  WHERE ag.alumno_id = v_alumno_id AND ag.activo = 1
  LIMIT 1;

  IF v_id_grado IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El alumno no tiene un grado asignado activo';
  END IF;

  SELECT
    m.id AS IdMateria,
    m.nombre AS NombreMateria,
    g.id AS IdGrado,
    g.codigo AS CodigoGrado,
    g.nombre AS NombreGrado,
    c.id AS IdCalificacion,
    c.calificacion AS Calificacion,
    c.mes AS Mes
  FROM Alumnos a
  INNER JOIN Materias m ON m.id_grado = v_id_grado
  INNER JOIN Grados g ON g.id = m.id_grado
  LEFT JOIN Calificaciones c
    ON c.alumno_id = a.id
    AND c.id_materia = m.id
    AND c.mes = p_mes
  WHERE a.id = v_alumno_id
  ORDER BY m.nombre;
END $$

DROP PROCEDURE IF EXISTS sp_calificaciones_upsert $$
CREATE PROCEDURE sp_calificaciones_upsert(
  IN p_id_alumno VARCHAR(64),
  IN p_id_materia INT UNSIGNED,
  IN p_mes TINYINT UNSIGNED,
  IN p_calificacion DECIMAL(4, 2)
)
BEGIN
  DECLARE v_alumno_id INT UNSIGNED DEFAULT NULL;
  DECLARE v_id_grado_alumno INT UNSIGNED DEFAULT NULL;
  DECLARE v_materia_grado INT UNSIGNED DEFAULT NULL;

  IF p_mes IS NULL OR p_mes < 1 OR p_mes > 12 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Mes inválido: debe estar entre 1 y 12';
  END IF;

  IF p_calificacion IS NULL OR p_calificacion < 0 OR p_calificacion > 10 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Calificación inválida: debe estar entre 0 y 10';
  END IF;

  SELECT a.id INTO v_alumno_id
  FROM Alumnos a
  WHERE a.id_alumno = p_id_alumno COLLATE utf8mb4_unicode_ci
  LIMIT 1;

  IF v_alumno_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Alumno no encontrado para el id_alumno indicado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM Alumnos a
    WHERE a.id = v_alumno_id AND a.estatus = 'activo' COLLATE utf8mb4_unicode_ci
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El alumno no está activo';
  END IF;

  SELECT ag.id_grado INTO v_id_grado_alumno
  FROM Alumno_Grados ag
  WHERE ag.alumno_id = v_alumno_id AND ag.activo = 1
  LIMIT 1;

  IF v_id_grado_alumno IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El alumno no tiene un grado asignado activo';
  END IF;

  SELECT m.id_grado INTO v_materia_grado
  FROM Materias m
  WHERE m.id = p_id_materia
  LIMIT 1;

  IF v_materia_grado IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Materia no encontrada';
  END IF;

  IF v_materia_grado <> v_id_grado_alumno THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La materia no pertenece al grado asignado al alumno';
  END IF;

  INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
  VALUES (v_alumno_id, p_id_materia, p_mes, p_calificacion)
  ON DUPLICATE KEY UPDATE
    calificacion = VALUES(calificacion),
    actualizado_en = CURRENT_TIMESTAMP;

  SELECT
    c.id AS IdCalificacion,
    c.alumno_id AS AlumnoId,
    a.id_alumno AS IdAlumno,
    c.id_materia AS IdMateria,
    c.mes AS Mes,
    c.calificacion AS Calificacion,
    c.creado_en AS CreadoEn,
    c.actualizado_en AS ActualizadoEn
  FROM Calificaciones c
  INNER JOIN Alumnos a ON a.id = c.alumno_id
  WHERE c.alumno_id = v_alumno_id
    AND c.id_materia = p_id_materia
    AND c.mes = p_mes;
END $$

DELIMITER ;
