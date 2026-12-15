import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AcceptFlightPlanRevisionCommand,
  AcceptFlightPlanRevisionHandler,
} from './accept-flight-plan-revision.command';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import {
  FlightPlanRevisionWasAcceptedEvent,
  PreliminaryLoadsheetWasUpdatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { FlightStatus } from '../../model/flight.model';
import {
  FlightPlanRevisionStatus,
  FlightPlanUpdateContext,
} from '../../model/flight-plan-revision.model';
import {
  mapPlanFacts,
  mapPlannedLoadsheet,
} from '../../model/mapper/simbrief-plan.mapper';
import { flightIn } from '../../model/aggregate/flight.fixture';
import { FlightPlanRevisionNotPendingError } from '../../model/error/flight-plan-revision.error';
import { SimbriefPlanAboveSeatCapacityRefusedError } from '../../model/error/flight.error';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { UserRole } from '../../../users/model/user-role.model';
import { LoadsheetProposal } from '../../infra/service/flight-plan-loadsheet.proposer';

const FLIGHT_ID = '7105891a-8008-4b47-b473-c81c97615ad7';
const REVISION_ID = 'a7dbed6f-0251-4974-95df-54f16eea860e';
const PILOT_ID = 'ea0a7beb-085f-4985-b177-84154d4170f5';

function plan(simbriefId: number): OperationalFlightPlan {
  return JSON.parse(
    readFileSync(
      join(
        process.cwd(),
        'docker/mock/simbrief',
        `xml.fetcher-${simbriefId}-2.json`,
      ),
      'utf8',
    ),
  ) as OperationalFlightPlan;
}

const pilot = {
  sub: PILOT_ID,
  role: UserRole.CabinCrew.toLowerCase(),
} as JwtUser;

describe('AcceptFlightPlanRevisionHandler', () => {
  let context: FlightPlanUpdateContext;
  let revisions: Record<string, jest.Mock>;
  let flightsRepository: Record<string, jest.Mock>;
  let loadsheetsRepository: { issueRevision: jest.Mock };
  let loadsheets: Record<string, jest.Mock>;
  let planSnapshots: Record<string, jest.Mock>;
  let domainEvents: {
    emitAsync: jest.Mock;
    emit: jest.Mock;
    emitRecordedAsync: jest.Mock;
  };
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let handler: AcceptFlightPlanRevisionHandler;

  const useScenario = (
    status: FlightStatus,
    from: number,
    to: number,
  ): void => {
    const offered = plan(to);
    const current = { ...mapPlannedLoadsheet(plan(from)), revision: 1 };
    const proposal: LoadsheetProposal = {
      current: current as LoadsheetProposal['current'],
      proposed: mapPlannedLoadsheet(offered),
      plannedPassengers: Number(offered.weights.pax_count),
      seats: null,
      replacesOperationsRevision: false,
    };

    context = {
      flightId: FLIGHT_ID,
      status,
      createdById: PILOT_ID,
      captainId: PILOT_ID,
      scheduledOffBlockTime: new Date('2026-12-15T11:45:00.000Z'),
      departureAirportId: 'departure',
      destinationAirportId: 'destination',
      baseline: {
        id: 'baseline',
        flightId: FLIGHT_ID,
        simbriefRequestId: 1,
        release: 1,
        generatedAt: null,
        status: FlightPlanRevisionStatus.Imported,
        facts: mapPlanFacts(plan(from)),
        foundAt: new Date(),
        decidedAt: null,
        decidedBy: null,
        decidedByScope: null,
      },
    };
    revisions.findContext.mockResolvedValue(context);
    revisions.findPending.mockResolvedValue({
      ...context.baseline,
      id: REVISION_ID,
      release: Number(offered.general.release),
      status: FlightPlanRevisionStatus.Pending,
      facts: mapPlanFacts(offered),
      plan: offered,
      routeMapData: null,
    });
    flightsRepository.load.mockResolvedValue(flightIn(status));
    loadsheets.propose.mockResolvedValue(proposal);
  };

  beforeEach(() => {
    revisions = {
      findContext: jest.fn(),
      findPending: jest.fn(),
      claim: jest.fn().mockResolvedValue(true),
      reopen: jest.fn().mockResolvedValue(undefined),
      forgetPlan: jest.fn().mockResolvedValue(undefined),
    };
    flightsRepository = {
      load: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      updatePlanIdentity: jest.fn().mockResolvedValue(undefined),
      replaceAlternateAirports: jest
        .fn()
        .mockResolvedValue({ added: ['kbos'], removed: ['kphl'] }),
      updateSimbriefData: jest.fn().mockResolvedValue(undefined),
    };
    loadsheetsRepository = {
      issueRevision: jest.fn().mockResolvedValue(undefined),
    };
    loadsheets = {
      propose: jest.fn(),
      changes: jest.fn().mockReturnValue(true),
      refusalFor: jest.fn().mockResolvedValue(null),
    };
    planSnapshots = {
      resolveAlternateAirports: jest.fn().mockResolvedValue([]),
      airportIdResolver: jest.fn().mockReturnValue(() => null),
      write: jest.fn().mockResolvedValue(undefined),
    };
    domainEvents = {
      emitAsync: jest.fn().mockResolvedValue(undefined),
      emit: jest.fn(),
      emitRecordedAsync: jest.fn().mockResolvedValue(undefined),
    };
    queryBus = { execute: jest.fn().mockResolvedValue(null) };
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    handler = new AcceptFlightPlanRevisionHandler(
      queryBus as never,
      commandBus as never,
      flightsRepository as never,
      loadsheetsRepository as never,
      revisions as never,
      planSnapshots as never,
      loadsheets as never,
      domainEvents as never,
    );
  });

  const accept = (): Promise<void> =>
    handler.execute(
      new AcceptFlightPlanRevisionCommand(FLIGHT_ID, REVISION_ID, pilot),
    );

  const emitted = <T>(type: new (...args: never[]) => T): T[] =>
    domainEvents.emitAsync.mock.calls
      .map(([event]) => event as unknown)
      .filter((event): event is T => event instanceof type);

  it('claims the offer for the reviewer before applying it', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);

    await accept();

    expect(revisions.claim).toHaveBeenCalledWith(FLIGHT_ID, REVISION_ID, {
      status: FlightPlanRevisionStatus.Accepted,
      deciderId: PILOT_ID,
      scope: FlightEventScope.User,
    });
    expect(revisions.claim.mock.invocationCallOrder[0]).toBeLessThan(
      flightsRepository.save.mock.invocationCallOrder[0],
    );
    expect(revisions.forgetPlan).toHaveBeenCalledWith(REVISION_ID);
  });

  it('refuses an offer another review already claimed, changing nothing', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);
    revisions.claim.mockResolvedValue(false);

    await expect(accept()).rejects.toThrow(FlightPlanRevisionNotPendingError);

    expect(flightsRepository.save).not.toHaveBeenCalled();
    expect(loadsheetsRepository.issueRevision).not.toHaveBeenCalled();
  });

  it('refuses a revision that is not the one waiting', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);
    revisions.findPending.mockResolvedValue(null);

    await expect(accept()).rejects.toThrow(FlightPlanRevisionNotPendingError);

    expect(revisions.claim).not.toHaveBeenCalled();
  });

  it('refuses a plan the captain refuses for its passengers before claiming it', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);
    loadsheets.refusalFor.mockResolvedValue(
      new SimbriefPlanAboveSeatCapacityRefusedError(392, 220),
    );

    await expect(accept()).rejects.toThrow(
      SimbriefPlanAboveSeatCapacityRefusedError,
    );

    expect(revisions.claim).not.toHaveBeenCalled();
  });

  it('puts the offer back when applying it fails', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);
    flightsRepository.updateSimbriefData.mockRejectedValue(
      new Error('database went away'),
    );

    await expect(accept()).rejects.toThrow('database went away');

    expect(revisions.reopen).toHaveBeenCalledWith(REVISION_ID);
    expect(revisions.forgetPlan).not.toHaveBeenCalled();
    expect(emitted(FlightPlanRevisionWasAcceptedEvent)).toHaveLength(0);
  });

  it('issues the loadsheet revision in the reviewer name, linked to the plan, and announces it as SimBrief', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);

    await accept();

    expect(loadsheetsRepository.issueRevision).toHaveBeenCalledWith(
      FLIGHT_ID,
      expect.objectContaining({ passengers: 392 }),
      PILOT_ID,
      REVISION_ID,
    );
    expect(emitted(PreliminaryLoadsheetWasUpdatedEvent)[0].payload).toEqual({
      flightId: FLIGHT_ID,
      scope: FlightEventScope.System,
      actorId: null,
      payload: { source: 'simbrief', release: 2 },
    });
  });

  it('issues no loadsheet revision when no figure changes', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700016);
    loadsheets.changes.mockReturnValue(false);

    await accept();

    expect(loadsheetsRepository.issueRevision).not.toHaveBeenCalled();
    expect(emitted(PreliminaryLoadsheetWasUpdatedEvent)).toHaveLength(0);
  });

  it('leaves the load alone once boarding has finished', async () => {
    useScenario(FlightStatus.BoardingFinished, 700001, 700004);

    await accept();

    expect(loadsheets.propose).not.toHaveBeenCalled();
    expect(loadsheetsRepository.issueRevision).not.toHaveBeenCalled();
    expect(planSnapshots.write).toHaveBeenCalled();
  });

  it('replaces the alternates only when the plan changes them', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700002);

    await accept();

    expect(flightsRepository.replaceAlternateAirports).not.toHaveBeenCalled();
    expect(
      emitted(FlightPlanRevisionWasAcceptedEvent)[0].payload.weatherAirports,
    ).toEqual({ start: [], stop: [] });
  });

  it('starts and stops watching the weather of the changed alternates once the pilot has checked in', async () => {
    useScenario(FlightStatus.CheckedIn, 700004, 700005);

    await accept();

    expect(
      emitted(FlightPlanRevisionWasAcceptedEvent)[0].payload,
    ).toMatchObject({
      scope: FlightEventScope.User,
      actorId: PILOT_ID,
      payload: { source: 'simbrief', release: 5, revisionId: REVISION_ID },
      weatherAirports: { start: ['kbos'], stop: ['kphl'] },
    });
  });

  it('leaves the weather to the check-in when the pilot has not checked in yet', async () => {
    useScenario(FlightStatus.Ready, 700004, 700005);

    await accept();

    expect(flightsRepository.replaceAlternateAirports).toHaveBeenCalled();
    expect(
      emitted(FlightPlanRevisionWasAcceptedEvent)[0].payload.weatherAirports,
    ).toEqual({ start: [], stop: [] });
  });

  it('renumbers the flight with the operator codes when the flight number changes', async () => {
    useScenario(FlightStatus.CheckedIn, 700001, 700015);
    queryBus.execute.mockResolvedValue({ iataCode: 'KL', icaoCode: 'KLM' });

    await accept();

    expect(flightsRepository.updatePlanIdentity).toHaveBeenCalledWith(
      FLIGHT_ID,
      { flightNumber: 'KL124', callsign: 'KLM124' },
    );
  });
});
