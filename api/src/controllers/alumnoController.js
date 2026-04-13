import { alumnoService } from '../services/alumnoService.js'

const handleServiceError = (err, res, next) => {
  if (err.status && err.message) {
    return res.status(err.status).json({
      code: err.code || 'ERROR',
      message: err.message
    })
  }
  return next(err)
}

export const alumnoController = {
  list: async (req, res, next) => {
    try {
      const data = await alumnoService.search({
        idAlumno: req.query.idAlumno,
        textoNombre: req.query.textoNombre,
        limite: req.query.limite
      })
      return res.status(200).json({ data })
    } catch (err) {
      return handleServiceError(err, res, next)
    }
  },

  getById: async (req, res, next) => {
    try {
      const row = await alumnoService.getById(req.params.id)
      return res.status(200).json({ data: row })
    } catch (err) {
      return handleServiceError(err, res, next)
    }
  },

  create: async (req, res, next) => {
    try {
      const errors = alumnoService.validateCreateBody(req.body)
      if (errors.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Revise los campos enviados',
          errors
        })
      }
      const row = await alumnoService.create(req.body)
      return res.status(201).json({ data: row })
    } catch (err) {
      return handleServiceError(err, res, next)
    }
  },

  update: async (req, res, next) => {
    try {
      const errors = alumnoService.validateUpdateBody(req.body)
      if (errors.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Revise los campos enviados',
          errors
        })
      }
      const row = await alumnoService.update(req.params.id, req.body)
      return res.status(200).json({ data: row })
    } catch (err) {
      return handleServiceError(err, res, next)
    }
  },

  remove: async (req, res, next) => {
    try {
      await alumnoService.remove(req.params.id)
      return res.status(204).send()
    } catch (err) {
      return handleServiceError(err, res, next)
    }
  }
}
