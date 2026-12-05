import { Commodity, SpecialHandlingCode } from '../commodity.model';

export function isCargoAircraft(passengers: number): boolean {
  return passengers === 0;
}

export function isCargoAircraftOnly(commodity: Commodity): boolean {
  return commodity.shc.includes(SpecialHandlingCode.CargoAircraftOnly);
}

export function mayCarry(commodity: Commodity, passengers: number): boolean {
  return isCargoAircraft(passengers) || !isCargoAircraftOnly(commodity);
}
