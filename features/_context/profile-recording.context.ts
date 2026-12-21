import { When } from '@cucumber/cucumber';
import { sendApiRequest } from './rest-api.context';

// The longest chunk the Transponder could send: every column, every value
// at full double precision, and the most touchdowns a chunk may carry.
function precise(base: number, index: number): number {
  return base + index * 1e-9 + Math.PI * 1e-10;
}

function column(count: number, base: number): number[] {
  return Array.from({ length: count }, (_, index) => precise(base, index));
}

function flags(count: number): boolean[] {
  return Array.from({ length: count }, (_, index) => index % 2 === 0);
}

function largestChunk(count: number): unknown {
  return {
    transponderVersion: '1.14.0-beta.12345678901234',
    simulator: 'Microsoft Flight Simulator 2024 version 1.12.345.678 SunRise',
    startedAt: new Date(Date.UTC(2026, 11, 21, 12, 0, 0) + count).toISOString(),
    samples: {
      offsetMs: Array.from({ length: count }, (_, index) => index * 999),
      latitude: column(count, -33.946111111111),
      longitude: column(count, -118.408055555555),
      altitude: column(count, -1234.567890123),
      onGround: flags(count),
      height: column(count, -1234.567890123),
      groundElevation: column(count, -1234.567890123),
      groundSpeed: column(count, -123.4567890123),
      indicatedAirspeed: column(count, -123.4567890123),
      verticalSpeed: column(count, -1234.567890123),
      pitch: column(count, -12.34567890123),
      bank: column(count, -12.34567890123),
      heading: column(count, -123.4567890123),
      gForce: column(count, -1.234567890123),
      gearDown: flags(count),
      flapsHandle: Array.from({ length: count }, () => 10),
      onRunway: flags(count),
      slewActive: flags(count),
      simulationRate: column(count, -1.234567890123),
    },
    touchdowns: Array.from({ length: 20 }, (_, index) => ({
      offsetMs: index * 999,
      verticalSpeed: precise(-1234.567890123, index),
      pitch: precise(-12.34567890123, index),
      bank: precise(-12.34567890123, index),
      heading: precise(-123.4567890123, index),
      latitude: precise(-33.946111111111, index),
      longitude: precise(-118.408055555555, index),
    })),
  };
}

When(
  'I send a profile recording chunk of {int} samples to {string}',
  async (count: number, path: string) => {
    await sendApiRequest('POST', path, largestChunk(count));
  },
);
