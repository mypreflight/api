import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RunwaysRepository } from '../../../infra/database/runways.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { RunwayNotFoundError } from '../../../model/error/runway.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { removedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class RemoveRunwayCommand {
  constructor(
    public readonly airportId: string,
    public readonly runwayId: string,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(RemoveRunwayCommand)
export class RemoveRunwayHandler implements ICommandHandler<RemoveRunwayCommand> {
  constructor(
    private readonly runwaysRepository: RunwaysRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RemoveRunwayCommand): Promise<void> {
    const { airportId, runwayId, origin } = command;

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

    await this.runwaysRepository.remove(runwayId);
    await this.dataChanges.recordEdit(airportId, origin, [
      removedRecord(ProposedResource.Runway, current.designator),
    ]);
  }
}
