import {
  ReportParkedStandCommand,
  ReportParkedStandHandler,
} from './report-parked-stand.command';
import { GetFlightQuery } from '../query/get-flight.query';
import { GetUserGsxSettingsQuery } from '../../../users/application/query/get-user-gsx-settings.query';
import { ListParkingPositionsByAirportQuery } from '../../../airports/application/query/parking-position/list-parking-positions-by-airport.query';
import { ProposeChangeFromGsxCommand } from '../../../change-requests/application/command/propose-change-from-gsx.command';
import { ChangeRequestResource } from '../../../change-requests/model/change-request.model';
import { YesOrNoString } from '../../../../core/types/monada';
import { ParkedStandReport } from '../../model/gsx-stand.model';
import { FuelingOptions } from '../../../airports/model/parking-position.model';
import { FlightStatus } from '../../model/flight.model';
import {
  FIXTURE_DEPARTURE_ID,
  FIXTURE_DESTINATION_ID,
  flightIn,
} from '../../model/aggregate/flight.fixture';
import { Flight } from '../../model/aggregate/flight.aggregate';
import {
  GroundHandlingReportableByCaptainOnlyError,
  GsxAutomationDisabledError,
} from '../../model/error/flight.error';
import {
  DepartureParkingPositionWasChangedEvent,
  GroundServiceSource,
} from '../../../../core/domain/events/dto/flight.events';

const FLIGHT_ID = '93321289-68aa-4f70-8209-2a47d50e1b04';
const CAPTAIN_ID = '936c9b29-50e5-437a-be64-368087641780';
const STAND_C11_ID = '5813f37d-0c76-46c7-93e0-d8dc12816d0a';
const STAND_C8_ID = 'bcd41a09-b491-4977-8920-9f409e7cb10a';

const AIRPORTS = [
  { id: FIXTURE_DEPARTURE_ID, icaoCode: 'KBOS' },
  { id: FIXTURE_DESTINATION_ID, icaoCode: 'KPHL' },
];
const C11_POSITION = { latitude: 42.36318, longitude: -71.01802 };
const STANDS = [
  { id: STAND_C11_ID, name: 'C11', coordinates: C11_POSITION },
  { id: STAND_C8_ID, name: 'C8', coordinates: null },
];

