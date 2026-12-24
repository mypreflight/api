import { CityWasCreatedEvent } from '../../../../core/domain/events/dto/city.event';
import {
  AirportWasCreatedEvent,
  OsmUpdateWasRequestedEvent,
} from '../../../../core/domain/events/dto/airport.event';
import { SkylinkAirportResponse } from '../../../../core/provider/skylink/type/skylink.types';
import { AirportAlreadyExistsError } from '../../model/error/airport.error';
import {
  CreateAirportFromIataCommand,
  CreateAirportFromIataHandler,
} from './create-airport-from-iata.command';
import {
  AirportDataChangeKind,
  DataRecordOutcome,
} from '../../model/airport-data-change.model';

const AIRPORT_ID = '0b1d5d2c-9f1e-4b8e-8a43-0d7c5c1f6a11';
const CITY_ID = '6f0c3c62-3d7b-4a8f-9d1e-2c4b5a6d7e8f';

const BREMEN: SkylinkAirportResponse = {
  icao: 'EDDW',
  iata: 'BRE',
  name: 'Bremen Airport',
  city: 'Bremen',
  region: 'Bremen',
  country: 'DE',
  elevation_ft: '14',
  latitude: '53.0475',
  longitude: '8.78667',
  timezone: 'Europe/Berlin',
};

const CREATOR_ID = '721ab705-8608-4386-86b4-2f391a3655a7';

describe('CreateAirportFromIataHandler', () => {
  let repository: { findOneBy: jest.Mock; create: jest.Mock };
  let cities: { findOrCreate: jest.Mock };
  let skyLink: { getAirportByIataCode: jest.Mock };
  let eventEmitter: { emit: jest.Mock };
  let dataChanges: { recordEdit: jest.Mock };
  let handler: CreateAirportFromIataHandler;

  beforeEach(() => {
    repository = {
      findOneBy: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(undefined),
    };
    cities = {
      findOrCreate: jest
        .fn()
        .mockResolvedValue({ id: CITY_ID, created: false }),
    };
    skyLink = { getAirportByIataCode: jest.fn().mockResolvedValue(BREMEN) };
    eventEmitter = { emit: jest.fn() };
    dataChanges = { recordEdit: jest.fn() };

    handler = new CreateAirportFromIataHandler(
      repository as never,
      cities as never,
      skyLink as never,
      eventEmitter as never,
      dataChanges as never,
    );
  });

  const command = new CreateAirportFromIataCommand(
    AIRPORT_ID,
    'BRE',
    CREATOR_ID,
  );

  it('creates the airport awaiting OpenStreetMap and starts the import', async () => {
    await handler.execute(command);

    expect(repository.create).toHaveBeenCalledWith(
      AIRPORT_ID,
      expect.objectContaining({ icaoCode: 'EDDW', iataCode: 'BRE' }),
      CITY_ID,
      true,
    );
    const events = eventEmitter.emit.mock.calls.flat() as unknown[];
    expect(events).toHaveLength(2);
    expect(events[0]).toBeInstanceOf(AirportWasCreatedEvent);
    expect(events[0]).toMatchObject({
      payload: { airportId: AIRPORT_ID, icaoCode: 'EDDW' },
    });
    expect(events[1]).toBeInstanceOf(OsmUpdateWasRequestedEvent);
    expect(events[1]).toMatchObject({ payload: { airportId: AIRPORT_ID } });
  });

  it("starts the airport's history with who created it", async () => {
    await handler.execute(command);

    expect(dataChanges.recordEdit).toHaveBeenCalledWith(
      AIRPORT_ID,
      {
        kind: AirportDataChangeKind.CreatedFromSkylink,
        changedById: CREATOR_ID,
      },
      [expect.objectContaining({ outcome: DataRecordOutcome.Added })],
    );
  });

  it('announces a city it creates, so its postcard is drawn', async () => {
    cities.findOrCreate.mockResolvedValue({ id: CITY_ID, created: true });

    await handler.execute(command);

    const [event] = eventEmitter.emit.mock.calls[0] as [unknown];
    expect(event).toBeInstanceOf(CityWasCreatedEvent);
    expect(event).toMatchObject({
      payload: { cityId: CITY_ID, name: 'Bremen', country: 'DE' },
    });
  });

  it('refuses an IATA code already held without asking SkyLink', async () => {
    repository.findOneBy.mockResolvedValueOnce({
      icaoCode: 'EDDW',
      iataCode: 'BRE',
    });

    await expect(handler.execute(command)).rejects.toThrow(
      new AirportAlreadyExistsError('EDDW', 'BRE'),
    );
    expect(skyLink.getAirportByIataCode).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('refuses the ICAO code SkyLink gives when it is already held', async () => {
    repository.findOneBy
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ icaoCode: 'EDDW', iataCode: 'XBR' });

    await expect(handler.execute(command)).rejects.toBeInstanceOf(
      AirportAlreadyExistsError,
    );
    expect(repository.findOneBy).toHaveBeenLastCalledWith({ icaoCode: 'EDDW' });
    expect(repository.create).not.toHaveBeenCalled();
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });
});
