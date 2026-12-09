import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import {
  FlightCancellation,
  FlightCancellationReason,
  FlightCanceller,
} from '../../../model/flight-cancellation.model';
import { FlightStatus } from '../../../model/flight.model';

export type StoredFlightCancellation = FlightCancellation & {
  captainId: string | null;
};

@Injectable()
export class CancellationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForFlight(
    flightId: string,
  ): Promise<StoredFlightCancellation | null> {
    const row = await this.prisma.flightCancellation.findUnique({
      where: { flightId },
      select: {
        reason: true,
        note: true,
        statusAtCancellation: true,
        cancelledBy: true,
        cancelledAt: true,
        replacementFlightId: true,
        flight: { select: { captainId: true } },
      },
    });

    if (!row) {
      return null;
    }

    return {
      reason: row.reason as FlightCancellationReason,
      note: row.note,
      statusAtCancellation: row.statusAtCancellation as FlightStatus,
      cancelledBy: row.cancelledBy as FlightCanceller,
      cancelledAt: row.cancelledAt,
      replacementFlightId: row.replacementFlightId,
      captainId: row.flight.captainId,
    };
  }
}
