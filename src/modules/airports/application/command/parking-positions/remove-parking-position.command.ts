import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ParkingPositionsRepository } from '../../../infra/database/parking-positions.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { ParkingPositionNotFoundError } from '../../../model/error/parking-position.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { DataChangeOrigin } from '../../../model/airport-data-change.model';
import { removedRecord } from '../../../model/calculation/data-change.calculation';
import { ProposedResource } from '../../../model/osm-upgrade.model';

export class RemoveParkingPositionCommand {
  constructor(
    public readonly airportId: string,
    public readonly parkingPositionId: string,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(RemoveParkingPositionCommand)
export class RemoveParkingPositionHandler implements ICommandHandler<RemoveParkingPositionCommand> {
  constructor(
    private readonly parkingPositionsRepository: ParkingPositionsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RemoveParkingPositionCommand): Promise<void> {
    const { airportId, parkingPositionId, origin } = command;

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

    await this.parkingPositionsRepository.remove(parkingPositionId);
    await this.dataChanges.recordEdit(airportId, origin, [
      removedRecord(ProposedResource.ParkingPosition, current.name),
    ]);
  }
}
