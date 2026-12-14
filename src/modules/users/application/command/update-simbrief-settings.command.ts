import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateSimbriefSettingsDto } from '../../infra/http/request/update-simbrief-settings.dto';
import { UsersRepository } from '../../infra/database/repository/users.repository';

export class UpdateSimbriefSettingsCommand {
  constructor(
    public readonly userId: string,
    public readonly data: UpdateSimbriefSettingsDto,
  ) {}
}

@CommandHandler(UpdateSimbriefSettingsCommand)
export class UpdateSimbriefSettingsHandler implements ICommandHandler<UpdateSimbriefSettingsCommand> {
  constructor(private readonly repository: UsersRepository) {}

  async execute(command: UpdateSimbriefSettingsCommand): Promise<void> {
    await this.repository.updateSimbriefSettings(command.userId, command.data);
  }
}
