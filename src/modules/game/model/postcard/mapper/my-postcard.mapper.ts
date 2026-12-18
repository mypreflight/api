import { HeldPostcard } from '../../../infra/database/postcard/user-postcards.repository';
import { CityLandings } from '../../../../statistics/model/statistics.model';
import { toCountryRef } from '../../../../countries/model/mapper/country.mapper';
import { MyPostcard } from '../postcard.model';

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
    visits: landings?.visits ?? 0,
    firstLanding: landings?.firstLanding ?? null,
  };
}
