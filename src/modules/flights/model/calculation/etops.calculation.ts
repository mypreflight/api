import { EtopsRings } from '../etops.model';

export function thresholdRingDistanceNm(rings: EtopsRings): number | null {
  const { ruleDistanceNm, ruleMinutes, thresholdMinutes } = rings;

  if (
    ruleDistanceNm === null ||
    ruleMinutes === null ||
    thresholdMinutes === null ||
    ruleMinutes === 0
  ) {
    return null;
  }

  return (ruleDistanceNm * thresholdMinutes) / ruleMinutes;
}
