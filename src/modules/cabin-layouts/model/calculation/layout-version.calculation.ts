import { AerolopaSeatMap } from '../../../../core/provider/aerolopa/type/aerolopa.types';
import { sha256Hex } from '../../../../core/utils/crypto';

function stripQuery(url: string | null): string | null {
  if (url === null) {
    return null;
  }

  const separator = url.indexOf('?');

  return separator === -1 ? url : url.slice(0, separator);
}

function withoutAssetQueries(
  assets: AerolopaSeatMap['assets'],
): Record<string, string | null> {
  return Object.fromEntries(
    Object.entries(assets).map(([key, value]: [string, string | null]) => [
      key,
      stripQuery(value),
    ]),
  );
}

export function hashSeatMaps(seatMaps: AerolopaSeatMap[]): string {
  const canonical = [...seatMaps]
    .sort((left, right) => left.slug.localeCompare(right.slug))
    .map((seatMap) => ({
      ...seatMap,
      assets: withoutAssetQueries(seatMap.assets),
      seats: [...seatMap.seats].sort((left, right) =>
        left.designator.localeCompare(right.designator),
      ),
    }));

  return sha256Hex(JSON.stringify(canonical));
}

export function hasSeatPositions(seatMaps: AerolopaSeatMap[]): boolean {
  return seatMaps.every((seatMap) =>
    seatMap.seats.every((seat) => seat.x !== null),
  );
}
