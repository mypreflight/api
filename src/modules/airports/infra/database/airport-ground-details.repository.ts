import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import {
  GroundDetail,
  StoredGroundDetail,
} from '../../model/ground-detail.model';
import {
  packGroundDetail,
  unpackGroundDetail,
} from '../../model/mapper/ground-detail.mapper';

@Injectable()
export class AirportGroundDetailsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Replaces the whole of what was imported for the airport before. */
  async replace(
    airportId: string,
    detail: GroundDetail,
    pulledAt: Date,
  ): Promise<void> {
    const data = { detail: packGroundDetail(detail), pulledAt };

    await this.prisma.airportGroundDetail.upsert({
      where: { airportId },
      create: { airportId, ...data },
      update: data,
    });
  }

  async findOneByAirportId(
    airportId: string,
  ): Promise<StoredGroundDetail | null> {
    const row = await this.prisma.airportGroundDetail.findUnique({
      where: { airportId },
      select: { detail: true, pulledAt: true },
    });

    if (row === null) {
      return null;
    }

    return { detail: unpackGroundDetail(row.detail), pulledAt: row.pulledAt };
  }
}
