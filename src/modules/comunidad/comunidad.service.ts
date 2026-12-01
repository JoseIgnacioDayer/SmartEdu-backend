import { prisma } from "../../config/db";
import { otorgarRecompensaEstudiante } from "../gamificacion/gamificacion.service";

export class ComunidadService {
  // Catálogo global de categorías activas para Trivia
  static async getCategorias() {
    return prisma.categoria_trivia.findMany({
      where: { activa: true },
      include: {
        _count: {
          select: {
            pregunta_trivia: { where: { aprobada: true } },
          },
        },
      },
      orderBy: { nombre: "asc" },
    });
  }

  // Lista preguntas de la comunidad (filtrables por categoría y estado de aprobación)
  static async getPreguntas(filtros: {
    categoriaId?: string;
    soloAprobadas?: boolean;
    incluirRespuesta?: boolean;
  }) {
    return prisma.pregunta_trivia.findMany({
      where: {
        ...(filtros.categoriaId && { categoria_id: filtros.categoriaId }),
        ...(filtros.soloAprobadas !== undefined && {
          aprobada: filtros.soloAprobadas,
        }),
      },
      select: {
        id: true,
        enunciado: true,
        opciones: true,
        generado_por: true,
        aprobada: true,
        ...(filtros.incluirRespuesta && { respuesta_correcta: true }),
        categoria_trivia: { select: { id: true, nombre: true } },
        creador: { select: { usuario: { select: { nombre_usuario: true } } } },
        _count: { select: { voto_pregunta: true, reporte_pregunta: true } },
      },
    });
  }

  // Estudiante propone una nueva pregunta (queda aprobada: false hasta pasar validación)
  static async crearPregunta(
    estudianteId: string,
    data: {
      categoria_id: string;
      enunciado: string;
      opciones: Record<string, string>;
      respuesta_correcta: string;
    },
  ) {
    const categoria = await prisma.categoria_trivia.findUnique({
      where: { id: data.categoria_id },
    });

    if (!categoria || !categoria.activa) {
      const error: any = new Error(
        "La categoría seleccionada no existe o no está activa",
      );
      error.status = 404;
      throw error;
    }

    return prisma.pregunta_trivia.create({
      data: {
        categoria_id: data.categoria_id,
        creador_id: estudianteId,
        enunciado: data.enunciado,
        opciones: data.opciones,
        respuesta_correcta: data.respuesta_correcta,
        generado_por: "USUARIO",
        aprobada: false,
      },
      include: {
        categoria_trivia: { select: { id: true, nombre: true } },
      },
    });
  }

  // Voto comunitario (upsert); si alcanza 5 votos positivos netos, se auto-aprueba y premia al creador
  static async votarPregunta(
    estudianteId: string,
    preguntaId: string,
    aprobado: boolean,
  ) {
    const pregunta = await prisma.pregunta_trivia.findUnique({
      where: { id: preguntaId },
    });

    if (!pregunta) {
      const error: any = new Error("Pregunta no encontrada");
      error.status = 404;
      throw error;
    }

    if (pregunta.creador_id === estudianteId) {
      const error: any = new Error("No podés votar tu propia pregunta");
      error.status = 400;
      throw error;
    }

    await prisma.voto_pregunta.upsert({
      where: {
        estudiante_id_pregunta_trivia_id: {
          estudiante_id: estudianteId,
          pregunta_trivia_id: preguntaId,
        },
      },
      update: { aprobado },
      create: {
        estudiante_id: estudianteId,
        pregunta_trivia_id: preguntaId,
        aprobado,
      },
    });

    // Contar votos positivos y negativos para evaluar auto-aprobación comunitaria
    const [positivos, negativos] = await Promise.all([
      prisma.voto_pregunta.count({
        where: { pregunta_trivia_id: preguntaId, aprobado: true },
      }),
      prisma.voto_pregunta.count({
        where: { pregunta_trivia_id: preguntaId, aprobado: false },
      }),
    ]);

    const balance = positivos - negativos;
    let autoAprobada = false;

    if (!pregunta.aprobada && balance >= 5) {
      await prisma.pregunta_trivia.update({
        where: { id: preguntaId },
        data: { aprobada: true },
      });
      autoAprobada = true;

      if (pregunta.creador_id) {
        await otorgarRecompensaEstudiante(pregunta.creador_id, 50, 25);
      }
    }

    return { positivos, negativos, balance, autoAprobada };
  }

  // Reportar una pregunta con error o contenido indebido
  static async reportarPregunta(
    estudianteId: string,
    preguntaId: string,
    motivo: string,
    comentario?: string,
  ) {
    const pregunta = await prisma.pregunta_trivia.findUnique({
      where: { id: preguntaId },
    });

    if (!pregunta) {
      const error: any = new Error("Pregunta no encontrada");
      error.status = 404;
      throw error;
    }

    const reporteExistente = await prisma.reporte_pregunta.findFirst({
      where: {
        estudiante_id: estudianteId,
        pregunta_trivia_id: preguntaId,
        estado: "PENDIENTE",
      },
    });

    if (reporteExistente) {
      const error: any = new Error(
        "Ya tenés un reporte pendiente sobre esta pregunta",
      );
      error.status = 409;
      throw error;
    }

    return prisma.reporte_pregunta.create({
      data: {
        estudiante_id: estudianteId,
        pregunta_trivia_id: preguntaId,
        motivo,
        comentario,
        estado: "PENDIENTE",
      },
    });
  }

  // --- PANEL EXCLUSIVO ADMINISTRADOR ---

  static async moderarPregunta(preguntaId: string, aprobada: boolean) {
    const pregunta = await prisma.pregunta_trivia.findUnique({
      where: { id: preguntaId },
    });

    if (!pregunta) {
      const error: any = new Error("Pregunta no encontrada");
      error.status = 404;
      throw error;
    }

    const actualizada = await prisma.pregunta_trivia.update({
      where: { id: preguntaId },
      data: { aprobada },
    });

    // Si el admin aprueba por primera vez una pregunta creada por un alumno, le otorga XP y puntos
    if (!pregunta.aprobada && aprobada && pregunta.creador_id) {
      await otorgarRecompensaEstudiante(pregunta.creador_id, 50, 25);
    }

    return actualizada;
  }

  static async getReportesPendientes() {
    return prisma.reporte_pregunta.findMany({
      where: { estado: "PENDIENTE" },
      include: {
        pregunta_trivia: {
          include: { categoria_trivia: { select: { nombre: true } } },
        },
        estudiante: {
          select: { usuario: { select: { nombre_usuario: true, mail: true } } },
        },
      },
    });
  }

  static async resolverReporte(
    reporteId: string,
    estado: string,
    eliminarPregunta: boolean,
  ) {
    const reporte = await prisma.reporte_pregunta.findUnique({
      where: { id: reporteId },
    });

    if (!reporte) {
      const error: any = new Error("Reporte no encontrado");
      error.status = 404;
      throw error;
    }

    return prisma.$transaction(async (tx) => {
      const reporteActualizado = await tx.reporte_pregunta.update({
        where: { id: reporteId },
        data: { estado },
      });

      if (eliminarPregunta) {
        await tx.pregunta_trivia.delete({
          where: { id: reporte.pregunta_trivia_id },
        });
      }

      return reporteActualizado;
    });
  }
}
