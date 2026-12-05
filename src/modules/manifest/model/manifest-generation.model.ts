import { CabinDeckName } from '../../cabin-layouts/model/layout-version.model';
import { PassengerStatus } from './manifest.model';

export type AllocatableSeat = {
  designator: string;
  deck: CabinDeckName;
  cabin: string;
};

export type SeatedPassenger = {
  designator: string;
  cabin: string;
  status: PassengerStatus;
};

export type ReconciliationPlan = {
  noShows: string[];
  additions: AllocatableSeat[];
};
