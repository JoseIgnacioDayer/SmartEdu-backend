import { Request, Response, NextFunction } from 'express';
import { GamificacionService } from './gamificacion.service';
import { leaderboardQuerySchema } from './gamificacion.schema';

export class GamificacionController {
  static async getMiProgreso(req: Request, res: Response, next: NextFunction) {
    try {
      const progreso = await GamificacionService.getMiProgreso(req.user!.userId);
      res.json({ ok: true, progreso });
    } catch (error) {
      next(error);
    }
  }

  static async getObjetivosDiarios(req: Request, res: Response, next: NextFunction) {
    try {
      const objetivos = await GamificacionService.getObjetivosDiarios(req.user!.userId);
      res.json({ ok: true, objetivos });
    } catch (error) {
      next(error);
    }
  }

  static async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = leaderboardQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const ranking = await GamificacionService.getLeaderboard(
        parsed.data.criterio,
        parsed.data.limite
      );
      res.json({ ok: true, criterio: parsed.data.criterio, ranking });
    } catch (error) {
      next(error);
    }
  }
}