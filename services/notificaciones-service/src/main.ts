import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Notificaciones Service - Centro Odontologico')
    .setDescription(
      'Microservicio que consume eventos de RabbitMQ (cita.creada, cita.cancelada) ' +
        'y envia (simula) notificaciones por email/SMS.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('notificaciones')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3005;
  await app.listen(port);
  console.log(`Notificaciones Service corriendo en http://localhost:${port}`);
  console.log(`Documentacion Swagger en http://localhost:${port}/api/docs`);
}
bootstrap();
