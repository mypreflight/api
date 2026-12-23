import { NotamTwinFacts } from '../airport-notam.model';
import { NotamClassification } from '../notam-feed.model';
import { withoutTwins } from './notam-twins.calculation';

function notam(overrides: Partial<NotamTwinFacts> = {}): NotamTwinFacts {
  return {
    classification: NotamClassification.International,
    dateEffective: new Date('2026-12-20T18:58:00.000Z'),
    dateExpire: new Date('2027-01-03T18:58:00.000Z'),
    text: 'TOWER LGT (ASR 1031648) 422131.00N0710339.00W U/S',
    ...overrides,
  };
}

const international = notam();
const domestic = notam({
  classification: NotamClassification.Domestic,
  text: 'OBST TOWER LGT (ASR 1031648) 422131.00N0710339.00W U/S',
});

describe('withoutTwins', () => {
  it('shows a US NOTAM filed twice once, as the international one', () => {
    expect(withoutTwins([domestic, international])).toEqual([international]);
  });

  it('keeps a domestic NOTAM once its international twin is gone', () => {
    expect(withoutTwins([domestic])).toEqual([domestic]);
  });

  it.each([
    [{ dateExpire: null }],
    [{ dateEffective: new Date('2026-12-20T19:10:00.000Z') }],
    [{ text: 'TWY A CLSD' }],
  ])('keeps both when they differ by %p', (overrides) => {
    const other = { ...domestic, ...overrides };

    expect(withoutTwins([international, other])).toHaveLength(2);
  });

  it('keeps NOTAMs from SimBrief, which come without a class', () => {
    const imported = notam({ classification: null });

    expect(withoutTwins([imported, international])).toHaveLength(2);
  });
});
