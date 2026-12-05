import { LoadingPosition } from './hold-layout.model';

export type NotocReposition = {
  awb: string;
  fromPosition: LoadingPosition | null;
  toPosition: LoadingPosition | null;
};

export type NotocChanges = {
  changed: boolean;
  dangerousGoodsAdded: string[];
  dangerousGoodsRemoved: string[];
  specialLoadsAdded: string[];
  specialLoadsRemoved: string[];
  repositioned: NotocReposition[];
  cargoChangeKg: number;
  deadloadChangeKg: number;
};
