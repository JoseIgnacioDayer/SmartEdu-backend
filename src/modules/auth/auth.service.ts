import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../../config/db';
import { AuthPayload } from '../../middlewares/auth.middleware';
import { env } from '../../config/env';

const JWT_SECRET = process.env.JWT_SECRET || 'smartedu_super_secret_key_2026';

export class AuthService {
  static async register(data: {
    nombre_usuario: string;
    nombre: string;
    mail: string;
    contrasenia: string;
    edad?: number;
    provincia?: string;
  }) {
    const existente = await prisma.usuario.findFirst({
      where: {
        OR: [{ mail: data.mail }, { nombre_usuario: data.nombre_usuario }],
      },
    });

    if (existente) {
      const error: any = new Error('El mail o nombre de usuario ya está registrado');
      error.status = 409;
      throw error;
    }

    const planGratuito = await prisma.plan_cuenta.findUnique({
      where: { nombre_plan: 'Gratuito' },
    });

    if (!planGratuito) {
      throw new Error('No se encontró el plan Gratuito en la base de datos. Ejecutá el seed.');
    }

    const hashedPassword = await bcrypt.hash(data.contrasenia, 10);

    const nuevoUsuario = await prisma.$transaction(async (tx) => {
      const user = await tx.usuario.create({
        data: {
          nombre_usuario: data.nombre_usuario,
          nombre: data.nombre,
          mail: data.mail,
          contrasenia: hashedPassword,
          edad: data.edad,
          provincia: data.provincia,
        },
      });

      await tx.estudiante.create({
        data: { usuario_id: user.id },
      });

      await tx.suscripcion.create({
        data: {
          id_suscripcion: `sub_free_${crypto.randomUUID()}`,
          estudiante_id: user.id,
          plan_cuenta_id: planGratuito.id,
          estado: 'ACTIVA',
        },
      });

      return user;
    });

    const payload: AuthPayload = { userId: nuevoUsuario.id, rol: 'ESTUDIANTE' };
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });

    return {
      token,
      usuario: {
        id: nuevoUsuario.id,
        nombre_usuario: nuevoUsuario.nombre_usuario,
        nombre: nuevoUsuario.nombre,
        mail: nuevoUsuario.mail,
        rol: 'ESTUDIANTE',
      },
    };
  }

  static async login(mail: string, contrasenia: string) {
    const user = await prisma.usuario.findUnique({
      where: { mail },
      include: {
        administrador: true,
        estudiante: true,
      },
    });

    if (!user) {
      const error: any = new Error('Credenciales inválidas');
      error.status = 401;
      throw error;
    }

    const validPassword = await bcrypt.compare(contrasenia, user.contrasenia);
    if (!validPassword) {
      const error: any = new Error('Credenciales inválidas');
      error.status = 401;
      throw error;
    }

    const rol = user.administrador ? 'ADMINISTRADOR' : 'ESTUDIANTE';
    const payload: AuthPayload = { userId: user.id, rol };
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });

    return {
      token,
      usuario: {
        id: user.id,
        nombre_usuario: user.nombre_usuario,
        nombre: user.nombre,
        mail: user.mail,
        rol,
        perfilEstudiante: user.estudiante,
      },
    };
  }

  static async getMe(userId: string) {
    const user = await prisma.usuario.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nombre_usuario: true,
        nombre: true,
        mail: true,
        edad: true,
        provincia: true,
        administrador: true,
        estudiante: {
          include: {
            suscripcion: {
              where: { estado: 'ACTIVA' },
              include: { plan_cuenta: true },
              take: 1,
            },
          },
        },
      },
    });

    if (!user) {
      const error: any = new Error('Usuario no encontrado');
      error.status = 404;
      throw error;
    }

    return user;
  }

  static async updateProfile(
    userId: string,
    data: { nombre?: string; edad?: number; provincia?: string }
  ) {
    return prisma.usuario.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        nombre_usuario: true,
        nombre: true,
        mail: true,
        edad: true,
        provincia: true,
      },
    });
  }

  static async changePassword(
    userId: string,
    contraseniaActual: string,
    contraseniaNueva: string
  ) {
    const user = await prisma.usuario.findUnique({ where: { id: userId } });
    if (!user) {
      const error: any = new Error('Usuario no encontrado');
      error.status = 404;
      throw error;
    }

    const valid = await bcrypt.compare(contraseniaActual, user.contrasenia);
    if (!valid) {
      const error: any = new Error('La contraseña actual es incorrecta');
      error.status = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(contraseniaNueva, 10);
    await prisma.usuario.update({
      where: { id: userId },
      data: { contrasenia: hashedPassword },
    });

    return { message: 'Contraseña actualizada correctamente' };
  }
}