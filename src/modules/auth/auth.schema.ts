import { z } from 'zod';

const passwordRule = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
  .regex(/[0-9]/, 'La contraseña debe incluir al menos un número');

export const registerSchema = z.object({
  nombre_usuario: z.string().trim().min(3, 'Mínimo 3 caracteres').max(100),
  nombre: z.string().trim().min(2, 'Ingresá tu nombre completo').max(150),
  mail: z.string().trim().toLowerCase().email('Formato de email inválido'),
  contrasenia: passwordRule,
  edad: z.number().int().min(5).max(120).optional(),
  provincia: z.string().trim().max(100).optional(),
});

export const loginSchema = z.object({
  mail: z.string().trim().toLowerCase().email('Email inválido'),
  contrasenia: z.string().min(1, 'Ingresá tu contraseña'),
});

export const updateProfileSchema = z.object({
  nombre: z.string().trim().min(2).max(150).optional(),
  edad: z.number().int().min(5).max(120).optional(),
  provincia: z.string().trim().max(100).optional(),
});

export const changePasswordSchema = z.object({
  contraseniaActual: z.string().min(1, 'Ingresá tu contraseña actual'),
  contraseniaNueva: passwordRule,
});