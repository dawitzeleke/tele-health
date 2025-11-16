import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Land Dams API')
    .setDescription('API Documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'JWT', // This is the name of the security scheme
    )
    .build();
    


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,             // remove unknown fields
      forbidNonWhitelisted: true,  // throw error for extra fields
      transform: true,             // auto-transform types
      transformOptions: { enableImplicitConversion: true },
      skipNullProperties: false,
    }),
  );


  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
}
bootstrap();
