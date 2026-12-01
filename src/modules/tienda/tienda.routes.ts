import { Router } from 'express';
import { TiendaController } from './tienda.controller';
import { verifyToken } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';

const router = Router();

// Pública: catálogo de ayudas
router.get('/catalogo', TiendaController.getCatalogo);

// Privadas de estudiante
router.get('/inventario', verifyToken, requireRole(['ESTUDIANTE']), TiendaController.getMiInventario);
router.get('/historial', verifyToken, requireRole(['ESTUDIANTE']), TiendaController.getHistorialCompras);
router.post('/comprar', verifyToken, requireRole(['ESTUDIANTE']), TiendaController.comprar);

export default router;