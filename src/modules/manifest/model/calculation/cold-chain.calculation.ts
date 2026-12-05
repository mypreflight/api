import {
  Commodity,
  SpecialHandlingCode,
  TemperatureProfile,
  TemperatureSolution,
} from '../commodity.model';
import { OfferedCommodity } from '../commodity-selection.model';
import {
  ACTIVE_ENDURANCE_HOURS,
  CRITICAL_AMBIENT_C,
  ColdChainAssessment,
  ColdChainExposure,
  ColdChainReason,
  ColdChainReasonKind,
  DryIceRefrigerant,
  LONG_CONNECTION_HOURS,
  RISK_BY_REASON,
} from '../cold-chain.model';
import { roundTo } from '../../../../core/utils/number';

const AMBIENT_EXPOSURE_HOURS = 2;
const ELEVATED_MARGIN_FRACTION = 0.5;
const METAR_TEMPERATURE = /\s(M?\d{2})\/(M?\d{2})\s/;

export function ambientFromMetar(metar: string | null): number | null {
  if (!metar) {
    return null;
  }

  const matched = METAR_TEMPERATURE.exec(metar);

  if (!matched) {
    return null;
  }

  const raw = matched[1];

  return raw.startsWith('M') ? -Number(raw.slice(1)) : Number(raw);
}

export function exposureHoursOf(exposure: ColdChainExposure): number {
  return roundTo(
    exposure.buildUpHours +
      exposure.flightHours +
      (exposure.connectionHours ?? 0) +
      (exposure.onwardFlightHours ?? 0),
    1,
  );
}

export function setPointOf(profile: TemperatureProfile): number | null {
  return profile.solution === TemperatureSolution.Active
    ? Math.round((profile.minC + profile.maxC) / 2)
    : null;
}

export function assessColdChain(
  profile: TemperatureProfile,
  exposure: ColdChainExposure,
): ColdChainAssessment {
  const exposureHours = exposureHoursOf(exposure);
  const marginHours = roundTo(profile.enduranceHours - exposureHours, 1);
  const reason = reasonOf(profile, exposure, marginHours);

  return {
    regime: profile.regime,
    minC: profile.minC,
    maxC: profile.maxC,
    solution: profile.solution,
    setPointC: setPointOf(profile),
    enduranceHours: profile.enduranceHours,
    exposureHours,
    marginHours,
    risk: RISK_BY_REASON[reason.kind],
    reason,
  };
}

function reasonOf(
  profile: TemperatureProfile,
  exposure: ColdChainExposure,
  marginHours: number,
): ColdChainReason {
  const active = profile.solution === TemperatureSolution.Active;
  const connectionHours = exposure.connectionHours ?? 0;

  if (marginHours <= 0) {
    return { kind: ColdChainReasonKind.EnduranceExceeded };
  }

  if (
    exposure.ambientC !== null &&
    exposure.ambientC > CRITICAL_AMBIENT_C &&
    connectionHours >= AMBIENT_EXPOSURE_HOURS &&
    !active
  ) {
    return {
      kind: ColdChainReasonKind.HotTransfer,
      ambientC: exposure.ambientC,
    };
  }

  if (connectionHours > LONG_CONNECTION_HOURS && !active) {
    return { kind: ColdChainReasonKind.LongConnection, connectionHours };
  }

  if (
    !active &&
    marginHours < profile.enduranceHours * ELEVATED_MARGIN_FRACTION
  ) {
    return { kind: ColdChainReasonKind.ThinMargin };
  }

  return { kind: ColdChainReasonKind.WithinMargin };
}

export function needsBetterSolution(
  profile: TemperatureProfile,
  exposureHours: number,
): boolean {
  return (
    profile.solution !== TemperatureSolution.Active &&
    profile.enduranceHours < exposureHours
  );
}

export function withSuitableSolution(
  commodity: Commodity,
  exposureHours: number,
): Commodity {
  if (
    !commodity.temperature ||
    !needsBetterSolution(commodity.temperature, exposureHours)
  ) {
    return commodity;
  }

  return {
    ...commodity,
    shc: commodity.shc.filter((code) => code !== SpecialHandlingCode.DryIce),
    temperature: {
      ...commodity.temperature,
      solution: TemperatureSolution.Active,
      enduranceHours: ACTIVE_ENDURANCE_HOURS,
    },
  };
}

export function upgradeOfferedSolutions(
  offered: OfferedCommodity[],
  exposureHours: number,
): OfferedCommodity[] {
  return offered.map((offer) => ({
    ...offer,
    commodity: withSuitableSolution(offer.commodity, exposureHours),
  }));
}

export function dryIceKgOf(
  shc: SpecialHandlingCode[],
  grossKg: number,
  refrigerant: DryIceRefrigerant,
): number {
  if (!shc.includes(SpecialHandlingCode.DryIce)) {
    return 0;
  }

  if (refrigerant.kgPerPiece !== null) {
    return Math.min(grossKg, refrigerant.pieces * refrigerant.kgPerPiece);
  }

  return grossKg;
}

export function needsActiveContainer(commodity: Commodity): boolean {
  return commodity.temperature?.solution === TemperatureSolution.Active;
}
