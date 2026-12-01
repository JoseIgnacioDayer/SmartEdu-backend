import { Request, Response, NextFunction } from "express";
import { ComunidadService } from "./comunidad.service";
import {
  createPreguntaSchema,
  votarPreguntaSchema,
  reportarPreguntaSchema,
  moderarPreguntaSchema,
  resolverReporteSchema,
} from "./comunidad.schema";

export class ComunidadController {
  static async getCategorias(_req: Request, res: Response, next: NextFunction) {
    try {
      const categorias = await ComunidadService.getCategorias();
      res.json({ ok: true, categorias });
    } catch (error) {
      next(error);
    }
  }

  static async getPreguntas(req: Request, res: Response, next: NextFunction) {
    try {
      const categoriaId = req.query.categoria_id
        ? String(req.query.categoria_id)
        : undefined;
      const soloAprobadas =
        req.query.aprobada !== undefined
          ? req.query.aprobada === "true"
          : undefined;

      const preguntas = await ComunidadService.getPreguntas({
        categoriaId,
        soloAprobadas,
      });
      res.json({ ok: true, preguntas });
    } catch (error) {
      next(error);
    }
  }

  static async crearPregunta(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = createPreguntaSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const pregunta = await ComunidadService.crearPregunta(
        req.user!.userId,
        parsed.data,
      );
      res.status(201).json({
        ok: true,
        message: "Pregunta enviada a revisión de la comunidad",
        pregunta,
      });
    } catch (error) {
      next(error);
    }
  }

  static async votarPregunta(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = votarPreguntaSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const resultado = await ComunidadService.votarPregunta(
        req.user!.userId,
        String(req.params.id),
        parsed.data.aprobado,
      );
      res.json({ ok: true, ...resultado });
    } catch (error) {
      next(error);
    }
  }

  static async reportarPregunta(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const parsed = reportarPreguntaSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const reporte = await ComunidadService.reportarPregunta(
        req.user!.userId,
        String(req.params.id),
        parsed.data.motivo,
        parsed.data.comentario,
      );
      res
        .status(201)
        .json({ ok: true, message: "Reporte enviado correctamente", reporte });
    } catch (error) {
      next(error);
    }
  }

  static async moderarPregunta(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const parsed = moderarPreguntaSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const pregunta = await ComunidadService.moderarPregunta(
        String(req.params.id),
        parsed.data.aprobada,
      );
      res.json({ ok: true, pregunta });
    } catch (error) {
      next(error);
    }
  }

  static async getReportesPendientes(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const reportes = await ComunidadService.getReportesPendientes();
      res.json({ ok: true, reportes });
    } catch (error) {
      next(error);
    }
  }

  static async resolverReporte(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const parsed = resolverReporteSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const reporte = await ComunidadService.resolverReporte(
        String(req.params.id),
        parsed.data.estado,
        parsed.data.eliminarPregunta,
      );
      res.json({ ok: true, reporte });
    } catch (error) {
      next(error);
    }
  }
}
