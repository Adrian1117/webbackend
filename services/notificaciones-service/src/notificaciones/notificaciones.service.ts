import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notificacion,
  CanalNotificacion,
  EstadoNotificacion,
} from './notificacion.entity';

@Injectable()
export class NotificacionesService {
  private readonly logger = new Logger(NotificacionesService.name);

  constructor(
    @InjectRepository(Notificacion)
    private notificacionesRepository: Repository<Notificacion>,
  ) {}

  async crearYEnviar(
    pacienteId: string,
    citaId: string,
    mensaje: string,
    canal: CanalNotificacion = CanalNotificacion.EMAIL,
  ) {
    const notificacion = this.notificacionesRepository.create({
      pacienteId,
      citaId,
      mensaje,
      canal,
      estado: EstadoNotificacion.PENDIENTE,
    });
    const guardada = await this.notificacionesRepository.save(notificacion);

    // Punto de extension: aqui se integraria un proveedor real
    // (ej. SendGrid/Nodemailer para email, Twilio para SMS).
    // Para este proyecto academico, se simula el envio mediante log.
    try {
      this.logger.log(
        `[SIMULADO] Enviando ${canal.toUpperCase()} a paciente ${pacienteId}: "${mensaje}"`,
      );
      guardada.estado = EstadoNotificacion.ENVIADA;
    } catch (error) {
      guardada.estado = EstadoNotificacion.FALLIDA;
      this.logger.error('Error al enviar notificacion', error);
    }

    return this.notificacionesRepository.save(guardada);
  }

  findByPaciente(pacienteId: string) {
    return this.notificacionesRepository.find({
      where: { pacienteId },
      order: { createdAt: 'DESC' },
    });
  }

  findAll() {
    return this.notificacionesRepository.find({
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }
}
