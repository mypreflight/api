import { Module } from '@nestjs/common';
import { AirportsRepository } from './infra/database/airports.repository';
import { CitiesRepository } from './infra/database/cities.repository';
import { CreateAirportAction } from './infra/http/action/airport/create-airport.action';
import { ImportAirportAction } from './infra/http/action/airport/import-airport.action';
import { ListAirportsAction } from './infra/http/action/airport/list-airports.action';
import { ListNearestAirportsAction } from './infra/http/action/airport/list-nearest-airports.action';
import { ListAirportMarkersAction } from './infra/http/action/airport/list-airport-markers.action';
import { GetAirportAction } from './infra/http/action/airport/get-airport.action';
import { UpdateAirportAction } from './infra/http/action/airport/update-airport.action';
import { DeleteAirportAction } from './infra/http/action/airport/delete-airport.action';
import { PrismaModule } from '../../core/provider/prisma/prisma.module';
import { SkyLinkModule } from '../../core/provider/skylink/skylink.module';
import { CreateAirportHandler } from './application/command/create-airport.command';
import { ImportAirportByIcaoHandler } from './application/command/import-airport-by-icao.command';
import { CreateAirportFromIataHandler } from './application/command/create-airport-from-iata.command';
import { UpdateAirportHandler } from './application/command/update-airport.command';
import { RemoveAirportHandler } from './application/command/remove-airport.command';
import { GetAirportByIdHandler } from './application/query/get-airport-by-id.query';
import { ListAllAirportsHandler } from './application/query/list-all-airports.query';
import { ListNearestAirportsHandler } from './application/query/list-nearest-airports.query';
import { ListAirportMarkersHandler } from './application/query/list-airport-markers.query';
import { ListCitiesHandler } from './application/query/city/list-cities.query';
import { FindCityHandler } from './application/query/city/find-city.query';
import { ListCitiesAction } from './infra/http/action/city/list-cities.action';
import { GetAirportByIcaoCodeHandler } from './application/query/get-airport-by-icao-code.query';
import { GetAirportCountryByIataCodeHandler } from './application/query/get-airport-country-by-iata-code.query';
import { TerminalsRepository } from './infra/database/terminals.repository';
import { CreateTerminalAction } from './infra/http/action/terminal/create-terminal.action';
import { ListTerminalsAction } from './infra/http/action/terminal/list-terminals.action';
import { GetTerminalAction } from './infra/http/action/terminal/get-terminal.action';
import { UpdateTerminalAction } from './infra/http/action/terminal/update-terminal.action';
import { DeleteTerminalAction } from './infra/http/action/terminal/delete-terminal.action';
import { CreateTerminalHandler } from './application/command/terminals/create-terminal.command';
import { UpdateTerminalHandler } from './application/command/terminals/update-terminal.command';
import { RemoveTerminalHandler } from './application/command/terminals/remove-terminal.command';
import { GetTerminalByIdHandler } from './application/query/terminal/get-terminal-by-id.query';
import { ListTerminalsByAirportHandler } from './application/query/terminal/list-terminals-by-airport.query';
import { GatesRepository } from './infra/database/gates.repository';
import { CreateGateAction } from './infra/http/action/gate/create-gate.action';
import { ListGatesAction } from './infra/http/action/gate/list-gates.action';
import { GetGateAction } from './infra/http/action/gate/get-gate.action';
import { UpdateGateAction } from './infra/http/action/gate/update-gate.action';
import { DeleteGateAction } from './infra/http/action/gate/delete-gate.action';
import { CreateGateHandler } from './application/command/gates/create-gate.command';
import { UpdateGateHandler } from './application/command/gates/update-gate.command';
import { RemoveGateHandler } from './application/command/gates/remove-gate.command';
import { GetGateByIdHandler } from './application/query/gate/get-gate-by-id.query';
import { ListGatesByAirportHandler } from './application/query/gate/list-gates-by-airport.query';
import { ParkingPositionsRepository } from './infra/database/parking-positions.repository';
import { CreateParkingPositionAction } from './infra/http/action/parking-position/create-parking-position.action';
import { ListParkingPositionsAction } from './infra/http/action/parking-position/list-parking-positions.action';
import { GetParkingPositionAction } from './infra/http/action/parking-position/get-parking-position.action';
import { UpdateParkingPositionAction } from './infra/http/action/parking-position/update-parking-position.action';
import { RemoveParkingPositionAction } from './infra/http/action/parking-position/remove-parking-position.action';
import { CreateParkingPositionHandler } from './application/command/parking-positions/create-parking-position.command';
import { UpdateParkingPositionHandler } from './application/command/parking-positions/update-parking-position.command';
import { RemoveParkingPositionHandler } from './application/command/parking-positions/remove-parking-position.command';
import { GetParkingPositionByIdHandler } from './application/query/parking-position/get-parking-position-by-id.query';
import { ListParkingPositionsByAirportHandler } from './application/query/parking-position/list-parking-positions-by-airport.query';
import { RunwaysRepository } from './infra/database/runways.repository';
import { CreateRunwayAction } from './infra/http/action/runway/create-runway.action';
import { ListRunwaysAction } from './infra/http/action/runway/list-runways.action';
import { GetRunwayAction } from './infra/http/action/runway/get-runway.action';
import { UpdateRunwayAction } from './infra/http/action/runway/update-runway.action';
import { DeleteRunwayAction } from './infra/http/action/runway/delete-runway.action';
import { CreateRunwayHandler } from './application/command/runways/create-runway.command';
import { UpdateRunwayHandler } from './application/command/runways/update-runway.command';
import { RemoveRunwayHandler } from './application/command/runways/remove-runway.command';
import { GetRunwayByIdHandler } from './application/query/runway/get-runway-by-id.query';
import { GetRunwayByDesignatorHandler } from './application/query/runway/get-runway-by-designator.query';
import { ListRunwaysByAirportHandler } from './application/query/runway/list-runways-by-airport.query';
import { AssertParkingPositionBelongsToAirportHandler } from './application/assert/assert-parking-position-belongs-to-airport.command';
import { AssertRunwayBelongsToAirportHandler } from './application/assert/assert-runway-belongs-to-airport.command';
import { AssertAirportExistsHandler } from './application/assert/assert-airport-exists.query';
import { AssertCityExistsHandler } from './application/assert/assert-city-exists.query';
import { AssertParkingPositionExistsHandler } from './application/assert/assert-parking-position-exists.query';
import { AssertTerminalBelongsToAirportHandler } from './application/assert/assert-terminal-belongs-to-airport.query';
import { FindParkingPositionHandler } from './application/query/parking-position/find-parking-position.query';
import { FindGateHandler } from './application/query/gate/find-gate.query';
import { FindTerminalHandler } from './application/query/terminal/find-terminal.query';
import { FindRunwayHandler } from './application/query/runway/find-runway.query';
import { AssertGateExistsHandler } from './application/assert/assert-gate-exists.query';
import { AssertTerminalExistsHandler } from './application/assert/assert-terminal-exists.query';
import { AssertRunwayExistsHandler } from './application/assert/assert-runway-exists.query';
import { ReassignAirportCityHandler } from './application/command/reassign-airport-city.command';
import { WeatherModule } from '../../core/provider/weather/weather.module';
import { SayIntentionsModule } from '../../core/provider/sayintentions/say-intentions.module';
import { FaaDatisModule } from '../../core/provider/faa-datis/faa-datis.module';
import { AtisGuruModule } from '../../core/provider/atis-guru/atis-guru.module';
import { VatsimModule } from '../../core/provider/vatsim/vatsim.module';
import { OpenAiModule } from '../../core/provider/openai/openai.module';
import { AtisRunwaysResolver } from './infra/service/atis-runways.resolver';
import { AirportWeatherRepository } from './infra/database/airport-weather.repository';
import { GetWeatherAction } from './infra/http/action/weather/get-weather.action';
import { RefreshWeatherAction } from './infra/http/action/weather/refresh-weather.action';
import { GetAirportWeatherHandler } from './application/query/weather/get-airport-weather.query';
import { GetLatestMetarHandler } from './application/query/weather/get-latest-metar.query';
import { RefreshWeatherHandler } from './application/command/weather/refresh-weather.command';
import { RequestAirportWeatherHandler } from './application/command/weather/request-airport-weather.command';
import { StartMonitoringAirportsWeatherHandler } from './application/command/weather/start-monitoring-airports-weather.command';
import { StopMonitoringAirportsWeatherHandler } from './application/command/weather/stop-monitoring-airports-weather.command';
import { WeatherFlightLifecycleListener } from './application/event/external/weather-flight-lifecycle.listener';
import { WeatherRefreshService } from './infra/service/weather-refresh.service';
import { AirportNotamsRepository } from './infra/database/airport-notams.repository';
import { ListNotamsAction } from './infra/http/action/notam/list-notams.action';
import { ListAirportNotamsHandler } from './application/query/notam/list-airport-notams.query';
import { NotamFeedRepository } from './infra/database/notam-feed.repository';
import { ListClosuresAction } from './infra/http/action/notam/list-closures.action';
import { LoadNotamsAction } from './infra/http/action/notam/load-notams.action';
import { ListAirportClosuresHandler } from './application/query/notam/list-airport-closures.query';
import { LoadAirportNotamsHandler } from './application/command/notam/load-airport-notams.command';
import { ReadNotamChangesHandler } from './application/command/notam/read-notam-changes.command';
import { RefreshNotamsHandler } from './application/command/notam/refresh-notams.command';
import { NotamRefreshService } from './infra/service/notam-refresh.service';
import { OceanicTracksModule } from '../../core/provider/oceanic-tracks/oceanic-tracks.module';
import { ReplaceAirportNotamsHandler } from './application/command/notam/replace-airport-notams.command';
import { OsmModule } from '../../core/provider/osm/osm.module';
import { OsmAirportDataService } from './infra/service/osm-airport-data.service';
import { PullOsmDataAction } from './infra/http/action/enrich/pull-osm-data.action';
import { PushOsmDataAction } from './infra/http/action/enrich/push-osm-data.action';
import { PullAirportOsmDataHandler } from './application/query/osm/pull-airport-osm-data.query';
import { PushAirportOsmDataHandler } from './application/command/osm/push-airport-osm-data.command';
import { ImportAirportOsmDataHandler } from './application/command/osm/import-airport-osm-data.command';
import { StartOsmPullAction } from './infra/http/action/enrich/start-osm-pull.action';
import { GetOsmPullAction } from './infra/http/action/enrich/get-osm-pull.action';
import { StartAirportOsmPullHandler } from './application/command/osm/start-airport-osm-pull.command';
import { RunAirportOsmPullHandler } from './application/command/osm/run-airport-osm-pull.command';
import { RunAirportOsmUpdateHandler } from './application/command/osm/run-airport-osm-update.command';
import { AirportBriefingListener } from './application/event/internal/airport-briefing.listener';
import { OsmUpdateListener } from './application/event/internal/osm-update.listener';
import { OsmUpdateService } from './infra/service/osm-update.service';
import { GetAirportOsmPullHandler } from './application/query/osm/get-airport-osm-pull.query';
import { OsmPullJobsRepository } from './infra/cache/osm-pull-jobs.repository';
import { OsmPullListener } from './application/event/internal/osm-pull.listener';
import { ScheduledJobsModule } from '../../core/scheduling/scheduled-jobs.module';
import { AirportGroundDetailsRepository } from './infra/database/airport-ground-details.repository';
import { GetGroundDetailPullHandler } from './application/query/osm/get-ground-detail-pull.query';
import { StartGroundDetailPullAction } from './infra/http/action/ground-detail/start-ground-detail-pull.action';
import { GetGroundDetailPullAction } from './infra/http/action/ground-detail/get-ground-detail-pull.action';
import { AirportGroundCorrectionsRepository } from './infra/database/airport-ground-corrections.repository';
import { AirportDataChangesRepository } from './infra/database/airport-data-changes.repository';
import { ListDataChangesHandler } from './application/query/data-change/list-data-changes.query';
import { ListDataChangesAction } from './infra/http/action/data-change/list-data-changes.action';
import { GetGroundDetailHandler } from './application/query/ground-detail/get-ground-detail.query';
import { CorrectGroundElementHandler } from './application/command/ground-detail/correct-ground-element.command';
import { RemoveGroundCorrectionHandler } from './application/command/ground-detail/remove-ground-correction.command';
import { GetGroundMapHandler } from './application/query/ground-detail/get-ground-map.query';
import { GetGroundMapAction } from './infra/http/action/ground-detail/get-ground-map.action';
import { GetGroundDetailAction } from './infra/http/action/ground-detail/get-ground-detail.action';
import { CorrectGroundElementAction } from './infra/http/action/ground-detail/correct-ground-element.action';
import { RemoveGroundCorrectionAction } from './infra/http/action/ground-detail/remove-ground-correction.action';

