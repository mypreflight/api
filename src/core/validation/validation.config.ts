import {
  BadRequestException,
  INestApplication,
  Type,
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

export async function validateBody<T>(dto: Type<T>, body: unknown): Promise<T> {
  return createValidationPipe().transform(body, {
    type: 'body',
    metatype: dto,
  });
}

export function configureInputValidation(app: INestApplication): void {
  app.useGlobalPipes(createValidationPipe());
}
