import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTerminalRequest } from '../../../infra/http/request/terminal.dto';
import { TerminalsRepository } from '../../../infra/database/terminals.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { addedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class CreateTerminalCommand {
  constructor(
    public readonly airportId: string,
    public readonly terminalId: string,
    public readonly data: CreateTerminalRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(CreateTerminalCommand)
export class CreateTerminalHandler implements ICommandHandler<CreateTerminalCommand> {
  constructor(
    private readonly terminalsRepository: TerminalsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: CreateTerminalCommand): Promise<void> {
    const { airportId, terminalId, data, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    await this.terminalsRepository.create(airportId, terminalId, data);
    await this.dataChanges.recordEdit(airportId, origin, [
      addedRecord(ProposedResource.Terminal, data.shortName),
    ]);
  }
}
