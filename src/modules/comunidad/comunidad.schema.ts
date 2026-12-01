import { z } from 'zod';

export const createPreguntaSchema = z.object({
  categoria_id: z.string().uuid('ID de categoría inválido'),
  enunciado: z.string().trim().min(10, 'El enunciado debe tener al menos 10 caracteres').max(1000),
  opciones: z.object({
    A: z.string().trim().min(1, 'La opción A es obligatoria'),
    B: z.string().trim().min(1, 'La opción B es obligatoria'),
    C: z.string().trim().min(1, 'La opción C es obligatoria'),
    D: z.string().trim().min(1, 'La opción D es obligatoria'),
  }),
  respuesta_correcta: z.enum(['A', 'B', 'C', 'D']),
});

export const votarPreguntaSchema = z.object({
  aprobado: z.boolean(),
});

export const reportarPreguntaSchema = z.object({
  motivo: z.enum([
    'RESPUESTA_INCORRECTA',
    'MAL_REDACTADA',
    'DUPLICADA',
    'CONTENIDO_INAPROPIADO',
    'OTRO',
  ]),
  comentario: z.string().trim().max(500).optional(),
});

export const moderarPreguntaSchema = z.object({
  aprobada: z.boolean(),
});

export const resolverReporteSchema = z.object({
  estado: z.enum(['RESUELTO_ELIMINADA', 'RESUELTO_EDITADA', 'DESCARTADO']),
  eliminarPregunta: z.boolean().default(false),
});