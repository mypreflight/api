import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { GatesRepository } from '../../../infra/database/gates.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { GateNotFoundError } from '../../../model/error/gate.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { removedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class RemoveGateCommand {
  constructor(
    public readonly airportId: string,
    public readonly gateId: string,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(RemoveGateCommand)
export class RemoveGateHandler implements ICommandHandler<RemoveGateCommand> {
  constructor(
    private readonly gatesRepository: GatesRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RemoveGateCommand): Promise<void> {
    const { airportId, gateId, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    const current = await this.gatesRepository.findOneBy({
      id: gateId,
      airportId,
    });

    if (!current) {
      throw new GateNotFoundError();
    }

    await this.gatesRepository.remove(gateId);
    await this.dataChanges.recordEdit(airportId, origin, [
      removedRecord(ProposedResource.Gate, current.name),
    ]);
  }
}
