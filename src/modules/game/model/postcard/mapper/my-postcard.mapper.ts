import { HeldPostcard } from '../../../infra/database/postcard/user-postcards.repository';
import {
  CityLanding,
  CityLandings,
} from '../../../../statistics/model/statistics.model';
import { toCountryRef } from '../../../../countries/model/mapper/country.mapper';
import { MyPostcard, POSTCARD_LANDINGS_SHOWN } from '../postcard.model';

function shownLandings(landings: CityLanding[]): CityLanding[] {
  if (landings.length <= POSTCARD_LANDINGS_SHOWN) {
    return landings;
  }

  return [landings[0], ...landings.slice(1 - POSTCARD_LANDINGS_SHOWN)];
}

export function toMyPostcard(
  held: HeldPostcard,
  landings: CityLandings | undefined,
): MyPostcard {
  return {
    id: held.postcard.id,
    city: { id: held.postcard.city.id, name: held.postcard.city.name },
    country: toCountryRef(held.postcard.city.country),
    imageUrl: held.postcard.imageUrl,
    width: held.postcard.width,
    height: held.postcard.height,
    status: held.postcard.status,
    awardedAt: held.awardedAt,
    seenAt: held.seenAt,
    visits: landings?.landings.length ?? 0,
    firstLanding: landings?.landings[0] ?? null,
    landings: shownLandings(landings?.landings ?? []),
  };
}
