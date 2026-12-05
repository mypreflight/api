import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { PassengerCounts } from '../../model/loadsheet.model';

export class RecordLoadsheetCabinSplitCommand {
  constructor(
    public readonly loadsheetId: string,
    public readonly passengersByCabin: PassengerCounts,
  ) {}
}

@CommandHandler(RecordLoadsheetCabinSplitCommand)
export class RecordLoadsheetCabinSplitHandler implements ICommandHandler<RecordLoadsheetCabinSplitCommand> {
  constructor(
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
  ) {}

  async execute(command: RecordLoadsheetCabinSplitCommand): Promise<void> {
    await this.loadsheetsRepository.recordCabinSplit(
      command.loadsheetId,
      command.passengersByCabin,
    );
  }
}
