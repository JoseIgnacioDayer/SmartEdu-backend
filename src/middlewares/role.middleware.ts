import { Request, Response, NextFunction } from 'express';

export const requireRole = (rolesPermitidos: Array<'ESTUDIANTE' | 'ADMINISTRADOR'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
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

    next();
  };
};