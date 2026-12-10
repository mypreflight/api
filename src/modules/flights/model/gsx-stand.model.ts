import { YesOrNoString } from '../../../core/types/monada';
import { Coordinates } from '../../airports/model/airport.model';
import { FuelingOptions } from '../../airports/model/parking-position.model';

export const STAND_POSITION_TOLERANCE_METRES = 100;

export type ParkedStandReport = {
  airportIcaoCode: string;
  parking: string;
  gateProperties: string[];
  position: Coordinates | null;
};

export type NamedStand = {
  id: string;
  name: string;
  coordinates?: Coordinates | null;
};

export type GsxStandAttributes = {
  maxWingspan?: number;
  bridge?: YesOrNoString;
  fuelingOptions?: FuelingOptions;
  coordinates?: Coordinates;
};
