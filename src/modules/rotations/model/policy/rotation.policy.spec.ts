import {
  assertCanAttachFlight,
  assertCanCancelRotation,
  assertCanChangeLegFlight,
  assertCanChangeLegSet,
  assertCanEditRotation,
  assertCanMarkRotationReady,
  assertCanMoveLegAirports,
  assertCanRemoveRotation,
  assertCanReshapeLeg,
  assertCanUpdateLeg,
  assertLegUnlocked,
} from './rotation.policy';
import {
  FlightNotAttachableError,
  LegAirportsFrozenError,
  LegLockedError,
  LegSetFrozenError,
  RotationImmutableError,
  RotationNotActiveError,
  RotationNotCancelableError,
  RotationNotDeletableError,
  RotationNotEditableError,
  RotationChainError,
  RotationNotReadyableError,
} from '../error/rotation.error';
import { FlightStatus } from '../../../flights/model/flight.model';
import { LegShape, RotationStatus } from '../rotation.model';

const ROTATION_STATUSES = Object.values(RotationStatus);
const FLIGHT_STATUSES = Object.values(FlightStatus);
const PRE_CHECK_IN = [FlightStatus.Created, FlightStatus.Ready];

const CHAIN: LegShape[] = [
  {
    departureId: 'EPWA',
    arrivalId: 'EDDF',
    offBlockTime: new Date('2026-12-05T08:00:00Z'),
    onBlockTime: new Date('2026-12-05T10:00:00Z'),
  },
  {
    departureId: 'EDDF',
    arrivalId: 'EPWA',
    offBlockTime: new Date('2026-12-05T11:00:00Z'),
    onBlockTime: new Date('2026-12-05T13:00:00Z'),
  },
];

const BROKEN_CHAIN: LegShape[] = [
  CHAIN[0],
  { ...CHAIN[1], departureId: 'LOWW' },
];

function allowedRotationStatuses(assert: (status: RotationStatus) => void) {
  return ROTATION_STATUSES.filter((status) => {
    try {
      assert(status);
      return true;
    } catch {
      return false;
    }
  });
}

describe('rotation policy', () => {
  it('knows every rotation and flight status', () => {
    expect(ROTATION_STATUSES).toHaveLength(5);
    expect(FLIGHT_STATUSES).toHaveLength(12);
  });

  it.each([
    ['assertCanChangeLegSet', assertCanChangeLegSet, LegSetFrozenError],
    ['assertCanEditRotation', assertCanEditRotation, RotationNotEditableError],
    [
      'assertCanMoveLegAirports',
      assertCanMoveLegAirports,
      LegAirportsFrozenError,
    ],
    [
      'assertCanRemoveRotation',
      assertCanRemoveRotation,
      RotationNotDeletableError,
    ],
  ])('%s allows only a draft rotation', (_, assert, error) => {
    expect(allowedRotationStatuses(assert)).toEqual([RotationStatus.Draft]);
    expect(() => assert(RotationStatus.Ready)).toThrow(error);
  });

  it('marks ready only a draft rotation with at least two legs', () => {
    expect(() =>
      assertCanMarkRotationReady(RotationStatus.Draft, 2),
    ).not.toThrow();
    expect(() => assertCanMarkRotationReady(RotationStatus.Draft, 1)).toThrow(
      RotationNotReadyableError,
    );
    expect(() => assertCanMarkRotationReady(RotationStatus.Ready, 2)).toThrow(
      RotationNotReadyableError,
    );
  });

  it('attaches and detaches flights while the rotation is still running', () => {
    expect(allowedRotationStatuses(assertCanChangeLegFlight)).toEqual([
      RotationStatus.Draft,
      RotationStatus.Ready,
      RotationStatus.InProgress,
    ]);
    expect(() => assertCanChangeLegFlight(RotationStatus.Finished)).toThrow(
      RotationNotActiveError,
    );
  });

  it('updates legs until the rotation is finished', () => {
    expect(allowedRotationStatuses(assertCanUpdateLeg)).toEqual([
      RotationStatus.Draft,
      RotationStatus.Ready,
      RotationStatus.InProgress,
      RotationStatus.Canceled,
    ]);
    expect(() => assertCanUpdateLeg(RotationStatus.Finished)).toThrow(
      RotationImmutableError,
    );
  });

  it('cancels only a ready rotation', () => {
    expect(allowedRotationStatuses(assertCanCancelRotation)).toEqual([
      RotationStatus.Ready,
    ]);
    expect(() => assertCanCancelRotation(RotationStatus.Draft)).toThrow(
      RotationNotCancelableError,
    );
  });

  it('lets a draft break its chain while it is being built', () => {
    expect(() =>
      assertCanReshapeLeg(RotationStatus.Draft, BROKEN_CHAIN),
    ).not.toThrow();
  });

  it.each([
    RotationStatus.Ready,
    RotationStatus.InProgress,
    RotationStatus.Canceled,
  ])('keeps the chain continuous once the rotation is %s', (status) => {
    expect(() => assertCanReshapeLeg(status, CHAIN)).not.toThrow();
    expect(() => assertCanReshapeLeg(status, BROKEN_CHAIN)).toThrow(
      RotationChainError,
    );
  });

  it.each(FLIGHT_STATUSES)(
    'attaches a flight only before check-in: %s',
    (status) => {
      const attach = () => assertCanAttachFlight(status);

      if (PRE_CHECK_IN.includes(status)) {
        expect(attach).not.toThrow();
      } else {
        expect(attach).toThrow(FlightNotAttachableError);
      }
    },
  );

  it.each(FLIGHT_STATUSES)(
    'locks a leg once its flight has checked in: %s',
    (status) => {
      const unlocked = () => assertLegUnlocked(status);

      if (PRE_CHECK_IN.includes(status)) {
        expect(unlocked).not.toThrow();
      } else {
        expect(unlocked).toThrow(LegLockedError);
      }
    },
  );

  it('leaves a leg without a flight unlocked', () => {
    expect(() => assertLegUnlocked(null)).not.toThrow();
  });
});
