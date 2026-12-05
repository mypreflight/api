import { AerolopaSeatMap } from '../../../../core/provider/aerolopa/type/aerolopa.types';
import { sha256Hex } from '../../../../core/utils/crypto';

function stripQuery(url: string): string {
  const separator = url.indexOf('?');

  return separator === -1 ? url : url.slice(0, separator);
}

function withoutAssetQueries(
  assets: AerolopaSeatMap['assets'],
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(assets).map(([key, value]) => [key, stripQuery(value)]),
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
