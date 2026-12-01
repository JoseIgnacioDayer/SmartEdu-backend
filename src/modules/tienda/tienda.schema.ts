import { z } from 'zod';

export const comprarAyudaSchema = z.object({
  plantilla_ayuda_id: z.string().uuid('ID de ayuda inválido'),
  cantidad: z.number().int().min(1, 'La cantidad mínima es 1').max(50, 'Máximo 50 unidades por compra').default(1),
});