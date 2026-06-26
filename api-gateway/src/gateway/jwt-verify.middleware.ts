import * as jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'odontologico_jwt_secret_2026';

// Middleware que verifica el JWT antes de reenviar la peticion al microservicio
// correspondiente. Si el token es valido, se inyectan los datos del usuario
// en headers internos para que los servicios downstream no necesiten
// volver a verificar el token (aunque, por defensa en profundidad,
// cada servicio tambien lo valida de forma independiente).
export function verificarJwtMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      statusCode: 401,
      message: 'Token de autenticacion no proporcionado',
    });
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.headers['x-user-id'] = payload.sub;
    req.headers['x-user-role'] = payload.role;
    next();
  } catch (error) {
    return res.status(401).json({
      statusCode: 401,
      message: 'Token invalido o expirado',
    });
  }
}
