import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const authJwt = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Token JWT requerido (Authorization: Bearer <token>)'
    })
  }
  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Token JWT vacío'
    })
  }
  try {
    const payload = jwt.verify(token, env.jwt.secret)
    req.user = payload
    return next()
  } catch {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Token JWT inválido o expirado'
    })
  }
}
