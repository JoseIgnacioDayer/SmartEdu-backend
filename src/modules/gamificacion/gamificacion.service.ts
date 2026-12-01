import { prisma } from '../../config/db';

// Fórmula estándar de nivel: cada 500 XP sube 1 nivel
export function calcularNivel(puntosXp: number): number {
  return Math.floor(puntosXp / 500) + 1;
}

// Helper reutilizable por otros módulos (Resumidor, Roadmap, Trivia) para sumar XP y puntos canjeables
export async function otorgarRecompensaEstudiante(
  estudianteId: string,
  xpGanado: number,
  puntosCanjeablesGanados: number = 0
) {
  const estudiante = await prisma.estudiante.findUnique({
    where: { usuario_id: estudianteId },
    select: { puntos_xp: true },
  });

  if (!estudiante) return null;

  const nuevoXp = estudiante.puntos_xp + xpGanado;
  const nuevoNivel = calcularNivel(nuevoXp);

  return prisma.estudiante.update({
    where: { usuario_id: estudianteId },
    data: {
      puntos_xp: nuevoXp,
      nivel: nuevoNivel,
      ...(puntosCanjeablesGanados > 0 && {
        puntos_canjeables: { increment: puntosCanjeablesGanados },
      }),
    },
  });
}

export class GamificacionService {
  // Resumen completo del progreso del estudiante + progreso hacia el siguiente nivel
  static async getMiProgreso(estudianteId: string) {
    const estudiante = await prisma.estudiante.findUnique({
      where: { usuario_id: estudianteId },
      include: {
        usuario: {
          select: { nombre_usuario: true, nombre: true, provincia: true },
        },
      },
    });

    if (!estudiante) {
      const error: any = new Error('Perfil de estudiante no encontrado');
      error.status = 404;
      throw error;
    }

    const xpNivelActual = (estudiante.nivel - 1) * 500;
    const xpSiguienteNivel = estudiante.nivel * 500;
    const progresoNivelPct = Math.min(
      100,
      Math.round(((estudiante.puntos_xp - xpNivelActual) / 500) * 100)
    );

    return {
      ...estudiante,
      progresoNivel: {
        nivelActual: estudiante.nivel,
        xpActual: estudiante.puntos_xp,
        xpSiguienteNivel,
        porcentaje: progresoNivelPct,
      },
    };
  }

  // Obtiene los micro-objetivos de hoy; si el estudiante aún no los tiene creados para hoy, los instancia desde plantilla_objetivo
  static async getObjetivosDiarios(estudianteId: string) {
    const hoy = new Date();
    hoy.setUTCHours(0, 0, 0, 0);

    let objetivosHoy = await prisma.micro_objetivo_diario.findMany({
      where: {
        estudiante_id: estudianteId,
        fecha: hoy,
      },
      include: { plantilla_objetivo: true },
      orderBy: { plantilla_objetivo: { xp: 'asc' } },
    });

    if (objetivosHoy.length === 0) {
      const plantillasActivas = await prisma.plantilla_objetivo.findMany({
        where: { activo: true },
      });

      if (plantillasActivas.length > 0) {
        await prisma.micro_objetivo_diario.createMany({
          data: plantillasActivas.map((p) => ({
            estudiante_id: estudianteId,
            plantilla_objetivo_id: p.id,
            fecha: hoy,
            progreso_actual: 0,
            completado: false,
          })),
        });

        objetivosHoy = await prisma.micro_objetivo_diario.findMany({
          where: {
            estudiante_id: estudianteId,
            fecha: hoy,
          },
          include: { plantilla_objetivo: true },
          orderBy: { plantilla_objetivo: { xp: 'asc' } },
        });
      }
    }

    // Formatea el texto reemplazando {meta} por el valor real
    return objetivosHoy.map((obj) => ({
      id: obj.id,
      fecha: obj.fecha,
      progresoActual: obj.progreso_actual,
      meta: obj.plantilla_objetivo.meta,
      completado: obj.completado,
      xpRecompensa: obj.plantilla_objetivo.xp,
      modulo: obj.plantilla_objetivo.modulo,
      codigo: obj.plantilla_objetivo.codigo,
      descripcion: obj.plantilla_objetivo.plantilla_texto.replace(
        '{meta}',
        String(obj.plantilla_objetivo.meta)
      ),
    }));
  }

  // Ranking global ordenado por MMR (Trivia competitiva) o por XP acumulado
  static async getLeaderboard(criterio: 'mmr' | 'xp', limite: number) {
    const orderBy =
      criterio === 'xp'
        ? [{ puntos_xp: 'desc' as const }, { nivel: 'desc' as const }]
        : [{ puntos_mmr: 'desc' as const }, { partidas_ganadas: 'desc' as const }];

    const top = await prisma.estudiante.findMany({
      take: limite,
      orderBy,
      select: {
        usuario_id: true,
        nivel: true,
        puntos_xp: true,
        puntos_mmr: true,
        racha_victorias: true,
        partidas_ganadas: true,
        partidas_jugadas: true,
        usuario: {
          select: {
            nombre_usuario: true,
            nombre: true,
            provincia: true,
          },
        },
      },
    });

    return top.map((est, index) => ({
      posicion: index + 1,
      usuario_id: est.usuario_id,
      nombre_usuario: est.usuario.nombre_usuario,
      nombre: est.usuario.nombre,
      provincia: est.usuario.provincia,
      nivel: est.nivel,
      puntos_xp: est.puntos_xp,
      puntos_mmr: est.puntos_mmr,
      racha_victorias: est.racha_victorias,
      partidas_ganadas: est.partidas_ganadas,
      partidas_jugadas: est.partidas_jugadas,
    }));
  }
}