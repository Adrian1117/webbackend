import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { User } from './users/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5433,
      username: process.env.DB_USER || 'auth_user',
      password: process.env.DB_PASSWORD || 'auth_pass_2026',
      database: process.env.DB_NAME || 'auth_db',
      entities: [User],
      synchronize: true, // Solo para desarrollo. En produccion usar migraciones.
    }),
    AuthModule,
  ],
})
export class AppModule {}
