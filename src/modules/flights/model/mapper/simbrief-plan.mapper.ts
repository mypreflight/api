import {
  Crew,
  EmptyElement,
  OperationalFlightPlan,
  SimbriefNotam,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { AirportType } from '../../../airports/model/airport.model';
import {
  AirportNotamData,
  AirportNotams,
} from '../../../airports/model/airport-notam.model';
import { CrewMember } from '../../../crew/application/command/assign-crew-to-flight.command';
import { CrewRole } from '../../../crew/model/crew.model';
import { FlightServiceType } from '../flight.model';
import { FuelBreakdown, Loadsheet } from '../loadsheet.model';
import { OfpMassUnit } from '../ofp.model';
import { Schedule } from '../timesheet.model';
import {
  AlternateAirportCandidate,
  FlightPlanFacts,
  PlanTimes,
} from '../flight-plan-revision.model';
import {
  readOfpInteger,
  readOfpMassUnit,
  toOfpArray,
  toTons,
} from './ofp.mapper';

type NotamSection = {
  icao_code?: string;
  notam?: SimbriefNotam[] | SimbriefNotam;
};

export function readOfpText(value: string | EmptyElement | undefined): string {
  return typeof value === 'string' ? value : '';
}

export function ofpTimeToDate(input: string): Date {
  return new Date(Number(input) * 1000);
}

export function ofpWeightToTons(input: string, unit?: OfpMassUnit): number {
  return toTons(Number(input), unit ?? OfpMassUnit.Kilograms);
}

export function scheduledTimes(ofp: OperationalFlightPlan): Schedule {
  const { times } = ofp;

  return {
    offBlockTime: ofpTimeToDate(times.sched_out),
    takeoffTime: ofpTimeToDate(times.sched_off),
    arrivalTime: ofpTimeToDate(times.sched_on),
    onBlockTime: ofpTimeToDate(times.sched_in),
  };
}

export function estimatedSchedule(ofp: OperationalFlightPlan): Schedule {
  const { times } = ofp;
  const estimateOr = (
    estimated: string | EmptyElement | undefined,
    scheduled: string,
  ): Date => ofpTimeToDate(readOfpText(estimated) || scheduled);

  return {
    offBlockTime: estimateOr(times.est_out, times.sched_out),
    takeoffTime: estimateOr(times.est_off, times.sched_off),
    arrivalTime: estimateOr(times.est_on, times.sched_on),
    onBlockTime: estimateOr(times.est_in, times.sched_in),
  };
}

export function deriveServiceType(
  ofp: OperationalFlightPlan,
): FlightServiceType {
  const reported = ofp.weights.pax_count?.trim();

  if (!reported) {
    return FlightServiceType.Passenger;
  }

  const passengers = Number(reported);

  if (!Number.isFinite(passengers)) {
    return FlightServiceType.Passenger;
  }

  return passengers === 0
    ? FlightServiceType.Cargo
    : FlightServiceType.Passenger;
}

export function toCrewNames(value: unknown): string[] {
  if (typeof value === 'string') {
    const name = value.trim();

    return name.length > 0 ? [name] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry: unknown) => toCrewNames(entry));
  }

  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap((entry: unknown) => toCrewNames(entry));
  }

  return [];
}

export function collectCrewMembers(ofp: OperationalFlightPlan): CrewMember[] {
  const crew = ofp.crew;

  if (!crew) {
    return [];
  }

  const members: CrewMember[] = [];
  const [firstOfficer] = toCrewNames(crew.fo);
  const [purser] = toCrewNames(crew.pu);

  if (firstOfficer) {
    members.push({ role: CrewRole.fo, name: firstOfficer });
  }

  if (purser) {
    members.push({ role: CrewRole.pu, name: purser });
  }

  for (const name of toCrewNames(crew.fa)) {
    members.push({ role: CrewRole.fa, name });
  }

  return members;
}

export function countCabinCrew(crew?: Crew): number {
  if (!crew) {
    return 0;
  }

  const pursers = toCrewNames(crew.pu).length > 0 ? 1 : 0;

  return pursers + toCrewNames(crew.fa).length;
}

