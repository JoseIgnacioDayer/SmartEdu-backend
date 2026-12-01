import { prisma } from '../../config/db';

export class TiendaService {
  // Lista todas las ayudas disponibles en la tienda ordenadas por costo
  static async getCatalogo() {
    return prisma.plantilla_ayuda.findMany({
      orderBy: { costo: 'asc' },
    });
  }

  // Devuelve el saldo de puntos_canjeables y el inventario actual del estudiante
  static async getMiInventario(estudianteId: string) {
    const estudiante = await prisma.estudiante.findUnique({
      where: { usuario_id: estudianteId },
      select: {
        puntos_canjeables: true,
        inventario_ayuda_estudiante: {
          include: { plantilla_ayuda: true },
          orderBy: { plantilla_ayuda: { costo: 'asc' } },
        },
      },
    });

    if (!estudiante) {
      const error: any = new Error('Perfil de estudiante no encontrado');
      error.status = 404;
      throw error;
    }

    return {
      puntosCanjeables: estudiante.puntos_canjeables,
      inventario: estudiante.inventario_ayuda_estudiante,
    };
  }

  // Historial de compras realizadas por el estudiante
  static async getHistorialCompras(estudianteId: string) {
    return prisma.compra_tienda.findMany({
      where: { estudiante_id: estudianteId },
      include: { plantilla_ayuda: true },
      orderBy: { fecha_compra: 'desc' },
    });
  }

  // Compra atómica: valida saldo, descuenta puntos, registra compra y actualiza inventario
  static async comprar(estudianteId: string, plantillaAyudaId: string, cantidad: number) {
    const ayuda = await prisma.plantilla_ayuda.findUnique({
      where: { id: plantillaAyudaId },
    });

    if (!ayuda) {
      const error: any = new Error('La ayuda seleccionada no existe');
      error.status = 404;
      throw error;
    }

    const costoTotal = ayuda.costo * cantidad;

    return prisma.$transaction(async (tx) => {
      const estudiante = await tx.estudiante.findUnique({
        where: { usuario_id: estudianteId },
      });

      if (!estudiante) {
        const error: any = new Error('Estudiante no encontrado');
        error.status = 404;
        throw error;
      }

      if (estudiante.puntos_canjeables < costoTotal) {
        const error: any = new Error(
          `Puntos insuficientes. Necesitás ${costoTotal} pts y tenés ${estudiante.puntos_canjeables} pts.`
        );
        error.status = 400;
        throw error;
      }

      // 1. Descontar puntos canjeables
      const estudianteActualizado = await tx.estudiante.update({
        where: { usuario_id: estudianteId },
        data: {
          puntos_canjeables: { decrement: costoTotal },
        },
        select: { puntos_canjeables: true },
      });

      // 2. Registrar comprobante en compra_tienda
      const compra = await tx.compra_tienda.create({
        data: {
          estudiante_id: estudianteId,
          plantilla_ayuda_id: plantillaAyudaId,
          cantidad,
        },
        include: { plantilla_ayuda: true },
      });

      // 3. Sumar al inventario (upsert por clave compuesta)
      const itemInventario = await tx.inventario_ayuda_estudiante.upsert({
        where: {
          estudiante_id_plantilla_ayuda_id: {
            estudiante_id: estudianteId,
            plantilla_ayuda_id: plantillaAyudaId,
          },
        },
        update: {
          cantidad: { increment: cantidad },
        },
        create: {
          estudiante_id: estudianteId,
          plantilla_ayuda_id: plantillaAyudaId,
          cantidad,
        },
        include: { plantilla_ayuda: true },
      });

      return {
        compra,
        saldoRestante: estudianteActualizado.puntos_canjeables,
        inventarioActualizado: itemInventario,
      };
    });
  }
}