import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RotationsRepository } from '../../infra/database/repository/rotations.repository';
import { Rotation } from '../../model/rotation.model';
import {
  RotationLegNotFoundError,
  RotationNotFoundError,
} from '../../model/error/rotation.error';
import {
  assertLegValid,
  assertCanMoveLegAirports,
  assertCanReshapeLeg,
  assertCanUpdateLeg,
  assertLegUnlocked,
} from '../../model/policy/rotation.policy';
import { LegShape } from '../../model/rotation.model';
import { UpdateLegRequest } from '../../infra/http/request/rotation.request';

export class UpdateLegCommand {
  constructor(
    public readonly rotationId: string,
    public readonly legId: string,
    public readonly data: UpdateLegRequest,
    public readonly actorId: string,
  ) {}
}

@CommandHandler(UpdateLegCommand)
export class UpdateLegHandler implements ICommandHandler<UpdateLegCommand> {
  constructor(private readonly repository: RotationsRepository) {}

  async execute(command: UpdateLegCommand): Promise<void> {
    const { rotationId, legId, data } = command;

    const rotation = await this.repository.findById(rotationId);
    if (!rotation) {
      throw new RotationNotFoundError();
    }

    const leg = rotation.legs.find((candidate) => candidate.id === legId);
    if (!leg) {
      throw new RotationLegNotFoundError();
    }

    assertCanUpdateLeg(rotation.status);
    assertLegUnlocked(leg.flight?.status ?? null);

    const changesAirports =
      (data.departureId !== undefined &&
        data.departureId !== leg.departure.id) ||
      (data.arrivalId !== undefined && data.arrivalId !== leg.arrival.id);

    if (changesAirports) {
      assertCanMoveLegAirports(rotation.status);
    }

    const merged: LegShape = {
      departureId: data.departureId ?? leg.departure.id,
      arrivalId: data.arrivalId ?? leg.arrival.id,
      offBlockTime: data.offBlockTime ?? leg.offBlockTime,
      onBlockTime: data.onBlockTime ?? leg.onBlockTime,
    };

    assertLegValid(merged);

    assertCanReshapeLeg(rotation.status, [
      ...this.otherLegs(rotation, legId),
      merged,
    ]);

    await this.repository.updateLeg(rotationId, legId, data, command.actorId);
  }

  private otherLegs(rotation: Rotation, legId: string): LegShape[] {
    return rotation.legs
      .filter((candidate) => candidate.id !== legId)
      .map(
        (candidate): LegShape => ({
          departureId: candidate.departure.id,
          arrivalId: candidate.arrival.id,
          offBlockTime: candidate.offBlockTime,
          onBlockTime: candidate.onBlockTime,
        }),
      );
  }
}
