import { prisma } from '../../config/db';

export class MateriasService {
  // getAll: lista todas las materias del estudiante con conteo de roadmaps y preguntas asociadas
  static async getAll(estudianteId: string) {
    return prisma.materia.findMany({
      where: { estudiante_id: estudianteId },
      include: {
        _count: {
          select: {
            roadmap: true,
            pregunta_trivia: true,
          },
        },
      },
      orderBy: { nombre: 'asc' },
    });
  }

  // getOne: obtiene una materia puntual con sus roadmaps
  static async getOne(id: string, estudianteId: string) {
      const materia = await prisma.materia.findFirst({
        where: { id, estudiante_id: estudianteId },
        include: {
          roadmap: {
            orderBy: { fecha_creacion: 'desc' },
          },
          _count: {
            select: { roadmap: true },
          },
        },
      });

      if (!materia) {
        const error: any = new Error('Materia no encontrada');
        error.status = 404;
        throw error;
      }

      return materia;
    }

  // create: crea una materia nueva para el estudiante
  static async create(estudianteId: string, data: { nombre: string; descripcion?: string }) {
    const duplicada = await prisma.materia.findFirst({
      where: {
        estudiante_id: estudianteId,
        nombre: { equals: data.nombre, mode: 'insensitive' },
      },
    });

    if (duplicada) {
      const error: any = new Error('Ya tenés una materia registrada con ese nombre');
      error.status = 409;
      throw error;
    }

    return prisma.materia.create({
      data: {
        estudiante_id: estudianteId,
        nombre: data.nombre,
        descripcion: data.descripcion,
      },
    });
  }

  // update: edita nombre o descripción de una materia del estudiante
  static async update(
    id: string,
    estudianteId: string,
    data: { nombre?: string; descripcion?: string | null }
  ) {
    await this.getOne(id, estudianteId); // Verifica existencia y pertenencia

    if (data.nombre) {
      const duplicada = await prisma.materia.findFirst({
        where: {
          estudiante_id: estudianteId,
          id: { not: id },
          nombre: { equals: data.nombre, mode: 'insensitive' },
        },
      });

      if (duplicada) {
        const error: any = new Error('Ya tenés otra materia con ese nombre');
        error.status = 409;
        throw error;
      }
    }

    return prisma.materia.update({
      where: { id },
      data,
    });
  }

  // delete: elimina la materia (y en cascada sus roadmaps asociados)
  static async delete(id: string, estudianteId: string) {
    await this.getOne(id, estudianteId); // Verifica existencia y pertenencia

    await prisma.materia.delete({
      where: { id },
    });

    return { message: 'Materia eliminada correctamente' };
  }
}