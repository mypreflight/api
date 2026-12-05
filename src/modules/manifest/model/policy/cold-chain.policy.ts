import { Commodity, TemperatureRegime } from '../commodity.model';
import { needsActiveContainer } from '../calculation/cold-chain.calculation';

export function mayJoinCompartmentRegime(
  commodity: Commodity,
  loaded: TemperatureRegime[],
): boolean {
  if (needsActiveContainer(commodity)) {
    return true;
  }

  const regime = commodity.temperature?.regime;

  if (regime === undefined) {
    return true;
  }

  return loaded.every((other) => other === regime);
}
