import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateRunwayRequest } from '../../../infra/http/request/runway.dto';
import { RunwaysRepository } from '../../../infra/database/runways.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { RunwayNotFoundError } from '../../../model/error/runway.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { updatedRecords } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class UpdateRunwayCommand {
  constructor(
    public readonly airportId: string,
    public readonly runwayId: string,
    public readonly data: UpdateRunwayRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(UpdateRunwayCommand)
export class UpdateRunwayHandler implements ICommandHandler<UpdateRunwayCommand> {
  constructor(
    private readonly runwaysRepository: RunwaysRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: UpdateRunwayCommand): Promise<void> {
    const { airportId, runwayId, data, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    const current = await this.runwaysRepository.findOneBy({
      id: runwayId,
      airportId,
    });

    if (!current) {
      throw new RunwayNotFoundError();
    }

    await this.runwaysRepository.update(runwayId, data);
    await this.dataChanges.recordEdit(
      airportId,
      origin,
      updatedRecords(
        ProposedResource.Runway,
        current.designator,
        current,
        data,
      ),
    );
  }
}
