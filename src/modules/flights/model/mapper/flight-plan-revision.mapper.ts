import {
  FlightPlanRevisionRecord,
  FlightPlanRevisionResponse,
} from '../flight-plan-revision.model';

export function toFlightPlanRevisionResponse(
  record: FlightPlanRevisionRecord,
): FlightPlanRevisionResponse {
  return {
    id: record.id,
    release: record.release,
    generatedAt: record.generatedAt,
    status: record.status,
    foundAt: record.foundAt,
    decidedAt: record.decidedAt,
    decidedBy: record.decidedBy,
    decidedByScope: record.decidedByScope,
  };
}
