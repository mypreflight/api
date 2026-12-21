import {
  NewProfileChunk,
  ProfileChunk,
  ProfileChunkResponse,
  ProfileSamples,
} from '../profile-recording.model';
import {
  ProfileSamplesDto,
  ReportProfileChunkDto,
} from '../../infra/http/request/profile-recording.dto';

function toProfileSamples(samples: ProfileSamplesDto): ProfileSamples {
  return {
    offsetMs: samples.offsetMs,
    latitude: samples.latitude,
    longitude: samples.longitude,
    altitude: samples.altitude,
    onGround: samples.onGround,
    height: samples.height ?? null,
    groundElevation: samples.groundElevation ?? null,
    groundSpeed: samples.groundSpeed ?? null,
    indicatedAirspeed: samples.indicatedAirspeed ?? null,
    verticalSpeed: samples.verticalSpeed ?? null,
    pitch: samples.pitch ?? null,
    bank: samples.bank ?? null,
    heading: samples.heading ?? null,
    gForce: samples.gForce ?? null,
    gearDown: samples.gearDown ?? null,
    flapsHandle: samples.flapsHandle ?? null,
    onRunway: samples.onRunway ?? null,
    slewActive: samples.slewActive ?? null,
    simulationRate: samples.simulationRate ?? null,
  };
}

export function toNewProfileChunk(
  flightId: string,
  body: ReportProfileChunkDto,
): NewProfileChunk {
  return {
    flightId,
    startedAt: body.startedAt,
    transponderVersion: body.transponderVersion,
    simulator: body.simulator,
    samples: toProfileSamples(body.samples),
    touchdowns: (body.touchdowns ?? []).map((touchdown) => ({
      offsetMs: touchdown.offsetMs,
      verticalSpeed: touchdown.verticalSpeed,
      pitch: touchdown.pitch,
      bank: touchdown.bank,
      heading: touchdown.heading,
      latitude: touchdown.latitude,
      longitude: touchdown.longitude,
    })),
  };
}

export function toProfileChunkResponse(
  chunk: ProfileChunk,
): ProfileChunkResponse {
  return {
    startedAt: chunk.startedAt.toISOString(),
    receivedAt: chunk.receivedAt.toISOString(),
    transponderVersion: chunk.transponderVersion,
    simulator: chunk.simulator,
    samples: chunk.samples,
    touchdowns: chunk.touchdowns,
  };
}
