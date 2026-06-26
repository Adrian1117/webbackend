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
    .setTitle('Historial Clinico Service - Centro Odontologico')
    .setDescription(
      'Microservicio de historial clinico. Datos sensibles cifrados en reposo (AES-256-GCM) ' +
        'y con auditoria de accesos.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('historial-clinico')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3004;
  await app.listen(port);
  console.log(`Historial Service corriendo en http://localhost:${port}`);
  console.log(`Documentacion Swagger en http://localhost:${port}/api/docs`);
}
bootstrap();
