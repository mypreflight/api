import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { GetFlightSeatCapacityQuery } from '../../../manifest/application/query/get-flight-seat-capacity.query';
import { GetUserSimbriefSettingsQuery } from '../../../users/application/query/get-user-simbrief-settings.query';
import { FlightLoadsheetsRepository } from '../database/repository/flight-loadsheets.repository';
import { FlightLoadsheet, Loadsheet } from '../../model/loadsheet.model';
import { mapPlannedLoadsheet } from '../../model/mapper/simbrief-plan.mapper';
import {
  describeLoadsheetChange,
  loadsheetsMatch,
  proposeLoadsheet,
} from '../../model/calculation/flight-plan-revision.calculation';
import { LoadsheetChange } from '../../model/flight-plan-revision.model';
import { aboveSeatsRefusal } from '../../model/policy/flight-plan-revision.policy';

export type LoadsheetProposal = {
  current: FlightLoadsheet | null;
  proposed: Loadsheet;
  plannedPassengers: number;
  seats: number | null;
  replacesOperationsRevision: boolean;
};

@Injectable()
export class FlightPlanLoadsheetProposer {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
  ) {}

  async propose(
    flightId: string,
    captainId: string | null,
    plan: OperationalFlightPlan,
  ): Promise<LoadsheetProposal> {
    const [current, origin, capacity] = await Promise.all([
      this.loadsheetsRepository.findLatest(flightId),
      this.loadsheetsRepository.findLatestOrigin(flightId),
      this.queryBus.execute(new GetFlightSeatCapacityQuery(flightId)),
    ]);
    const planned = mapPlannedLoadsheet(plan);
    const seats = capacity?.totalSeats ?? null;

    return {
      current,
      proposed: proposeLoadsheet(planned, current, seats),
      plannedPassengers: planned.passengers,
      seats,
      replacesOperationsRevision:
        origin !== null &&
        !origin.fromFlightPlan &&
        origin.issuedById !== captainId,
    };
  }

  changes(proposal: LoadsheetProposal): boolean {
    return (
      proposal.current === null ||
      !loadsheetsMatch(proposal.current, proposal.proposed)
    );
  }

  describe(
    proposal: LoadsheetProposal,
    applies: boolean,
  ): LoadsheetChange | null {
    return describeLoadsheetChange({ ...proposal, applies });
  }

  async refusalFor(
    reviewerId: string,
    captainId: string | null,
    proposal: LoadsheetProposal,
  ): Promise<Error | null> {
    if (reviewerId !== captainId) {
      return null;
    }

    const settings = await this.queryBus.execute(
      new GetUserSimbriefSettingsQuery(reviewerId),
    );

    return aboveSeatsRefusal({
      passengers: proposal.plannedPassengers,
      seats: proposal.seats,
      refusedAboveSeats: settings.refusePlansAboveSeatCapacity,
    });
  }
}
