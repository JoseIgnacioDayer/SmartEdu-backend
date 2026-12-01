import { Router } from 'express';
import { ComunidadController } from './comunidad.controller';
import { verifyToken } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';

const router = Router();

// Pública: listado de categorías globales de Trivia
router.get('/categorias', ComunidadController.getCategorias);

// Rutas autenticadas (Estudiantes y Admins pueden ver el banco de preguntas)
router.get('/preguntas', verifyToken, ComunidadController.getPreguntas);

// Rutas de Estudiantes (proponer, votar y reportar)
router.post('/preguntas', verifyToken, requireRole(['ESTUDIANTE']), ComunidadController.crearPregunta);
router.post('/preguntas/:id/votar', verifyToken, requireRole(['ESTUDIANTE']), ComunidadController.votarPregunta);
router.post('/preguntas/:id/reportar', verifyToken, requireRole(['ESTUDIANTE']), ComunidadController.reportarPregunta);

// Rutas exclusivas de Administrador (moderación)
router.patch('/preguntas/:id/moderar', verifyToken, requireRole(['ADMINISTRADOR']), ComunidadController.moderarPregunta);
router.get('/reportes', verifyToken, requireRole(['ADMINISTRADOR']), ComunidadController.getReportesPendientes);
router.patch('/reportes/:id/resolver', verifyToken, requireRole(['ADMINISTRADOR']), ComunidadController.resolverReporte);

export default router;