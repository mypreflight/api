import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import { MapsAuthorizationRecord } from '../../../model/maps-authorization.model';

export type NewMapsAuthorization = {
  codeHash: string;
  codeChallenge: string;
  userId: string;
  expiresAt: Date;
};

@Injectable()
export class MapsAuthorizationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(authorization: NewMapsAuthorization): Promise<void> {
    await this.prisma.mapsAuthorization.create({
      data: {
        code: authorization.codeHash,
        codeChallenge: authorization.codeChallenge,
        userId: authorization.userId,
        createdAt: new Date(),
        expiresAt: authorization.expiresAt,
      },
    });
  }

  async findLiveByCodeHash(
    codeHash: string,
  ): Promise<MapsAuthorizationRecord | null> {
    return this.prisma.mapsAuthorization.findFirst({
      where: { code: codeHash, expiresAt: { gt: new Date() } },
      select: { id: true, codeChallenge: true, userId: true },
    });
  }

  async remove(id: string): Promise<number> {
    const { count } = await this.prisma.mapsAuthorization.deleteMany({
      where: { id },
    });

    return count;
  }

  async removeExpired(): Promise<void> {
    await this.prisma.mapsAuthorization.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });
  }
}
