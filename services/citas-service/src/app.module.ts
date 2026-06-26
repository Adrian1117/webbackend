import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitasModule } from './citas/citas.module';
import { Cita } from './citas/cita.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5435,
      username: process.env.DB_USER || 'citas_user',
      password: process.env.DB_PASSWORD || 'citas_pass_2026',
      database: process.env.DB_NAME || 'citas_db',
      entities: [Cita],
      synchronize: true,
    }),
    CitasModule,
  ],
})
export class AppModule {}
