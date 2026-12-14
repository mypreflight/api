import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import {
  SimbriefIdNotConnectedError,
  SimbriefPlanWithoutAircraftError,
} from '../../model/error/flight.error';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import {
  FlightWasCreatedEvent,
  PlanAirportsWereCreatedEvent,
  PlannedRunwayDesignator,
  PreliminaryLoadsheetWasUpdatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { GetUserSimbriefIdQuery } from '../../../users/application/query/get-user-simbrief-id.query';
import { GetUserByIdQuery } from '../../../users/application/query/get-user-by-id.query';
import { GetUserSimbriefSettingsQuery } from '../../../users/application/query/get-user-simbrief-settings.query';
import { SimbriefClient } from '../../../../core/provider/simbrief/client/simbrief.client';
import { ImportAirportByIcaoCommand } from '../../../airports/application/command/import-airport-by-icao.command';
import { ImportAircraftByRegistrationCommand } from '../../../aircraft/application/command/import-aircraft-by-registration.command';
import { GetOperatorByIcaoCodeQuery } from '../../../operators/application/query/get-operator-by-icao-code.query';
import { FlightServiceType, FlightTracking } from '../../model/flight.model';
import {
  AlternateAirportRequest,
  CreateFlightRequest,
} from '../../infra/http/request/flight.dto';
import {
  AirportType,
  ImportedAirport,
} from '../../../airports/model/airport.model';
import {
  AirportNotamData,
  AirportNotams,
} from '../../../airports/model/airport-notam.model';
import { ReplaceAirportNotamsCommand } from '../../../airports/application/command/notam/replace-airport-notams.command';
import {
  Crew,
  EmptyElement,
  OperationalFlightPlan,
  RouteMapData,
  SimbriefNotam,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { GetRunwayByDesignatorQuery } from '../../../airports/application/query/runway/get-runway-by-designator.query';
import { FuelBreakdown, Loadsheet } from '../../model/loadsheet.model';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import {
  AssignCrewToFlightCommand,
  CrewMember,
} from '../../../crew/application/command/assign-crew-to-flight.command';
import { CrewRole } from '../../../crew/model/crew.model';
import {
  mapEtopsAirports,
  mapEtopsPoints,
  mapEtopsRings,
} from '../../model/mapper/etops-snapshot.mapper';
import { harvestWaypoints } from '../../model/mapper/waypoint.mapper';
import { mapFuelPlan } from '../../model/mapper/fuel-plan.mapper';
import { FlightFuelPlanRepository } from '../../infra/database/repository/flight-fuel-plan.repository';
import { AirportIdResolver } from '../../model/etops.model';
import { mapPlannedRoute } from '../../model/mapper/planned-route.mapper';
import {
  readOfpMassUnit,
  toKilograms,
  toOfpArray,
  toTons,
} from '../../model/mapper/ofp.mapper';
import { OfpMassUnit } from '../../model/ofp.model';
import { resolveOceanicRouting } from '../../model/mapper/oceanic-routing.mapper';
import { mapOceanicTracks } from '../../model/mapper/oceanic-track.mapper';
import { WaypointsRepository } from '../../../waypoints/infra/database/waypoints.repository';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { seatPassengersKeepingWeights } from '../../model/calculation/loadsheet.calculation';
import {
  assertCanImportFlight,
  assertCanImportPassengers,
} from '../../model/policy/flight.policy';
import { Schedule } from '../../model/timesheet.model';
import { MarkAsReadyCommand } from './mark-as-ready.command';
import { CheckInPilotCommand } from './check-in-pilot.command';

export type AlternateAirportCandidate = {
  icaoCode: string;
  type: AirportType;
};

type ResolvedAlternateAirport = AlternateAirportCandidate & ImportedAirport;

type NotamSection = {
  icao_code?: string;
  notam?: SimbriefNotam[] | SimbriefNotam;
};

export class CreateFlightFromSimbriefCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
    public readonly checkInInitiator: boolean,
    public readonly acceptAboveSeatCapacity: boolean = false,
  ) {}
}

