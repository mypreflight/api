import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateAirportRequest } from '../../infra/http/request/airport.dto';
import { AirportsRepository } from '../../infra/database/airports.repository';
import { CitiesRepository } from '../../infra/database/cities.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { AirportWasCreatedEvent } from '../../../../core/domain/events/dto/airport.event';
import { CityWasCreatedEvent } from '../../../../core/domain/events/dto/city.event';
import { AirportDataChangesRepository } from '../../infra/database/airport-data-changes.repository';
import { AirportDataChangeKind } from '../../model/airport-data-change.model';
import { addedRecord } from '../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../model/osm-upgrade.model';

export class CreateAirportCommand {
  constructor(
    public readonly airportId: string,
    public readonly data: CreateAirportRequest,
    public readonly createdById: string,
  ) {}
}

@CommandHandler(CreateAirportCommand)
export class CreateAirportHandler implements ICommandHandler<CreateAirportCommand> {
  constructor(
    private readonly repository: AirportsRepository,
    private readonly cities: CitiesRepository,
    private readonly eventEmitter: DomainEventEmitter,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: CreateAirportCommand): Promise<void> {
    const { airportId, data, createdById } = command;

    const city = await this.cities.findOrCreate(data.city, data.country);
    await this.repository.create(airportId, data, city.id, false);
    await this.dataChanges.recordEdit(
      airportId,
      { kind: AirportDataChangeKind.Created, changedById: createdById },
      [addedRecord(ProposedResource.Airport, null)],
    );

    if (city.created) {
      const event = new CityWasCreatedEvent({
        cityId: city.id,
        name: data.city,
        country: data.country,
      });
      this.eventEmitter.emit(event);
    }

    this.eventEmitter.emit(
      new AirportWasCreatedEvent({ airportId, icaoCode: data.icaoCode }),
    );
  }
}
