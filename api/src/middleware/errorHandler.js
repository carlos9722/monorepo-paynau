/* eslint-disable no-unused-vars */
export const errorHandler = (err, req, res, next) => {
  const status = err.status && Number.isInteger(err.status) ? err.status : 500
  const code = err.code || 'INTERNAL_ERROR'
  const message =
    status === 500 && process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : err.message || 'Error interno del servidor'

  if (status >= 500) {
    console.error('[API]', err)
  }

  res.status(status).json({
    code,
    message
  })
}
