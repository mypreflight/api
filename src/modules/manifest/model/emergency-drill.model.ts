import { ResponseCode } from './commodity.model';

export type EmergencyDrill = {
  responseCode: ResponseCode;
  inherentRisk: string;
  riskToAircraftAndOccupants: string;
  spillAndFireProcedure: string;
  additionalRisks: string[];
};
