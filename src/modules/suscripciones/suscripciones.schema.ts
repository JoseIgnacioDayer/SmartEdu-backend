import { z } from 'zod';

export const cambiarPlanSchema = z.object({
  plan_cuenta_id: z.uuid('ID de plan inválido'),
});