import { AirportType } from '../../../airports/model/airport.model';
import {
  DISCORD_PRESENCE_LARGE_IMAGE_KEY,
  DISCORD_PRESENCE_SMALL_IMAGE_KEY,
  DiscordPresence,
  PresenceFlight,
  PresenceAirport,
} from '../discord-presence.model';
import { formatUtcTime } from '../../../../core/utils/date';
import { FlightStatus } from '../../../flights/model/flight.model';
import {
  FullTimesheet,
  Schedule,
} from '../../../flights/model/timesheet.model';

const STATUS_LABEL: Record<FlightStatus, string> = {
  [FlightStatus.Created]: 'Planned',
  [FlightStatus.Ready]: 'Ready',
  [FlightStatus.CheckedIn]: 'Checked in',
  [FlightStatus.BoardingStarted]: 'Boarding',
  [FlightStatus.BoardingFinished]: 'Boarding complete',
  [FlightStatus.TaxiingOut]: 'Taxiing out',
  [FlightStatus.InCruise]: 'Cruise',
  [FlightStatus.TaxiingIn]: 'Taxiing in',
  [FlightStatus.OnBlock]: 'On block',
  [FlightStatus.OffboardingStarted]: 'Offboarding',
  [FlightStatus.OffboardingFinished]: 'Offboarding complete',
  [FlightStatus.Closed]: 'Flight closed',
  [FlightStatus.Cancelled]: 'Flight cancelled',
};

const AWAITING_TAKEOFF: ReadonlySet<FlightStatus> = new Set([
  FlightStatus.Created,
  FlightStatus.Ready,
  FlightStatus.CheckedIn,
  FlightStatus.BoardingStarted,
  FlightStatus.BoardingFinished,
  FlightStatus.TaxiingOut,
]);

export function buildDiscordPresence(
  flight: PresenceFlight,
): DiscordPresence | null {
  const departure = findAirport(flight.airports, AirportType.Departure);
  const destination = findAirport(flight.airports, AirportType.Destination);

  if (!departure || !destination) {
    return null;
  }

  const schedule = resolveSchedule(flight.timesheet);

  return {
    state: buildState(flight.status, schedule),
    details: `${formatAirport(departure)} -> ${formatAirport(destination)}`,
    startTimestamp: schedule?.offBlockTime ?? null,
    endTimestamp: schedule?.arrivalTime ?? null,
    smallImageKey: DISCORD_PRESENCE_SMALL_IMAGE_KEY,
    largeImageKey: DISCORD_PRESENCE_LARGE_IMAGE_KEY,
  };
}

function findAirport(
  airports: PresenceAirport[],
  type: AirportType,
): PresenceAirport | undefined {
  return airports.find((airport) => airport.type === type);
}

function formatAirport(airport: PresenceAirport): string {
  return `${airport.city.name} (${airport.iataCode})`;
}

function resolveSchedule(
  timesheet: FullTimesheet,
): Partial<Schedule> | undefined {
  return timesheet.estimated ?? timesheet.scheduled;
}

function buildState(
  status: FlightStatus,
  schedule: Partial<Schedule> | undefined,
): string {
  const label = STATUS_LABEL[status];

  if (AWAITING_TAKEOFF.has(status)) {
    return appendTime(label, 'takeoff', schedule?.takeoffTime);
  }

  if (status === FlightStatus.InCruise) {
    return appendTime(label, 'landing', schedule?.arrivalTime);
  }

  return label;
}

function appendTime(
  label: string,
  event: 'takeoff' | 'landing',
  time: Date | null | undefined,
): string {
  if (!time) {
    return label;
  }

  return `${label}, ${event} at ${formatUtcTime(time)}z`;
}
