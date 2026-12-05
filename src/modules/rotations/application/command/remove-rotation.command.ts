import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RotationsRepository } from '../../infra/database/repository/rotations.repository';
import { RotationNotFoundError } from '../../model/error/rotation.error';
import { assertCanRemoveRotation } from '../../model/policy/rotation.policy';

export class RemoveRotationCommand {
  constructor(public readonly rotationId: string) {}
}

@CommandHandler(RemoveRotationCommand)
export class RemoveRotationHandler implements ICommandHandler<RemoveRotationCommand> {
  constructor(private readonly repository: RotationsRepository) {}

  async execute(command: RemoveRotationCommand): Promise<void> {
    const rotation = await this.repository.findById(command.rotationId);
    if (!rotation) {
      throw new RotationNotFoundError();
    }

    assertCanRemoveRotation(rotation.status);

    await this.repository.delete(command.rotationId);
  }
}
