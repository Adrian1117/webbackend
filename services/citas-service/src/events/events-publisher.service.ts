import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class EventsPublisherService implements OnModuleInit {
  private readonly logger = new Logger(EventsPublisherService.name);
  private channel: amqp.Channel;
  private readonly exchange = 'odontologico.events';

  async onModuleInit() {
    try {
      const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
      const connection = await amqp.connect(url);
      this.channel = await connection.createChannel();
      await this.channel.assertExchange(this.exchange, 'topic', {
        durable: true,
      });
      this.logger.log('Conectado a RabbitMQ correctamente');
    } catch (error) {
      this.logger.warn(
        'No se pudo conectar a RabbitMQ. Los eventos no se publicaran (modo degradado). ' +
          error.message,
      );
    }
  }

  async publicarEvento(routingKey: string, payload: any) {
    if (!this.channel) {
      this.logger.warn(
        `RabbitMQ no disponible. Evento "${routingKey}" no fue publicado.`,
      );
      return;
    }
    try {
      this.channel.publish(
        this.exchange,
        routingKey,
        Buffer.from(JSON.stringify(payload)),
        { persistent: true, contentType: 'application/json' },
      );
      this.logger.log(`Evento publicado: ${routingKey}`);
    } catch (error) {
      this.logger.error(`Error al publicar evento ${routingKey}`, error);
    }
  }
}
