import { PassengerSpecialService, PassengerStatus } from './manifest.model';

export type NotifiablePassenger = {
  designator: string;
  status: PassengerStatus;
  ssr: PassengerSpecialService | null;
};
