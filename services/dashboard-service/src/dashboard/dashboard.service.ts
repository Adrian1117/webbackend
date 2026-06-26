import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  private readonly pacientesUrl =
    process.env.PACIENTES_SERVICE_URL || 'http://localhost:3002';
  private readonly citasUrl =
    process.env.CITAS_SERVICE_URL || 'http://localhost:3003';
  private readonly notificacionesUrl =
    process.env.NOTIFICACIONES_SERVICE_URL || 'http://localhost:3005';
  private readonly internalKey =
    process.env.INTERNAL_API_KEY || 'internal_key_2026';

  constructor(private readonly httpService: HttpService) {}

  // Hace la llamada con el token JWT del usuario que pidio el dashboard,
  // para que los servicios de destino respeten los mismos permisos de rol.
  private async get(url: string, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.warn(`Fallo al consultar ${url}: ${error.message}`);
      return null;
    }
  }

  async obtenerResumen(token: string) {
    const [pacientes, citas, notificaciones] = await Promise.all([
      this.get(`${this.pacientesUrl}/pacientes`, token),
      this.get(`${this.citasUrl}/citas`, token),
      this.get(`${this.notificacionesUrl}/notificaciones`, token),
    ]);

    const totalPacientes = Array.isArray(pacientes) ? pacientes.length : 0;
    const listaCitas = Array.isArray(citas) ? citas : [];
    const listaNotificaciones = Array.isArray(notificaciones)
      ? notificaciones
      : [];

    const hoy = new Date().toISOString().split('T')[0];
    const citasHoy = listaCitas.filter((c: any) =>
      String(c.fechaHora).startsWith(hoy),
    );

    const citasPorEstado = listaCitas.reduce((acc: any, c: any) => {
      acc[c.estado] = (acc[c.estado] || 0) + 1;
      return acc;
    }, {});

    const citasPorTratamiento = listaCitas.reduce((acc: any, c: any) => {
      acc[c.tipoTratamiento] = (acc[c.tipoTratamiento] || 0) + 1;
      return acc;
    }, {});

    return {
      totales: {
        pacientes: totalPacientes,
        citas: listaCitas.length,
        citasHoy: citasHoy.length,
        notificacionesEnviadas: listaNotificaciones.length,
      },
      citasPorEstado,
      citasPorTratamiento,
      proximasCitas: listaCitas
        .filter((c: any) => new Date(c.fechaHora) >= new Date())
        .sort(
          (a: any, b: any) =>
            new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime(),
        )
        .slice(0, 10),
      generadoEn: new Date().toISOString(),
    };
  }
}
