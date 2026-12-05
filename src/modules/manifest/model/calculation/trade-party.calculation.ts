import { fakerFor } from './passenger-name.calculation';
import { TradeParties } from '../trade-party.model';

export function tradePartyFactory(
  shipperLocale: string,
  consigneeLocale: string,
): TradeParties {
  const shipperFaker = fakerFor(shipperLocale);
  const consigneeFaker = fakerFor(consigneeLocale);

  return {
    shipper: () => shipperFaker.company.name(),
    consignee: () => consigneeFaker.company.name(),
  };
}
