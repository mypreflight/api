import { AirportType } from '../../../airports/model/airport.model';
import { FlightServiceType } from '../flight.model';
import {
  Crew,
  OperationalFlightPlan,
  Times,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { Schedule } from '../timesheet.model';
import { CrewMember } from '../../../crew/application/command/assign-crew-to-flight.command';
import { CrewRole } from '../../../crew/model/crew.model';
import { AlternateAirportCandidate } from '../flight-plan-revision.model';
import {
  collectAlternateCandidates,
  collectCrewMembers,
  countCabinCrew,
  deriveServiceType,
  estimatedSchedule,
  ofpWeightToTons,
  plannedPassengerMass,
} from './simbrief-plan.mapper';

function ofpWithPaxCount(paxCount?: string): OperationalFlightPlan {
  return { weights: { pax_count: paxCount } } as OperationalFlightPlan;
}

function ofpWithCrew(crew: unknown): OperationalFlightPlan {
  return { crew } as OperationalFlightPlan;
}

describe('service type derivation', () => {
  function derive(paxCount?: string): FlightServiceType {
    return deriveServiceType(ofpWithPaxCount(paxCount));
  }

  it('derives a cargo service when the plan reports no passengers', () => {
    expect(derive('0')).toBe(FlightServiceType.Cargo);
  });

  it('derives a passenger service when the plan reports passengers', () => {
    expect(derive('348')).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the plan omits the passenger count', () => {
    expect(derive(undefined)).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the reported count is blank', () => {
    expect(derive('   ')).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the reported count is not a number', () => {
    expect(derive('n/a')).toBe(FlightServiceType.Passenger);
  });
});

describe('crew collection', () => {
  function collect(crew: unknown): CrewMember[] {
    return collectCrewMembers(ofpWithCrew(crew));
  }

  function countCrew(crew: unknown): number {
    return countCabinCrew(crew as Crew);
  }

  it('collects the reported crew members', () => {
    expect(
      collect({ fo: 'jane doe', pu: 'john roe', fa: ['ann poe'] }),
    ).toEqual([
      { role: CrewRole.fo, name: 'jane doe' },
      { role: CrewRole.pu, name: 'john roe' },
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('skips the blank object the plan reports for an unfilled crew field', () => {
    const crew = {
      pilot_id: '371340',
      cpt: '..... .....',
      fo: 'HERBERT ELLISON',
      dx: 'JEANETTE NIXON',
      pu: { '0': '   ' },
    };

    expect(collect(crew)).toEqual([
      { role: CrewRole.fo, name: 'HERBERT ELLISON' },
    ]);
  });

  it('skips crew fields the plan reports as empty objects', () => {
    expect(collect({ fo: {}, pu: {}, fa: {} })).toEqual([]);
  });

  it('skips crew fields the plan reports as blank strings', () => {
    expect(collect({ fo: '   ', pu: '', fa: ['', '  '] })).toEqual([]);
  });

  it('accepts a single flight attendant reported outside of an array', () => {
    expect(collect({ fa: 'ann poe' })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('accepts flight attendants reported as an index keyed object', () => {
    expect(collect({ fa: { '0': 'ann poe', '1': 'bob roe' } })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
      { role: CrewRole.fa, name: 'bob roe' },
    ]);
  });

  it('skips flight attendants reported as blank or missing entries', () => {
    expect(collect({ fa: ['ann poe', {}, null, '  '] })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('collects no members when the plan omits the crew', () => {
    expect(collect(undefined)).toEqual([]);
  });

  it('counts only the cabin crew the plan actually reports', () => {
    expect(countCrew({ pu: { '0': '   ' }, fa: ['ann poe', {}] })).toBe(1);
    expect(countCrew({ pu: 'john roe', fa: 'ann poe' })).toBe(2);
    expect(countCrew(undefined)).toBe(0);
  });
});

describe('ETOPS airport roles', () => {
  function collect(
    etops: OperationalFlightPlan['etops'],
  ): AlternateAirportCandidate[] {
    return collectAlternateCandidates({ etops } as OperationalFlightPlan);
  }

  function typeOf(
    candidates: AlternateAirportCandidate[],
    icaoCode: string,
  ): AirportType | undefined {
    return candidates.find((candidate) => candidate.icaoCode === icaoCode)
      ?.type;
  }

  it('maps the entry point to its adequate airport and its diversion airport apart', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN', div_airport: { icao_code: 'EINN' } },
    });

    expect(typeOf(candidates, 'CYYT')).toBe(AirportType.EtopsEntry);
    expect(typeOf(candidates, 'CYQX')).toBe(AirportType.EtopsSuitable);
  });

  it('keeps the adequate role when one airport is both the exit and its own diversion airport', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN', div_airport: { icao_code: 'EINN' } },
    });

    expect(
      candidates.filter((candidate) => candidate.icaoCode === 'EINN'),
    ).toHaveLength(1);
    expect(typeOf(candidates, 'EINN')).toBe(AirportType.EtopsExit);
  });

  it('imports the suitable airports the plan publishes', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT' },
      exit: { icao_code: 'EINN' },
      suitable_airport: [{ icao_code: 'CYQX' }, { icao_code: 'BIKF' }],
    });

    expect(typeOf(candidates, 'CYQX')).toBe(AirportType.EtopsSuitable);
    expect(typeOf(candidates, 'BIKF')).toBe(AirportType.EtopsSuitable);
  });

  it('imports an airport once when it is named as both a diversion target and a suitable airport', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN' },
      suitable_airport: { icao_code: 'CYQX' },
    });

    expect(
      candidates.filter((candidate) => candidate.icaoCode === 'CYQX'),
    ).toHaveLength(1);
  });

  it('collects nothing from a plan without an ETOPS section', () => {
    expect(collect(undefined)).toEqual([]);
  });
});

