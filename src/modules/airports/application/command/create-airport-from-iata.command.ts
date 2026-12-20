import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { SkyLinkClient } from '../../../../core/provider/skylink/client/skylink.client';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { CityWasCreatedEvent } from '../../../../core/domain/events/dto/city.event';
import { OsmUpdateWasRequestedEvent } from '../../../../core/domain/events/dto/airport.event';
import {
  AirportsRepository,
  AirportView,
} from '../../infra/database/airports.repository';
import { CitiesRepository } from '../../infra/database/cities.repository';
import { AirportAlreadyExistsError } from '../../model/error/airport.error';
import { skylinkAirportToRequest } from '../../model/mapper/skylink-airport.mapper';

export class CreateAirportFromIataCommand {
  constructor(
    public readonly airportId: string,
    public readonly iataCode: string,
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
  ) {}

  async execute(command: CreateAirportFromIataCommand): Promise<void> {
    const { airportId, iataCode } = command;

    assertNotHeld(await this.repository.findOneBy({ iataCode }));

    const airport = await this.skyLink.getAirportByIataCode(iataCode);
    const request = skylinkAirportToRequest(airport);

    assertNotHeld(
      await this.repository.findOneBy({ icaoCode: request.icaoCode }),
    );

    const city = await this.cities.findOrCreate(request.city, request.country);
    await this.repository.create(airportId, request, city.id, true);

    if (city.created) {
      const event = new CityWasCreatedEvent({
        cityId: city.id,
        name: request.city,
        country: request.country,
      });
      this.eventEmitter.emit(event);
    }

    this.eventEmitter.emit(new OsmUpdateWasRequestedEvent({ airportId }));
  }
}

function assertNotHeld(existing: AirportView | null): void {
  if (existing) {
    throw new AirportAlreadyExistsError(existing.icaoCode, existing.iataCode);
  }
}
