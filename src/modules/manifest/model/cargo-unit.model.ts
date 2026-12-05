import { TradeParties } from './trade-party.model';
import {
  CargoDeck as PrismaCargoDeck,
  HoldPositionSide as PrismaHoldPositionSide,
} from 'prisma/client/client';

export type PositionColumns = {
  deck: PrismaCargoDeck | null;
  compartment: number | null;
  positionRow: number | null;
  positionSide: PrismaHoldPositionSide | null;
};

export type CargoWriteContext = {
  operatorIata: string;
  prefix: string;
  parties: TradeParties;
  carriers: string[];
  random: () => number;
};
