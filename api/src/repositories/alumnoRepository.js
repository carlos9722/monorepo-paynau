import { pool } from './pool.js'

const firstRowset = (procedureResult) => {
  if (!Array.isArray(procedureResult) || procedureResult.length === 0) {
    return []
  }
  const chunk = procedureResult[0]
  return Array.isArray(chunk) ? chunk : []
}

const mapAlumnoRow = (row) => {
  if (!row) {
    return null
  }
  return {
    id: row.id,
    idAlumno: row.id_alumno,
    nombre: row.nombre,
    apellidoPaterno: row.apellido_paterno,
    apellidoMaterno: row.apellido_materno,
    fechaNacimiento: row.fecha_nacimiento,
    genero: row.genero,
    estatus: row.estatus,
    creadoEn: row.creado_en,
    actualizadoEn: row.actualizado_en
  }
}

export const alumnoRepository = {
  async create({
    idAlumno,
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    fechaNacimiento,
    genero,
    estatus
  }) {
    const [sets] = await pool.query(
      'CALL sp_alumnos_create(?, ?, ?, ?, ?, ?, ?)',
      [
        idAlumno,
        nombre,
        apellidoPaterno,
        apellidoMaterno,
        fechaNacimiento,
        genero,
        estatus ?? null
      ]
    )
    const rows = firstRowset(sets)
    return mapAlumnoRow(rows[0]) ?? null
  },

  async getByPk(id) {
    const [sets] = await pool.query('CALL sp_alumnos_get_by_pk(?)', [id])
    const rows = firstRowset(sets)
    return mapAlumnoRow(rows[0]) ?? null
  },

  async getByIdAlumno(idAlumno) {
    const [sets] = await pool.query('CALL sp_alumnos_get_by_id_alumno(?)', [
      idAlumno
    ])
    const rows = firstRowset(sets)
    return mapAlumnoRow(rows[0]) ?? null
  },

  async search({ idAlumno, textoNombre, limite }) {
    const [sets] = await pool.query('CALL sp_alumnos_search(?, ?, ?)', [
      idAlumno ?? null,
      textoNombre ?? null,
      limite ?? null
    ])
    const rows = firstRowset(sets)
    return rows.map(mapAlumnoRow).filter(Boolean)
  },

  async update(id, payload) {
    const [sets] = await pool.query(
      'CALL sp_alumnos_update(?, ?, ?, ?, ?, ?, ?, ?)',
      [
        id,
        payload.idAlumno,
        payload.nombre,
        payload.apellidoPaterno,
        payload.apellidoMaterno,
        payload.fechaNacimiento,
        payload.genero,
        payload.estatus ?? null
      ]
    )
    const rows = firstRowset(sets)
    return mapAlumnoRow(rows[0]) ?? null
  },

  async deleteByPk(id) {
    await pool.query('CALL sp_alumnos_delete(?)', [id])
  }
}
