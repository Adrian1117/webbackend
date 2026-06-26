import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PacientesService } from './pacientes.service';
import { PacientesController } from './pacientes.controller';
import { Paciente } from './paciente.entity';
import { AuthSharedModule } from '../auth/auth-shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Paciente]), AuthSharedModule],
  controllers: [PacientesController],
  providers: [PacientesService],
})
export class PacientesModule {}
