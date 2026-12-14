import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { isManifestRedrawnUnderCaptain } from '../../model/policy/loadsheet.policy';

export class PinFlightCabinLayoutCommand {
  constructor(
    public readonly flightId: string,
    public readonly cabinLayout: string,
    public readonly cabinLayoutRevision: number,
  ) {}
}

@CommandHandler(PinFlightCabinLayoutCommand)
export class PinFlightCabinLayoutHandler implements ICommandHandler<PinFlightCabinLayoutCommand> {
  constructor(private readonly flightsRepository: FlightsRepository) {}

  async execute(command: PinFlightCabinLayoutCommand): Promise<void> {
    const flight = await this.flightsRepository.load(command.flightId);

    await this.flightsRepository.pinCabinLayout(
      command.flightId,
      command.cabinLayout,
      command.cabinLayoutRevision,
      isManifestRedrawnUnderCaptain(flight.status) ? new Date() : null,
    );
  }
}
