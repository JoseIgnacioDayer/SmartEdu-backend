import { z } from 'zod';

export const registerSchema = z.object({
  nombre_usuario: z.string().min(3, 'Mínimo 3 caracteres').max(100),
  nombre: z.string().min(2, 'Ingresá tu nombre completo').max(150),
  mail: z.email('Formato de email inválido'),
  contrasenia: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  edad: z.number().int().min(5).max(120).optional(),
  provincia: z.string().max(100).optional(),
});

export const loginSchema = z.object({
  mail: z.email('Email inválido'),
  contrasenia: z.string().min(1, 'Ingresá tu contraseña'),
});

export const updateProfileSchema = z.object({
  nombre: z.string().min(2).max(150).optional(),
  edad: z.number().int().min(5).max(120).optional(),
  provincia: z.string().max(100).optional(),
});

export const changePasswordSchema = z.object({
  contraseniaActual: z.string().min(1, 'Ingresá tu contraseña actual'),
  contraseniaNueva: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
});