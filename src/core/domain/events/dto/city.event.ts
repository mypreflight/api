import { DomainEvent } from './event';

export enum CityEventType {
  CityWasRenamed = 'city.renamed',
}

type CityWasRenamedPayload = {
  cityId: string;
  name: string;
  country: string;
  previousName: string;
  previousCountry: string;
};

export class CityWasRenamedEvent extends DomainEvent {
  public static readonly name = CityEventType.CityWasRenamed;

  constructor(public readonly payload: CityWasRenamedPayload) {
    super();
  }
}
