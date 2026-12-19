import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { PathPoint } from '../../../model/path-outline.model';
import {
  OutlineClosedFlightPathsCommand,
  OutlineClosedFlightPathsHandler,
} from './outline-closed-flight-paths.command';

const LEG: PathPoint[] = [
  { latitude: 50, longitude: 8 },
  { latitude: 51, longitude: 10 },
];

describe('OutlineClosedFlightPathsHandler', () => {
  it('outlines the other flights when one path cannot be read, and leaves that one for the next request', async () => {
    const savePathOutline = jest.fn(async () => undefined);
    const repository = {
      findClosedIdsWithoutPathOutline: jest.fn(async () => [
        'first',
        'unreadable',
        'last',
      ]),
      getFlightPath: jest.fn(async (flightId: string) => {
        if (flightId === 'unreadable') throw new Error('connection reset');
        return LEG;
      }),
      savePathOutline,
    };
    const handler = new OutlineClosedFlightPathsHandler(
      repository as unknown as FlightsRepository,
    );

    await handler.execute(new OutlineClosedFlightPathsCommand('pilot-1'));

    expect(repository.findClosedIdsWithoutPathOutline).toHaveBeenCalledWith(
      'pilot-1',
    );
    expect(savePathOutline.mock.calls).toEqual([
      [
        'first',
        [
          [50, 8],
          [51, 10],
        ],
      ],
      [
        'last',
        [
          [50, 8],
          [51, 10],
        ],
      ],
    ]);
  });
});
