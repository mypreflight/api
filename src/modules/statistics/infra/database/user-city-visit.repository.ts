import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { CityRef } from '../../../airports/model/city.model';
import { CityLandings } from '../../model/statistics.model';

export type CityVisitSummary = {
  city: CityRef;
  country: string;
  visits: number;
  firstVisitAt: Date;
  lastVisitAt: Date;
};

@Injectable()
export class UserCityVisitRepository {
  constructor(private readonly prisma: PrismaService) {}

  async record(
    id: string,
    userId: string,
    cityId: string,
    flightId: string,
    airportId: string,
    visitedAt: Date,
  ): Promise<void> {
    await this.prisma.userCityVisit.createMany({
      data: [{ id, userId, cityId, flightId, airportId, visitedAt }],
      skipDuplicates: true,
    });
  }

  async countVisitsToCity(userId: string, cityId: string): Promise<number> {
    return this.prisma.userCityVisit.count({ where: { userId, cityId } });
  }

  async summarizeLandingsByCity(userId: string): Promise<CityLandings[]> {
    const visits = await this.prisma.userCityVisit.findMany({
      where: { userId },
      orderBy: [{ visitedAt: 'asc' }, { id: 'asc' }],
      select: {
        cityId: true,
        visitedAt: true,
        airport: {
          select: { id: true, icaoCode: true, name: true, timezone: true },
        },
        flight: { select: { id: true, flightNumber: true } },
      },
    });

    const landings = new Map<string, CityLandings>();

    for (const visit of visits) {
      const known = landings.get(visit.cityId);

      if (known) {
        known.visits += 1;
        continue;
      }

      landings.set(visit.cityId, {
        cityId: visit.cityId,
        visits: 1,
        firstLanding: {
          landedAt: visit.visitedAt,
          airport: visit.airport,
          flight: visit.flight,
        },
      });
    }

    return [...landings.values()];
  }

  async summarizeByCity(userId: string): Promise<CityVisitSummary[]> {
    const visits = await this.prisma.userCityVisit.findMany({
      where: { userId },
      orderBy: { visitedAt: 'asc' },
      select: {
        visitedAt: true,
        city: { select: { id: true, name: true, country: true } },
      },
    });

    const summaries = new Map<string, CityVisitSummary>();

    for (const visit of visits) {
      const summary = summaries.get(visit.city.id);

      if (!summary) {
        summaries.set(visit.city.id, {
          city: { id: visit.city.id, name: visit.city.name },
          country: visit.city.country,
          visits: 1,
          firstVisitAt: visit.visitedAt,
          lastVisitAt: visit.visitedAt,
        });
        continue;
      }

      summary.visits += 1;
      summary.lastVisitAt = visit.visitedAt;
    }

    return [...summaries.values()];
  }
}
