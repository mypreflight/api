import { WatchFlightPlansHandler } from './watch-flight-plans.command';
import { RecordFlightPlanRevisionCommand } from './record-flight-plan-revision.command';
import { GetUserSimbriefIdQuery } from '../../../users/application/query/get-user-simbrief-id.query';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { WATCHED_FOR_FLIGHT_PLAN_UPDATES } from '../../model/policy/flight-plan-revision.policy';

const PILOT = 'pilot-1';
const PLANNER = 'operations-1';
const DISCONNECTED = 'pilot-2';

describe('WatchFlightPlansHandler', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let simbriefClient: { getOperationalFlightPlan: jest.Mock };
  let revisions: { listWatchedFlights: jest.Mock };
  let handler: WatchFlightPlansHandler;

  const planOf = (simbriefId: string): OperationalFlightPlan =>
    ({ params: { request_id: simbriefId } }) as OperationalFlightPlan;

  beforeEach(() => {
    revisions = {
      listWatchedFlights: jest.fn().mockResolvedValue([
        { flightId: 'flight-a', createdById: PILOT },
        { flightId: 'flight-b', createdById: PLANNER },
        { flightId: 'flight-c', createdById: PLANNER },
        { flightId: 'flight-d', createdById: DISCONNECTED },
      ]),
    };
    queryBus = {
      execute: jest.fn((query: GetUserSimbriefIdQuery) =>
        Promise.resolve(
          query.userId === DISCONNECTED ? null : `simbrief-${query.userId}`,
        ),
      ),
    };
    simbriefClient = {
      getOperationalFlightPlan: jest.fn((simbriefId: string) =>
        Promise.resolve(planOf(simbriefId)),
      ),
    };
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    handler = new WatchFlightPlansHandler(
      queryBus as never,
      commandBus as never,
      simbriefClient as never,
      revisions as never,
    );
  });

  const recorded = (): [string, string][] =>
    commandBus.execute.mock.calls.map(
      ([command]: [RecordFlightPlanRevisionCommand]) => [
        command.flightId,
        command.plan.params.request_id as string,
      ],
    );

  it('watches flights from check-in until boarding finishes', async () => {
    await handler.execute();

    expect(revisions.listWatchedFlights).toHaveBeenCalledWith(
      WATCHED_FOR_FLIGHT_PLAN_UPDATES,
    );
  });

  it('fetches the latest plan once per SimBrief account and compares every flight it imported with it', async () => {
    await handler.execute();

    expect(simbriefClient.getOperationalFlightPlan).toHaveBeenCalledTimes(2);
    expect(recorded()).toEqual([
      ['flight-a', `simbrief-${PILOT}`],
      ['flight-b', `simbrief-${PLANNER}`],
      ['flight-c', `simbrief-${PLANNER}`],
    ]);
  });

  it('skips the flights of an account no longer connected to SimBrief', async () => {
    await handler.execute();

    expect(recorded().map(([flightId]) => flightId)).not.toContain('flight-d');
  });

  it('keeps watching the other accounts when SimBrief fails for one', async () => {
    simbriefClient.getOperationalFlightPlan.mockImplementation(
      (simbriefId: string) =>
        simbriefId === `simbrief-${PILOT}`
          ? Promise.reject(new Error('SimBrief is down'))
          : Promise.resolve(planOf(simbriefId)),
    );

    await handler.execute();

    expect(recorded().map(([flightId]) => flightId)).toEqual([
      'flight-b',
      'flight-c',
    ]);
  });

  it('keeps comparing the other flights of an account when one comparison fails', async () => {
    commandBus.execute.mockImplementation(
      (command: RecordFlightPlanRevisionCommand) =>
        command.flightId === 'flight-b'
          ? Promise.reject(new Error('flight left its stand'))
          : Promise.resolve(undefined),
    );

    await expect(handler.execute()).resolves.toBeUndefined();

    expect(recorded().map(([flightId]) => flightId)).toEqual([
      'flight-a',
      'flight-b',
      'flight-c',
    ]);
  });
});
