import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialModule } from './historial/historial.module';
import { RegistroClinico } from './historial/registro-clinico.entity';
import { AuditoriaAcceso } from './historial/auditoria.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5436,
      username: process.env.DB_USER || 'historial_user',
      password: process.env.DB_PASSWORD || 'historial_pass_2026',
      database: process.env.DB_NAME || 'historial_db',
      entities: [RegistroClinico, AuditoriaAcceso],
      synchronize: true,
    }),
    HistorialModule,
  ],
})
export class AppModule {}
