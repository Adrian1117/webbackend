import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialService } from './historial.service';
import { HistorialController } from './historial.controller';
import { RegistroClinico } from './registro-clinico.entity';
import { AuditoriaAcceso } from './auditoria.entity';
import { AuthSharedModule } from '../auth/auth-shared.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RegistroClinico, AuditoriaAcceso]),
    AuthSharedModule,
  ],
  controllers: [HistorialController],
  providers: [HistorialService],
})
export class HistorialModule {}
