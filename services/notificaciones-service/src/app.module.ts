import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificacionesModule } from './notificaciones/notificaciones.module';
import { Notificacion } from './notificaciones/notificacion.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5437,
      username: process.env.DB_USER || 'notificaciones_user',
      password: process.env.DB_PASSWORD || 'notificaciones_pass_2026',
      database: process.env.DB_NAME || 'notificaciones_db',
      entities: [Notificacion],
      synchronize: true,
    }),
    NotificacionesModule,
  ],
})
export class AppModule {}
