import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AirportGroundCorrectionsRepository } from '../../../infra/database/airport-ground-corrections.repository';
import { GroundCorrectionNotFoundError } from '../../../model/error/ground-detail.error';

export class RemoveGroundCorrectionCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly correctionId: string,
  ) {
    super();
  }
}

@CommandHandler(RemoveGroundCorrectionCommand)
export class RemoveGroundCorrectionHandler implements ICommandHandler<RemoveGroundCorrectionCommand> {
  constructor(
    private readonly corrections: AirportGroundCorrectionsRepository,
  ) {}

  async execute(command: RemoveGroundCorrectionCommand): Promise<void> {
    const { airportId, correctionId } = command;

    if (!(await this.corrections.remove(airportId, correctionId))) {
      throw new GroundCorrectionNotFoundError();
    }
  }
}
