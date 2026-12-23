import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AirportGroundCorrectionsRepository } from '../../../infra/database/airport-ground-corrections.repository';
import { AirportGroundDetailsRepository } from '../../../infra/database/airport-ground-details.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { importedLines } from '../../../model/calculation/ground-lines.calculation';
import {
  GroundDetailNotFoundError,
  GroundElementNotFoundError,
} from '../../../model/error/ground-detail.error';
import {
  GroundPosition,
  GroundSection,
} from '../../../model/ground-detail.model';
import { toGroundLines } from '../../../model/mapper/ground-detail.mapper';
import { assertFitsElement } from '../../../model/policy/ground-correction.policy';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { correctedElement } from '../../../model/calculation/data-change.calculation';
import { elementName } from '../../../model/calculation/ground-lines.calculation';
import { editedBy } from '../../../model/mapper/data-change-origin.mapper';

export class CorrectGroundElementCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly section: GroundSection,
    public readonly elementId: string,
    public readonly lines: GroundPosition[][],
    public readonly correctedById: string,
  ) {
    super();
  }
}

@CommandHandler(CorrectGroundElementCommand)
export class CorrectGroundElementHandler implements ICommandHandler<CorrectGroundElementCommand> {
  constructor(
    private readonly airports: AirportsRepository,
    private readonly groundDetails: AirportGroundDetailsRepository,
    private readonly corrections: AirportGroundCorrectionsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: CorrectGroundElementCommand): Promise<void> {
    const { airportId, section, elementId, lines, correctedById } = command;

    await this.airports.findById(airportId);
    const stored = await this.groundDetails.findById(airportId);

    if (stored === null) {
      throw new GroundDetailNotFoundError();
    }

    const imported = importedLines(stored.detail, section, elementId);

    if (imported === null) {
      throw new GroundElementNotFoundError(elementId);
    }

    assertFitsElement(lines, imported);

    await this.corrections.save(
      airportId,
      section,
      elementId,
      toGroundLines(lines),
      imported,
      correctedById,
    );
    await this.dataChanges.recordEdit(airportId, editedBy(correctedById), [
      correctedElement(section, elementName(stored.detail, section, elementId)),
    ]);
  }
}
