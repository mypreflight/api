import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

function misalignedColumns(reference: unknown, row: object): string[] {
  if (!Array.isArray(reference)) {
    return [];
  }

  return Object.entries(row)
    .filter(
      ([, column]) =>
        Array.isArray(column) && column.length !== reference.length,
    )
    .map(([name]) => name);
}

export function HasAlignedColumns(options?: ValidationOptions) {
  return function (target: object, propertyName: string): void {
    registerDecorator({
      name: 'hasAlignedColumns',
      target: target.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown, args: ValidationArguments) =>
          misalignedColumns(value, args.object).length === 0,
        defaultMessage: (args: ValidationArguments) =>
          `${misalignedColumns(args.value, args.object).join(', ')} must have as many values as ${args.property}`,
      },
    });
  };
}
