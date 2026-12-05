export enum LimitedBy {
  Weight = 'weight',
  Volume = 'volume',
}

export type UldCapacity = {
  volumeM3: number;
  maxGrossKg: number;
};

export const LD3_CAPACITY: UldCapacity = {
  volumeM3: 4.3,
  maxGrossKg: 1588,
};

export type FillLimit = {
  limitedBy: LimitedBy;
  weightKg: number;
  volumeM3: number;
};
