import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { prisma } from './config/db';
import { env } from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import { verifyToken } from './middlewares/auth.middleware';
import { requireRole } from './middlewares/role.middleware';
import authRoutes from './modules/auth/auth.routes';
import suscripcionesRoutes from './modules/suscripciones/suscripciones.routes';
import materiasRoutes from './modules/materias/materias.routes';
import tiendaRoutes from './modules/tienda/tienda.routes';
import gamificacionRoutes from './modules/gamificacion/gamificacion.routes';
import comunidadRoutes from './modules/comunidad/comunidad.routes';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.isProduction ? env.FRONTEND_URL : '*',
  })
);
app.use(express.json({ limit: '2mb' }));


const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, message: 'Demasiados intentos. Probá de nuevo en 15 minutos.' },
});

app.get('/api/health', async (_req, res) => {
  const planesCount = await prisma.plan_cuenta.count();
  res.json({
    ok: true,
    service: 'SmartEdu Backend',
    database: 'connected',
    planesCargados: planesCount,
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/suscripciones', suscripcionesRoutes);
app.use('/api/materias', verifyToken, requireRole(['ESTUDIANTE']), materiasRoutes);
app.use('/api/tienda', tiendaRoutes);
app.use('/api/gamificacion', gamificacionRoutes);
app.use('/api/comunidad', comunidadRoutes);

app.use(errorHandler);

export default app;