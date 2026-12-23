import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateParkingPositionRequest } from '../../../infra/http/request/parking-position.dto';
import { ParkingPositionsRepository } from '../../../infra/database/parking-positions.repository';
import { TerminalsRepository } from '../../../infra/database/terminals.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { TerminalNotFoundError } from '../../../model/error/terminal.error';
import { ParkingPositionNotFoundError } from '../../../model/error/parking-position.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { updatedRecords } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class UpdateParkingPositionCommand {
  constructor(
    public readonly airportId: string,
    public readonly parkingPositionId: string,
    public readonly data: UpdateParkingPositionRequest,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(UpdateParkingPositionCommand)
export class UpdateParkingPositionHandler implements ICommandHandler<UpdateParkingPositionCommand> {
  constructor(
    private readonly parkingPositionsRepository: ParkingPositionsRepository,
    private readonly terminalsRepository: TerminalsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: UpdateParkingPositionCommand): Promise<void> {
    const { airportId, parkingPositionId, data, origin } = command;

    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    const current = await this.parkingPositionsRepository.findOneBy({
      id: parkingPositionId,
      airportId,
    });

    if (!current) {
      throw new ParkingPositionNotFoundError();
    }

    if (
      data.terminalId !== undefined &&
      !(await this.terminalsRepository.exists(airportId, data.terminalId))
    ) {
      throw new TerminalNotFoundError();
    }

    await this.parkingPositionsRepository.update(parkingPositionId, data);
    await this.dataChanges.recordEdit(
      airportId,
      origin,
      updatedRecords(
        ProposedResource.ParkingPosition,
        current.name,
        current,
        data,
      ),
    );
  }
}
