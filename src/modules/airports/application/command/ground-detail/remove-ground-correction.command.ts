import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AirportGroundCorrectionsRepository } from '../../../infra/database/airport-ground-corrections.repository';
import { GroundCorrectionNotFoundError } from '../../../model/error/ground-detail.error';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { AirportGroundDetailsRepository } from '../../../infra/database/airport-ground-details.repository';
import { correctedElement } from '../../../model/calculation/data-change.calculation';
import { elementName } from '../../../model/calculation/ground-lines.calculation';
import { editedBy } from '../../../model/mapper/data-change-origin.mapper';

export class RemoveGroundCorrectionCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly correctionId: string,
    public readonly removedById: string,
  ) {
    super();
  }
}

@CommandHandler(RemoveGroundCorrectionCommand)
export class RemoveGroundCorrectionHandler implements ICommandHandler<RemoveGroundCorrectionCommand> {
  constructor(
    private readonly corrections: AirportGroundCorrectionsRepository,
    private readonly groundDetails: AirportGroundDetailsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RemoveGroundCorrectionCommand): Promise<void> {
    const { airportId, correctionId, removedById } = command;

    const removed = await this.corrections.remove(airportId, correctionId);

    if (removed === null) {
      throw new GroundCorrectionNotFoundError();
    }

    const { section, elementId } = removed;
    const stored = await this.groundDetails.findById(airportId);
    const name = stored && elementName(stored.detail, section, elementId);

    await this.dataChanges.recordEdit(airportId, editedBy(removedById), [
      correctedElement(section, name),
    ]);
  }
}
