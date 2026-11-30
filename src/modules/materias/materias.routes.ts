import { Router } from 'express';
import { MateriasController } from './materias.controller';

const router = Router();

router.get('/', MateriasController.getAll);
router.get('/:id', MateriasController.getOne);
router.post('/', MateriasController.create);
router.put('/:id', MateriasController.update);
router.delete('/:id', MateriasController.delete);

export default router;