import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CitasClientService {
  private readonly logger = new Logger(CitasClientService.name);
  private readonly baseUrl =
    process.env.CITAS_SERVICE_URL || 'http://localhost:3003';

  constructor(private readonly httpService: HttpService) {}

  async crearCita(token: string, datos: {
    pacienteId: string;
    doctorId: string;
    fechaHora: string;
    tipoTratamiento: string;
  }) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/citas`, datos, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return { exito: true, data: response.data };
    } catch (error) {
      this.logger.error('Error al crear cita desde el chatbot', error.message);
      return {
        exito: false,
        mensaje:
          error.response?.data?.message ||
          'No se pudo agendar la cita en este momento.',
      };
    }
  }
}
