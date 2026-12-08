import { EnrichCreatedAirportsListener } from './enrich-created-airports.listener';
import {
  FlightEventScope,
  PlanAirportsCreatedEventPayload,
  PlanAirportsWereCreatedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { ImportAirportOsmDataCommand } from '../../../../airports/application/command/osm/import-airport-osm-data.command';
import { AssignPlannedRunwaysCommand } from '../../command/assign-planned-runways.command';

const FLIGHT_ID = '35522714-68c3-4619-96b9-0ee9de998366';
const DEPARTURE_AIRPORT_ID = '723e568d-f7da-42b7-94a0-25d0cad2887a';
const ALTERNATE_AIRPORT_ID = '91b450f8-8d98-48c7-9a1c-9ac7da748e39';

const DEPARTURE_RUNWAY = {
  airportId: DEPARTURE_AIRPORT_ID,
  designator: '07C',
};

function event(
  overrides: Partial<PlanAirportsCreatedEventPayload> = {},
): PlanAirportsWereCreatedEvent {
  return new PlanAirportsWereCreatedEvent({
    flightId: FLIGHT_ID,
    scope: FlightEventScope.User,
    actorId: 'pilot-1',
    airportIds: [DEPARTURE_AIRPORT_ID, ALTERNATE_AIRPORT_ID],
    departureRunway: DEPARTURE_RUNWAY,
    arrivalRunway: null,
    ...overrides,
  });
}

describe('EnrichCreatedAirportsListener', () => {
  let commandBus: { execute: jest.Mock };
  let listener: EnrichCreatedAirportsListener;

  beforeEach(() => {
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    listener = new EnrichCreatedAirportsListener(commandBus as never);
  });

  it('imports the runway airports, assigns the planned runways, then imports the rest', async () => {
    await listener.onPlanAirportsWereCreated(event());

    expect(commandBus.execute.mock.calls.map(([command]) => command)).toEqual([
      new ImportAirportOsmDataCommand(DEPARTURE_AIRPORT_ID),
      new AssignPlannedRunwaysCommand(FLIGHT_ID, DEPARTURE_RUNWAY, null),
      new ImportAirportOsmDataCommand(ALTERNATE_AIRPORT_ID),
    ]);
  });

  it('only imports when the plan names no runway at a created airport', async () => {
    await listener.onPlanAirportsWereCreated(
      event({ airportIds: [ALTERNATE_AIRPORT_ID], departureRunway: null }),
    );

    expect(commandBus.execute.mock.calls.map(([command]) => command)).toEqual([
      new ImportAirportOsmDataCommand(ALTERNATE_AIRPORT_ID),
    ]);
  });

  it('carries on past a failed import', async () => {
    commandBus.execute.mockRejectedValueOnce(new Error('Overpass is down'));

    await expect(
      listener.onPlanAirportsWereCreated(event()),
    ).resolves.toBeUndefined();

    expect(commandBus.execute).toHaveBeenCalledTimes(3);
  });

  it('carries on past a refused runway assignment', async () => {
    commandBus.execute
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Boarding has finished'));

    await expect(
      listener.onPlanAirportsWereCreated(event()),
    ).resolves.toBeUndefined();

    expect(commandBus.execute).toHaveBeenLastCalledWith(
      new ImportAirportOsmDataCommand(ALTERNATE_AIRPORT_ID),
    );
  });
});
