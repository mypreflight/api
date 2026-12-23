import { registerDecorator, ValidationOptions } from 'class-validator';

function isPosition(value: unknown): boolean {
  if (!Array.isArray(value) || value.length !== 2) {
    return false;
  }

  const [longitude, latitude] = value as unknown[];

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    Math.abs(longitude as number) <= 180 &&
    Math.abs(latitude as number) <= 90
  );
}

function isPositionLines(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (line) =>
        Array.isArray(line) && line.length > 0 && line.every(isPosition),
    )
  );
}

/** Lines of `[longitude, latitude]` positions, none of them empty. */
export function IsPositionLines(options?: ValidationOptions) {
  return function (target: object, propertyName: string): void {
    registerDecorator({
      name: 'isPositionLines',
      target: target.constructor,
      propertyName,
      options,
      validator: {
        validate: isPositionLines,
        defaultMessage: () =>
          `${propertyName} must be lines of [longitude, latitude] positions`,
      },
    });
  };
}
