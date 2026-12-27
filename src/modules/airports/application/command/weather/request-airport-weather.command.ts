import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { MINUTE_MS } from '../../../../../core/utils/date';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { RefreshWeatherCommand } from './refresh-weather.command';

const REQUEST_HOLD_MS = 5 * MINUTE_MS;
const REQUESTS_PER_MINUTE = 30;

/** Brings the weather of an airport someone looks at, unless it is recent or monitored for a flight. */
export class RequestAirportWeatherCommand {
  constructor(public readonly airportId: string) {}
}

@CommandHandler(RequestAirportWeatherCommand)
export class RequestAirportWeatherHandler implements ICommandHandler<RequestAirportWeatherCommand> {
  private readonly logger = new Logger(RequestAirportWeatherHandler.name);

  constructor(
    private readonly airportsRepository: AirportsRepository,
    private readonly commandBus: CommandBus,
  ) {}

  async execute({ airportId }: RequestAirportWeatherCommand): Promise<void> {
    if (!(await this.airportsRepository.exists(airportId))) {
      throw new AirportNotFoundError();
    }

    const isClaimed = await this.airportsRepository.claimWeatherRequest(
      airportId,
      REQUEST_HOLD_MS,
      REQUESTS_PER_MINUTE,
    );

    if (!isClaimed) {
      this.logger.debug(`Weather at airport ${airportId} is not asked for now`);
      return;
    }

    const command = new RefreshWeatherCommand([airportId]);
    await this.commandBus.execute(command);
  }
}
