import { alumnoRepository } from '../repositories/alumnoRepository.js'

const ESTATUS = new Set(['activo', 'inactivo', 'suspendido'])

const isBlank = (v) => v === undefined || v === null || String(v).trim() === ''

const todayLocalYmd = () => {
  const t = new Date()
  const y = t.getFullYear()
  const m = String(t.getMonth() + 1).padStart(2, '0')
  const d = String(t.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const parseMysqlError = (err) => {
  const msg = `${err?.message || ''} ${err?.sqlMessage || ''}`
  const code = err?.code
  const errno = err?.errno

  if (
    errno === 1267 ||
    code === 'ER_CANT_AGGREGATE_2COLLATIONS' ||
    msg.includes('Illegal mix of collations')
  ) {
    return {
      status: 500,
      code: 'DB_COLLATION',
      message:
        'Conflicto de en MySQL. Reinicia el servidor de base de datos o la API.'
    }
  }

  if (msg.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message: 'El alumno no existe'
    }
  }
  if (
    msg.includes('DUPLICATE_ID_ALUMNO') ||
    code === 'ER_DUP_ENTRY' ||
    errno === 1062
  ) {
    return {
      status: 409,
      code: 'DUPLICATE_ID_ALUMNO',
      message: 'El ID del alumno ya está registrado'
    }
  }
  return null
}

export const alumnoService = {
  validateCreateBody(body) {
    const errors = []
    const fields = [
      ['idAlumno', body?.idAlumno],
      ['nombre', body?.nombre],
      ['apellidoPaterno', body?.apellidoPaterno],
      ['apellidoMaterno', body?.apellidoMaterno],
      ['fechaNacimiento', body?.fechaNacimiento],
      ['genero', body?.genero]
    ]
    for (const [name, val] of fields) {
      if (isBlank(val)) {
        errors.push({ field: name, message: 'Campo obligatorio' })
      }
    }
    const estatus = body?.estatus
    if (!isBlank(estatus) && !ESTATUS.has(String(estatus).trim())) {
      errors.push({
        field: 'estatus',
        message: 'Debe ser activo, inactivo o suspendido'
      })
    }
    if (!isBlank(body?.fechaNacimiento)) {
      const raw = String(body.fechaNacimiento).trim()
      const d = new Date(`${raw}T00:00:00`)
      if (Number.isNaN(d.getTime())) {
        errors.push({
          field: 'fechaNacimiento',
          message: 'Fecha de nacimiento inválida'
        })
      } else if (raw > todayLocalYmd()) {
        errors.push({
          field: 'fechaNacimiento',
          message: 'La fecha de nacimiento no puede ser posterior a hoy'
        })
      }
    }
    return errors
  },

  validateUpdateBody(body) {
    return this.validateCreateBody(body)
  },

  async create(body) {
    const estatusRaw = body.estatus
    const estatus = isBlank(estatusRaw) ? 'activo' : String(estatusRaw).trim()
    try {
      return await alumnoRepository.create({
        idAlumno: String(body.idAlumno).trim(),
        nombre: String(body.nombre).trim(),
        apellidoPaterno: String(body.apellidoPaterno).trim(),
        apellidoMaterno: String(body.apellidoMaterno).trim(),
        fechaNacimiento: String(body.fechaNacimiento).trim(),
        genero: String(body.genero).trim(),
        estatus
      })
    } catch (err) {
      const mapped = parseMysqlError(err)
      if (mapped) {
        const e = new Error(mapped.message)
        e.status = mapped.status
        e.code = mapped.code
        throw e
      }
      throw err
    }
  },

  async getById(id) {
    const numeric = Number(id)
    if (!Number.isInteger(numeric) || numeric <= 0) {
      const e = new Error('ID interno inválido')
      e.status = 400
      e.code = 'BAD_REQUEST'
      throw e
    }
    const row = await alumnoRepository.getByPk(numeric)
    if (!row) {
      const e = new Error('Alumno no encontrado')
      e.status = 404
      e.code = 'NOT_FOUND'
      throw e
    }
    return row
  },

  async search(query) {
    const idAlumno = isBlank(query.idAlumno)
      ? null
      : String(query.idAlumno).trim()
    const textoNombre = isBlank(query.textoNombre)
      ? null
      : String(query.textoNombre).trim()
    let limite = query.limite !== undefined ? Number(query.limite) : null
    if (limite !== null && (!Number.isInteger(limite) || limite < 1)) {
      const e = new Error('Parámetro limite inválido')
      e.status = 400
      e.code = 'BAD_REQUEST'
      throw e
    }
    if (limite !== null && limite > 1000) {
      limite = 1000
    }
    try {
      return await alumnoRepository.search({ idAlumno, textoNombre, limite })
    } catch (err) {
      const mapped = parseMysqlError(err)
      if (mapped) {
        const e = new Error(mapped.message)
        e.status = mapped.status
        e.code = mapped.code
        throw e
      }
      throw err
    }
  },

  async update(id, body) {
    const numeric = Number(id)
    if (!Number.isInteger(numeric) || numeric <= 0) {
      const e = new Error('ID interno inválido')
      e.status = 400
      e.code = 'BAD_REQUEST'
      throw e
    }
    const estatusRaw = body.estatus
    const estatus = isBlank(estatusRaw) ? null : String(estatusRaw).trim()
    try {
      const row = await alumnoRepository.update(numeric, {
        idAlumno: String(body.idAlumno).trim(),
        nombre: String(body.nombre).trim(),
        apellidoPaterno: String(body.apellidoPaterno).trim(),
        apellidoMaterno: String(body.apellidoMaterno).trim(),
        fechaNacimiento: String(body.fechaNacimiento).trim(),
        genero: String(body.genero).trim(),
        estatus
      })
      if (!row) {
        const e = new Error('Alumno no encontrado')
        e.status = 404
        e.code = 'NOT_FOUND'
        throw e
      }
      return row
    } catch (err) {
      const mapped = parseMysqlError(err)
      if (mapped) {
        const e = new Error(mapped.message)
        e.status = mapped.status
        e.code = mapped.code
        throw e
      }
      throw err
    }
  },

  async remove(id) {
    const numeric = Number(id)
    if (!Number.isInteger(numeric) || numeric <= 0) {
      const e = new Error('ID interno inválido')
      e.status = 400
      e.code = 'BAD_REQUEST'
      throw e
    }
    try {
      await alumnoRepository.deleteByPk(numeric)
    } catch (err) {
      const mapped = parseMysqlError(err)
      if (mapped) {
        const e = new Error(mapped.message)
        e.status = mapped.status
        e.code = mapped.code
        throw e
      }
      throw err
    }
  }
}
