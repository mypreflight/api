import { withoutTests } from './notam-tests.calculation';

describe('withoutTests', () => {
  it.each([
    'RWY 04R CLSD AUTOMATED TEST',
    'AD CLSD AUTOMATED TEST',
    'COM AUTOMATED\nTEST TEXT',
    'TWY TEST TAXIWAY CLSD',
    'APRON TEST APRON CLSD',
    'JFK NAV SIMPLIFIED DIRECTIONAL FAC RWY 04L ALLOWED SPECIAL CHARS _@./(',
    'REGRESSION TEST',
  ])('leaves out "%s"', (text) => {
    expect(withoutTests([{ text }])).toEqual([]);
  });

  it.each([
    'RWY 04R CLSD',
    'ILS AND DME WAS RWY 11 OPERATING ON TEST DUE TO MAINT. DO NOT USE.',
    'RWY 09 PAPI ON TEST',
    'RWY 09L/27R NOT AVBL DUE PHOTOMETRIC TESTING OF AGL.',
    'ENGINE TEST APRON CLSD',
    'USE OF AD FOR TEST, MAINT AND TRG FLT PROHIBITED.',
  ])('keeps "%s"', (text) => {
    expect(withoutTests([{ text }])).toEqual([{ text }]);
  });
});
