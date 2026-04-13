import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { authRouter } from './routes/authRoutes.js'
import { alumnoRouter } from './routes/alumnoRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'

export const createApp = () => {
  const app = express()

  app.use(helmet())
  app.use(cors())
  app.use(express.json())
  app.use(morgan('dev'))

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  app.use('/api/auth', authRouter)
  app.use('/api/alumnos', alumnoRouter)

  app.use(errorHandler)

  return app
}
