import { Injectable } from '@nestjs/common';
import { Prisma } from 'prisma/client/client';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { FlightStatus } from '../../../flights/model/flight.model';
import {
  ICAO_CODE,
  NOTAMS_ONLY_FOR_FLIGHTS,
  NotamFeedProgress,
  NotamFeedStep,
} from '../../model/notam-feed.model';

const FINISHED_FLIGHT_STATUSES: FlightStatus[] = [
  FlightStatus.Closed,
  FlightStatus.Cancelled,
];

const USED_BY_OPEN_FLIGHT = {
  airportsOnFlights: {
    some: { flight: { status: { notIn: FINISHED_FLIGHT_STATUSES } } },
  },
} satisfies Prisma.AirportWhereInput;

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
   * The airports the daily loads and the changes cover, by ICAO code: every
   * hub, commercial airport and airport without a type yet, and a local or
   * business one while a flight not yet closed or cancelled uses it.
   */
  async listFollowedAirports(): Promise<Map<string, string>> {
    const airports = await this.prisma.airport.findMany({
      where: {
        OR: [
          { aerodromeType: null },
          { aerodromeType: { notIn: NOTAMS_ONLY_FOR_FLIGHTS } },
          USED_BY_OPEN_FLIGHT,
        ],
      },
      select: { id: true, icaoCode: true },
      orderBy: { icaoCode: 'asc' },
    });

    return new Map(
      airports
        .filter(({ icaoCode }) => ICAO_CODE.test(icaoCode))
        .map(({ id, icaoCode }) => [icaoCode, id]),
    );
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
        ...USED_BY_OPEN_FLIGHT,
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
