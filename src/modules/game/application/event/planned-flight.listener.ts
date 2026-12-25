import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  FlightEventType,
  FlightWasCreatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { getErrorMessage } from '../../../../core/utils/error-message';
import { AirportType } from '../../../airports/model/airport.model';
import { GetFlightQuery } from '../../../flights/application/query/get-flight.query';
import { RequestPostcardDrawingCommand } from '../command/postcard/request-postcard-drawing.command';

/** Has a city's postcard drawn once the first flight is planned to it. */
@Injectable()
export class PlannedFlightListener {
  private readonly logger = new Logger(PlannedFlightListener.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @OnEvent(FlightEventType.FlightWasCreated)
  async onFlightWasCreated(event: FlightWasCreatedEvent): Promise<void> {
    const { flightId } = event.payload;

    try {
      const flight = await this.queryBus.execute(new GetFlightQuery(flightId));
      const destination = flight.airports.find(
        ({ type }) => type === AirportType.Destination,
      );

      if (destination === undefined) {
        return;
      }

      await this.commandBus.execute(
        new RequestPostcardDrawingCommand(destination.city.id),
      );
    } catch (error) {
      this.logger.error(
        `Could not ask for the postcard of the city flight ${flightId} goes to: ${getErrorMessage(error)}`,
      );
    }
  }
}
