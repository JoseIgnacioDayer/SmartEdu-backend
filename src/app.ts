import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { prisma } from './config/db';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './modules/auth/auth.routes';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  const planesCount = await prisma.plan_cuenta.count();
  res.json({
    ok: true,
    service: 'SmartEdu Backend',
    database: 'connected',
    planesCargados: planesCount,
  });
});

app.use('/api/auth', authRoutes);

app.use(errorHandler);

export default app;