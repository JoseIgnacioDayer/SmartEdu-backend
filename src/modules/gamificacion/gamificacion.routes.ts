import { Router } from 'express';
import { GamificacionController } from './gamificacion.controller';
import { verifyToken } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';

const router = Router();

// Privadas de estudiante
router.get('/mi-progreso', verifyToken, requireRole(['ESTUDIANTE']), GamificacionController.getMiProgreso);
router.get('/objetivos-diarios', verifyToken, requireRole(['ESTUDIANTE']), GamificacionController.getObjetivosDiarios);

// Leaderboard accesible para usuarios autenticados
router.get('/leaderboard', verifyToken, GamificacionController.getLeaderboard);

export default router;