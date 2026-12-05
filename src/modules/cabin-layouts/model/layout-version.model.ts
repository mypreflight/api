import { AerolopaSeatMap } from '../../../core/provider/aerolopa/type/aerolopa.types';

export type CabinDeckName = 'main' | 'upper';

export interface AssembledDeck {
  deck: CabinDeckName;
  sourceSlug: string;
  canvasWidth: number;
  canvasHeight: number;
  seatCount: number;
  lastUpdated: string | null;
  assets: AerolopaSeatMap['assets'];
  cabins: AerolopaSeatMap['cabins'];
  seats: AerolopaSeatMap['seats'];
}

export interface AssembledVersion {
  contentHash: string;
  aircraftType: string;
  aircraftTypeDisplayed: string;
  manufacturer: string;
  haulType: string;
  isDualDeck: boolean;
  totalSeats: number;
  seatCounts: AerolopaSeatMap['seatCounts'];
  lastUpdated: string | null;
  decks: AssembledDeck[];
}
