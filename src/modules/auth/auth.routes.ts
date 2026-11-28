import { Router } from 'express';
import { AuthController } from './auth.controller';
import { verifyToken } from '../../middlewares/auth.middleware';

const router = Router();

//Ver el tema de los middlewares   

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/me', verifyToken, AuthController.me);
router.put('/profile', verifyToken, AuthController.updateProfile);
router.put('/password', verifyToken, AuthController.changePassword);

export default router;