import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { CitasService } from './citas.service';
import { CitasController } from './citas.controller';
import { Cita } from './cita.entity';
import { AuthSharedModule } from '../auth/auth-shared.module';
import { PacientesClientService } from '../clients/pacientes-client.service';
import { EventsPublisherService } from '../events/events-publisher.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cita]),
    AuthSharedModule,
    HttpModule,
  ],
  controllers: [CitasController],
  providers: [CitasService, PacientesClientService, EventsPublisherService],
})
export class CitasModule {}
