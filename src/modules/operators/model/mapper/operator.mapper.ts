import { OperatorServiceType } from '../operator.model';

export function serviceTypesCarrying(
  traffic: OperatorServiceType,
): OperatorServiceType[] {
  return traffic === OperatorServiceType.Both
    ? [OperatorServiceType.Both]
    : [traffic, OperatorServiceType.Both];
}
