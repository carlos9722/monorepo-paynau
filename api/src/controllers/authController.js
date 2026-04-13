import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const authController = {
  login: (req, res, next) => {
    try {
      const { username, password } = req.body ?? {}
      const u = String(username ?? '').trim()
      const p = String(password ?? '').trim()
      if (!u || !p) {
        return res.status(400).json({
          code: 'BAD_REQUEST',
          message: 'username y password son obligatorios'
        })
      }
      if (u !== env.mockAuth.user || p !== env.mockAuth.pass) {
        return res.status(401).json({
          code: 'INVALID_CREDENTIALS',
          message: 'Credenciales incorrectas'
        })
      }
      const token = jwt.sign(
        { sub: u, role: 'demo' },
        env.jwt.secret,
        { expiresIn: env.jwt.expiresIn }
      )
      return res.status(200).json({
        token,
        tokenType: 'Bearer',
        expiresIn: env.jwt.expiresIn
      })
    } catch (err) {
      return next(err)
    }
  }
}
