import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { TerminalsRepository } from '../../../infra/database/terminals.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { TerminalNotFoundError } from '../../../model/error/terminal.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { removedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class RemoveTerminalCommand {
  constructor(
    public readonly airportId: string,
    public readonly terminalId: string,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(RemoveTerminalCommand)
export class RemoveTerminalHandler implements ICommandHandler<RemoveTerminalCommand> {
  constructor(
    private readonly terminalsRepository: TerminalsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RemoveTerminalCommand): Promise<void> {
    const { airportId, terminalId, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    const current = await this.terminalsRepository.findOneBy({
      id: terminalId,
      airportId,
    });

    if (!current) {
      throw new TerminalNotFoundError();
    }

    await this.terminalsRepository.remove(terminalId);
    await this.dataChanges.recordEdit(airportId, origin, [
      removedRecord(ProposedResource.Terminal, current.shortName),
    ]);
  }
}
