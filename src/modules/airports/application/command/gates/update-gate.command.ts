import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateGateRequest } from '../../../infra/http/request/gate.dto';
import { GatesRepository } from '../../../infra/database/gates.repository';
import { TerminalsRepository } from '../../../infra/database/terminals.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { ParkingPositionsRepository } from '../../../infra/database/parking-positions.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { TerminalNotFoundError } from '../../../model/error/terminal.error';
import { GateNotFoundError } from '../../../model/error/gate.error';
import { ParkingPositionNotFoundError } from '../../../model/error/parking-position.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { updatedRecords } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class UpdateGateCommand {
  constructor(
    public readonly airportId: string,
    public readonly gateId: string,
    public readonly data: UpdateGateRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(UpdateGateCommand)
export class UpdateGateHandler implements ICommandHandler<UpdateGateCommand> {
  constructor(
    private readonly gatesRepository: GatesRepository,
    private readonly terminalsRepository: TerminalsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly parkingPositionsRepository: ParkingPositionsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: UpdateGateCommand): Promise<void> {
    const { airportId, gateId, data, origin } = command;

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

    if (
      data.terminalId !== undefined &&
      !(await this.terminalsRepository.exists(airportId, data.terminalId))
    ) {
      throw new TerminalNotFoundError();
    }

    if (
      data.parkingPositionId != null &&
      !(await this.parkingPositionsRepository.exists(
        airportId,
        data.parkingPositionId,
      ))
    ) {
      throw new ParkingPositionNotFoundError();
    }

    await this.gatesRepository.update(gateId, data);
    await this.dataChanges.recordEdit(
      airportId,
      origin,
      updatedRecords(ProposedResource.Gate, current.name, current, data),
    );
  }
}
