import { OsmPullKind } from '../../../../modules/airports/model/osm-pull.model';
import { DomainEvent } from './event';

export enum AirportEventType {
  OsmPullWasStarted = 'airport.osm-pull-started',
  OsmUpdateWasRequested = 'airport.osm-update-requested',
  OsmDataWasImported = 'airport.osm-data-imported',
}

type OsmPullWasStartedPayload = {
  airportId: string;
  icaoCode: string;
  kind: OsmPullKind;
  startedAt: Date;
  startedById: string | null;
};

export class OsmPullWasStartedEvent extends DomainEvent {
  public static readonly name = AirportEventType.OsmPullWasStarted;

  constructor(public readonly payload: OsmPullWasStartedPayload) {
    super();
  }
}

type AirportOsmUpdatePayload = {
  airportId: string;
};

/** Operations created an airport whose OpenStreetMap import should start now. */
export class OsmUpdateWasRequestedEvent extends DomainEvent {
  public static readonly name = AirportEventType.OsmUpdateWasRequested;

  constructor(public readonly payload: AirportOsmUpdatePayload) {
    super();
  }
}

/** The airport's awaited OpenStreetMap data has been imported. */
export class OsmDataWasImportedEvent extends DomainEvent {
  public static readonly name = AirportEventType.OsmDataWasImported;

  constructor(public readonly payload: AirportOsmUpdatePayload) {
    super();
  }
}
