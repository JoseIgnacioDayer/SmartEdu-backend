import { z } from 'zod';

export const createMateriaSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(150),
  descripcion: z.string().trim().max(1000).optional(),
});

export const updateMateriaSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(150).optional(),
  descripcion: z.string().trim().max(1000).nullable().optional(),
});