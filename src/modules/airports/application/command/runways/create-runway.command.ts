import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateRunwayRequest } from '../../../infra/http/request/runway.dto';
import { RunwaysRepository } from '../../../infra/database/runways.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { addedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class CreateRunwayCommand {
  constructor(
    public readonly airportId: string,
    public readonly runwayId: string,
    public readonly data: CreateRunwayRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(CreateRunwayCommand)
export class CreateRunwayHandler implements ICommandHandler<CreateRunwayCommand> {
  constructor(
    private readonly runwaysRepository: RunwaysRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: CreateRunwayCommand): Promise<void> {
    const { airportId, runwayId, data, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    await this.runwaysRepository.create(airportId, runwayId, data);
    await this.dataChanges.recordEdit(airportId, origin, [
      addedRecord(ProposedResource.Runway, data.designator),
    ]);
  }
}
