import {
  AerolopaSeat,
  AerolopaSeatMap,
} from '../../../../core/provider/aerolopa/type/aerolopa.types';

export function seat(
  designator: string,
  cabin: AerolopaSeat['cabin'],
): AerolopaSeat {
  return {
    designator,
    x: 178,
    y: 849,
    width: 57.3,
    height: 77.2,
    rotation: 0,
    reversed: false,
    cabin,
    rating: null,
    color: '',
    bookable: true,
    blocked: false,
    crewRest: false,
    windowStatus: null,
    seatProduct: null,
    comments: [],
  };
}

function seatRange(
  rows: number[],
  letters: string[],
  cabin: AerolopaSeat['cabin'],
): AerolopaSeat[] {
  return rows.flatMap((row) =>
    letters.map((letter) =>
      seat(`${String(row).padStart(2, '0')}${letter}`, cabin),
    ),
  );
}

export function seatMap(
  slug: string,
  overrides: Partial<AerolopaSeatMap> = {},
): AerolopaSeatMap {
  const seats = overrides.seats ?? [seat('01A', 'economy')];

  return {
    slug,
    airlineIata: 'LH',
    aircraftIata: '74H',
    aircraftType: 'Boeing 747-8',
    aircraftTypeDisplayed: 'Boeing 747-8',
    manufacturer: 'Boeing',
    haulType: 'Long Haul',
    isDualDeck: false,
    totalSeats: seats.length,
    lastUpdated: '2025-03-31',
    seatCounts: {
      first: 0,
      business: 0,
      premium_economy: 0,
      economy: seats.length,
      total: seats.length,
    },
    canvas: { width: 800, height: 3970 },
    assets: {
      image: `https://cdn.example/${slug}.webp?v=1786776955`,
      imageNeutral: `https://cdn.example/${slug}.neutral.webp?v=1786776955`,
      svg: `https://maptool.example/${slug}/svg`,
      seatRects: `https://maptool.example/${slug}/seat-rects`,
    },
    cabins: [],
    ...overrides,
    seats,
  };
}

// Mirrors the real lh-74h pair: main deck rows 1–49, upper deck rows 81–88,
// separate canvases, 332 + 32 seats.
export function realisticDeckPair(): AerolopaSeatMap[] {
  const rows = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);

  const mainSeats = [
    ...seatRange(rows(1, 2), ['A', 'D', 'G', 'K'], 'first'),
    ...seatRange(rows(3, 14), ['A', 'C', 'H', 'K'], 'business'),
    ...seatRange(rows(15, 18), ['A', 'B', 'C', 'H', 'J', 'K'], 'economy'),
    ...seatRange(
      rows(19, 46),
      ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'J', 'K'],
      'economy',
    ),
  ];

  const upperSeats = seatRange(
    [81, 82, 83, 84, 85, 86, 87, 88],
    ['A', 'C', 'H', 'K'],
    'business',
  );

  return [
    seatMap('lh-74h-m', {
      isDualDeck: true,
      canvas: { width: 800, height: 5239 },
      seats: mainSeats,
      seatCounts: {
        first: 8,
        business: 48,
        premium_economy: 0,
        economy: mainSeats.length - 56,
        total: mainSeats.length,
      },
    }),
    seatMap('lh-74h-u', {
      isDualDeck: true,
      canvas: { width: 800, height: 2507 },
      seats: upperSeats,
      seatCounts: {
        first: 0,
        business: 32,
        premium_economy: 0,
        economy: 0,
        total: 32,
      },
    }),
  ];
}
