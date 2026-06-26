import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { NotificacionesService } from './notificaciones.service';
import { CanalNotificacion } from './notificacion.entity';

@Injectable()
export class EventsConsumerService implements OnModuleInit {
  private readonly logger = new Logger(EventsConsumerService.name);
  private readonly exchange = 'odontologico.events';
  private readonly queue = 'notificaciones.queue';

  constructor(private notificacionesService: NotificacionesService) {}

  async onModuleInit() {
    try {
      const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
      const connection = await amqp.connect(url);
      const channel = await connection.createChannel();

      await channel.assertExchange(this.exchange, 'topic', { durable: true });
      await channel.assertQueue(this.queue, { durable: true });

      // Nos suscribimos a todos los eventos relacionados a citas
      await channel.bindQueue(this.queue, this.exchange, 'cita.*');

      channel.consume(this.queue, async (msg) => {
        if (!msg) return;
        try {
          const evento = JSON.parse(msg.content.toString());
          const routingKey = msg.fields.routingKey;
          await this.procesarEvento(routingKey, evento);
          channel.ack(msg);
        } catch (error) {
          this.logger.error('Error procesando mensaje de RabbitMQ', error);
          channel.nack(msg, false, false);
        }
      });

      this.logger.log(
        `Escuchando eventos "cita.*" en la cola "${this.queue}"`,
      );
    } catch (error) {
      this.logger.warn(
        'No se pudo conectar a RabbitMQ. El consumidor de eventos no se iniciara. ' +
          error.message,
      );
    }
  }

  private async procesarEvento(routingKey: string, evento: any) {
    switch (routingKey) {
      case 'cita.creada': {
        const fecha = new Date(evento.fechaHora).toLocaleString('es-PE');
        const mensaje = `Su cita de ${evento.tipoTratamiento} con ${evento.doctorNombre || 'el doctor asignado'} ha sido agendada para el ${fecha}. Le recordaremos 24h antes.`;
        await this.notificacionesService.crearYEnviar(
          evento.pacienteId,
          evento.citaId,
          mensaje,
          CanalNotificacion.EMAIL,
        );
        break;
      }
      case 'cita.cancelada': {
        const mensaje = `Su cita ha sido cancelada. Si desea reprogramarla, contactenos o ingrese al sistema.`;
        await this.notificacionesService.crearYEnviar(
          evento.pacienteId,
          evento.citaId,
          mensaje,
          CanalNotificacion.EMAIL,
        );
        break;
      }
      default:
        this.logger.warn(`Evento no manejado: ${routingKey}`);
    }
  }
}
