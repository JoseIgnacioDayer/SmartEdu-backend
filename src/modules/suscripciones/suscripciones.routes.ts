import { Router } from 'express';
import { SuscripcionesController } from './suscripciones.controller';
import { verifyToken } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';

const router = Router();

// Pública: cualquiera puede consultar los planes disponibles en la landing
router.get('/planes', SuscripcionesController.getPlanes);

// Privadas de estudiante
router.get('/mi-suscripcion', verifyToken, requireRole(['ESTUDIANTE']), SuscripcionesController.getMiSuscripcion);
router.post('/cambiar-plan', verifyToken, requireRole(['ESTUDIANTE']), SuscripcionesController.cambiarPlan);

export default router;