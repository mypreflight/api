import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  FlightPlanRevisionWasAcceptedEvent,
  PlanAirportsWereCreatedEvent,
  PreliminaryLoadsheetWasUpdatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { FlightActor, FlightStatus } from '../../model/flight.model';
import {
  FlightChangeSource,
  FlightPlanFacts,
  FlightPlanRevisionStatus,
  FlightPlanUpdateContext,
  FlightPlanUpdateScope,
} from '../../model/flight-plan-revision.model';
import { FlightDoesNotExistError } from '../../model/error/flight.error';
import { FlightPlanRevisionNotPendingError } from '../../model/error/flight-plan-revision.error';
import {
  assertCanReviewFlightPlan,
  assertCanUpdateFlightPlan,
  assertFlightPlanFollowed,
} from '../../model/policy/flight-plan-revision.policy';
import {
  alternatesChanged,
  compareFlightPlans,
  PlanChanges,
} from '../../model/calculation/flight-plan-revision.calculation';
import {
  collectAirportNotams,
  collectAlternateCandidates,
} from '../../model/mapper/simbrief-plan.mapper';
import { readOfpMassUnit, toKilograms } from '../../model/mapper/ofp.mapper';
import { scopeForActor } from '../../model/mapper/flight-actor.mapper';
import { GetOperatorByIcaoCodeQuery } from '../../../operators/application/query/get-operator-by-icao-code.query';
import { GetRunwayByDesignatorQuery } from '../../../airports/application/query/runway/get-runway-by-designator.query';
import { ReplaceAirportNotamsCommand } from '../../../airports/application/command/notam/replace-airport-notams.command';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import {
  FlightPlanRevisionsRepository,
  PendingFlightPlanRevision,
} from '../../infra/database/repository/flight-plan-revisions.repository';
import {
  FlightPlanSnapshotWriter,
  ResolvedAlternateAirport,
} from '../../infra/service/flight-plan-snapshot.writer';
import {
  FlightPlanLoadsheetProposer,
  LoadsheetProposal,
} from '../../infra/service/flight-plan-loadsheet.proposer';

export class AcceptFlightPlanRevisionCommand {
  constructor(
    public readonly flightId: string,
    public readonly revisionId: string,
    public readonly reviewer: JwtUser,
  ) {}
}

const WEATHER_MONITORED: FlightStatus[] = [
  FlightStatus.CheckedIn,
  FlightStatus.BoardingStarted,
  FlightStatus.BoardingFinished,
];

type Preparation = {
  changes: PlanChanges;
  replacesAlternates: boolean;
  loadsheet: LoadsheetProposal | null;
  alternates: ResolvedAlternateAirport[];
  identity: Partial<{
    flightNumber: string;
    callsign: string;
    isEtops: boolean;
  }>;
  departureRunwayId: string | null;
  arrivalRunwayId: string | null;
};

