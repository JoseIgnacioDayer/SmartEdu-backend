import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} from './auth.schema';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const result = await AuthService.register(parsed.data);
      res.status(201).json({ ok: true, ...result }); // Verificar si devuelve contraseña
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const result = await AuthService.login(parsed.data.mail, parsed.data.contrasenia);
      res.json({ ok: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getMe(req.user!.userId);
      res.json({ ok: true, usuario: user });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const usuario = await AuthService.updateProfile(req.user!.userId, parsed.data);
      res.json({ ok: true, usuario });
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, errors: parsed.error.flatten().fieldErrors });
        return;
      }

      const result = await AuthService.changePassword(
        req.user!.userId,
        parsed.data.contraseniaActual,
        parsed.data.contraseniaNueva
      );
      res.json({ ok: true, ...result });
    } catch (error) {
      next(error);
    }
  }
}