export function plannedPassengerMass(
  ofp: OperationalFlightPlan,
  unit?: OfpMassUnit,
): number | null {
  const passengers = Number(ofp.weights.pax_count);

  if (!Number.isFinite(passengers) || passengers <= 0) {
    return null;
  }

  const allowanceKg =
    (ofpWeightToTons(ofp.weights.payload, unit) -
      ofpWeightToTons(ofp.weights.cargo, unit)) *
    1000;

  if (!Number.isFinite(allowanceKg) || allowanceKg <= 0) {
    return null;
  }

  return Math.floor((allowanceKg / passengers) * 10) / 10;
}

function additionalFuelTons(
  ofp: OperationalFlightPlan,
  label: string,
  unit: OfpMassUnit,
): number {
  const bucket = ofp.fuel_extra?.bucket?.find((b) => b.label === label);
  return bucket ? ofpWeightToTons(bucket.fuel, unit) : 0;
}

export function mapFuelBreakdown(
  ofp: OperationalFlightPlan,
  unit: OfpMassUnit,
): FuelBreakdown {
  // MEL/ATC/WXX/EXTRA/TANKERING come from the OFP's additional-fuel buckets
  // (fuel_extra.bucket); `block` stays consistent with the `blockFuel` summary.
  return {
    block: ofpWeightToTons(ofp.fuel.plan_ramp, unit),
    taxi: ofpWeightToTons(ofp.fuel.taxi, unit),
    trip: ofpWeightToTons(ofp.fuel.enroute_burn, unit),
    alternate: ofpWeightToTons(ofp.fuel.alternate_burn, unit),
    reserve: ofpWeightToTons(ofp.fuel.reserve, unit),
    contingencyType: ofp.general.cont_rule,
    contingencyAmount: ofpWeightToTons(ofp.fuel.contingency, unit),
    mel: additionalFuelTons(ofp, 'MEL', unit),
    atc: additionalFuelTons(ofp, 'ATC', unit),
    wxx: additionalFuelTons(ofp, 'WXX', unit),
    extra: additionalFuelTons(ofp, 'EXTRA', unit),
    tankering: additionalFuelTons(ofp, 'TANKERING', unit),
    etops: ofpWeightToTons(ofp.fuel.etops, unit),
    minTakeoff: ofpWeightToTons(ofp.fuel.min_takeoff, unit),
    planTakeoff: ofpWeightToTons(ofp.fuel.plan_takeoff, unit),
    planLanding: ofpWeightToTons(ofp.fuel.plan_landing, unit),
    averageFuelFlow: ofpWeightToTons(ofp.fuel.avg_fuel_flow, unit),
    maxTanks: ofpWeightToTons(ofp.fuel.max_tanks, unit),
  };
}

export function mapPlannedLoadsheet(ofp: OperationalFlightPlan): Loadsheet {
  const unit = readOfpMassUnit(ofp);

  return {
    flightCrew: {
      pilots: 2,
      reliefPilots: 0,
      cabinCrew: countCabinCrew(ofp.crew),
    },
    passengers: Number(ofp.weights.pax_count),
    passengerMass: plannedPassengerMass(ofp, unit),
    cargo: ofpWeightToTons(ofp.weights.cargo, unit),
    blockFuel: ofpWeightToTons(ofp.fuel.plan_ramp, unit),
    payload: ofpWeightToTons(ofp.weights.payload, unit),
    zeroFuelWeight: ofpWeightToTons(ofp.weights.est_zfw, unit),
    fuel: mapFuelBreakdown(ofp, unit),
  };
}

function dedupeByIcaoCode(
  candidates: AlternateAirportCandidate[],
): AlternateAirportCandidate[] {
  const seen = new Set<string>();

  return candidates.filter((candidate) => {
    if (seen.has(candidate.icaoCode)) {
      return false;
    }

    seen.add(candidate.icaoCode);

    return true;
  });
}

