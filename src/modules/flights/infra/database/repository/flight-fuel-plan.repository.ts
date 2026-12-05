import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import {
  FuelImpactKind as FuelImpactKindRecord,
  Prisma,
} from 'prisma/client/client';
import {
  FuelImpactKind,
  FuelPlan,
  StepClimb,
} from '../../../model/fuel-plan.model';

@Injectable()
export class FlightFuelPlanRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(flightId: string): Promise<FuelPlan | null> {
    const plan = await this.prisma.flightFuelPlan.findUnique({
      where: { flightId },
      include: {
        alternates: { orderBy: { ordinal: 'asc' } },
        impacts: { orderBy: { kind: 'asc' } },
      },
    });

    if (!plan) {
      return null;
    }

    return {
      costIndex: plan.costIndex,
      initialAltitude: plan.initialAltitude,
      stepClimbs: plan.stepClimbs as unknown as StepClimb[],
      averageWindComponent: plan.averageWindComponent,
      routeDistanceNm: plan.routeDistanceNm,
      airDistanceNm: plan.airDistanceNm,
      alternates: plan.alternates.map((leg) => ({
        airportId: leg.airportId,
        ordinal: leg.ordinal,
        distanceNm: leg.distanceNm,
        airDistanceNm: leg.airDistanceNm,
        cruiseAltitude: leg.cruiseAltitude,
        timeSeconds: leg.timeSeconds,
        burnKg: leg.burnKg,
        averageWindComponent: leg.averageWindComponent,
      })),
      impacts: plan.impacts.map((impact) => ({
        kind: impact.kind as FuelImpactKind,
        timeSeconds: impact.timeSeconds,
        timeDifferenceSeconds: impact.timeDifferenceSeconds,
        tripBurnKg: impact.tripBurnKg,
        burnDifferenceKg: impact.burnDifferenceKg,
        rampFuelKg: impact.rampFuelKg,
        initialAltitude: impact.initialAltitude,
        costIndex: impact.costIndex,
      })),
    };
  }

  async replace(flightId: string, plan: FuelPlan | null): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.flightFuelPlan.deleteMany({ where: { flightId } });

      if (plan === null) {
        return;
      }

      await tx.flightFuelPlan.create({
        data: {
          flightId,
          costIndex: plan.costIndex,
          initialAltitude: plan.initialAltitude,
          stepClimbs: plan.stepClimbs as unknown as Prisma.InputJsonValue,
          averageWindComponent: plan.averageWindComponent,
          routeDistanceNm: plan.routeDistanceNm,
          airDistanceNm: plan.airDistanceNm,
          alternates: { createMany: { data: plan.alternates } },
          impacts: {
            createMany: {
              data: plan.impacts.map((impact) => ({
                ...impact,
                kind: impact.kind as FuelImpactKindRecord,
              })),
            },
          },
        },
      });
    });
  }
}
