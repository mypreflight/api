import { PrismaService } from '../../src/core/provider/prisma/prisma.service';
import { loadAircraft } from './resource/aircrafts.seed';
import { loadOperators } from './resource/operators.seed';
import { loadCabinLayouts } from './resource/cabin-layouts.seed';
import { loadCabinLayoutVersions } from './resource/cabin-layout-versions.seed';
import { loadCities } from './resource/cities.seed';
import { loadPostcards } from './resource/postcards.seed';
import { loadPostcardAwards } from './resource/postcard-awards.seed';
import { loadAirports } from './resource/airports.seed';
import { loadAirportGroundDetails } from './resource/airport-ground-details.seed';
import { loadAirportDataChanges } from './resource/airport-data-changes.seed';
import { loadAirportGroundCorrections } from './resource/airport-ground-corrections.seed';
import { loadFlights } from './resource/flights.seed';
import { loadPlannedRoutes } from './resource/planned-routes.seed';
import { loadFlightPlans } from './resource/flight-plans.seed';
import { loadFlightPlanRevisions } from './resource/flight-plan-revisions.seed';
import { loadManifestFlights } from './resource/manifest-flights.seed';
import { loadCargoFlights } from './resource/cargo-flights.seed';
import { loadAverageFuelFlows } from './resource/loadsheet.seed';
import { loadCargoManifests } from './resource/cargo-manifests.seed';
import {
  loadFlightManifests,
  loadSeatedCabinSplits,
} from './resource/flight-manifests.seed';
import { loadGeneratedManifests } from './resource/generated-manifests.seed';
import { loadUsers } from './resource/users.seed';
import { loadSessions } from './resource/session.seed';
import { loadDeviceAuthorizations } from './resource/device-authorizations.seed';
import { loadMapsAuthorizations } from './resource/maps-authorizations.seed';
import { loadUserTokens } from './resource/user-token.seed';
import { loadTerminals } from './resource/terminals.seed';
import { loadParkingPositions } from './resource/parking-positions.seed';
import { loadGates } from './resource/gates.seed';
import { loadRunways } from './resource/runways.seed';
import { loadDelay } from './resource/delay.seed';
import { loadGroundHandling } from './resource/ground-handling.seed';
import { loadFlightProfiles } from './resource/flight-profiles.seed';
import { loadUserTravel } from './resource/user-travel.seed';
import { loadUserAircraft } from './resource/user-aircraft.seed';
import { loadAircraftReposition } from './resource/aircraft-reposition.seed';
import { loadWeather } from './resource/weather.seed';
import { loadNotams } from './resource/notams.seed';
import { loadCrew, loadFlightCrew } from './resource/crew.seed';
import { loadRotations } from './resource/rotations.seed';
import { loadStatistics } from './resource/statistics.seed';
import { loadChangeRequests } from './resource/change-requests.seed';

export async function loadResources() {
  const prisma = new PrismaService();

  try {
    await prisma.$transaction(
      async (tx) => {
        await loadCities(tx);
        await loadPostcards(tx);
        await loadAirports(tx);
        await loadAirportGroundDetails(tx);
        await loadNotams(tx);
        await loadTerminals(tx);
        await loadParkingPositions(tx);
        await loadGates(tx);
        await loadRunways(tx);
        await loadWeather(tx);
        await loadOperators(tx);
        await loadCrew(tx);
        await loadCabinLayouts(tx);
        await loadCabinLayoutVersions(tx);
        await loadAircraft(tx);
        await loadUsers(tx);
        await loadAirportGroundCorrections(tx);
        await loadAirportDataChanges(tx);
        await loadSessions(tx);
        await loadDeviceAuthorizations(tx);
        await loadMapsAuthorizations(tx);
        await loadUserTokens(tx);
        await loadFlights(tx);
        await loadManifestFlights(tx);
        await loadCargoFlights(tx);
        await loadCargoManifests(tx);
        await loadFlightManifests(tx);
        await loadGeneratedManifests(tx);
        await loadSeatedCabinSplits(tx);
        await loadPlannedRoutes(tx);
        await loadFlightPlans(tx);
        await loadFlightPlanRevisions(tx);
        await loadAverageFuelFlows(tx);
        await loadFlightCrew(tx);
        await loadRotations(tx);
        await loadDelay(tx);
        await loadGroundHandling(tx);
        await loadFlightProfiles(tx);
        await loadUserTravel(tx);
        await loadUserAircraft(tx);
        await loadAircraftReposition(tx);
        await loadStatistics(tx);
        await loadPostcardAwards(tx);
        await loadChangeRequests(tx);
      },
      { maxWait: 15_000, timeout: 120_000 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