function collectEtopsSuitableIcaoCodes(ofp: OperationalFlightPlan): string[] {
  const etops = ofp.etops;

  if (!etops) {
    return [];
  }

  const diversionAirports = [
    ...toOfpArray(etops.entry?.div_airport),
    ...toOfpArray(etops.exit?.div_airport),
  ];

  return [
    ...diversionAirports.map((airport) => airport.icao_code),
    ...toOfpArray(etops.suitable_airport).map((airport) => airport.icao_code),
  ].filter((icaoCode): icaoCode is string => Boolean(icaoCode));
}

export function collectAlternateCandidates(
  ofp: OperationalFlightPlan,
): AlternateAirportCandidate[] {
  const candidates: AlternateAirportCandidate[] = [];

  for (const airport of toOfpArray(ofp.alternate)) {
    if (airport.icao_code) {
      candidates.push({
        icaoCode: airport.icao_code,
        type: AirportType.DestinationAlternate,
      });
    }
  }

  if (ofp.enroute_altn?.icao_code) {
    candidates.push({
      icaoCode: ofp.enroute_altn.icao_code,
      type: AirportType.EnrouteAlternate,
    });
  }

  if (ofp.etops?.entry?.icao_code) {
    candidates.push({
      icaoCode: ofp.etops.entry.icao_code,
      type: AirportType.EtopsEntry,
    });
  }

  if (ofp.etops?.exit?.icao_code) {
    candidates.push({
      icaoCode: ofp.etops.exit.icao_code,
      type: AirportType.EtopsExit,
    });
  }

  for (const icaoCode of collectEtopsSuitableIcaoCodes(ofp)) {
    candidates.push({ icaoCode, type: AirportType.EtopsSuitable });
  }

  return dedupeByIcaoCode(candidates);
}

function toOfpDate(value: string | EmptyElement | undefined): Date | null {
  const text = readOfpText(value);

  if (text.length === 0) {
    return null;
  }

  const date = new Date(text);

  return Number.isNaN(date.getTime()) ? null : date;
}

function toNotamData(record: SimbriefNotam): AirportNotamData | null {
  const notamId = readOfpText(record.notam_id);
  const dateCreated = toOfpDate(record.date_created);
  const dateEffective = toOfpDate(record.date_effective);
  const dateModified = toOfpDate(record.date_modified);

  if (
    notamId.length === 0 ||
    dateCreated === null ||
    dateEffective === null ||
    dateModified === null
  ) {
    return null;
  }

  return {
    notamId,
    dateCreated,
    dateEffective,
    dateExpire: toOfpDate(record.date_expire),
    dateModified,
    html: readOfpText(record.notam_html),
    text: readOfpText(record.notam_text),
    raw: readOfpText(record.notam_raw),
    nrc: readOfpText(record.notam_nrc),
    qcode: readOfpText(record.notam_qcode),
    qcodeCategory: readOfpText(record.notam_qcode_category),
    qcodeSubject: readOfpText(record.notam_qcode_subject),
    qcodeStatus: readOfpText(record.notam_qcode_status),
  };
}

function collectNotamSections(ofp: OperationalFlightPlan): NotamSection[] {
  return [
    ...toOfpArray(ofp.origin),
    ...toOfpArray(ofp.destination),
    ...toOfpArray(ofp.alternate),
    ...toOfpArray(ofp.takeoff_altn),
    ...toOfpArray(ofp.enroute_altn),
    ...toOfpArray(ofp.enroute_station),
    ...toOfpArray(ofp.etops?.entry),
    ...toOfpArray(ofp.etops?.exit),
    ...toOfpArray(ofp.etops?.suitable_airport),
  ];
}

