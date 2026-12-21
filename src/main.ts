import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureSwagger } from './core/http/swagger/swagger.config';
import { configureCors } from './core/http/cors/cors.config';
import { configureInputValidation } from './core/validation/validation.config';
import { configureHelmet } from './core/http/helmet/helmet.config';
import { configureExceptionHandling } from './core/errors/exception.config';

const JSON_BODY_LIMIT = '512kb';

(async () => {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useBodyParser('json', { limit: JSON_BODY_LIMIT });

  configureInputValidation(app);
  configureExceptionHandling(app);
  configureSwagger(app);
  configureHelmet(app);
  configureCors(app);

  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(signal, () => void app.close());
  }

  await app.listen(3000);
})();
