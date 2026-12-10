import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ChangeRequestsRepository } from '../../infra/database/change-requests.repository';
import { ChangeRequestTargets } from '../target/change-request-targets';
import {
  changesAnything,
  diffChangeRequest,
  pick,
} from '../../model/calculation/change-request-diff.calculation';
import {
  ChangeRequestChanges,
  ChangeRequestResource,
  ChangeRequestSource,
} from '../../model/change-request.model';
import { gsxMayPropose } from '../../model/policy/change-request.policy';

export class ProposeChangeFromGsxCommand<
  R extends ChangeRequestResource = ChangeRequestResource,
> extends Command<string | null> {
  constructor(
    public readonly resource: R,
    public readonly targetId: string,
    public readonly changes: ChangeRequestChanges<R>,
  ) {
    super();
  }
}

@CommandHandler(ProposeChangeFromGsxCommand)
export class ProposeChangeFromGsxHandler implements ICommandHandler<
  ProposeChangeFromGsxCommand,
  string | null
> {
  constructor(
    private readonly repository: ChangeRequestsRepository,
    private readonly targets: ChangeRequestTargets,
  ) {}

  async execute(command: ProposeChangeFromGsxCommand): Promise<string | null> {
    return this.propose(command);
  }

  private async propose<R extends ChangeRequestResource>(
    command: ProposeChangeFromGsxCommand<R>,
  ): Promise<string | null> {
    const { resource, targetId } = command;
    const target = this.targets.for(resource);
    const changes = pick(command.changes, target.fields);

    await target.validate(targetId, changes);

    const current = await target.read(targetId);
    const earlier = await this.repository.listChangesBySource(
      ChangeRequestSource.gsx,
      resource,
      targetId,
    );
    const fresh = target.fields.filter(
      (field) =>
        changes[field] !== undefined &&
        gsxMayPropose(field, earlier) &&
        changesAnything(diffChangeRequest([field], current, changes)),
    );

    if (fresh.length === 0) {
      return null;
    }

    return this.repository.create({
      resource,
      targetId,
      changes: pick(changes, fresh),
      source: ChangeRequestSource.gsx,
      requestedById: null,
    });
  }
}
