import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RotationsRepository } from '../../infra/database/repository/rotations.repository';
import {
  FlightNotAttachableError,
  RotationLegNotFoundError,
  RotationNotFoundError,
} from '../../model/error/rotation.error';
import {
  assertCanChangeLegFlight,
  assertLegUnlocked,
} from '../../model/policy/rotation.policy';

export class DetachFlightFromLegCommand {
  constructor(
    public readonly rotationId: string,
    public readonly legId: string,
    public readonly actorId: string,
  ) {}
}

@CommandHandler(DetachFlightFromLegCommand)
export class DetachFlightFromLegHandler implements ICommandHandler<DetachFlightFromLegCommand> {
  constructor(private readonly repository: RotationsRepository) {}

  async execute(command: DetachFlightFromLegCommand): Promise<void> {
    const { rotationId, legId } = command;

    const rotation = await this.repository.findById(rotationId);
    if (!rotation) {
      throw new RotationNotFoundError();
    }

    assertCanChangeLegFlight(rotation.status);

    const leg = rotation.legs.find((candidate) => candidate.id === legId);
    if (!leg) {
      throw new RotationLegNotFoundError();
    }

    if (!leg.flight) {
      throw new FlightNotAttachableError('Leg has no attached flight.');
    }

    assertLegUnlocked(leg.flight.status);

    await this.repository.setLegFlight(
      rotationId,
      legId,
      null,
      command.actorId,
    );
  }
}
