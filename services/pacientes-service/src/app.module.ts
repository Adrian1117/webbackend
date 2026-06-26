import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PacientesModule } from './pacientes/pacientes.module';
import { Paciente } from './pacientes/paciente.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5434,
      username: process.env.DB_USER || 'pacientes_user',
      password: process.env.DB_PASSWORD || 'pacientes_pass_2026',
      database: process.env.DB_NAME || 'pacientes_db',
      entities: [Paciente],
      synchronize: true,
    }),
    PacientesModule,
  ],
})
export class AppModule {}
