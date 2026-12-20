import { TAKES_PLANNED_RUNWAYS } from '../../model/policy/flight.policy';
import { FlightStatus } from '../../model/flight.model';
import { AssignPlannedRunwaysCommand } from './assign-planned-runways.command';
import {
  AssignPlannedRunwaysAtAirportCommand,
  AssignPlannedRunwaysAtAirportHandler,
} from './assign-planned-runways-at-airport.command';

const AIRPORT_ID = 'cf1d31f6-af6e-43c3-8844-9a0c9ff13948';
const FIRST_FLIGHT = '2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d';
const SECOND_FLIGHT = '64525bd8-d43e-4caa-9d1d-364ba55892b5';

describe('AssignPlannedRunwaysAtAirportHandler', () => {
  let planRevisions: { listAwaitingPlannedRunways: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let handler: AssignPlannedRunwaysAtAirportHandler;

  beforeEach(() => {
    planRevisions = {
      listAwaitingPlannedRunways: jest.fn().mockResolvedValue([
        {
          flightId: FIRST_FLIGHT,
          departure: { airportId: AIRPORT_ID, designator: '09' },
          arrival: null,
        },
        {
          flightId: SECOND_FLIGHT,
          departure: null,
          arrival: { airportId: AIRPORT_ID, designator: '27L' },
        },
      ]),
    };
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    handler = new AssignPlannedRunwaysAtAirportHandler(
      planRevisions as never,
      commandBus as never,
    );
  });

  it('looks only at flights that still take their planned runways', async () => {
    await handler.execute(new AssignPlannedRunwaysAtAirportCommand(AIRPORT_ID));

    expect(planRevisions.listAwaitingPlannedRunways).toHaveBeenCalledWith(
      AIRPORT_ID,
      TAKES_PLANNED_RUNWAYS,
    );
    expect(TAKES_PLANNED_RUNWAYS).toEqual([
      FlightStatus.Created,
      FlightStatus.Ready,
      FlightStatus.CheckedIn,
      FlightStatus.BoardingStarted,
    ]);
  });

  it('gives each flight the runway its plan names at the airport', async () => {
    await handler.execute(new AssignPlannedRunwaysAtAirportCommand(AIRPORT_ID));

    expect(commandBus.execute.mock.calls).toEqual([
      [
        new AssignPlannedRunwaysCommand(
          FIRST_FLIGHT,
          { airportId: AIRPORT_ID, designator: '09' },
          null,
        ),
      ],
      [
        new AssignPlannedRunwaysCommand(SECOND_FLIGHT, null, {
          airportId: AIRPORT_ID,
          designator: '27L',
        }),
      ],
    ]);
  });

  it('skips a flight whose plan names no runway at the airport', async () => {
    planRevisions.listAwaitingPlannedRunways.mockResolvedValue([
      { flightId: FIRST_FLIGHT, departure: null, arrival: null },
    ]);

    await handler.execute(new AssignPlannedRunwaysAtAirportCommand(AIRPORT_ID));

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('carries on with the next flight when one cannot take its runway', async () => {
    commandBus.execute
      .mockRejectedValueOnce(new Error('changed concurrently'))
      .mockResolvedValueOnce(undefined);

    await handler.execute(new AssignPlannedRunwaysAtAirportCommand(AIRPORT_ID));

    expect(commandBus.execute).toHaveBeenCalledTimes(2);
  });
});