describe('ReportParkedStandHandler', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let flightsRepository: { load: jest.Mock; save: jest.Mock };
  let domainEvents: { emitRecordedAsync: jest.Mock };
  let integrationEnabled: boolean;
  let recorded: unknown[];
  let handler: ReportParkedStandHandler;

  function flightLoaded(status: FlightStatus, captainId = CAPTAIN_ID): void {
    flightsRepository.load.mockImplementation(() =>
      Promise.resolve(flightIn(status, { captainId })),
    );
  }

  function report(
    airport: string,
    parking: string,
    gateProperties: string[] = [],
    position: ParkedStandReport['position'] = null,
  ): Promise<void> {
    return handler.execute(
      new ReportParkedStandCommand(FLIGHT_ID, CAPTAIN_ID, {
        airportIcaoCode: airport,
        parking,
        gateProperties,
        position,
      }),
    );
  }

  beforeEach(() => {
    integrationEnabled = true;
    recorded = [];
    queryBus = {
      execute: jest.fn((query: unknown) => {
        if (query instanceof GetUserGsxSettingsQuery) {
          return Promise.resolve({ integrationEnabled });
        }

        if (query instanceof GetFlightQuery) {
          return Promise.resolve({ airports: AIRPORTS });
        }

        if (query instanceof ListParkingPositionsByAirportQuery) {
          return Promise.resolve(STANDS);
        }

        return Promise.reject(new Error('unexpected query'));
      }),
    };
    commandBus = { execute: jest.fn().mockResolvedValue(null) };
    flightsRepository = {
      load: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };
    domainEvents = {
      emitRecordedAsync: jest.fn(async (aggregate: Flight) => {
        recorded.push(...aggregate.getUncommittedEvents());
        aggregate.uncommit();
      }),
    };
    handler = new ReportParkedStandHandler(
      queryBus as never,
      commandBus as never,
      flightsRepository as never,
      domainEvents as never,
    );
    flightLoaded(FlightStatus.CheckedIn);
  });

  it('fills the departure stand on a fresh load of the flight and publishes it', async () => {
    await report('kbos', 'Terminal C|Gate C11');

    expect(queryBus.execute).toHaveBeenCalledWith(
      new ListParkingPositionsByAirportQuery(FIXTURE_DEPARTURE_ID),
    );
    expect(flightsRepository.load).toHaveBeenCalledTimes(2);
    const saved: Flight = flightsRepository.save.mock.calls[0][0];
    expect(saved).toBe(await flightsRepository.load.mock.results[1].value);
    expect(saved.snapshot().departureParkingPositionId).toBe(STAND_C11_ID);
    expect(recorded).toEqual([
      expect.any(DepartureParkingPositionWasChangedEvent),
    ]);
    expect(recorded[0]).toMatchObject({
      payload: { payload: { source: GroundServiceSource.Gsx } },
    });
  });

  it('saves nothing when the stand matches no single stand at the airport', async () => {
    await report('KBOS', 'Terminal C|Gate C12');

    expect(flightsRepository.save).not.toHaveBeenCalled();
    expect(domainEvents.emitRecordedAsync).not.toHaveBeenCalled();
  });

  it('saves nothing when GSX has the aircraft at an airport the flight does not serve', async () => {
    await report('EGLL', 'Terminal 5C (551-596)|Stand 564');

    expect(queryBus.execute).not.toHaveBeenCalledWith(
      expect.any(ListParkingPositionsByAirportQuery),
    );
    expect(flightsRepository.save).not.toHaveBeenCalled();
  });

  it('saves nothing once boarding has started', async () => {
    flightLoaded(FlightStatus.BoardingStarted);

    await report('KBOS', 'Terminal C|Gate C11');

    expect(flightsRepository.save).not.toHaveBeenCalled();
  });

  it('keeps a stand set between reading the stands and filling one', async () => {
    flightsRepository.load
      .mockResolvedValueOnce(
        flightIn(FlightStatus.CheckedIn, { captainId: CAPTAIN_ID }),
      )
      .mockResolvedValueOnce(
        flightIn(FlightStatus.CheckedIn, {
          captainId: CAPTAIN_ID,
          departureParkingPositionId: STAND_C8_ID,
        }),
      );

    await report('KBOS', 'Terminal C|Gate C11');

    const saved: Flight = flightsRepository.save.mock.calls[0][0];
    expect(saved.snapshot().departureParkingPositionId).toBe(STAND_C8_ID);
    expect(recorded).toEqual([]);
  });

  it('proposes what GSX says about the stand while the aircraft is parked at it', async () => {
    await report(
      'KBOS',
      'Terminal C|Gate C8',
      ['Gate Heavy', 'jetway', 'underground fuel', 'max wingspan 82m'],
      { latitude: 42.3631234, longitude: -71.0179876 },
    );

    expect(commandBus.execute).toHaveBeenCalledWith(
      new ProposeChangeFromGsxCommand(
        ChangeRequestResource.parkingPosition,
        STAND_C8_ID,
        {
          maxWingspan: 82,
          bridge: YesOrNoString.Yes,
          fuelingOptions: FuelingOptions.Hydrant,
          coordinates: { latitude: 42.363123, longitude: -71.017988 },
        },
      ),
    );
  });

  it('proposes no position when the aircraft parked close to the stand', async () => {
    await report('KBOS', 'Gate C11', ['max wingspan 65m'], {
      latitude: C11_POSITION.latitude + 0.0002,
      longitude: C11_POSITION.longitude,
    });

    expect(commandBus.execute).toHaveBeenCalledWith(
      new ProposeChangeFromGsxCommand(
        ChangeRequestResource.parkingPosition,
        STAND_C11_ID,
        { maxWingspan: 65 },
      ),
    );
  });

  it('proposes for the stand GSX names even when the flight already has one', async () => {
    flightsRepository.load.mockImplementation(() =>
      Promise.resolve(
        flightIn(FlightStatus.BoardingStarted, {
          captainId: CAPTAIN_ID,
          departureParkingPositionId: STAND_C11_ID,
        }),
      ),
    );

    await report('KBOS', 'Gate C8', ['jetway']);

    expect(flightsRepository.save).not.toHaveBeenCalled();
    expect(commandBus.execute).toHaveBeenCalledWith(
      new ProposeChangeFromGsxCommand(
        ChangeRequestResource.parkingPosition,
        STAND_C8_ID,
        { bridge: YesOrNoString.Yes },
      ),
    );
  });

  it('proposes nothing while the aircraft is taxiing in', async () => {
    flightLoaded(FlightStatus.TaxiingIn);

    await report('KPHL', 'Gate C8', ['jetway']);

    expect(queryBus.execute).not.toHaveBeenCalledWith(
      expect.any(ListParkingPositionsByAirportQuery),
    );
    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('proposes nothing when GSX says nothing it reads', async () => {
    await report('KBOS', 'Gate C11', ['no stairs', 'no bus']);

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('keeps the stand it filled when the proposal fails', async () => {
    commandBus.execute.mockRejectedValue(new Error('change requests are down'));

    await expect(
      report('KBOS', 'Gate C11', ['max wingspan 65m']),
    ).resolves.toBeUndefined();
    const saved: Flight = flightsRepository.save.mock.calls[0][0];
    expect(saved.snapshot().departureParkingPositionId).toBe(STAND_C11_ID);
  });

  it('refuses a pilot who is not the captain', async () => {
    flightLoaded(FlightStatus.CheckedIn, 'someone-else');

    await expect(report('KBOS', 'Gate C11')).rejects.toThrow(
      GroundHandlingReportableByCaptainOnlyError,
    );
    expect(flightsRepository.save).not.toHaveBeenCalled();
  });

  it('refuses while the GSX integration is off', async () => {
    integrationEnabled = false;

    await expect(report('KBOS', 'Gate C11')).rejects.toThrow(
      GsxAutomationDisabledError,
    );
    expect(flightsRepository.save).not.toHaveBeenCalled();
  });
});
