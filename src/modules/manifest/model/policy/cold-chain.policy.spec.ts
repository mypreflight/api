import { TemperatureRegime } from '../commodity.model';
import { findCommodityById } from '../../data/cargo-commodities';
import { mayJoinCompartmentRegime } from './cold-chain.policy';

describe('mayJoinCompartmentRegime', () => {
  it('lets freight that controls its own temperature join any compartment', () => {
    const frozen = findCommodityById('snow-crab')!;
    const active = findCommodityById('vaccines')!;

    expect(mayJoinCompartmentRegime(active, [TemperatureRegime.Frozen])).toBe(
      true,
    );
    expect(mayJoinCompartmentRegime(frozen, [TemperatureRegime.Cool])).toBe(
      false,
    );
  });

  it('treats freight declaring no regime as neutral', () => {
    const ordinary = findCommodityById('machine-tools')!;

    expect(mayJoinCompartmentRegime(ordinary, [TemperatureRegime.Frozen])).toBe(
      true,
    );
  });
});
