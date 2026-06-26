import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificacionesService } from './notificaciones.service';
import { NotificacionesController } from './notificaciones.controller';
import { EventsConsumerService } from './events-consumer.service';
import { Notificacion } from './notificacion.entity';
import { AuthSharedModule } from '../auth/auth-shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Notificacion]), AuthSharedModule],
  controllers: [NotificacionesController],
  providers: [NotificacionesService, EventsConsumerService],
})
export class NotificacionesModule {}
