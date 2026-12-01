import { Request, Response, NextFunction } from 'express';
import { MateriasService } from './materias.service';
import { createMateriaSchema, updateMateriaSchema } from './materias.schema';

export class MateriasController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const materias = await MateriasService.getAll(req.user!.userId);
      res.json({ ok: true, materias });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const materia = await MateriasService.getOne(String(req.params.id), req.user!.userId);
      res.json({ ok: true, materia });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = createMateriaSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const materia = await MateriasService.create(req.user!.userId, parsed.data);
      res.status(201).json({ ok: true, materia });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = updateMateriaSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const materia = await MateriasService.update(
        String(req.params.id),
        req.user!.userId,
        parsed.data
      );
      res.json({ ok: true, materia });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await MateriasService.delete(String(req.params.id), req.user!.userId);
      res.json({ ok: true, ...result });
    } catch (error) {
      next(error);
    }
  }
}