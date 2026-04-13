

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;


DROP TABLE IF EXISTS Alumnos;

CREATE TABLE Alumnos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_alumno VARCHAR(64) NOT NULL COMMENT 'ID del alumno (negocio, único)',
  nombre VARCHAR(120) NOT NULL,
  apellido_paterno VARCHAR(120) NOT NULL,
  apellido_materno VARCHAR(120) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  genero VARCHAR(50) NOT NULL COMMENT 'Texto libre o catálogo según reglas de negocio',
  estatus ENUM('activo', 'inactivo', 'suspendido') NOT NULL DEFAULT 'activo',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_alumnos_id_alumno (id_alumno),
  KEY idx_alumnos_estatus (estatus),
  KEY idx_alumnos_nombre_apellidos (nombre, apellido_paterno, apellido_materno)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

DELIMITER $$


DROP PROCEDURE IF EXISTS sp_alumnos_create $$
CREATE PROCEDURE sp_alumnos_create(
  IN p_id_alumno VARCHAR(64),
  IN p_nombre VARCHAR(120),
  IN p_apellido_paterno VARCHAR(120),
  IN p_apellido_materno VARCHAR(120),
  IN p_fecha_nacimiento DATE,
  IN p_genero VARCHAR(50),
  IN p_estatus ENUM('activo', 'inactivo', 'suspendido')
)
BEGIN
  IF EXISTS (
    SELECT 1 FROM Alumnos a
    WHERE a.id_alumno = (p_id_alumno COLLATE utf8mb4_unicode_ci)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'DUPLICATE_ID_ALUMNO: El ID del alumno ya está registrado';
  END IF;

  INSERT INTO Alumnos (
    id_alumno, nombre, apellido_paterno, apellido_materno,
    fecha_nacimiento, genero, estatus
  ) VALUES (
    p_id_alumno, p_nombre, p_apellido_paterno, p_apellido_materno,
    p_fecha_nacimiento, p_genero, IFNULL(p_estatus, 'activo')
  );

  SELECT
    a.id,
    a.id_alumno,
    a.nombre,
    a.apellido_paterno,
    a.apellido_materno,
    a.fecha_nacimiento,
    a.genero,
    a.estatus,
    a.creado_en,
    a.actualizado_en
  FROM Alumnos a
  WHERE a.id = LAST_INSERT_ID();
END $$


DROP PROCEDURE IF EXISTS sp_alumnos_get_by_pk $$
CREATE PROCEDURE sp_alumnos_get_by_pk(IN p_id INT UNSIGNED)
BEGIN
  SELECT
    a.id,
    a.id_alumno,
    a.nombre,
    a.apellido_paterno,
    a.apellido_materno,
    a.fecha_nacimiento,
    a.genero,
    a.estatus,
    a.creado_en,
    a.actualizado_en
  FROM Alumnos a
  WHERE a.id = p_id;
END $$


DROP PROCEDURE IF EXISTS sp_alumnos_get_by_id_alumno $$
CREATE PROCEDURE sp_alumnos_get_by_id_alumno(IN p_id_alumno VARCHAR(64))
BEGIN
  SELECT
    a.id,
    a.id_alumno,
    a.nombre,
    a.apellido_paterno,
    a.apellido_materno,
    a.fecha_nacimiento,
    a.genero,
    a.estatus,
    a.creado_en,
    a.actualizado_en
  FROM Alumnos a
  WHERE a.id_alumno = (p_id_alumno COLLATE utf8mb4_unicode_ci);
END $$


DROP PROCEDURE IF EXISTS sp_alumnos_search $$
CREATE PROCEDURE sp_alumnos_search(
  IN p_id_alumno VARCHAR(64),
  IN p_texto_nombre VARCHAR(255),
  IN p_limite INT UNSIGNED
)
BEGIN
  DECLARE v_limite INT UNSIGNED DEFAULT 500;

  IF p_limite IS NOT NULL AND p_limite > 0 AND p_limite <= 1000 THEN
    SET v_limite = p_limite;
  END IF;

  SELECT
    a.id,
    a.id_alumno,
    a.nombre,
    a.apellido_paterno,
    a.apellido_materno,
    a.fecha_nacimiento,
    a.genero,
    a.estatus,
    a.creado_en,
    a.actualizado_en
  FROM Alumnos a
  WHERE
    (
      (
        CHAR_LENGTH(TRIM(IFNULL(p_id_alumno, ''))) > 0
        AND a.id_alumno = (TRIM(p_id_alumno) COLLATE utf8mb4_unicode_ci)
      )
      OR
      (
        CHAR_LENGTH(TRIM(IFNULL(p_texto_nombre, ''))) > 0
        AND (
          CONCAT_WS(
            ' ',
            a.nombre,
            a.apellido_paterno,
            a.apellido_materno
          ) COLLATE utf8mb4_unicode_ci
        ) LIKE (
          CONCAT('%', TRIM(p_texto_nombre), '%') COLLATE utf8mb4_unicode_ci
        )
      )
      OR
      (
        (
          p_id_alumno IS NULL
          OR CHAR_LENGTH(TRIM(IFNULL(p_id_alumno, ''))) = 0
        )
        AND (
          p_texto_nombre IS NULL
          OR CHAR_LENGTH(TRIM(IFNULL(p_texto_nombre, ''))) = 0
        )
      )
    )
  ORDER BY a.id
  LIMIT v_limite;
END $$


DROP PROCEDURE IF EXISTS sp_alumnos_update $$
CREATE PROCEDURE sp_alumnos_update(
  IN p_id INT UNSIGNED,
  IN p_id_alumno VARCHAR(64),
  IN p_nombre VARCHAR(120),
  IN p_apellido_paterno VARCHAR(120),
  IN p_apellido_materno VARCHAR(120),
  IN p_fecha_nacimiento DATE,
  IN p_genero VARCHAR(50),
  IN p_estatus ENUM('activo', 'inactivo', 'suspendido')
)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM Alumnos a WHERE a.id = p_id) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'NOT_FOUND: No existe el alumno indicado';
  END IF;

  IF EXISTS (
    SELECT 1 FROM Alumnos a
    WHERE a.id_alumno = (p_id_alumno COLLATE utf8mb4_unicode_ci)
      AND a.id <> p_id
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'DUPLICATE_ID_ALUMNO: El ID del alumno ya está registrado';
  END IF;

  UPDATE Alumnos a
  SET
    a.id_alumno = p_id_alumno,
    a.nombre = p_nombre,
    a.apellido_paterno = p_apellido_paterno,
    a.apellido_materno = p_apellido_materno,
    a.fecha_nacimiento = p_fecha_nacimiento,
    a.genero = p_genero,
    a.estatus = IFNULL(p_estatus, a.estatus)
  WHERE a.id = p_id;

  SELECT
    a.id,
    a.id_alumno,
    a.nombre,
    a.apellido_paterno,
    a.apellido_materno,
    a.fecha_nacimiento,
    a.genero,
    a.estatus,
    a.creado_en,
    a.actualizado_en
  FROM Alumnos a
  WHERE a.id = p_id;
END $$


DROP PROCEDURE IF EXISTS sp_alumnos_delete $$
CREATE PROCEDURE sp_alumnos_delete(IN p_id INT UNSIGNED)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM Alumnos a WHERE a.id = p_id) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'NOT_FOUND: No existe el alumno indicado';
  END IF;

  DELETE FROM Alumnos WHERE id = p_id;
END $$

DELIMITER ;
