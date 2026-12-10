import {
  TurnaroundService,
  TurnaroundServiceState,
} from '../../../core/domain/events/dto/flight.events';

export { TurnaroundService, TurnaroundServiceState };

export type TurnaroundServiceReport = {
  service: TurnaroundService;
  state: TurnaroundServiceState;
  operator: string | null;
};
