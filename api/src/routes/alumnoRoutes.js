import { Router } from 'express'
import { authJwt } from '../middleware/authJwt.js'
import { alumnoController } from '../controllers/alumnoController.js'

export const alumnoRouter = Router()

alumnoRouter.use(authJwt)

alumnoRouter.get('/', alumnoController.list)
alumnoRouter.get('/:id', alumnoController.getById)
alumnoRouter.post('/', alumnoController.create)
alumnoRouter.put('/:id', alumnoController.update)
alumnoRouter.delete('/:id', alumnoController.remove)
