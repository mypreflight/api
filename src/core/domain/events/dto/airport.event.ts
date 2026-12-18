import { DomainEvent } from './event';

export enum AirportEventType {
  OsmPullWasStarted = 'airport.osm-pull-started',
}

type OsmPullWasStartedPayload = {
  airportId: string;
  icaoCode: string;
  startedAt: Date;
};

export class OsmPullWasStartedEvent extends DomainEvent {
  public static readonly name = AirportEventType.OsmPullWasStarted;

  constructor(public readonly payload: OsmPullWasStartedPayload) {
    super();
  }
}
