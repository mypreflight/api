import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RotationsRepository } from '../../infra/database/repository/rotations.repository';
import { RotationNotFoundError } from '../../model/error/rotation.error';
import { assertCanCancelRotation } from '../../model/policy/rotation.policy';

export class CancelRotationCommand {
  constructor(
    public readonly rotationId: string,
    public readonly actorId: string,
    public readonly reason: string | null,
  ) {}
}

@CommandHandler(CancelRotationCommand)
export class CancelRotationHandler implements ICommandHandler<CancelRotationCommand> {
  constructor(private readonly repository: RotationsRepository) {}

  async execute(command: CancelRotationCommand): Promise<void> {
    const rotation = await this.repository.findById(command.rotationId);
    if (!rotation) {
      throw new RotationNotFoundError();
    }

    assertCanCancelRotation(rotation.status);

    await this.repository.cancel(
      command.rotationId,
      command.actorId,
      command.reason,
    );
  }
}
