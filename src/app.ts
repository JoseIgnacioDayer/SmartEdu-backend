import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { prisma } from './config/db';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Ruta de verificación de salud (API + PostgreSQL)
app.get('/api/health', async (_req, res) => {
  const planesCount = await prisma.plan_cuenta.count();
  res.json({
    ok: true,
    service: 'SmartEdu Backend',
    database: 'connected',
    planesCargados: planesCount,
  });
});

// Aquí iremos montando los módulos:
// app.use('/api/auth', authRoutes);

app.use(errorHandler);

export default app;