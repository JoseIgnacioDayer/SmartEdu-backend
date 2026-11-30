import crypto from 'crypto';
import { prisma } from '../../config/db';

export class SuscripcionesService {
  // Lista todos los planes activos ordenados por precio (Gratuito, Pro, Pro+)
  static async getPlanes() {
    return prisma.plan_cuenta.findMany({
      where: { activo: true },
      orderBy: { precio: 'asc' },
    });
  }

  // Devuelve la suscripción activa del estudiante + su consumo de documentos del mes
  static async getMiSuscripcion(estudianteId: string) {
    const estudiante = await prisma.estudiante.findUnique({
      where: { usuario_id: estudianteId },
      select: {
        documentos_subidos_mes_actual: true,
        suscripcion: {
          where: { estado: 'ACTIVA' },
          include: { plan_cuenta: true },
          orderBy: { fecha_inicio: 'desc' },
          take: 1,
        },
      },
    });

    if (!estudiante) {
      const error: any = new Error('Perfil de estudiante no encontrado');
      error.status = 404;
      throw error;
    }

    const suscripcionActiva = estudiante.suscripcion[0] || null;
    const limite = suscripcionActiva?.plan_cuenta.limite_documentos_mensual ?? 0;

    return {
      suscripcion: suscripcionActiva,
      usoMensual: {
        documentosSubidos: estudiante.documentos_subidos_mes_actual,
        limiteMensual: limite,
        restantes: Math.max(0, limite - estudiante.documentos_subidos_mes_actual),
      },
    };
  }

  // Cambia de plan: desactiva la suscripción anterior y crea la nueva activa por 30 días
  static async cambiarPlan(estudianteId: string, planCuentaId: string) {
    const planDestino = await prisma.plan_cuenta.findUnique({
      where: { id: planCuentaId },
    });

    if (!planDestino || !planDestino.activo) {
      const error: any = new Error('El plan seleccionado no existe o no está disponible');
      error.status = 404;
      throw error;
    }

    const actual = await prisma.suscripcion.findFirst({
      where: { estudiante_id: estudianteId, estado: 'ACTIVA' },
    });

    if (actual && actual.plan_cuenta_id === planCuentaId) {
      const error: any = new Error(`Ya tenés activo el plan ${planDestino.nombre_plan}`);
      error.status = 400;
      throw error;
    }

    const esGratuito = Number(planDestino.precio) === 0;
    const fechaVencimiento = esGratuito
      ? null
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // +30 días

    const nuevaSuscripcion = await prisma.$transaction(async (tx) => {
      if (actual) {
        await tx.suscripcion.update({
          where: { id_suscripcion: actual.id_suscripcion },
          data: { estado: 'CANCELADA' },
        });
      }

      return tx.suscripcion.create({
        data: {
          id_suscripcion: `sub_${planDestino.nombre_plan.toLowerCase()}_${crypto.randomUUID()}`,
          estudiante_id: estudianteId,
          plan_cuenta_id: planDestino.id,
          fecha_vencimiento: fechaVencimiento,
          estado: 'ACTIVA',
        },
        include: { plan_cuenta: true },
      });
    });

    return nuevaSuscripcion;
  }
}