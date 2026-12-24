import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { v4 } from 'uuid';
import { AirportsRepository } from '../../infra/database/airports.repository';
import { SkyLinkClient } from '../../../../core/provider/skylink/client/skylink.client';
import { ImportedAirport } from '../../model/airport.model';
import { CitiesRepository } from '../../infra/database/cities.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { AirportWasCreatedEvent } from '../../../../core/domain/events/dto/airport.event';
import { CityWasCreatedEvent } from '../../../../core/domain/events/dto/city.event';
import { skylinkAirportToRequest } from '../../model/mapper/skylink-airport.mapper';
import { AirportDataChangesRepository } from '../../infra/database/airport-data-changes.repository';
import { AirportDataChangeKind } from '../../model/airport-data-change.model';
import { addedRecord } from '../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../model/osm-upgrade.model';

export class ImportAirportByIcaoCommand extends Command<ImportedAirport> {
  constructor(public readonly icaoCode: string) {
    super();
  }
}

@CommandHandler(ImportAirportByIcaoCommand)
export class ImportAirportByIcaoHandler implements ICommandHandler<
  ImportAirportByIcaoCommand,
  ImportedAirport
> {
  constructor(
    private readonly repository: AirportsRepository,
    private readonly cities: CitiesRepository,
    private readonly skyLink: SkyLinkClient,
    private readonly eventEmitter: DomainEventEmitter,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: ImportAirportByIcaoCommand): Promise<ImportedAirport> {
    const { icaoCode } = command;

    const existing = await this.repository.findOneBy({ icaoCode });
    if (existing) {
      return { airportId: existing.id, created: false };
    }

    const airport = await this.skyLink.getAirportByIcaoCode(icaoCode);
    const request = skylinkAirportToRequest(airport);

    const city = await this.cities.findOrCreate(request.city, request.country);
    const created = await this.repository.create(v4(), request, city.id, true);
    await this.dataChanges.recordEdit(
      created.id,
      { kind: AirportDataChangeKind.CreatedFromSkylink, changedById: null },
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
      new AirportWasCreatedEvent({
        airportId: created.id,
        icaoCode: request.icaoCode,
      }),
    );

    return { airportId: created.id, created: true };
  }
}
