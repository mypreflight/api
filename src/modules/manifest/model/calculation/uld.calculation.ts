import { HoldPosition } from '../hold-layout.model';
import { UldCapacity } from '../cargo-volume.model';
import { ULD_SPECS, UldSpec, UldType } from '../uld.model';

const SERIAL_LENGTH = 5;

export function uldSpecsFor(position: HoldPosition): UldSpec[] {
  return Object.values(ULD_SPECS).filter(
    (spec) =>
      position.acceptedBases.includes(spec.base) &&
      position.acceptedContours.includes(spec.contour),
  );
}

export function capacityAt(spec: UldSpec, position: HoldPosition): UldCapacity {
  return {
    volumeM3: spec.volumeM3,
    maxGrossKg: Math.min(spec.maxGrossKg, position.maxWeightKg) - spec.tareKg,
  };
}

export function generateUldSerial(roll: number): string {
  return String(Math.floor(roll * 10 ** SERIAL_LENGTH)).padStart(
    SERIAL_LENGTH,
    '0',
  );
}

export function formatUldCode(
  type: UldType,
  serial: string,
  owner: string,
): string {
  return `${type}${serial}${owner}`;
}
