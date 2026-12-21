import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { ProfileRecordingRepository } from '../../infra/database/repository/profile-recording.repository';
import { ProfileChunkResponse } from '../../model/profile-recording.model';
import { assertCanReadProfileRecording } from '../../model/policy/profile-recording.policy';
import { toProfileChunkResponse } from '../../model/mapper/profile-recording.mapper';

export class GetProfileRecordingQuery extends Query<ProfileChunkResponse[]> {
  constructor(
    public readonly flightId: string,
    public readonly readerId: string,
  ) {
    super();
  }
}

@QueryHandler(GetProfileRecordingQuery)
export class GetProfileRecordingHandler implements IQueryHandler<GetProfileRecordingQuery> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly profileRecording: ProfileRecordingRepository,
  ) {}

  async execute(
    query: GetProfileRecordingQuery,
  ): Promise<ProfileChunkResponse[]> {
    const { flightId, readerId } = query;
    const captainId = await this.flightsRepository.getCaptainId(flightId);

    assertCanReadProfileRecording(captainId === readerId);

    const chunks = await this.profileRecording.listForFlight(flightId);

    return chunks.map(toProfileChunkResponse);
  }
}
