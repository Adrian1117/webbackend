import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { AppModule } from './app.module';
import { RUTAS_SERVICIOS } from './gateway/rutas.config';
import { verificarJwtMiddleware } from './gateway/jwt-verify.middleware';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors();

  // Rate limiting global: previene abuso/fuerza bruta sobre el gateway
  const limiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { statusCode: 429, message: 'Demasiadas solicitudes, intente mas tarde' },
  });
  app.use(limiter);

  // Registramos un proxy por cada ruta definida en rutas.config.ts.
  // Las rutas no marcadas como "publico" pasan primero por la verificacion JWT.
  for (const ruta of RUTAS_SERVICIOS) {
    const handlers = [];
    if (!ruta.publico) {
      handlers.push(verificarJwtMiddleware);
    }
    handlers.push(
      createProxyMiddleware({
        target: ruta.target,
        changeOrigin: true,
        pathRewrite: (_path, req) => (req as Request).originalUrl.replace('/api', ''),
      }),
    );
    app.use(ruta.prefijo, ...handlers);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API Gateway corriendo en http://localhost:${port}`);
  console.log('Rutas registradas:');
  RUTAS_SERVICIOS.forEach((r) =>
    console.log(`  ${r.prefijo} -> ${r.target} ${r.publico ? '(publico)' : '(protegido)'}`),
  );
}
bootstrap();