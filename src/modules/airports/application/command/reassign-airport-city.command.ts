import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AirportsRepository } from '../../infra/database/airports.repository';
import { CitiesRepository } from '../../infra/database/cities.repository';
import { CityNotFoundError } from '../../model/error/city.error';
import { AirportDataChangesRepository } from '../../infra/database/airport-data-changes.repository';
import { UpdateAirportResponse } from '../../infra/http/request/airport.dto';
import { DataChangeOrigin } from '../../model/airport-data-change.model';
import { updatedAirport } from '../../model/calculation/data-change.calculation';

/** Moves the airport to a city we hold, with whatever else changes at once. */
export class ReassignAirportCityCommand {
  constructor(
    public readonly airportId: string,
    public readonly cityId: string,
    public readonly data: Omit<UpdateAirportResponse, 'city'>,
    public readonly origin: DataChangeOrigin,
  ) {}
}

@CommandHandler(ReassignAirportCityCommand)
export class ReassignAirportCityHandler implements ICommandHandler<ReassignAirportCityCommand> {
  constructor(
    private readonly repository: AirportsRepository,
    private readonly cities: CitiesRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: ReassignAirportCityCommand): Promise<void> {
    const { airportId, cityId, data, origin } = command;

    const city = await this.cities.findById(cityId);

    if (!city) {
      throw new CityNotFoundError();
    }

    const airport = await this.repository.findById(airportId);
    const updated = await this.repository.update(airportId, data, cityId);
    await this.dataChanges.recordEdit(
      airportId,
      origin,
      updatedAirport(airport, updated),
    );
  }
}
