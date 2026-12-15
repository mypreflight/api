import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import { FlightWithIdDoesNotExistError } from '../../../model/error/flight.error';
import {
  FlightEventType,
  FlightLifecycleEvent,
  TurnaroundService,
  TurnaroundServiceEventPayload,
  TurnaroundServiceState,
} from '../../../../../core/domain/events/dto/flight.events';
import { FlightEventScope, Prisma } from 'prisma/client/client';

const flightEventWithActor = {
  id: true,
  scope: true,
  type: true,
  payload: true,
  actor: {
    select: {
      id: true,
      name: true,
    },
  },
  createdAt: true,
} as const;

type FlightEventWithActor = Prisma.FlightEventGetPayload<{
  select: typeof flightEventWithActor;
}>;

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForFlight(flightId: string): Promise<FlightEventWithActor[]> {
    if (!(await this.flightExists(flightId))) {
      throw new FlightWithIdDoesNotExistError();
    }

    return this.prisma.flightEvent.findMany({
      select: flightEventWithActor,
      where: {
        flightId,
        OR: [
          {
            scope: { in: [FlightEventScope.user, FlightEventScope.operations] },
          },
          {
            scope: FlightEventScope.system,
            payload: { path: ['source'], equals: 'simbrief' },
          },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findLatestTurnaroundServiceState(
    flightId: string,
    service: TurnaroundService,
  ): Promise<TurnaroundServiceState | null> {
    const latest = await this.prisma.flightEvent.findFirst({
      select: { payload: true },
      where: {
        flightId,
        type: FlightEventType.TurnaroundServiceWasChanged,
        payload: { path: ['service'], equals: service },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (latest === null) {
      return null;
    }

    return (latest.payload as TurnaroundServiceEventPayload['payload']).state;
  }

  async create(event: FlightLifecycleEvent): Promise<FlightEventWithActor> {
    return this.prisma.flightEvent.create({
      select: flightEventWithActor,
      data: {
        flightId: event.payload.flightId,
        scope: event.payload.scope,
        type: event.type,
        payload: event.payload.payload,
        actorId: event.payload.actorId,
      },
    });
  }

  private async flightExists(flightId: string): Promise<boolean> {
    const count = await this.prisma.flight.count({
      where: { id: flightId },
    });
    return count !== 0;
  }
}