describe('destination alternates', () => {
  function collect(
    alternate: OperationalFlightPlan['alternate'],
  ): AlternateAirportCandidate[] {
    return collectAlternateCandidates({ alternate } as OperationalFlightPlan);
  }

  it('imports every alternate the plan lists, in its order', () => {
    expect(collect([{ icao_code: 'KBOS' }, { icao_code: 'KPHL' }])).toEqual([
      { icaoCode: 'KBOS', type: AirportType.DestinationAlternate },
      { icaoCode: 'KPHL', type: AirportType.DestinationAlternate },
    ]);
  });

  it('imports a single alternate the plan writes outside of an array', () => {
    expect(collect({ icao_code: 'KBOS' })).toEqual([
      { icaoCode: 'KBOS', type: AirportType.DestinationAlternate },
    ]);
  });

  it('collects nothing from an alternate the plan writes as an empty element', () => {
    expect(collect({})).toEqual([]);
  });
});

function ofpWithWeights(
  payload: string,
  cargo: string,
  paxCount: string,
): OperationalFlightPlan {
  return {
    weights: { payload, cargo, pax_count: paxCount },
  } as OperationalFlightPlan;
}

describe('weight import', () => {
  function toTons(input: string): number {
    return ofpWeightToTons(input);
  }

  function massOf(ofp: OperationalFlightPlan): number | null {
    return plannedPassengerMass(ofp);
  }

  it('keeps the kilograms the plan reports', () => {
    expect(toTons('22649')).toBe(22.649);
    expect(toTons('1151')).toBe(1.151);
    expect(toTons('206523')).toBe(206.523);
  });

  it('derives the mass a plan sized its payload against', () => {
    expect(massOf(ofpWithWeights('37932', '8004', '348'))).toBe(86);
  });

  it('derives a mass lighter than the standard adult', () => {
    expect(massOf(ofpWithWeights('22600', '1200', '267'))).toBe(80.1);
  });

  it('rounds the derived mass down so the plan clears its own floor', () => {
    const mass = massOf(ofpWithWeights('22649', '1151', '267')) as number;

    expect(mass).toBe(80.5);
    expect(1151 + 267 * mass).toBeLessThanOrEqual(22649);
  });

  it('derives no mass when the plan carries no passengers', () => {
    expect(massOf(ofpWithWeights('8004', '8004', '0'))).toBeNull();
  });

  it('derives no mass when the payload does not exceed the cargo', () => {
    expect(massOf(ofpWithWeights('8004', '8004', '120'))).toBeNull();
  });
});

describe('estimated times', () => {
  function estimate(times: Partial<Times>): Schedule {
    return estimatedSchedule({
      times: {
        sched_out: '1767603600',
        sched_off: '1767604800',
        sched_on: '1767633000',
        sched_in: '1767633900',
        ...times,
      },
    } as OperationalFlightPlan);
  }

  it('takes the estimated times of the plan', () => {
    expect(
      estimate({
        est_out: '1767603900',
        est_off: '1767604980',
        est_on: '1767633240',
        est_in: '1767633960',
      }),
    ).toEqual({
      offBlockTime: new Date('2026-01-05T09:05:00.000Z'),
      takeoffTime: new Date('2026-01-05T09:23:00.000Z'),
      arrivalTime: new Date('2026-01-05T17:14:00.000Z'),
      onBlockTime: new Date('2026-01-05T17:26:00.000Z'),
    });
  });

  it('falls back to the scheduled time where the plan has no estimate', () => {
    expect(estimate({ est_off: '1767604980', est_on: {} })).toEqual({
      offBlockTime: new Date('2026-01-05T09:00:00.000Z'),
      takeoffTime: new Date('2026-01-05T09:23:00.000Z'),
      arrivalTime: new Date('2026-01-05T17:10:00.000Z'),
      onBlockTime: new Date('2026-01-05T17:25:00.000Z'),
    });
  });
});
