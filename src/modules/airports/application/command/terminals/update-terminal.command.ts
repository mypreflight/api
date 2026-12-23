import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTerminalRequest } from '../../../infra/http/request/terminal.dto';
import { TerminalsRepository } from '../../../infra/database/terminals.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { TerminalNotFoundError } from '../../../model/error/terminal.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { updatedRecords } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class UpdateTerminalCommand {
  constructor(
    public readonly airportId: string,
    public readonly terminalId: string,
    public readonly data: UpdateTerminalRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(UpdateTerminalCommand)
export class UpdateTerminalHandler implements ICommandHandler<UpdateTerminalCommand> {
  constructor(
    private readonly terminalsRepository: TerminalsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: UpdateTerminalCommand): Promise<void> {
    const { airportId, terminalId, data, origin } = command;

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

    await this.terminalsRepository.update(terminalId, data);
    await this.dataChanges.recordEdit(
      airportId,
      origin,
      updatedRecords(
        ProposedResource.Terminal,
        current.shortName,
        current,
        data,
      ),
    );
  }
}
