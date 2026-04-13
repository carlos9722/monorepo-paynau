
SET NAMES utf8mb4;

INSERT INTO Grados (codigo, nombre) VALUES
  ('1PRIM', '1° Primaria'),
  ('2PRIM', '2° Primaria')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);


INSERT IGNORE INTO Materias (id_grado, nombre)
SELECT g.id, v.nombre
FROM Grados g
CROSS JOIN (
  SELECT 'Matemáticas' AS nombre
  UNION ALL SELECT 'Español'
  UNION ALL SELECT 'Física'
  UNION ALL SELECT 'Ciencias naturales'
  UNION ALL SELECT 'Historia'
  UNION ALL SELECT 'Geografía'
  UNION ALL SELECT 'Inglés'
  UNION ALL SELECT 'Educación física'
  UNION ALL SELECT 'Arte'
  UNION ALL SELECT 'Tecnología'
) AS v
WHERE g.codigo = '1PRIM';


INSERT IGNORE INTO Materias (id_grado, nombre)
SELECT g.id, v.nombre
FROM Grados g
CROSS JOIN (
  SELECT 'Matemáticas' AS nombre
  UNION ALL SELECT 'Español'
  UNION ALL SELECT 'Historia'
  UNION ALL SELECT 'Biología'
) AS v
WHERE g.codigo = '2PRIM';


INSERT INTO Alumno_Grados (alumno_id, id_grado, activo)
SELECT a.id, g.id, 1
FROM Alumnos a
CROSS JOIN Grados g
WHERE a.id_alumno = 'ALU-001' AND g.codigo = '1PRIM'
ON DUPLICATE KEY UPDATE id_grado = VALUES(id_grado), activo = VALUES(activo);

INSERT INTO Alumno_Grados (alumno_id, id_grado, activo)
SELECT a.id, g.id, 1
FROM Alumnos a
CROSS JOIN Grados g
WHERE a.id_alumno = 'ALU-002' AND g.codigo = '2PRIM'
ON DUPLICATE KEY UPDATE id_grado = VALUES(id_grado), activo = VALUES(activo);


INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
SELECT a.id, m.id, 4, 9.50
FROM Alumnos a
JOIN Grados g ON g.codigo = '1PRIM'
JOIN Materias m ON m.id_grado = g.id AND m.nombre = 'Matemáticas'
WHERE a.id_alumno = 'ALU-001'
ON DUPLICATE KEY UPDATE calificacion = VALUES(calificacion), actualizado_en = CURRENT_TIMESTAMP;

INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
SELECT a.id, m.id, 4, 8.00
FROM Alumnos a
JOIN Grados g ON g.codigo = '1PRIM'
JOIN Materias m ON m.id_grado = g.id AND m.nombre = 'Español'
WHERE a.id_alumno = 'ALU-001'
ON DUPLICATE KEY UPDATE calificacion = VALUES(calificacion), actualizado_en = CURRENT_TIMESTAMP;

INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
SELECT a.id, m.id, 4, 9.00
FROM Alumnos a
JOIN Grados g ON g.codigo = '1PRIM'
JOIN Materias m ON m.id_grado = g.id AND m.nombre = 'Física'
WHERE a.id_alumno = 'ALU-001'
ON DUPLICATE KEY UPDATE calificacion = VALUES(calificacion), actualizado_en = CURRENT_TIMESTAMP;

INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
SELECT a.id, m.id, 4, 8.50
FROM Alumnos a
JOIN Grados g ON g.codigo = '1PRIM'
JOIN Materias m ON m.id_grado = g.id AND m.nombre = 'Geografía'
WHERE a.id_alumno = 'ALU-001'
ON DUPLICATE KEY UPDATE calificacion = VALUES(calificacion), actualizado_en = CURRENT_TIMESTAMP;

INSERT INTO Calificaciones (alumno_id, id_materia, mes, calificacion)
SELECT a.id, m.id, 4, 7.25
FROM Alumnos a
JOIN Grados g ON g.codigo = '2PRIM'
JOIN Materias m ON m.id_grado = g.id AND m.nombre = 'Matemáticas'
WHERE a.id_alumno = 'ALU-002'
ON DUPLICATE KEY UPDATE calificacion = VALUES(calificacion), actualizado_en = CURRENT_TIMESTAMP;
