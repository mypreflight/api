import { BULK_DOOR_LIMIT, ULD_SPECS, UldType } from '../uld.model';
import { fits, pieceFits } from './uld.policy';
import {
  CargoDeck,
  HoldPosition,
  HoldPositionSide,
} from '../hold-layout.model';
import { UldBaseCode, UldContourCode } from '../uld-code.model';

const ld3Position: HoldPosition = {
  deck: CargoDeck.Lower,
  compartment: 1,
  row: 1,
  side: HoldPositionSide.Left,
  acceptedBases: [UldBaseCode.Ld3],
  acceptedContours: [
    UldContourCode.Ld3FullHeight,
    UldContourCode.Ld3ReducedHeight,
    UldContourCode.Ld3Active,
  ],
  maxWeightKg: 1588,
};

const reducedPosition: HoldPosition = {
  ...ld3Position,
  side: HoldPositionSide.Full,
  acceptedContours: [UldContourCode.Ld3ReducedHeight],
  maxWeightKg: 1134,
};

describe('unit load device rules', () => {
  it('refuses a device the position does not accept', () => {
    expect(fits(ULD_SPECS[UldType.Ld3], reducedPosition)).toBe(false);
    expect(fits(ULD_SPECS[UldType.Pallet96], ld3Position)).toBe(false);
    expect(fits(ULD_SPECS[UldType.Ld3Reduced], reducedPosition)).toBe(true);
  });

  it('takes a piece that fits the device floor and height', () => {
    const coffin = { kg: 260, lengthCm: 220, widthCm: 70, heightCm: 60 };

    expect(pieceFits(coffin, ULD_SPECS[UldType.Pallet96].pieceLimit)).toBe(
      true,
    );
    expect(pieceFits(coffin, ULD_SPECS[UldType.Ld3].pieceLimit)).toBe(false);
  });

  it('never tips a piece on its side to fit a device', () => {
    const stall = { kg: 620, lengthCm: 300, widthCm: 110, heightCm: 230 };

    expect(pieceFits(stall, ULD_SPECS[UldType.Pallet96].pieceLimit)).toBe(
      false,
    );
    expect(pieceFits(stall, ULD_SPECS[UldType.MainDeck].pieceLimit)).toBe(true);
  });

  it('lets a loose piece turn to pass the bulk door', () => {
    const coffin = { kg: 260, lengthCm: 220, widthCm: 60, heightCm: 100 };

    expect(pieceFits(coffin, BULK_DOOR_LIMIT, true)).toBe(true);
  });

  it('takes any load that reports no heaviest piece', () => {
    expect(pieceFits(undefined, ULD_SPECS[UldType.Ld3].pieceLimit)).toBe(true);
  });
});
