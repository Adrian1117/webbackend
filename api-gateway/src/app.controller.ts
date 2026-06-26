import { Controller, Get } from '@nestjs/common';
import { RUTAS_SERVICIOS } from './gateway/rutas.config';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      servicio: 'API Gateway - Centro Odontologico',
      estado: 'activo',
      rutasDisponibles: RUTAS_SERVICIOS.map((r) => r.prefijo),
      documentacion:
        'Cada microservicio expone su propio Swagger en /api/docs ' +
        'directamente en su puerto (ej: http://localhost:3001/api/docs para auth).',
    };
  }

  @Get('health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