@CommandHandler(AcceptFlightPlanRevisionCommand)
export class AcceptFlightPlanRevisionHandler implements ICommandHandler<AcceptFlightPlanRevisionCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
    private readonly revisions: FlightPlanRevisionsRepository,
    private readonly planSnapshots: FlightPlanSnapshotWriter,
    private readonly loadsheets: FlightPlanLoadsheetProposer,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: AcceptFlightPlanRevisionCommand): Promise<void> {
    const { flightId, revisionId, reviewer } = command;
    const context = await this.revisions.findContext(flightId);

    if (context === null) {
      throw new FlightDoesNotExistError();
    }

    const reviewerScope = scopeForActor(reviewer);
    assertCanReviewFlightPlan({
      isOperations: reviewerScope === FlightEventScope.Operations,
      isCaptain: context.captainId === reviewer.sub,
    });
    const scope = assertCanUpdateFlightPlan(context.status as FlightStatus);
    assertFlightPlanFollowed(context.baseline);

    const pending = await this.revisions.findPending(flightId);

    if (pending === null || pending.id !== revisionId) {
      throw new FlightPlanRevisionNotPendingError();
    }

    const preparation = await this.prepare(
      context,
      scope,
      context.baseline.facts,
      pending,
      reviewer,
    );

    const claimed = await this.revisions.claim(flightId, revisionId, {
      status: FlightPlanRevisionStatus.Accepted,
      deciderId: reviewer.sub,
      scope: reviewerScope,
    });

    if (!claimed) {
      throw new FlightPlanRevisionNotPendingError();
    }

    try {
      await this.apply(context, pending, preparation, reviewer, reviewerScope);
    } catch (error) {
      await this.revisions.reopen(revisionId);
      throw error;
    }
  }

  private async prepare(
    context: FlightPlanUpdateContext,
    scope: FlightPlanUpdateScope,
    before: FlightPlanFacts,
    pending: PendingFlightPlanRevision,
    reviewer: JwtUser,
  ): Promise<Preparation> {
    const after = pending.facts;
    const changes = compareFlightPlans(before, after);
    const loadsheet =
      scope === FlightPlanUpdateScope.Full
        ? await this.loadsheets.propose(
            context.flightId,
            context.captainId,
            pending.plan,
          )
        : null;

    if (loadsheet !== null) {
      const refusal = await this.loadsheets.refusalFor(
        reviewer.sub,
        context.captainId,
        loadsheet,
      );

      if (refusal !== null) {
        throw refusal;
      }
    }

    const identity: Preparation['identity'] = {};

    if (changes.flightNumber !== null) {
      const operator = await this.queryBus.execute(
        new GetOperatorByIcaoCodeQuery(after.airline),
      );
      identity.flightNumber = `${operator.iataCode}${after.flightNumber}`;
      identity.callsign = `${operator.icaoCode}${after.flightNumber}`;
    }

    if (changes.etops !== null) {
      identity.isEtops = after.isEtops;
    }

    return {
      changes,
      replacesAlternates: alternatesChanged(before, after),
      loadsheet:
        loadsheet !== null && this.loadsheets.changes(loadsheet)
          ? loadsheet
          : null,
      alternates: await this.planSnapshots.resolveAlternateAirports(
        collectAlternateCandidates(pending.plan),
      ),
      identity,
      departureRunwayId: await this.changedRunway(
        context.departureAirportId,
        changes.departureRunway?.after ?? null,
      ),
      arrivalRunwayId: await this.changedRunway(
        context.destinationAirportId,
        changes.arrivalRunway?.after ?? null,
      ),
    };
  }

  private async apply(
    context: FlightPlanUpdateContext,
    pending: PendingFlightPlanRevision,
    preparation: Preparation,
    reviewer: JwtUser,
    reviewerScope: FlightEventScope,
  ): Promise<void> {
    const { flightId } = context;
    const { plan, facts } = pending;
    const { changes } = preparation;
    const detail = {
      source: FlightChangeSource.Simbrief as const,
      release: pending.release,
    };
    const simbrief: FlightActor = {
      id: null,
      scope: FlightEventScope.System,
      detail,
    };

    const flight = await this.flightsRepository.load(flightId);

    if (changes.estimatedTimes !== null) {
      flight.reviseEstimates(simbrief, {
        offBlockTime: new Date(facts.estimated.offBlockTime),
        takeoffTime: new Date(facts.estimated.takeoffTime),
        arrivalTime: new Date(facts.estimated.arrivalTime),
        onBlockTime: new Date(facts.estimated.onBlockTime),
      });
    }

    if (changes.atcCallsign !== null) {
      flight.changeAtcCallsign(simbrief, facts.atcCallsign);
    }

    if (preparation.departureRunwayId !== null) {
      flight.changeDepartureRunway(simbrief, preparation.departureRunwayId);
    }

    if (preparation.arrivalRunwayId !== null) {
      flight.changeArrivalRunway(simbrief, preparation.arrivalRunwayId);
    }

    await this.flightsRepository.save(flight);

    if (Object.keys(preparation.identity).length > 0) {
      await this.flightsRepository.updatePlanIdentity(
        flightId,
        preparation.identity,
      );
    }

    const replaced = preparation.replacesAlternates
      ? await this.flightsRepository.replaceAlternateAirports(
          flightId,
          preparation.alternates.map(({ airportId, type }) => ({
            airportId,
            type,
          })),
        )
      : { added: [], removed: [] };

    await this.planSnapshots.write(
      flightId,
      plan,
      this.planSnapshots.airportIdResolver(preparation.alternates),
      pending.routeMapData,
    );
    await this.flightsRepository.updateSimbriefData(
      flightId,
      {
        ofpContent: plan.text.plan_html,
        ofpDocumentUrl: plan.files.directory + plan.files.pdf.link,
        runwayAnalysis: plan.text.tlr_section,
      },
      Number(plan.params.request_id),
      plan.params.sequence_id,
      Number(plan.general.gc_distance),
      toKilograms(Number(plan.general.total_burn), readOfpMassUnit(plan)),
    );
    await this.commandBus.execute(
      new ReplaceAirportNotamsCommand(collectAirportNotams(plan)),
    );

    if (preparation.loadsheet !== null) {
      await this.loadsheetsRepository.issueRevision(
        flightId,
        preparation.loadsheet.proposed,
        reviewer.sub,
        pending.id,
      );
    }

    await this.revisions.forgetPlan(pending.id);
    await this.domainEvents.emitRecordedAsync(flight);

    if (preparation.loadsheet !== null) {
      await this.domainEvents.emitAsync(
        new PreliminaryLoadsheetWasUpdatedEvent({
          flightId,
          scope: FlightEventScope.System,
          actorId: null,
          payload: detail,
        }),
      );
    }

    const monitorsWeather = WEATHER_MONITORED.includes(
      context.status as FlightStatus,
    );

    await this.domainEvents.emitAsync(
      new FlightPlanRevisionWasAcceptedEvent({
        flightId,
        scope: reviewerScope,
        actorId: reviewer.sub,
        payload: { ...detail, revisionId: pending.id },
        weatherAirports: monitorsWeather
          ? { start: replaced.added, stop: replaced.removed }
          : { start: [], stop: [] },
      }),
    );

    const createdAirportIds = [
      ...new Set(
        preparation.alternates
          .filter((airport) => airport.created)
          .map((airport) => airport.airportId),
      ),
    ];

    if (createdAirportIds.length > 0) {
      this.domainEvents.emit(
        new PlanAirportsWereCreatedEvent({
          flightId,
          scope: FlightEventScope.System,
          actorId: null,
          airportIds: createdAirportIds,
          departureRunway: null,
          arrivalRunway: null,
        }),
      );
    }
  }

  private async changedRunway(
    airportId: string | null,
    designator: string | null,
  ): Promise<string | null> {
    if (airportId === null || designator === null) {
      return null;
    }

    return this.queryBus.execute(
      new GetRunwayByDesignatorQuery(airportId, designator),
    );
  }
}
