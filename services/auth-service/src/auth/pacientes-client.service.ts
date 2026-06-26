import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

interface DatosPaciente {
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  fechaNacimiento: string;
  telefono?: string;
}

@Injectable()
export class PacientesClientService {
  private readonly logger = new Logger(PacientesClientService.name);
  private readonly baseUrl =
    process.env.PACIENTES_SERVICE_URL || 'http://localhost:3002';
  private readonly internalKey =
    process.env.INTERNAL_API_KEY || 'internal_key_2026';

  constructor(private readonly httpService: HttpService) {}

  async crearPaciente(datos: DatosPaciente): Promise<string> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/pacientes/interno`,
          datos,
          { headers: { 'x-internal-key': this.internalKey } },
        ),
      );
      return response.data.id;
    } catch (error) {
      this.logger.error(
        `Fallo al crear paciente automaticamente: ${error.response?.status || ''} ` +
          `${JSON.stringify(error.response?.data) || error.message}`,
      );
      const mensajeBackend = error.response?.data?.message;
      throw new BadRequestException(
        mensajeBackend ||
          'No se pudo crear el registro de paciente. Verifica que el DNI y correo no esten ya registrados.',
      );
    }
  }
}