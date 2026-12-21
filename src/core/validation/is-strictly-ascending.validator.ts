import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

function isStrictlyAscending(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every(
    (entry, index) =>
      typeof entry === 'number' &&
      (index === 0 || entry > (value[index - 1] as number)),
  );
}

export function IsStrictlyAscending(options?: ValidationOptions) {
  return function (target: object, propertyName: string): void {
    registerDecorator({
      name: 'isStrictlyAscending',
      target: target.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown) => isStrictlyAscending(value),
        defaultMessage: (args: ValidationArguments) =>
          `${args.property} must be strictly ascending`,
      },
    });
  };
}