export function collectAirportNotams(
  ofp: OperationalFlightPlan,
): AirportNotams[] {
  const byIcaoCode = new Map<string, AirportNotamData[]>();

  const register = (icaoCode: string): AirportNotamData[] => {
    const registered = byIcaoCode.get(icaoCode) ?? [];
    byIcaoCode.set(icaoCode, registered);

    return registered;
  };

  for (const section of collectNotamSections(ofp)) {
    const sectionIcaoCode = readOfpText(section.icao_code);

    if (sectionIcaoCode.length > 0) {
      register(sectionIcaoCode);
    }

    for (const record of toOfpArray(section.notam)) {
      if (readOfpText(record.location_type) !== 'Airport') {
        continue;
      }

      const icaoCode = readOfpText(record.location_icao) || sectionIcaoCode;
      const notam = toNotamData(record);

      if (icaoCode.length === 0 || notam === null) {
        continue;
      }

      register(icaoCode).push(notam);
    }
  }

  return [...byIcaoCode].map(([icaoCode, notams]) => ({ icaoCode, notams }));
}

function toIsoTimes(schedule: Schedule): PlanTimes {
  return {
    offBlockTime: (schedule.offBlockTime as Date).toISOString(),
    takeoffTime: (schedule.takeoffTime as Date).toISOString(),
    arrivalTime: (schedule.arrivalTime as Date).toISOString(),
    onBlockTime: (schedule.onBlockTime as Date).toISOString(),
  };
}

function readGeneratedAt(ofp: OperationalFlightPlan): string | null {
  const seconds = readOfpInteger(ofp.params.time_generated);

  return seconds === null ? null : new Date(seconds * 1000).toISOString();
}

function readMinutes(value: unknown): number | null {
  const seconds = readOfpInteger(value);

  return seconds === null ? null : Math.round(seconds / 60);
}

function readRunway(value: string | undefined): string | null {
  const designator = (value ?? '').trim().toUpperCase();

  return designator.length > 0 ? designator : null;
}

const ETOPS_AIRPORT_TYPES: readonly AirportType[] = [
  AirportType.EtopsEntry,
  AirportType.EtopsExit,
  AirportType.EtopsSuitable,
];

export function mapPlanFacts(ofp: OperationalFlightPlan): FlightPlanFacts {
  const unit = readOfpMassUnit(ofp);
  const atcCallsign = readOfpText(ofp.atc?.callsign).trim();
  const enrouteAlternate = ofp.enroute_altn?.icao_code?.trim() ?? '';

  return {
    requestId: Number(ofp.params.request_id),
    release: readOfpInteger(ofp.general.release),
    generatedAt: readGeneratedAt(ofp),
    airline: ofp.general.icao_airline.trim().toUpperCase(),
    flightNumber: ofp.general.flight_number.trim(),
    atcCallsign: atcCallsign.length > 0 ? atcCallsign : null,
    departure: ofp.origin.icao_code.trim().toUpperCase(),
    destination: ofp.destination.icao_code.trim().toUpperCase(),
    aircraftType: readOfpText(ofp.aircraft.icaocode).trim().toUpperCase(),
    registration: readOfpText(ofp.aircraft.reg).trim().toUpperCase(),
    estimated: toIsoTimes(estimatedSchedule(ofp)),
    route: readOfpText(ofp.general.route).trim() || null,
    cruiseAltitude: readOfpInteger(ofp.general.initial_altitude),
    routeDistance: readOfpInteger(ofp.general.route_distance),
    timeEnroute: readMinutes(ofp.times.est_time_enroute),
    alternates: toOfpArray(ofp.alternate)
      .map((airport) => airport.icao_code)
      .filter((icaoCode): icaoCode is string => Boolean(icaoCode)),
    enrouteAlternate: enrouteAlternate.length > 0 ? enrouteAlternate : null,
    isEtops: ofp.general.is_etops === '1',
    etopsAirports: collectAlternateCandidates(ofp)
      .filter((candidate) => ETOPS_AIRPORT_TYPES.includes(candidate.type))
      .map((candidate) => candidate.icaoCode),
    departureRunway: readRunway(ofp.origin.plan_rwy),
    arrivalRunway: readRunway(ofp.destination.plan_rwy),
    tripFuel: ofpWeightToTons(ofp.fuel.enroute_burn, unit),
    blockFuel: ofpWeightToTons(ofp.fuel.plan_ramp, unit),
  };
}
