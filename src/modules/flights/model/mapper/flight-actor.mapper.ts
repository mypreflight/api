import { FlightActor } from '../flight.model';
import { FlightEventScope } from '../../../../core/domain/events/dto/flight.events';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { UserRole } from '../../../users/model/user-role.model';

export const scopeForActor = (actor: JwtUser): FlightEventScope =>
  actor.role === UserRole.Operations.toLowerCase()
    ? FlightEventScope.Operations
    : FlightEventScope.User;

export const flightActorFor = (actor: JwtUser): FlightActor => ({
  id: actor.sub,
  scope: scopeForActor(actor),
});
