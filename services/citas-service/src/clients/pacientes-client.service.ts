import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PacientesClientService {
  private readonly logger = new Logger(PacientesClientService.name);
  private readonly baseUrl =
    process.env.PACIENTES_SERVICE_URL || 'http://localhost:3002';
  private readonly internalKey =
    process.env.INTERNAL_API_KEY || 'internal_key_2026';

  constructor(private readonly httpService: HttpService) {}

  async verificarPacienteExiste(pacienteId: string): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/pacientes/${pacienteId}/existe`, {
          headers: { 'x-internal-key': this.internalKey },
        }),
      );
      if (!response.data?.existe) {
        throw new BadRequestException(
          'El paciente indicado no existe o esta inactivo',
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(
        `Fallo al verificar paciente ${pacienteId} contra ${this.baseUrl}: ` +
          `${error.response?.status || ''} ${error.message}`,
      );
      throw new BadRequestException(
        'No se pudo verificar el paciente. El servicio de pacientes podria no estar disponible.',
      );
    }
  }
}