import { Module } from '@nestjs/common';
import { WaypointsModule } from '../waypoints/waypoints.module';
import { PrismaModule } from '../../core/provider/prisma/prisma.module';
import { AdsbModule } from '../../core/provider/adsb/adsb.module';
import { DiscordModule } from '../../core/provider/discord/discord.module';
import { SimbriefModule } from '../../core/provider/simbrief/simbrief.module';
import { FlightsRepository } from './infra/database/repository/flights.repository';
import { FlightLoadsheetsRepository } from './infra/database/repository/flight-loadsheets.repository';
import { FlightFuelPlanRepository } from './infra/database/repository/flight-fuel-plan.repository';
import { EventsRepository } from './infra/database/repository/events.repository';
import { GroundHandlingRepository } from './infra/database/repository/ground-handling.repository';
import { ProfileRecordingRepository } from './infra/database/repository/profile-recording.repository';
import { TransponderStatusRepository } from './infra/cache/transponder-status.repository';
import { DiversionRepository } from './infra/database/repository/diversion.repository';
import { EmergencyRepository } from './infra/database/repository/emergency.repository';
import { SendFlightBriefingListener } from './application/event/internal/send-flight-briefing.listener';
import { AirportOsmImportListener } from './application/event/external/airport-osm-import.listener';
import { AssignPlannedRunwaysAtAirportHandler } from './application/command/assign-planned-runways-at-airport.command';
import { PassengersBoardingNotificationListener } from './application/event/internal/passengers-boarding-notification.listener';
import { FlightArrivalNotificationListener } from './application/event/internal/flight-arrival-notification.listener';
import { SendPreliminaryLoadsheetListener } from './application/event/internal/send-preliminary-loadsheet.listener';
import { SendFinalLoadsheetListener } from './application/event/internal/send-final-loadsheet.listener';
import { SendDelayAllocationRequestListener } from './application/event/internal/send-delay-allocation-request.listener';
import { SendDelayApprovalListener } from './application/event/internal/send-delay-approval.listener';
import { CreateFlightAction } from './infra/http/action/flight/create-flight.action';
import { CreateFlightFromSimbriefAction } from './infra/http/action/flight/create-flight-from-simbrief.action';
import { PositionService } from './infra/service/position.service';
import { FlightPlanSnapshotWriter } from './infra/service/flight-plan-snapshot.writer';
import { FlightPlanRevisionsRepository } from './infra/database/repository/flight-plan-revisions.repository';
import { ListFlightsAction } from './infra/http/action/flight/list-flights.action';
import { GetFlightAction } from './infra/http/action/flight/get-flight.action';
import { RemoveFlightAction } from './infra/http/action/flight/remove-flight.action';
import { UpdatePreliminaryLoadsheetAction } from './infra/http/action/loadsheet/update-preliminary-loadsheet.action';
import { RegeneratePreliminaryLoadsheetAction } from './infra/http/action/loadsheet/regenerate-preliminary-loadsheet.action';
import { GetFlightPlanRevisionsAction } from './infra/http/action/flight-plan/get-flight-plan-revisions.action';
import { CheckFlightPlanRevisionAction } from './infra/http/action/flight-plan/check-flight-plan-revision.action';
import { AcceptFlightPlanRevisionAction } from './infra/http/action/flight-plan/accept-flight-plan-revision.action';
import { RejectFlightPlanRevisionAction } from './infra/http/action/flight-plan/reject-flight-plan-revision.action';
import { GetFlightPlanRevisionsHandler } from './application/query/get-flight-plan-revisions.query';
import { RecordFlightPlanRevisionHandler } from './application/command/record-flight-plan-revision.command';
import { CheckFlightPlanRevisionHandler } from './application/command/check-flight-plan-revision.command';
import { WatchFlightPlansHandler } from './application/command/watch-flight-plans.command';
import { AcceptFlightPlanRevisionHandler } from './application/command/accept-flight-plan-revision.command';
import { RejectFlightPlanRevisionHandler } from './application/command/reject-flight-plan-revision.command';
import { ExpireFlightPlanRevisionListener } from './application/event/internal/expire-flight-plan-revision.listener';
import { FlightPlanLoadsheetProposer } from './infra/service/flight-plan-loadsheet.proposer';
import { FlightPlanWatchService } from './infra/service/flight-plan-watch.service';
import { ListFlightLoadsheetsAction } from './infra/http/action/loadsheet/list-flight-loadsheets.action';
import { UpdateScheduledTimesheetAction } from './infra/http/action/timesheet/update-scheduled-timesheet.action';
import { UpdatePredictedTimesheetAction } from './infra/http/action/timesheet/update-predicted-timesheet.action';
import { ChangeFlightVisibilityAction } from './infra/http/action/tracking/change-flight-visibility.action';
import { ReportTransponderStatusAction } from './infra/http/action/tracking/report-transponder-status.action';
import { ReportProfileChunkAction } from './infra/http/action/tracking/report-profile-chunk.action';
import { GetProfileRecordingAction } from './infra/http/action/tracking/get-profile-recording.action';
import { UpdateFlightAction } from './infra/http/action/flight/update-flight.action';
import { UpdateAtcCallsignAction } from './infra/http/action/flight/update-atc-callsign.action';
import { UpdateDepartureParkingPositionAction } from './infra/http/action/parking-position/update-departure-parking-position.action';
import { UpdateArrivalParkingPositionAction } from './infra/http/action/parking-position/update-arrival-parking-position.action';
import { ReportParkedStandAction } from './infra/http/action/parking-position/report-parked-stand.action';
import { UpdateDepartureRunwayAction } from './infra/http/action/runway/update-departure-runway.action';
import { UpdateArrivalRunwayAction } from './infra/http/action/runway/update-arrival-runway.action';
import { ReportFixFuelAction } from './infra/http/action/route/report-fix-fuel.action';
import { MarkFlightAsReadyAction } from './infra/http/action/lifecycle/mark-flight-as-ready.action';
import { AssignCaptainAction } from './infra/http/action/lifecycle/assign-captain.action';
import { CheckInPilotAction } from './infra/http/action/lifecycle/check-in-pilot.action';
import { StartBoardingAction } from './infra/http/action/lifecycle/start-boarding.action';
import { ReportGroundHandlingAction } from './infra/http/action/lifecycle/report-ground-handling.action';
import { ReportTurnaroundServiceAction } from './infra/http/action/lifecycle/report-turnaround-service.action';
import { FinishBoardingAction } from './infra/http/action/lifecycle/finish-boarding.action';
import { ReportOffBlockAction } from './infra/http/action/lifecycle/report-off-block.action';
import { ReportTakeoffAction } from './infra/http/action/lifecycle/report-takeoff.action';
import { ReportArrivalAction } from './infra/http/action/lifecycle/report-arrival.action';
import { ReportOnBlockAction } from './infra/http/action/lifecycle/report-on-block.action';
import { StartOffboardingAction } from './infra/http/action/lifecycle/start-offboarding.action';
import { FinishOffboardingAction } from './infra/http/action/lifecycle/finish-offboarding.action';
import { CloseFlightAction } from './infra/http/action/lifecycle/close-flight.action';
import { ReportDiversionAction } from './infra/http/action/diversion/report-diversion.action';
import { GetDiversionAction } from './infra/http/action/diversion/get-diversion.action';
import { UpdateDiversionAction } from './infra/http/action/diversion/update-diversion.action';
import { DeclareEmergencyAction } from './infra/http/action/emergency/declare-emergency.action';
import { UpdateEmergencyAction } from './infra/http/action/emergency/update-emergency.action';
import { ResolveEmergencyAction } from './infra/http/action/emergency/resolve-emergency.action';
import { ListEmergenciesAction } from './infra/http/action/emergency/list-emergencies.action';
import { ListEventsAction } from './infra/http/action/events/list-events.action';
import { GetOfpAction } from './infra/http/action/ofp/get-ofp.action';
import { GetPlannedRouteAction } from './infra/http/action/route/get-planned-route.action';
import { GetOceanicCrossingAction } from './infra/http/action/oceanic/get-oceanic-crossing.action';
import { GetEtopsBriefingAction } from './infra/http/action/etops/get-etops-briefing.action';
import { GetPathAction } from './infra/http/action/path/get-path.action';
import { ListMyFlightHistoryAction } from './infra/http/action/history/list-my-flight-history.action';
import { GetLivePathAction } from './infra/http/action/path/get-live-path.action';
import { ListLiveFlightsAction } from './infra/http/action/live/list-live-flights.action';
import { ListRecentFlightsAction } from './infra/http/action/live/list-recent-flights.action';
import { GetLivePathHandler } from './application/query/path/get-live-path.query';
import { ListLiveFlightsHandler } from './application/query/live/list-live-flights.query';
import { ListRecentFlightsHandler } from './application/query/live/list-recent-flights.query';
import { LivePositionsService } from './infra/service/live-positions.service';
import { DeclareEmergencyHandler } from './application/command/emergency/declare-emergency.command';
import { UpdateEmergencyHandler } from './application/command/emergency/update-emergency.command';
import { ResolveEmergencyHandler } from './application/command/emergency/resolve-emergency.command';
import { ListEmergenciesHandler } from './application/query/emergency/list-emergencies.query';
import { MarkFlightAsReadyHandler } from './application/command/mark-as-ready.command';
import { AssignCaptainHandler } from './application/command/assign-captain.command';
import { PinFlightCabinLayoutHandler } from './application/command/pin-flight-cabin-layout.command';
import { GetFlightManifestContextHandler } from './application/query/get-flight-manifest-context.query';
import { GetFlightHandler } from './application/query/get-flight.query';
import { ListFlightsV2Action } from './infra/http/action/flight-v2/list-flights-v2.action';
import { ListFlightAirportsAction } from './infra/http/action/flight-v2/list-flight-airports.action';
import { ListFlightCaptainsAction } from './infra/http/action/flight-v2/list-flight-captains.action';
import { ListFlightAirportsHandler } from './application/query/list-flight-airports.query';
import { ListFlightCaptainsHandler } from './application/query/list-flight-captains.query';
import { ListAllFlightsHandler } from './application/query/list-all-flights.query';
import { GetAircraftFlightHistoryHandler } from './application/query/get-aircraft-flight-history.query';
import { RemoveFlightHandler } from './application/command/remove-flight.command';
import { ListAbandonedFlightsHandler } from './application/query/list-abandoned-flights.query';
import { CloseAbandonedFlightHandler } from './application/command/close-abandoned-flight.command';
import { CloseFlightNotOnBlockHandler } from './application/command/close-flight-not-on-block.command';
import { CancelFlightHandler } from './application/command/cancellation/cancel-flight.command';
import { CancelAbandonedFlightHandler } from './application/command/cancellation/cancel-abandoned-flight.command';
import { GetFlightCancellationHandler } from './application/query/cancellation/get-flight-cancellation.query';
import { CancellationRepository } from './infra/database/repository/cancellation.repository';
import { CancelFlightAction } from './infra/http/action/cancellation/cancel-flight.action';
import { GetFlightCancellationAction } from './infra/http/action/cancellation/get-flight-cancellation.action';
import { CheckInPilotForFlightHandler } from './application/command/check-in-pilot.command';
import { StartBoardingHandler } from './application/command/start-boarding.command';
import { ReportGroundHandlingHandler } from './application/command/report-ground-handling.command';
import { ReportTurnaroundServiceHandler } from './application/command/report-turnaround-service.command';
import { ReportTransponderStatusHandler } from './application/command/report-transponder-status.command';
import { RecordProfileChunkHandler } from './application/command/record-profile-chunk.command';
import { FinishBoardingHandler } from './application/command/finish-boarding.command';
import { ReportOffBlockHandler } from './application/command/report-off-block.command';
import { ReportTakeoffHandler } from './application/command/report-takeoff.command';
import { ReportArrivalHandler } from './application/command/report-arrival.command';
import { ReportOnBlockHandler } from './application/command/report-on-block.command';
import { FinishOffboardingHandler } from './application/command/finish-offboarding.command';
import { StartOffboardingHandler } from './application/command/start-offboarding.command';
import { UpdatePreliminaryLoadsheetHandler } from './application/command/update-preliminary-loadsheet.command';
import { RegeneratePassengerManifestHandler } from './application/command/regenerate-passenger-manifest.command';
import { RecordLoadsheetCabinSplitHandler } from './application/command/record-loadsheet-cabin-split.command';
import { CloseFlightHandler } from './application/command/close-flight.command';
import { UpdateScheduledTimesheetHandler } from './application/command/update-scheduled-timesheet.command';
import { UpdatePredictedTimesheetHandler } from './application/command/update-predicted-timesheet.command';
import { CreateFlightHandler } from './application/command/create-flight.command';
import { CreateFlightFromSimbriefHandler } from './application/command/create-flight-from-simbrief.command';
import { GetOfpHandler } from './application/query/get-ofp.query';
import { GetPlannedRouteHandler } from './application/query/get-planned-route.query';
import { GetOceanicCrossingHandler } from './application/query/get-oceanic-crossing.query';
import { GetEtopsBriefingHandler } from './application/query/get-etops-briefing.query';
import { ListFlightLoadsheetsHandler } from './application/query/list-flight-loadsheets.query';
import { GetCurrentLoadsheetHandler } from './application/query/get-current-loadsheet.query';
import { GetFinalLoadsheetHandler } from './application/query/get-final-loadsheet.query';
import { GetPathHandler } from './application/query/path/get-path.query';
import { ListMyFlightHistoryHandler } from './application/query/history/list-my-flight-history.query';
import { OutlineClosedFlightPathsHandler } from './application/command/path/outline-closed-flight-paths.command';
import { GetFlightTrackingHandler } from './application/query/get-flight-tracking.query';
import { ChangeFlightVisibilityHandler } from './application/command/change-flight-visibility.command';
import { UpdateFlightHandler } from './application/command/update-flight.command';
import { UpdateAtcCallsignHandler } from './application/command/update-atc-callsign.command';
import { UpdateDepartureParkingPositionHandler } from './application/command/update-departure-parking-position.command';
import { UpdateDepartureRunwayHandler } from './application/command/update-departure-runway.command';
import { UpdateArrivalParkingPositionHandler } from './application/command/update-arrival-parking-position.command';
import { ReportParkedStandHandler } from './application/command/report-parked-stand.command';
import { UpdateArrivalRunwayHandler } from './application/command/update-arrival-runway.command';
import { AssignPlannedRunwaysHandler } from './application/command/assign-planned-runways.command';
import { ReportFixFuelHandler } from './application/command/report-fix-fuel.command';
import { ListEventsHandler } from './application/query/events/list-events.query';
import { ListGroundHandlingHandler } from './application/query/list-ground-handling.query';
import { GetTransponderStatusHandler } from './application/query/get-transponder-status.query';
import { GetProfileRecordingHandler } from './application/query/get-profile-recording.query';
import { GetDiversionHandler } from './application/query/diversion/get-diversion.query';
import { ReportFlightDiversionHandler } from './application/command/diversion/report-flight-diversion.command';
import { UpdateFlightDiversionHandler } from './application/command/diversion/update-flight-diversion.command';
import { FlightEventsGateway } from './infra/gateway/flight-events.gateway';
import { JwtTokenVerifier } from '../../core/http/auth/jwt-token.verifier';
import { RecordFlightEventListener } from './application/event/internal/record-flight-event.listener';
import { FlightCacheListener } from './application/event/internal/flight-cache.listener';
import { OffBlockDelayListener } from './application/event/internal/off-block-delay.listener';
import { DetectTakeoffListener } from './application/event/internal/detect-takeoff.listener';
import { DetectOffBlockListener } from './application/event/internal/detect-off-block.listener';
import { DetectArrivalListener } from './application/event/internal/detect-arrival.listener';
import { DelayRepository } from './infra/database/repository/delay.repository';
import { GetDelayRequestHandler } from './application/query/delay/get-delay-request.query';
import { IsFlightDelayClearedHandler } from './application/query/delay/is-flight-delay-cleared.query';
import { ListDelayRequestsHandler } from './application/query/delay/list-delay-requests.query';
import { ReportDelayHandler } from './application/command/delay/report-delay.command';
import { RemoveDelayReportHandler } from './application/command/delay/remove-delay-report.command';
import { AcceptDelayReportHandler } from './application/command/delay/accept-delay-report.command';
import { RejectDelayReportHandler } from './application/command/delay/reject-delay-report.command';
import { GetArrivalParkingPositionHandler } from './application/query/get-arrival-parking-position.query';
import { GetRepositionDataHandler } from './application/query/reposition/get-reposition-data.query';
import { GetFlightCompletionStatsHandler } from './application/query/get-flight-completion-stats.query';
import { GetCompletedFlightsByCaptainHandler } from './application/query/get-completed-flights-by-captain.query';
import { GetDelayRequestAction } from './infra/http/action/delay/get-delay-request.action';
import { ListDelayReportsAction } from './infra/http/action/delay/list-delay-reports.action';
import { ReportDelayAction } from './infra/http/action/delay/report-delay.action';
import { RemoveDelayReportAction } from './infra/http/action/delay/remove-delay-report.action';
import { AcceptDelayReportAction } from './infra/http/action/delay/accept-delay-report.action';
import { RejectDelayReportAction } from './infra/http/action/delay/reject-delay-report.action';
import { ScheduledJobsModule } from '../../core/scheduling/scheduled-jobs.module';

