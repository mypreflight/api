import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  OperationalFlightPlan,
  RouteMapData,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { SimbriefClient } from '../../../../core/provider/simbrief/client/simbrief.client';
import { FlightsRepository } from '../database/repository/flights.repository';
import { FlightFuelPlanRepository } from '../database/repository/flight-fuel-plan.repository';
import { WaypointsRepository } from '../../../waypoints/infra/database/waypoints.repository';
import { ImportAirportByIcaoCommand } from '../../../airports/application/command/import-airport-by-icao.command';
import { ImportedAirport } from '../../../airports/model/airport.model';
import { AirportIdResolver, EtopsSnapshot } from '../../model/etops.model';
import { AlternateAirportCandidate } from '../../model/flight-plan-revision.model';
import {
  mapEtopsAirports,
  mapEtopsPoints,
  mapEtopsRings,
} from '../../model/mapper/etops-snapshot.mapper';
import { readOfpMassUnit } from '../../model/mapper/ofp.mapper';
import { resolveOceanicRouting } from '../../model/mapper/oceanic-routing.mapper';
import { mapOceanicTracks } from '../../model/mapper/oceanic-track.mapper';
import { mapFuelPlan } from '../../model/mapper/fuel-plan.mapper';
import { mapPlannedRoute } from '../../model/mapper/planned-route.mapper';
import { harvestWaypoints } from '../../model/mapper/waypoint.mapper';
import { readOfpText } from '../../model/mapper/simbrief-plan.mapper';

export type ResolvedAlternateAirport = AlternateAirportCandidate &
  ImportedAirport;

const NO_ETOPS: EtopsSnapshot = {
  rings: { ruleMinutes: null, ruleDistanceNm: null, thresholdMinutes: null },
  points: [],
  airports: [],
};

@Injectable()
export class FlightPlanSnapshotWriter {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly simbriefClient: SimbriefClient,
    private readonly flightsRepository: FlightsRepository,
    private readonly fuelPlanRepository: FlightFuelPlanRepository,
    private readonly waypointsRepository: WaypointsRepository,
  ) {}

  async resolveAlternateAirports(
    candidates: AlternateAirportCandidate[],
  ): Promise<ResolvedAlternateAirport[]> {
    // Alternates are resolved the same way as origin/destination: any ICAO not
    // already stored is imported from SkyLink, so an unknown airport no longer
    // aborts the import.
    return Promise.all(
      candidates.map(async (candidate) => {
        const command = new ImportAirportByIcaoCommand(candidate.icaoCode);
        const imported: ImportedAirport =
          await this.commandBus.execute(command);

        return { ...candidate, ...imported };
      }),
    );
  }

  airportIdResolver(
    alternateAirports: ResolvedAlternateAirport[],
  ): AirportIdResolver {
    const airportIdByIcaoCode = new Map(
      alternateAirports.map((airport) => [airport.icaoCode, airport.airportId]),
    );

    return (icaoCode: string): string | undefined =>
      airportIdByIcaoCode.get(icaoCode);
  }

  async findRouteMapData(
    ofp: OperationalFlightPlan,
  ): Promise<RouteMapData | null> {
    const url = readOfpText(ofp.map_data);

    if (url.length === 0) {
      return null;
    }

    return this.simbriefClient.findRouteMapData(url);
  }

  async write(
    flightId: string,
    ofp: OperationalFlightPlan,
    resolveAirportId: AirportIdResolver,
    mapData: RouteMapData | null,
  ): Promise<void> {
    await this.flightsRepository.replaceEtopsSnapshot(
      flightId,
      ofp.etops
        ? {
            rings: mapEtopsRings(ofp.etops, mapData),
            points: mapEtopsPoints(
              ofp.etops,
              resolveAirportId,
              readOfpMassUnit(ofp),
            ),
            airports: mapEtopsAirports(ofp.etops, resolveAirportId),
          }
        : NO_ETOPS,
    );
    await this.flightsRepository.replaceOceanicSnapshot(flightId, {
      ...resolveOceanicRouting(ofp, mapData),
      tracks: mapOceanicTracks(ofp),
    });
    await this.fuelPlanRepository.replace(
      flightId,
      mapFuelPlan(ofp, resolveAirportId),
    );
    await this.flightsRepository.replacePlannedRoute(flightId, {
      route: readOfpText(ofp.general.route) || null,
      atcRoute: readOfpText(ofp.atc?.route) || null,
      fixes: mapPlannedRoute(ofp),
    });
    await this.waypointsRepository.record(harvestWaypoints(ofp));
  }
}
