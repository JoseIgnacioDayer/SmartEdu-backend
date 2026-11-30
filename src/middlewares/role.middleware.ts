import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export const requireRole = (rolesPermitidos: Array<'ESTUDIANTE' | 'ADMINISTRADOR'>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ ok: false, message: 'No autenticado' });
      return;
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      res.status(403).json({
        ok: false,
        message: 'No tenés permisos para realizar esta acción',
      });
      return;
    }

    // Verificación en tiempo real en BD para acciones críticas de Administrador
    if (req.user.rol === 'ADMINISTRADOR') {
      const adminEnBd = await prisma.administrador.findUnique({
        where: { usuario_id: req.user.userId },
      });

      if (!adminEnBd) {
        res.status(403).json({
          ok: false,
          message: 'Permisos de administrador revocados',
        });
        return;
      }
    }

    next();
  };
};