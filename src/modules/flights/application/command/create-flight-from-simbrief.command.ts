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
import { FlightTracking } from '../../model/flight.model';
import {
  AlternateAirportRequest,
  CreateFlightRequest,
} from '../../infra/http/request/flight.dto';
import { ImportedAirport } from '../../../airports/model/airport.model';
import { ReplaceAirportNotamsCommand } from '../../../airports/application/command/notam/replace-airport-notams.command';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { GetRunwayByDesignatorQuery } from '../../../airports/application/query/runway/get-runway-by-designator.query';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { AssignCrewToFlightCommand } from '../../../crew/application/command/assign-crew-to-flight.command';
import { readOfpMassUnit, toKilograms } from '../../model/mapper/ofp.mapper';
import {
  collectAirportNotams,
  collectAlternateCandidates,
  collectCrewMembers,
  deriveServiceType,
  estimatedSchedule,
  mapPlanFacts,
  mapPlannedLoadsheet,
  readOfpText,
  scheduledTimes,
} from '../../model/mapper/simbrief-plan.mapper';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { seatPassengersKeepingWeights } from '../../model/calculation/loadsheet.calculation';
import {
  assertCanImportFlight,
  assertCanImportPassengers,
} from '../../model/policy/flight.policy';
import { FlightPlanSnapshotWriter } from '../../infra/service/flight-plan-snapshot.writer';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { MarkAsReadyCommand } from './mark-as-ready.command';
import { CheckInPilotCommand } from './check-in-pilot.command';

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
    private readonly planSnapshots: FlightPlanSnapshotWriter,
    private readonly planRevisions: FlightPlanRevisionsRepository,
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

    const registration = readOfpText(ofp.aircraft.reg).trim().toUpperCase();
    const aircraftType = readOfpText(ofp.aircraft.icaocode)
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

    const alternateCandidates = collectAlternateCandidates(ofp);

    const [[departureAirport, destinationAirport], alternateAirports] =
      await Promise.all([
        Promise.all([
          this.commandBus.execute(departureAirportCommand),
          this.commandBus.execute(destinationAirportCommand),
        ]),
        this.planSnapshots.resolveAlternateAirports(alternateCandidates),
      ]);
    const departureAirportId = departureAirport.airportId;
    const destinationAirportId = destinationAirport.airportId;

    const unit = readOfpMassUnit(ofp);
    const loadsheet = seatPassengersKeepingWeights(
      mapPlannedLoadsheet(ofp),
      totalSeats,
    );

    const callsign = `${operator.icaoCode}${ofp.general.flight_number}`;
    const filedAtcCallsign = readOfpText(ofp.atc?.callsign).trim();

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
      serviceType: deriveServiceType(ofp),
      destinationAirportId: destinationAirportId,
      timesheet: {
        scheduled: scheduledTimes(ofp),
      },
      loadsheet,
      alternateAirports: alternateAirports.map(
        ({ airportId, type }): AlternateAirportRequest => ({ airportId, type }),
      ),
    } as CreateFlightRequest;

    await this.flightsRepository.create(flightId, flightData, initiatorId);
    const importedRevisionId = await this.planRevisions.recordImported(
      flightId,
      mapPlanFacts(ofp),
    );
    await this.loadsheetsRepository.issueRevision(
      flightId,
      loadsheet,
      initiatorId,
      importedRevisionId,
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

    await this.planSnapshots.write(
      flightId,
      ofp,
      this.planSnapshots.airportIdResolver(alternateAirports),
      await this.planSnapshots.findRouteMapData(ofp),
    );

    const crewMembers = collectCrewMembers(ofp);
    const assignCrewCommand = new AssignCrewToFlightCommand(
      flightId,
      operator.id,
      crewMembers,
    );
    await this.commandBus.execute(assignCrewCommand);

    const replaceNotamsCommand = new ReplaceAirportNotamsCommand(
      collectAirportNotams(ofp),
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
        new CheckInPilotCommand(flightId, initiatorId, estimatedSchedule(ofp)),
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
}
