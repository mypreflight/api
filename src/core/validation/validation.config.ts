import {
  BadRequestException,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { createResponseFromErrorsList } from './exception.factory';

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new BadRequestException(createResponseFromErrorsList(errors)),
  });
}

export function configureInputValidation(app: INestApplication): void {
  app.useGlobalPipes(createValidationPipe());
}