@Module({
  imports: [
    WaypointsModule,
    PrismaModule,
    ScheduledJobsModule,
    DiscordModule,
    AdsbModule,
    SimbriefModule,
  ],
  controllers: [
    CreateFlightAction,
    CreateFlightFromSimbriefAction,
    ListFlightsAction,
    ListFlightsV2Action,
    ListFlightAirportsAction,
    ListFlightCaptainsAction,
    ListDelayReportsAction,
    GetFlightAction,
    UpdateFlightAction,
    UpdateAtcCallsignAction,
    RemoveFlightAction,
    UpdatePreliminaryLoadsheetAction,
    RegeneratePreliminaryLoadsheetAction,
    GetFlightPlanRevisionsAction,
    CheckFlightPlanRevisionAction,
    AcceptFlightPlanRevisionAction,
    RejectFlightPlanRevisionAction,
    ListFlightLoadsheetsAction,
    UpdateScheduledTimesheetAction,
    UpdatePredictedTimesheetAction,
    ChangeFlightVisibilityAction,
    ReportTransponderStatusAction,
    ReportProfileChunkAction,
    GetProfileRecordingAction,
    UpdateDepartureParkingPositionAction,
    UpdateArrivalParkingPositionAction,
    ReportParkedStandAction,
    UpdateDepartureRunwayAction,
    UpdateArrivalRunwayAction,
    ReportFixFuelAction,
    MarkFlightAsReadyAction,
    AssignCaptainAction,
    CheckInPilotAction,
    StartBoardingAction,
    ReportGroundHandlingAction,
    ReportTurnaroundServiceAction,
    FinishBoardingAction,
    ReportOffBlockAction,
    ReportTakeoffAction,
    ReportArrivalAction,
    ReportOnBlockAction,
    StartOffboardingAction,
    FinishOffboardingAction,
    CloseFlightAction,
    CancelFlightAction,
    GetFlightCancellationAction,
    ReportDiversionAction,
    GetDiversionAction,
    UpdateDiversionAction,
    DeclareEmergencyAction,
    UpdateEmergencyAction,
    ResolveEmergencyAction,
    ListEmergenciesAction,
    ListEventsAction,
    GetOfpAction,
    GetPlannedRouteAction,
    GetOceanicCrossingAction,
    GetEtopsBriefingAction,
    GetPathAction,
    ListMyFlightHistoryAction,
    GetLivePathAction,
    ListLiveFlightsAction,
    ListRecentFlightsAction,
    GetDelayRequestAction,
    ReportDelayAction,
    RemoveDelayReportAction,
    AcceptDelayReportAction,
    RejectDelayReportAction,
  ],
  providers: [
    PositionService,
    LivePositionsService,
    SendFlightBriefingListener,
    AirportOsmImportListener,
    AssignPlannedRunwaysAtAirportHandler,
    PassengersBoardingNotificationListener,
    FlightArrivalNotificationListener,
    SendPreliminaryLoadsheetListener,
    SendFinalLoadsheetListener,
    SendDelayAllocationRequestListener,
    SendDelayApprovalListener,
    FlightsRepository,
    CancellationRepository,
    FlightLoadsheetsRepository,
    FlightFuelPlanRepository,
    FlightPlanRevisionsRepository,
    FlightPlanSnapshotWriter,
    FlightPlanLoadsheetProposer,
    FlightPlanWatchService,
    EventsRepository,
    GroundHandlingRepository,
    TransponderStatusRepository,
    ProfileRecordingRepository,
    DiversionRepository,
    EmergencyRepository,
    DeclareEmergencyHandler,
    UpdateEmergencyHandler,
    ResolveEmergencyHandler,
    ListEmergenciesHandler,
    MarkFlightAsReadyHandler,
    AssignCaptainHandler,
    PinFlightCabinLayoutHandler,
    GetFlightManifestContextHandler,
    GetFlightHandler,
    ListAllFlightsHandler,
    ListFlightAirportsHandler,
    ListFlightCaptainsHandler,
    GetAircraftFlightHistoryHandler,
    RemoveFlightHandler,
    ListAbandonedFlightsHandler,
    CloseAbandonedFlightHandler,
    CloseFlightNotOnBlockHandler,
    CancelFlightHandler,
    CancelAbandonedFlightHandler,
    GetFlightCancellationHandler,
    CheckInPilotForFlightHandler,
    StartBoardingHandler,
    ReportGroundHandlingHandler,
    ReportTurnaroundServiceHandler,
    ReportTransponderStatusHandler,
    RecordProfileChunkHandler,
    FinishBoardingHandler,
    GetFlightPlanRevisionsHandler,
    RecordFlightPlanRevisionHandler,
    CheckFlightPlanRevisionHandler,
    WatchFlightPlansHandler,
    AcceptFlightPlanRevisionHandler,
    RejectFlightPlanRevisionHandler,
    ReportOffBlockHandler,
    ReportTakeoffHandler,
    ReportArrivalHandler,
    ReportOnBlockHandler,
    StartOffboardingHandler,
    FinishOffboardingHandler,
    UpdatePreliminaryLoadsheetHandler,
    RegeneratePassengerManifestHandler,
    RecordLoadsheetCabinSplitHandler,
    UpdateScheduledTimesheetHandler,
    UpdatePredictedTimesheetHandler,
    CloseFlightHandler,
    CreateFlightHandler,
    CreateFlightFromSimbriefHandler,
    GetOfpHandler,
    GetPlannedRouteHandler,
    GetOceanicCrossingHandler,
    GetEtopsBriefingHandler,
    ListFlightLoadsheetsHandler,
    GetCurrentLoadsheetHandler,
    GetFinalLoadsheetHandler,
    GetPathHandler,
    ListMyFlightHistoryHandler,
    OutlineClosedFlightPathsHandler,
    GetLivePathHandler,
    ListLiveFlightsHandler,
    ListRecentFlightsHandler,
    GetFlightTrackingHandler,
    ChangeFlightVisibilityHandler,
    UpdateFlightHandler,
    UpdateAtcCallsignHandler,
    UpdateDepartureParkingPositionHandler,
    UpdateDepartureRunwayHandler,
    UpdateArrivalParkingPositionHandler,
    ReportParkedStandHandler,
    UpdateArrivalRunwayHandler,
    AssignPlannedRunwaysHandler,
    ReportFixFuelHandler,
    ListEventsHandler,
    ListGroundHandlingHandler,
    GetTransponderStatusHandler,
    GetProfileRecordingHandler,
    GetDiversionHandler,
    ReportFlightDiversionHandler,
    UpdateFlightDiversionHandler,
    FlightEventsGateway,
    JwtTokenVerifier,
    RecordFlightEventListener,
    ExpireFlightPlanRevisionListener,
    FlightCacheListener,
    OffBlockDelayListener,
    DetectTakeoffListener,
    DetectOffBlockListener,
    DetectArrivalListener,
    DelayRepository,
    GetDelayRequestHandler,
    IsFlightDelayClearedHandler,
    ListDelayRequestsHandler,
    ReportDelayHandler,
    RemoveDelayReportHandler,
    AcceptDelayReportHandler,
    RejectDelayReportHandler,
    GetArrivalParkingPositionHandler,
    GetRepositionDataHandler,
    GetFlightCompletionStatsHandler,
    GetCompletedFlightsByCaptainHandler,
  ],
})
export class FlightsModule {}
