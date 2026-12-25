import { Prisma } from 'prisma/client/client';
import {
  FlightFlag,
  FlightPhase,
  FlightStatus,
  NO_CAPTAIN,
} from '../../../model/flight.model';
import { AirportType } from '../../../../airports/model/airport.model';
import { HOUR_MS } from '../../../../../core/utils/date';
import { FlightListCriteria } from '../../http/request/flight-list-v2.dto';

const PHASE_CONDITIONS: Record<FlightPhase, Prisma.FlightWhereInput> = {
  [FlightPhase.Upcoming]: {
    status: { in: [FlightStatus.Created, FlightStatus.Ready] },
  },
  [FlightPhase.Ongoing]: {
    status: {
      in: [
        FlightStatus.CheckedIn,
        FlightStatus.BoardingStarted,
        FlightStatus.BoardingFinished,
        FlightStatus.TaxiingOut,
        FlightStatus.InCruise,
        FlightStatus.TaxiingIn,
        FlightStatus.OnBlock,
        FlightStatus.OffboardingStarted,
        FlightStatus.OffboardingFinished,
      ],
    },
  },
  [FlightPhase.Finished]: {
    status: { in: [FlightStatus.Closed, FlightStatus.Cancelled] },
  },
  [FlightPhase.Closed]: { status: FlightStatus.Closed },
  [FlightPhase.Emergency]: { emergency: { some: { resolvedAt: null } } },
};

// The same facts the flight body answers its flags from
const FLAG_CONDITIONS: Record<FlightFlag, Prisma.FlightWhereInput> = {
  [FlightFlag.Emergency]: { isEmergencyDeclared: true },
  [FlightFlag.Diverted]: { isDiversionDeclared: true },
  [FlightFlag.Delayed]: { delayRequest: { isNot: null } },
};

function isFlag(value: FlightStatus | FlightFlag): value is FlightFlag {
  return value in FLAG_CONDITIONS;
}

function hasAnyStatus(
  values: (FlightStatus | FlightFlag)[],
): Prisma.FlightWhereInput {
  const statuses = values.filter((value) => !isFlag(value));
  const flags = values.filter(isFlag);

  return {
    OR: [
      { status: { in: statuses } },
      ...flags.map((flag) => FLAG_CONDITIONS[flag]),
    ],
  };
}

function hasAnyCaptain(values: string[]): Prisma.FlightWhereInput {
  const captainIds = values.filter((value) => value !== NO_CAPTAIN);
  const isCaptain = { captainId: { in: captainIds } };

  return values.includes(NO_CAPTAIN)
    ? { OR: [isCaptain, { captainId: null }] }
    : isCaptain;
}

function usesAnyAirport(
  airportType: AirportType,
  airportIds: string[],
): Prisma.FlightWhereInput {
  return {
    airports: { some: { airportType, airportId: { in: airportIds } } },
  };
}

function isScheduledWithin(
  from: string | undefined,
  to: string | undefined,
): Prisma.FlightWhereInput {
  return {
    scheduledOffBlockTime: {
      gte: from === undefined ? undefined : new Date(from),
      lt:
        to === undefined
          ? undefined
          : new Date(new Date(to).getTime() + 24 * HOUR_MS),
    },
  };
}

// Prisma passes these on to LIKE, where they match any text
function escapeWildcards(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}

function mentions(search: string): Prisma.FlightWhereInput {
  const text = {
    contains: escapeWildcards(search),
    mode: 'insensitive',
  } as const;

  return {
    OR: [
      { flightNumber: text },
      { callsign: text },
      { operator: { shortName: text } },
      { operator: { fullName: text } },
      { aircraft: { registration: text } },
      { aircraft: { type: text } },
    ],
  };
}

export function inPhase(
  phase: FlightPhase | undefined,
): Prisma.FlightWhereInput {
  return phase === undefined ? {} : PHASE_CONDITIONS[phase];
}

// Every condition stands on its own under AND, so a status filter narrows the phase instead of replacing it
export function matchingFlights(
  filters: FlightListCriteria,
): Prisma.FlightWhereInput {
  const {
    phase,
    captainId,
    departureAirportId,
    destinationAirportId,
    status,
    scheduledFrom,
    scheduledTo,
    search,
  } = filters;
  const conditions = [inPhase(phase)];

  if (captainId) conditions.push(hasAnyCaptain(captainId));
  if (departureAirportId) {
    conditions.push(usesAnyAirport(AirportType.Departure, departureAirportId));
  }
  if (destinationAirportId) {
    conditions.push(
      usesAnyAirport(AirportType.Destination, destinationAirportId),
    );
  }
  if (status) conditions.push(hasAnyStatus(status));
  if (scheduledFrom || scheduledTo) {
    conditions.push(isScheduledWithin(scheduledFrom, scheduledTo));
  }
  if (search) conditions.push(mentions(search));

  return { AND: conditions };
}
