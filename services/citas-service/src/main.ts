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
    .setTitle('Citas Service - Centro Odontologico')
    .setDescription(
      'Microservicio de gestion de citas: agendamiento, disponibilidad y estados.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('citas')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3003;
  await app.listen(port);
  console.log(`Citas Service corriendo en http://localhost:${port}`);
  console.log(`Documentacion Swagger en http://localhost:${port}/api/docs`);
}
bootstrap();
