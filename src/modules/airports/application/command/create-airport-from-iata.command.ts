import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { SkyLinkClient } from '../../../../core/provider/skylink/client/skylink.client';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { CityWasCreatedEvent } from '../../../../core/domain/events/dto/city.event';
import {
  AirportWasCreatedEvent,
  OsmUpdateWasRequestedEvent,
} from '../../../../core/domain/events/dto/airport.event';
import {
  AirportsRepository,
  AirportView,
} from '../../infra/database/airports.repository';
import { CitiesRepository } from '../../infra/database/cities.repository';
import { AirportAlreadyExistsError } from '../../model/error/airport.error';
import { skylinkAirportToRequest } from '../../model/mapper/skylink-airport.mapper';
import { AirportDataChangesRepository } from '../../infra/database/airport-data-changes.repository';
import { AirportDataChangeKind } from '../../model/airport-data-change.model';
import { addedRecord } from '../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../model/osm-upgrade.model';

export class CreateAirportFromIataCommand {
  constructor(
    public readonly airportId: string,
    public readonly iataCode: string,
    public readonly createdById: string,
  ) {}
}

/**
 * Creates the airport from what SkyLink holds under its IATA code and starts
 * importing OpenStreetMap's data into it in the background.
 */
@CommandHandler(CreateAirportFromIataCommand)
export class CreateAirportFromIataHandler implements ICommandHandler<CreateAirportFromIataCommand> {
  constructor(
    private readonly repository: AirportsRepository,
    private readonly cities: CitiesRepository,
    private readonly skyLink: SkyLinkClient,
    private readonly eventEmitter: DomainEventEmitter,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: CreateAirportFromIataCommand): Promise<void> {
    const { airportId, iataCode, createdById } = command;

    assertNotHeld(await this.repository.findOneBy({ iataCode }));

    const airport = await this.skyLink.getAirportByIataCode(iataCode);
    const request = skylinkAirportToRequest(airport);

    assertNotHeld(
      await this.repository.findOneBy({ icaoCode: request.icaoCode }),
    );

    const city = await this.cities.findOrCreate(request.city, request.country);
    await this.repository.create(airportId, request, city.id, true);
    await this.dataChanges.recordEdit(
      airportId,
      {
        kind: AirportDataChangeKind.CreatedFromSkylink,
        changedById: createdById,
      },
      [addedRecord(ProposedResource.Airport, null)],
    );

    if (city.created) {
      const event = new CityWasCreatedEvent({
        cityId: city.id,
        name: request.city,
        country: request.country,
      });
      this.eventEmitter.emit(event);
    }

    this.eventEmitter.emit(
      new AirportWasCreatedEvent({ airportId, icaoCode: request.icaoCode }),
    );
    this.eventEmitter.emit(new OsmUpdateWasRequestedEvent({ airportId }));
  }
}

function assertNotHeld(existing: AirportView | null): void {
  if (existing) {
    throw new AirportAlreadyExistsError(existing.icaoCode, existing.iataCode);
  }
}
