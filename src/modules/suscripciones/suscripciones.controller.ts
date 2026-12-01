import { Request, Response, NextFunction } from 'express';
import { SuscripcionesService } from './suscripciones.service';
import { cambiarPlanSchema } from './suscripciones.schema';

export class SuscripcionesController {
  static async getPlanes(_req: Request, res: Response, next: NextFunction) {
    try {
      const planes = await SuscripcionesService.getPlanes();
      res.json({ ok: true, planes });
    } catch (error) {
      next(error);
    }
  }

  static async getMiSuscripcion(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await SuscripcionesService.getMiSuscripcion(req.user!.userId);
      res.json({ ok: true, ...data });
    } catch (error) {
      next(error);
    }
  }

  static async cambiarPlan(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = cambiarPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const suscripcion = await SuscripcionesService.cambiarPlan(
        req.user!.userId,
        parsed.data.plan_cuenta_id
      );
      res.json({
        ok: true,
        message: `Plan actualizado a ${suscripcion.plan_cuenta.nombre_plan}`,
        suscripcion,
      });
    } catch (error) {
      next(error);
    }
  }
}