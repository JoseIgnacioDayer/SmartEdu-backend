import { Request, Response, NextFunction } from 'express';
import { TiendaService } from './tienda.service';
import { comprarAyudaSchema } from './tienda.schema';

export class TiendaController {
  static async getCatalogo(_req: Request, res: Response, next: NextFunction) {
    try {
      const ayudas = await TiendaService.getCatalogo();
      res.json({ ok: true, ayudas });
    } catch (error) {
      next(error);
    }
  }

  static async getMiInventario(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await TiendaService.getMiInventario(req.user!.userId);
      res.json({ ok: true, ...data });
    } catch (error) {
      next(error);
    }
  }

  static async getHistorialCompras(req: Request, res: Response, next: NextFunction) {
    try {
      const compras = await TiendaService.getHistorialCompras(req.user!.userId);
      res.json({ ok: true, compras });
    } catch (error) {
      next(error);
    }
  }

  static async comprar(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = comprarAyudaSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const resultado = await TiendaService.comprar(
        req.user!.userId,
        parsed.data.plantilla_ayuda_id,
        parsed.data.cantidad
      );

      res.status(201).json({
        ok: true,
        message: 'Compra realizada con éxito',
        ...resultado,
      });
    } catch (error) {
      next(error);
    }
  }
}