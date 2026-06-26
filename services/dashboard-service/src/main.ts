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
    .setTitle('Dashboard Service - Centro Odontologico')
    .setDescription(
      'Microservicio que agrega datos de pacientes, citas y notificaciones ' +
        'para generar estadisticas en tiempo real.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('dashboard')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3006;
  await app.listen(port);
  console.log(`Dashboard Service corriendo en http://localhost:${port}`);
  console.log(`Documentacion Swagger en http://localhost:${port}/api/docs`);
}
bootstrap();
