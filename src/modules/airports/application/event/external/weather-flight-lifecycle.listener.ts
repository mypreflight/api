import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommandBus } from '@nestjs/cqrs';
import {
  FlightEventType,
  OnBlockWasReportedEvent,
  PilotCheckedInEvent,
  FlightWasCancelledEvent,
  FlightWasClosedEvent,
  FlightPlanRevisionWasAcceptedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { StartMonitoringAirportsWeatherCommand } from '../../command/weather/start-monitoring-airports-weather.command';
import { StopMonitoringAirportsWeatherCommand } from '../../command/weather/stop-monitoring-airports-weather.command';
import { RefreshWeatherCommand } from '../../command/weather/refresh-weather.command';

@Injectable()
export class WeatherFlightLifecycleListener {
  private readonly logger = new Logger(WeatherFlightLifecycleListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(FlightEventType.PilotCheckedIn)
  async onPilotCheckedIn(event: PilotCheckedInEvent): Promise<void> {
    const { flightId, airportIds } = event.payload;

    const monitorCommand = new StartMonitoringAirportsWeatherCommand(
      airportIds,
    );
    await this.commandBus.execute(monitorCommand);

    try {
      const refreshCommand = new RefreshWeatherCommand(airportIds);
      await this.commandBus.execute(refreshCommand);
    } catch (error) {
      this.logger.warn(
        `Could not fetch weather at check-in for flight ${flightId}: ${error}`,
      );
    }
  }

  @OnEvent(FlightEventType.FlightPlanRevisionWasAccepted)
  async onFlightPlanRevisionWasAccepted(
    event: FlightPlanRevisionWasAcceptedEvent,
  ): Promise<void> {
    const { flightId, weatherAirports } = event.payload;

    await this.commandBus.execute(
      new StopMonitoringAirportsWeatherCommand(weatherAirports.stop),
    );

    if (weatherAirports.start.length === 0) {
      return;
    }

    await this.commandBus.execute(
      new StartMonitoringAirportsWeatherCommand(weatherAirports.start),
    );

    try {
      await this.commandBus.execute(
        new RefreshWeatherCommand(weatherAirports.start),
      );
    } catch (error) {
      this.logger.warn(
        `Could not fetch weather for the new alternates of flight ${flightId}: ${error}`,
      );
    }
  }

  @OnEvent(FlightEventType.FlightWasCancelled)
  async onFlightWasCancelled(event: FlightWasCancelledEvent): Promise<void> {
    const command = new StopMonitoringAirportsWeatherCommand(
      event.payload.airportIds,
    );
    await this.commandBus.execute(command);
  }

  @OnEvent(FlightEventType.OnBlockWasReported)
  async onOnBlockWasReported(event: OnBlockWasReportedEvent): Promise<void> {
    const command = new StopMonitoringAirportsWeatherCommand(
      event.payload.airportIds,
    );
    await this.commandBus.execute(command);
  }

  @OnEvent(FlightEventType.FlightWasClosed)
  async onFlightWasClosed(event: FlightWasClosedEvent): Promise<void> {
    const { closedBeforeOnBlock } = event.payload;

    if (!closedBeforeOnBlock) {
      return;
    }

    const command = new StopMonitoringAirportsWeatherCommand(
      closedBeforeOnBlock.airportIds,
    );
    await this.commandBus.execute(command);
  }
}
