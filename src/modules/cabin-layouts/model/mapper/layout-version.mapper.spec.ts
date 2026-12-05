import {
  assembleVersion,
  deckNameFor,
  revisionDate,
} from './layout-version.mapper';
import { realisticDeckPair, seatMap } from './seat-map.fixture';

describe('deckNameFor', () => {
  it('reads the upper deck from the source identifier', () => {
    expect(deckNameFor('lh-74h-u')).toBe('upper');
    expect(deckNameFor('lh-388-2-u')).toBe('upper');
  });

  it('treats everything else as the main deck', () => {
    expect(deckNameFor('lh-74h-m')).toBe('main');
    expect(deckNameFor('lh-32n')).toBe('main');
    expect(deckNameFor('sq-359-m')).toBe('main');
  });
});

describe('assembleVersion', () => {
  it('sums the seats of a deck pair into one aircraft total', () => {
    const version = assembleVersion(realisticDeckPair());

    expect(version.decks).toHaveLength(2);
    expect(version.decks.map(({ deck }) => deck)).toEqual(['main', 'upper']);
    expect(version.decks[0].seatCount + version.decks[1].seatCount).toBe(
      version.totalSeats,
    );
    expect(version.totalSeats).toBe(364);
  });

  it('keeps each deck on its own canvas', () => {
    const version = assembleVersion(realisticDeckPair());

    expect(version.decks[0].canvasHeight).toBe(5239);
    expect(version.decks[1].canvasHeight).toBe(2507);
  });

  it('sums the seat counts per cabin class across decks', () => {
    const version = assembleVersion(realisticDeckPair());

    expect(version.seatCounts.business).toBe(80);
    expect(version.seatCounts.first).toBe(8);
    expect(version.seatCounts.total).toBe(364);
  });

  it('reports no designator shared between the decks', () => {
    const version = assembleVersion(realisticDeckPair());
    const designators = version.decks.flatMap(({ seats }) =>
      seats.map(({ designator }) => designator),
    );

    expect(new Set(designators).size).toBe(designators.length);
  });

  it('marks the aircraft dual deck when either half says so', () => {
    expect(assembleVersion(realisticDeckPair()).isDualDeck).toBe(true);
  });

  it('takes the most recent revision date across decks', () => {
    const [main, upper] = realisticDeckPair();
    const version = assembleVersion([
      { ...main, lastUpdated: '2024-01-01' },
      { ...upper, lastUpdated: '2025-06-30' },
    ]);

    expect(version.lastUpdated).toBe('2025-06-30');
  });

  it('assembles a single-deck layout as one main deck', () => {
    const version = assembleVersion([seatMap('lh-32n')]);

    expect(version.decks).toHaveLength(1);
    expect(version.decks[0].deck).toBe('main');
    expect(version.decks[0].sourceSlug).toBe('lh-32n');
    expect(version.isDualDeck).toBe(false);
    expect(version.totalSeats).toBe(1);
  });

  it('orders the main deck before the upper deck whatever order they arrive in', () => {
    const [main, upper] = realisticDeckPair();

    expect(
      assembleVersion([upper, main]).decks.map(({ deck }) => deck),
    ).toEqual(['main', 'upper']);
  });

  it('takes the sibling deck date when AeroLOPA leaves one deck undated', () => {
    const [main, upper] = realisticDeckPair();
    const version = assembleVersion([
      { ...main, lastUpdated: '' },
      { ...upper, lastUpdated: '2025-06-30' },
    ]);

    expect(version.lastUpdated).toBe('2025-06-30');
    expect(version.decks.map(({ lastUpdated }) => lastUpdated)).toEqual([
      '2025-06-30',
      '2025-06-30',
    ]);
  });

  it('reports no revision date when AeroLOPA dates neither deck', () => {
    const [main, upper] = realisticDeckPair();
    const version = assembleVersion([
      { ...main, lastUpdated: '' },
      { ...upper, lastUpdated: '' },
    ]);

    expect(version.lastUpdated).toBeNull();
    expect(version.decks.map(({ lastUpdated }) => lastUpdated)).toEqual([
      null,
      null,
    ]);
  });

  it('reports no revision date when a single deck carries none', () => {
    const version = assembleVersion([seatMap('lh-32n', { lastUpdated: '' })]);

    expect(version.lastUpdated).toBeNull();
    expect(version.decks[0].lastUpdated).toBeNull();
  });
});

describe('revisionDate', () => {
  it('keeps the date AeroLOPA published', () => {
    const date = revisionDate('2025-06-30', new Date('2026-08-21T09:12:00Z'));

    expect(date.toISOString().slice(0, 10)).toBe('2025-06-30');
  });

  it('falls back to the fetch time when the layout carries no date', () => {
    const fetchedAt = new Date('2026-08-21T09:12:00Z');

    expect(revisionDate(null, fetchedAt)).toBe(fetchedAt);
  });
});
