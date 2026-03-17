/**
 * Property-based tests for RatingService.submitRating
 *
 * Property 3: Rating value is always an integer in [1, 5]
 * Validates: Requirements 12.7
 */

import * as fc from 'fast-check';
import { submitRating } from '../RatingService';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn().mockResolvedValue({}),
  collection: jest.fn(() => ({})),
  serverTimestamp: jest.fn(() => 'SERVER_TIMESTAMP'),
}));

jest.mock('../firebase', () => ({ db: {} }));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('RatingService — submitRating property tests', () => {
  beforeEach(() => jest.clearAllMocks());

  test('accepts any integer in [1, 5]', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }),
        async (stars) => {
          await expect(
            submitRating('parcel-1', 'traveller-1', 'rater-1', stars),
          ).resolves.toBeUndefined();
        },
      ),
    );
  });

  test('rejects any integer outside [1, 5]', async () => {
    const arbOutOfRange = fc.integer().filter((n) => n < 1 || n > 5);

    await fc.assert(
      fc.asyncProperty(arbOutOfRange, async (stars) => {
        await expect(
          submitRating('parcel-1', 'traveller-1', 'rater-1', stars),
        ).rejects.toThrow('Rating must be an integer between 1 and 5.');
      }),
    );
  });

  test('rejects non-integer values', async () => {
    const arbFloat = fc
      .float({ min: 1, max: 5, noNaN: true })
      .filter((n) => !Number.isInteger(n));

    await fc.assert(
      fc.asyncProperty(arbFloat, async (stars) => {
        await expect(
          submitRating('parcel-1', 'traveller-1', 'rater-1', stars),
        ).rejects.toThrow('Rating must be an integer between 1 and 5.');
      }),
    );
  });

  test('concrete: stars=1 is accepted', async () => {
    await expect(submitRating('p', 't', 'r', 1)).resolves.toBeUndefined();
  });

  test('concrete: stars=5 is accepted', async () => {
    await expect(submitRating('p', 't', 'r', 5)).resolves.toBeUndefined();
  });

  test('concrete: stars=0 is rejected', async () => {
    await expect(submitRating('p', 't', 'r', 0)).rejects.toThrow();
  });

  test('concrete: stars=6 is rejected', async () => {
    await expect(submitRating('p', 't', 'r', 6)).rejects.toThrow();
  });
});