@CommandHandler(CreateFlightFromSimbriefCommand)
export class CreateFlightFromSimbriefHandler implements ICommandHandler<CreateFlightFromSimbriefCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly simbriefClient: SimbriefClient,
    private readonly flightsRepository: FlightsRepository,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
    private readonly domainEvents: DomainEventEmitter,
    private readonly waypointsRepository: WaypointsRepository,
    private readonly fuelPlanRepository: FlightFuelPlanRepository,
  ) {}

  async execute(command: CreateFlightFromSimbriefCommand): Promise<void> {
    const { flightId, initiatorId, checkInInitiator, acceptAboveSeatCapacity } =
      command;
    const scope = checkInInitiator
      ? FlightEventScope.User
      : FlightEventScope.Operations;

    const getSimbriefIdQuery = new GetUserSimbriefIdQuery(initiatorId);
    const simbriefId = await this.queryBus.execute(getSimbriefIdQuery);

    if (simbriefId === null) {
      throw new SimbriefIdNotConnectedError();
    }

    if (checkInInitiator) {
      await this.assertNoFlightInProgress(initiatorId);
    }

    const ofp = await this.simbriefClient.getOperationalFlightPlan(simbriefId);

    const registration = this.readOfpText(ofp.aircraft.reg)
      .trim()
      .toUpperCase();
    const aircraftType = this.readOfpText(ofp.aircraft.icaocode)
      .trim()
      .toUpperCase();

    if (registration.length === 0 || aircraftType.length === 0) {
      throw new SimbriefPlanWithoutAircraftError();
    }

    const operatorQuery = new GetOperatorByIcaoCodeQuery(
      ofp.general.icao_airline,
    );
    const operator = await this.queryBus.execute(operatorQuery);

    const aircraftCommand = new ImportAircraftByRegistrationCommand(
      registration,
      aircraftType,
      operator.id,
    );
    const aircraftId = await this.commandBus.execute(aircraftCommand);

    const capacityQuery = new GetSeatCapacityQuery(aircraftId);
    const capacity: CabinCapacity | null =
      await this.queryBus.execute(capacityQuery);
    const totalSeats = capacity?.totalSeats ?? null;

    assertCanImportPassengers({
      passengers: Number(ofp.weights.pax_count),
      seats: totalSeats,
      refusedAboveSeats:
        checkInInitiator && (await this.refusesPlansAboveSeats(initiatorId)),
      acceptedAboveSeats: acceptAboveSeatCapacity,
    });

    const departureAirportCommand = new ImportAirportByIcaoCommand(
      ofp.origin.icao_code,
    );
    const destinationAirportCommand = new ImportAirportByIcaoCommand(
      ofp.destination.icao_code,
    );

    const alternateCandidates = this.collectAlternateCandidates(ofp);

    const [[departureAirport, destinationAirport], alternateAirports] =
      await Promise.all([
        Promise.all([
          this.commandBus.execute(departureAirportCommand),
          this.commandBus.execute(destinationAirportCommand),
        ]),
        this.resolveAlternateAirports(alternateCandidates),
      ]);
    const departureAirportId = departureAirport.airportId;
    const destinationAirportId = destinationAirport.airportId;

    const unit = readOfpMassUnit(ofp);
    const plannedLoadsheet: Loadsheet = {
      flightCrew: {
        pilots: 2,
        reliefPilots: 0,
        cabinCrew: this.countCabinCrew(ofp.crew),
      },
      passengers: Number(ofp.weights.pax_count),
      passengerMass: this.plannedPassengerMass(ofp, unit),
      cargo: this.ofpWeightToTons(ofp.weights.cargo, unit),
      blockFuel: this.ofpWeightToTons(ofp.fuel.plan_ramp, unit),
      payload: this.ofpWeightToTons(ofp.weights.payload, unit),
      zeroFuelWeight: this.ofpWeightToTons(ofp.weights.est_zfw, unit),
      fuel: this.mapFuelBreakdown(ofp, unit),
    };

    const loadsheet = seatPassengersKeepingWeights(
      plannedLoadsheet,
      totalSeats,
    );

    const callsign = `${operator.icaoCode}${ofp.general.flight_number}`;
    const filedAtcCallsign = this.readOfpText(ofp.atc?.callsign).trim();

    const flightData = {
      id: flightId,
      flightNumber: `${operator.iataCode}${ofp.general.flight_number}`,
      callsign,
      atcCallsign: filedAtcCallsign.length > 0 ? filedAtcCallsign : callsign,
      isEtops: ofp.general.is_etops === '1',
      aircraftId,
      operatorId: operator.id,
      departureAirportId: departureAirportId,
      tracking: FlightTracking.Private,
      serviceType: this.deriveServiceType(ofp),
      destinationAirportId: destinationAirportId,
      timesheet: {
        scheduled: {
          offBlockTime: this.ofpTimeToDate(ofp.times.sched_out),
          takeoffTime: this.ofpTimeToDate(ofp.times.sched_off),
          arrivalTime: this.ofpTimeToDate(ofp.times.sched_on),
          onBlockTime: this.ofpTimeToDate(ofp.times.sched_in),
        },
      },
      loadsheet,
      alternateAirports: alternateAirports.map(
        ({ airportId, type }): AlternateAirportRequest => ({ airportId, type }),
      ),
    } as CreateFlightRequest;

    await this.flightsRepository.create(flightId, flightData, initiatorId);
    await this.loadsheetsRepository.issuePreliminary(
      flightId,
      loadsheet,
      initiatorId,
    );
    await this.flightsRepository.updateSimbriefData(
      flightId,
      {
        ofpContent: ofp.text.plan_html,
        ofpDocumentUrl: ofp.files.directory + ofp.files.pdf.link,
        runwayAnalysis: ofp.text.tlr_section,
      },
      Number(ofp.params.request_id),
      ofp.params.sequence_id,
      Number(ofp.general.gc_distance),
      toKilograms(Number(ofp.general.total_burn), unit),
    );

    await this.assignImportedRunways(
      flightId,
      departureAirportId,
      destinationAirportId,
      ofp,
    );

    const resolveAirportId = this.airportIdResolver(alternateAirports);

    await this.storeEtopsSnapshot(flightId, ofp, resolveAirportId);
    await this.storeOceanicSnapshot(flightId, ofp);
    await this.fuelPlanRepository.replace(
      flightId,
      mapFuelPlan(ofp, resolveAirportId),
    );
    await this.flightsRepository.replacePlannedRoute(flightId, {
      route: this.readOfpText(ofp.general.route) || null,
      atcRoute: this.readOfpText(ofp.atc?.route) || null,
      fixes: mapPlannedRoute(ofp),
    });
    await this.waypointsRepository.record(harvestWaypoints(ofp));

    const crewMembers = this.collectCrewMembers(ofp);
    const assignCrewCommand = new AssignCrewToFlightCommand(
      flightId,
      operator.id,
      crewMembers,
    );
    await this.commandBus.execute(assignCrewCommand);

    const replaceNotamsCommand = new ReplaceAirportNotamsCommand(
      this.collectAirportNotams(ofp),
    );
    await this.commandBus.execute(replaceNotamsCommand);

    await this.domainEvents.emitAsync(
      new FlightWasCreatedEvent({
        flightId: flightId,
        scope,
        actorId: initiatorId,
        aircraftId: flightData.aircraftId,
      }),
    );

    await this.domainEvents.emitAsync(
      new PreliminaryLoadsheetWasUpdatedEvent({
        flightId,
        scope,
        actorId: initiatorId,
      }),
    );

    if (checkInInitiator) {
      await this.commandBus.execute(
        new MarkAsReadyCommand(flightId, initiatorId),
      );
      await this.commandBus.execute(
        new CheckInPilotCommand(
          flightId,
          initiatorId,
          this.estimatedSchedule(ofp),
        ),
      );
    }

    const createdAirportsEvent = this.createdAirportsEvent(
      flightId,
      scope,
      initiatorId,
      ofp,
      [departureAirport, destinationAirport, ...alternateAirports],
    );

    if (createdAirportsEvent !== null) {
      this.domainEvents.emit(createdAirportsEvent);
    }
  }

  private createdAirportsEvent(
    flightId: string,
    scope: FlightEventScope,
    actorId: string,
    ofp: OperationalFlightPlan,
    airports: [ImportedAirport, ImportedAirport, ...ImportedAirport[]],
  ): PlanAirportsWereCreatedEvent | null {
    const airportIds = [
      ...new Set(
        airports
          .filter((airport) => airport.created)
          .map((airport) => airport.airportId),
      ),
    ];

    if (airportIds.length === 0) {
      return null;
    }

    const [departure, destination] = airports;

    return new PlanAirportsWereCreatedEvent({
      flightId,
      scope,
      actorId,
      airportIds,
      departureRunway: this.plannedRunwayAt(departure, ofp.origin.plan_rwy),
      arrivalRunway: this.plannedRunwayAt(
        destination,
        ofp.destination.plan_rwy,
      ),
    });
  }

  private plannedRunwayAt(
    airport: ImportedAirport,
    designator?: string,
  ): PlannedRunwayDesignator | null {
    if (!airport.created || !designator) {
      return null;
    }

    return { airportId: airport.airportId, designator };
  }

  private async refusesPlansAboveSeats(pilotId: string): Promise<boolean> {
    const settings = await this.queryBus.execute(
      new GetUserSimbriefSettingsQuery(pilotId),
    );

    return settings.refusePlansAboveSeatCapacity;
  }

  private async assertNoFlightInProgress(pilotId: string): Promise<void> {
    const pilot = await this.queryBus.execute(new GetUserByIdQuery(pilotId));

    assertCanImportFlight(pilot.currentFlightId);
  }

  private estimatedSchedule(ofp: OperationalFlightPlan): Schedule {
    const { times } = ofp;
    const estimateOr = (
      estimated: string | EmptyElement | undefined,
      scheduled: string,
    ): Date => this.ofpTimeToDate(this.readOfpText(estimated) || scheduled);

    return {
      offBlockTime: estimateOr(times.est_out, times.sched_out),
      takeoffTime: estimateOr(times.est_off, times.sched_off),
      arrivalTime: estimateOr(times.est_on, times.sched_on),
      onBlockTime: estimateOr(times.est_in, times.sched_in),
    };
  }

  private collectAirportNotams(ofp: OperationalFlightPlan): AirportNotams[] {
    const byIcaoCode = new Map<string, AirportNotamData[]>();

    const register = (icaoCode: string): AirportNotamData[] => {
      const registered = byIcaoCode.get(icaoCode) ?? [];
      byIcaoCode.set(icaoCode, registered);

      return registered;
    };

    for (const section of this.collectNotamSections(ofp)) {
      const sectionIcaoCode = this.readOfpText(section.icao_code);

      if (sectionIcaoCode.length > 0) {
        register(sectionIcaoCode);
      }

      for (const record of this.toOfpArray(section.notam)) {
        if (this.readOfpText(record.location_type) !== 'Airport') {
          continue;
        }

        const icaoCode =
          this.readOfpText(record.location_icao) || sectionIcaoCode;
        const notam = this.toNotamData(record);

        if (icaoCode.length === 0 || notam === null) {
          continue;
        }

        register(icaoCode).push(notam);
      }
    }

    return [...byIcaoCode].map(([icaoCode, notams]) => ({ icaoCode, notams }));
  }

  private collectNotamSections(ofp: OperationalFlightPlan): NotamSection[] {
    return [
      ...this.toOfpArray(ofp.origin),
      ...this.toOfpArray(ofp.destination),
      ...this.toOfpArray(ofp.alternate),
      ...this.toOfpArray(ofp.takeoff_altn),
      ...this.toOfpArray(ofp.enroute_altn),
      ...this.toOfpArray(ofp.enroute_station),
      ...this.toOfpArray(ofp.etops?.entry),
      ...this.toOfpArray(ofp.etops?.exit),
      ...this.toOfpArray(ofp.etops?.suitable_airport),
    ];
  }

  private toNotamData(record: SimbriefNotam): AirportNotamData | null {
    const notamId = this.readOfpText(record.notam_id);
    const dateCreated = this.toOfpDate(record.date_created);
    const dateEffective = this.toOfpDate(record.date_effective);
    const dateModified = this.toOfpDate(record.date_modified);

    if (
      notamId.length === 0 ||
      dateCreated === null ||
      dateEffective === null ||
      dateModified === null
    ) {
      return null;
    }

    return {
      notamId,
      dateCreated,
      dateEffective,
      dateExpire: this.toOfpDate(record.date_expire),
      dateModified,
      html: this.readOfpText(record.notam_html),
      text: this.readOfpText(record.notam_text),
      raw: this.readOfpText(record.notam_raw),
      nrc: this.readOfpText(record.notam_nrc),
      qcode: this.readOfpText(record.notam_qcode),
      qcodeCategory: this.readOfpText(record.notam_qcode_category),
      qcodeSubject: this.readOfpText(record.notam_qcode_subject),
      qcodeStatus: this.readOfpText(record.notam_qcode_status),
    };
  }

  private toOfpArray<T>(value: T | T[] | undefined | null): T[] {
    if (value === undefined || value === null) {
      return [];
    }

    return Array.isArray(value) ? value : [value];
  }

  private readOfpText(value: string | EmptyElement | undefined): string {
    return typeof value === 'string' ? value : '';
  }

  private toOfpDate(value: string | EmptyElement | undefined): Date | null {
    const text = this.readOfpText(value);

    if (text.length === 0) {
      return null;
    }

    const date = new Date(text);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  private collectCrewMembers(ofp: OperationalFlightPlan): CrewMember[] {
    const crew = ofp.crew;

    if (!crew) {
      return [];
    }

    const members: CrewMember[] = [];
    const [firstOfficer] = this.toCrewNames(crew.fo);
    const [purser] = this.toCrewNames(crew.pu);

    if (firstOfficer) {
      members.push({ role: CrewRole.fo, name: firstOfficer });
    }

    if (purser) {
      members.push({ role: CrewRole.pu, name: purser });
    }

    for (const name of this.toCrewNames(crew.fa)) {
      members.push({ role: CrewRole.fa, name });
    }

    return members;
  }

  private countCabinCrew(crew?: Crew): number {
    if (!crew) {
      return 0;
    }

    const pursers = this.toCrewNames(crew.pu).length > 0 ? 1 : 0;

    return pursers + this.toCrewNames(crew.fa).length;
  }

  private toCrewNames(value: unknown): string[] {
    if (typeof value === 'string') {
      const name = value.trim();

      return name.length > 0 ? [name] : [];
    }

    if (Array.isArray(value)) {
      return value.flatMap((entry: unknown) => this.toCrewNames(entry));
    }

    if (typeof value === 'object' && value !== null) {
      return Object.values(value).flatMap((entry: unknown) =>
        this.toCrewNames(entry),
      );
    }

    return [];
  }

  private async assignImportedRunways(
    flightId: string,
    departureAirportId: string,
    destinationAirportId: string,
    ofp: OperationalFlightPlan,
  ): Promise<void> {
    const departureRunwayId = await this.resolveRunwayId(
      departureAirportId,
      ofp.origin.plan_rwy,
    );
    if (departureRunwayId) {
      await this.flightsRepository.updateDepartureRunway(
        flightId,
        departureRunwayId,
      );
    }

    const arrivalRunwayId = await this.resolveRunwayId(
      destinationAirportId,
      ofp.destination.plan_rwy,
    );
    if (arrivalRunwayId) {
      await this.flightsRepository.updateArrivalRunway(
        flightId,
        arrivalRunwayId,
      );
    }
  }

  private async resolveRunwayId(
    airportId: string,
    designator?: string,
  ): Promise<string | null> {
    if (!designator) {
      return null;
    }

    const query = new GetRunwayByDesignatorQuery(airportId, designator);
    return this.queryBus.execute(query);
  }

  private collectAlternateCandidates(
    ofp: OperationalFlightPlan,
  ): AlternateAirportCandidate[] {
    const candidates: AlternateAirportCandidate[] = [];

    for (const airport of toOfpArray(ofp.alternate)) {
      if (airport.icao_code) {
        candidates.push({
          icaoCode: airport.icao_code,
          type: AirportType.DestinationAlternate,
        });
      }
    }

    if (ofp.enroute_altn?.icao_code) {
      candidates.push({
        icaoCode: ofp.enroute_altn.icao_code,
        type: AirportType.EnrouteAlternate,
      });
    }

    if (ofp.etops?.entry?.icao_code) {
      candidates.push({
        icaoCode: ofp.etops.entry.icao_code,
        type: AirportType.EtopsEntry,
      });
    }

    if (ofp.etops?.exit?.icao_code) {
      candidates.push({
        icaoCode: ofp.etops.exit.icao_code,
        type: AirportType.EtopsExit,
      });
    }

    for (const icaoCode of this.collectEtopsSuitableIcaoCodes(ofp)) {
      candidates.push({ icaoCode, type: AirportType.EtopsSuitable });
    }

    return this.dedupeByIcaoCode(candidates);
  }

  private collectEtopsSuitableIcaoCodes(ofp: OperationalFlightPlan): string[] {
    const etops = ofp.etops;

    if (!etops) {
      return [];
    }

    const diversionAirports = [
      ...this.toOfpArray(etops.entry?.div_airport),
      ...this.toOfpArray(etops.exit?.div_airport),
    ];

    return [
      ...diversionAirports.map((airport) => airport.icao_code),
      ...this.toOfpArray(etops.suitable_airport).map(
        (airport) => airport.icao_code,
      ),
    ].filter((icaoCode): icaoCode is string => Boolean(icaoCode));
  }

  private dedupeByIcaoCode(
    candidates: AlternateAirportCandidate[],
  ): AlternateAirportCandidate[] {
    const seen = new Set<string>();

    return candidates.filter((candidate) => {
      if (seen.has(candidate.icaoCode)) {
        return false;
      }

      seen.add(candidate.icaoCode);

      return true;
    });
  }

  private airportIdResolver(
    alternateAirports: ResolvedAlternateAirport[],
  ): AirportIdResolver {
    const airportIdByIcaoCode = new Map(
      alternateAirports.map((airport) => [airport.icaoCode, airport.airportId]),
    );

    return (icaoCode: string): string | undefined =>
      airportIdByIcaoCode.get(icaoCode);
  }

  private async storeEtopsSnapshot(
    flightId: string,
    ofp: OperationalFlightPlan,
    resolveAirportId: AirportIdResolver,
  ): Promise<void> {
    if (!ofp.etops) {
      return;
    }

    const mapData = await this.resolveRouteMapData(ofp);

    await this.flightsRepository.replaceEtopsSnapshot(flightId, {
      rings: mapEtopsRings(ofp.etops, mapData),
      points: mapEtopsPoints(ofp.etops, resolveAirportId, readOfpMassUnit(ofp)),
      airports: mapEtopsAirports(ofp.etops, resolveAirportId),
    });
  }

  private async storeOceanicSnapshot(
    flightId: string,
    ofp: OperationalFlightPlan,
  ): Promise<void> {
    const mapData = await this.resolveRouteMapData(ofp);

    await this.flightsRepository.replaceOceanicSnapshot(flightId, {
      ...resolveOceanicRouting(ofp, mapData),
      tracks: mapOceanicTracks(ofp),
    });
  }

  private async resolveRouteMapData(
    ofp: OperationalFlightPlan,
  ): Promise<RouteMapData | null> {
    const url = this.readOfpText(ofp.map_data);

    if (url.length === 0) {
      return null;
    }

    return this.simbriefClient.findRouteMapData(url);
  }

  private async resolveAlternateAirports(
    candidates: AlternateAirportCandidate[],
  ): Promise<ResolvedAlternateAirport[]> {
    // Alternates are resolved the same way as origin/destination: any ICAO not
    // already stored is imported from SkyLink, so an unknown airport no longer
    // aborts the import.
    return Promise.all(
      candidates.map(async (candidate) => {
        const command = new ImportAirportByIcaoCommand(candidate.icaoCode);
        const imported = await this.commandBus.execute(command);

        return { ...candidate, ...imported };
      }),
    );
  }

  private mapFuelBreakdown(
    ofp: OperationalFlightPlan,
    unit: OfpMassUnit,
  ): FuelBreakdown {
    // MEL/ATC/WXX/EXTRA/TANKERING come from the OFP's additional-fuel buckets
    // (fuel_extra.bucket); `block` stays consistent with the `blockFuel` summary.
    return {
      block: this.ofpWeightToTons(ofp.fuel.plan_ramp, unit),
      taxi: this.ofpWeightToTons(ofp.fuel.taxi, unit),
      trip: this.ofpWeightToTons(ofp.fuel.enroute_burn, unit),
      alternate: this.ofpWeightToTons(ofp.fuel.alternate_burn, unit),
      reserve: this.ofpWeightToTons(ofp.fuel.reserve, unit),
      contingencyType: ofp.general.cont_rule,
      contingencyAmount: this.ofpWeightToTons(ofp.fuel.contingency, unit),
      mel: this.additionalFuelTons(ofp, 'MEL', unit),
      atc: this.additionalFuelTons(ofp, 'ATC', unit),
      wxx: this.additionalFuelTons(ofp, 'WXX', unit),
      extra: this.additionalFuelTons(ofp, 'EXTRA', unit),
      tankering: this.additionalFuelTons(ofp, 'TANKERING', unit),
      etops: this.ofpWeightToTons(ofp.fuel.etops, unit),
      minTakeoff: this.ofpWeightToTons(ofp.fuel.min_takeoff, unit),
      planTakeoff: this.ofpWeightToTons(ofp.fuel.plan_takeoff, unit),
      planLanding: this.ofpWeightToTons(ofp.fuel.plan_landing, unit),
      averageFuelFlow: this.ofpWeightToTons(ofp.fuel.avg_fuel_flow, unit),
      maxTanks: this.ofpWeightToTons(ofp.fuel.max_tanks, unit),
    };
  }

  private additionalFuelTons(
    ofp: OperationalFlightPlan,
    label: string,
    unit: OfpMassUnit,
  ): number {
    const bucket = ofp.fuel_extra?.bucket?.find((b) => b.label === label);
    return bucket ? this.ofpWeightToTons(bucket.fuel, unit) : 0;
  }

  private ofpWeightToTons(input: string, unit: OfpMassUnit): number {
    return toTons(Number(input), unit);
  }

  private plannedPassengerMass(
    ofp: OperationalFlightPlan,
    unit: OfpMassUnit,
  ): number | null {
    const passengers = Number(ofp.weights.pax_count);

    if (!Number.isFinite(passengers) || passengers <= 0) {
      return null;
    }

    const allowanceKg =
      (this.ofpWeightToTons(ofp.weights.payload, unit) -
        this.ofpWeightToTons(ofp.weights.cargo, unit)) *
      1000;

    if (!Number.isFinite(allowanceKg) || allowanceKg <= 0) {
      return null;
    }

    return Math.floor((allowanceKg / passengers) * 10) / 10;
  }

  private ofpTimeToDate(input: string): Date {
    return new Date(Number(input) * 1000);
  }

  private deriveServiceType(ofp: OperationalFlightPlan): FlightServiceType {
    const reported = ofp.weights.pax_count?.trim();

    if (!reported) {
      return FlightServiceType.Passenger;
    }

    const passengers = Number(reported);

    if (!Number.isFinite(passengers)) {
      return FlightServiceType.Passenger;
    }

    return passengers === 0
      ? FlightServiceType.Cargo
      : FlightServiceType.Passenger;
  }
}
