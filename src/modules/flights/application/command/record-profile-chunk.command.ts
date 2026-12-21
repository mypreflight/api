import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { ProfileRecordingRepository } from '../../infra/database/repository/profile-recording.repository';
import { NewProfileChunk } from '../../model/profile-recording.model';
import { assertCanReportProfileRecording } from '../../model/policy/profile-recording.policy';

export class RecordProfileChunkCommand {
  constructor(
    public readonly reporterId: string,
    public readonly chunk: NewProfileChunk,
  ) {}
}

@CommandHandler(RecordProfileChunkCommand)
export class RecordProfileChunkHandler implements ICommandHandler<RecordProfileChunkCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly profileRecording: ProfileRecordingRepository,
  ) {}

  async execute(command: RecordProfileChunkCommand): Promise<void> {
    const { reporterId, chunk } = command;
    const flight = await this.flightsRepository.load(chunk.flightId);

    assertCanReportProfileRecording(
      flight.status,
      flight.captainId === reporterId,
    );

    await this.profileRecording.append(chunk);
  }
}
