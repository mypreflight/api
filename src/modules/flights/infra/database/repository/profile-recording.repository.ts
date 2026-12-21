import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import { FlightProfileChunk } from 'prisma/client/client';
import {
  NewProfileChunk,
  ProfileChunk,
  ProfileSamples,
  ProfileTouchdown,
} from '../../../model/profile-recording.model';

@Injectable()
export class ProfileRecordingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async append(chunk: NewProfileChunk): Promise<boolean> {
    const { count } = await this.prisma.flightProfileChunk.createMany({
      data: [
        {
          flightId: chunk.flightId,
          startedAt: chunk.startedAt,
          transponderVersion: chunk.transponderVersion,
          simulator: chunk.simulator,
          sampleCount: chunk.samples.offsetMs.length,
          samples: chunk.samples,
          touchdowns: chunk.touchdowns,
        },
      ],
      skipDuplicates: true,
    });

    return count > 0;
  }

  async listForFlight(flightId: string): Promise<ProfileChunk[]> {
    const rows = await this.prisma.flightProfileChunk.findMany({
      where: { flightId },
      orderBy: { startedAt: 'asc' },
    });

    return rows.map(toProfileChunk);
  }
}

function toProfileChunk(row: FlightProfileChunk): ProfileChunk {
  return {
    flightId: row.flightId,
    startedAt: row.startedAt,
    receivedAt: row.receivedAt,
    transponderVersion: row.transponderVersion,
    simulator: row.simulator,
    samples: row.samples as ProfileSamples,
    touchdowns: row.touchdowns as ProfileTouchdown[],
  };
}