@Module({
  imports: [
    PrismaModule,
    ScheduledJobsModule,
    SkyLinkModule,
    WeatherModule,
    SayIntentionsModule,
    FaaDatisModule,
    AtisGuruModule,
    VatsimModule,
    OpenAiModule,
    OsmModule,
    OceanicTracksModule,
  ],
  controllers: [
    ListCitiesAction,
    CreateAirportAction,
    ImportAirportAction,
    ListAirportsAction,
    ListNearestAirportsAction,
    ListAirportMarkersAction,
    GetAirportAction,
    UpdateAirportAction,
    DeleteAirportAction,
    CreateTerminalAction,
    ListTerminalsAction,
    GetTerminalAction,
    UpdateTerminalAction,
    DeleteTerminalAction,
    CreateGateAction,
    ListGatesAction,
    GetGateAction,
    UpdateGateAction,
    DeleteGateAction,
    CreateParkingPositionAction,
    ListParkingPositionsAction,
    GetParkingPositionAction,
    UpdateParkingPositionAction,
    RemoveParkingPositionAction,
    CreateRunwayAction,
    ListRunwaysAction,
    GetRunwayAction,
    UpdateRunwayAction,
    DeleteRunwayAction,
    GetWeatherAction,
    RefreshWeatherAction,
    ListNotamsAction,
    LoadNotamsAction,
    ListClosuresAction,
    PullOsmDataAction,
    PushOsmDataAction,
    StartOsmPullAction,
    GetOsmPullAction,
    StartGroundDetailPullAction,
    GetGroundDetailPullAction,
    ListDataChangesAction,
    GetGroundDetailAction,
    GetGroundMapAction,
    CorrectGroundElementAction,
    RemoveGroundCorrectionAction,
  ],
  providers: [
    AirportsRepository,
    CitiesRepository,
    TerminalsRepository,
    GatesRepository,
    ParkingPositionsRepository,
    RunwaysRepository,
    AirportGroundDetailsRepository,
    AirportGroundCorrectionsRepository,
    AirportDataChangesRepository,
    CreateAirportHandler,
    ImportAirportByIcaoHandler,
    CreateAirportFromIataHandler,
    UpdateAirportHandler,
    ReassignAirportCityHandler,
    RemoveAirportHandler,
    GetAirportByIdHandler,
    GetAirportByIcaoCodeHandler,
    GetAirportCountryByIataCodeHandler,
    ListAllAirportsHandler,
    ListNearestAirportsHandler,
    ListAirportMarkersHandler,
    ListCitiesHandler,
    FindCityHandler,
    CreateTerminalHandler,
    UpdateTerminalHandler,
    RemoveTerminalHandler,
    GetTerminalByIdHandler,
    ListTerminalsByAirportHandler,
    CreateGateHandler,
    UpdateGateHandler,
    RemoveGateHandler,
    GetGateByIdHandler,
    ListGatesByAirportHandler,
    CreateParkingPositionHandler,
    UpdateParkingPositionHandler,
    RemoveParkingPositionHandler,
    GetParkingPositionByIdHandler,
    FindParkingPositionHandler,
    FindGateHandler,
    FindTerminalHandler,
    FindRunwayHandler,
    ListParkingPositionsByAirportHandler,
    CreateRunwayHandler,
    UpdateRunwayHandler,
    RemoveRunwayHandler,
    GetRunwayByIdHandler,
    GetRunwayByDesignatorHandler,
    ListRunwaysByAirportHandler,
    AssertParkingPositionBelongsToAirportHandler,
    AssertRunwayBelongsToAirportHandler,
    AssertAirportExistsHandler,
    AssertCityExistsHandler,
    AssertParkingPositionExistsHandler,
    AssertTerminalBelongsToAirportHandler,
    AssertGateExistsHandler,
    AssertTerminalExistsHandler,
    AssertRunwayExistsHandler,
    AirportWeatherRepository,
    GetAirportWeatherHandler,
    GetLatestMetarHandler,
    RefreshWeatherHandler,
    RequestAirportWeatherHandler,
    StartMonitoringAirportsWeatherHandler,
    StopMonitoringAirportsWeatherHandler,
    WeatherFlightLifecycleListener,
    WeatherRefreshService,
    AtisRunwaysResolver,
    AirportNotamsRepository,
    ListAirportNotamsHandler,
    ReplaceAirportNotamsHandler,
    NotamFeedRepository,
    ListAirportClosuresHandler,
    LoadAirportNotamsHandler,
    ReadNotamChangesHandler,
    RefreshNotamsHandler,
    NotamRefreshService,
    OsmAirportDataService,
    PullAirportOsmDataHandler,
    PushAirportOsmDataHandler,
    ImportAirportOsmDataHandler,
    StartAirportOsmPullHandler,
    RunAirportOsmPullHandler,
    RunAirportOsmUpdateHandler,
    GetAirportOsmPullHandler,
    GetGroundDetailPullHandler,
    ListDataChangesHandler,
    GetGroundDetailHandler,
    GetGroundMapHandler,
    CorrectGroundElementHandler,
    RemoveGroundCorrectionHandler,
    OsmPullJobsRepository,
    OsmPullListener,
    OsmUpdateListener,
    AirportBriefingListener,
    OsmUpdateService,
  ],
})
export class AirportsModule {}
