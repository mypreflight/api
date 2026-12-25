import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { FlightStatus } from '../../../flights/model/flight.model';
import {
  ICAO_CODE,
  NotamFeedProgress,
  NotamFeedStep,
} from '../../model/notam-feed.model';

const FINISHED_FLIGHT_STATUSES: FlightStatus[] = [
  FlightStatus.Closed,
  FlightStatus.Cancelled,
];

@Injectable()
export class NotamFeedRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listProgress(): Promise<NotamFeedProgress[]> {
    const rows = await this.prisma.notamFeedProgress.findMany();

    return rows.map((row) => ({ ...row, step: row.step as NotamFeedStep }));
  }

  async recordAttempt(step: NotamFeedStep, attemptedAt: Date): Promise<void> {
    await this.prisma.notamFeedProgress.upsert({
      where: { step },
      create: { step, attemptedAt },
      update: { attemptedAt },
    });
  }

  async recordLoad(
    step: NotamFeedStep,
    completedAt: Date,
    replayFrom: Date,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.notamFeedProgress.update({
        where: { step },
        data: { completedAt },
      }),
      this.prisma.notamFeedProgress.updateMany({
        where: { step: NotamFeedStep.Changes, readUpTo: { gt: replayFrom } },
        data: { readUpTo: replayFrom },
      }),
    ]);
  }

  async recordChanges(
    completedAt: Date,
    readUpTo: Date,
    hasMissed: boolean,
  ): Promise<void> {
    await this.prisma.notamFeedProgress.update({
      where: { step: NotamFeedStep.Changes },
      data: {
        completedAt,
        readUpTo,
        ...(hasMissed ? { missedAt: completedAt } : {}),
      },
    });
  }

  /**
   * The airport to load by itself: one without NOTAMs from the FAA that a
   * flight still needs, tried longest ago. The others wait for the daily load,
   * so that adding many airports at once doesn't hold it up for days.
   */
  async findWaitingAirport(triedBefore: Date): Promise<string | null> {
    const airports = await this.prisma.airport.findMany({
      where: {
        notamsLoadedAt: null,
        airportsOnFlights: {
          some: { flight: { status: { notIn: FINISHED_FLIGHT_STATUSES } } },
        },
        OR: [
          { notamsAttemptedAt: null },
          { notamsAttemptedAt: { lt: triedBefore } },
        ],
      },
      orderBy: [
        { notamsAttemptedAt: { sort: 'asc', nulls: 'first' } },
        { icaoCode: 'asc' },
      ],
      select: { id: true, icaoCode: true },
    });

    return (
      airports.find(({ icaoCode }) => ICAO_CODE.test(icaoCode))?.id ?? null
    );
  }

  async recordAirportAttempt(
    airportId: string,
    attemptedAt: Date,
  ): Promise<void> {
    await this.prisma.airport.update({
      where: { id: airportId },
      data: { notamsAttemptedAt: attemptedAt },
    });
  }
}
