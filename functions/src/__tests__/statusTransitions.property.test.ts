/**
 * Property 11: Status transition function rejects any transition that skips a lifecycle step
 *
 * Validates: Requirements 11.8, 12.5
 */

import * as fc from 'fast-check';
import { isValidTransition, ParcelStatus } from '../statusTransitions';

const STATUS_ORDER = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

const statusArb = fc.constantFrom(...STATUS_ORDER);

describe('Property 11 — status transition guard rejects skipped steps', () => {
  it('only accepts transitions where newIndex === oldIndex + 1', () => {
    fc.assert(
      fc.property(statusArb, statusArb, (from, to) => {
        const fromIdx = STATUS_ORDER.indexOf(from);
        const toIdx = STATUS_ORDER.indexOf(to);
        const expected = toIdx === fromIdx + 1;
        expect(isValidTransition(from, to)).toBe(expected);
      }),
      { numRuns: 200 },
    );
  });

  it('rejects all backward transitions', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: STATUS_ORDER.length - 1 }),
        fc.integer({ min: 0, max: STATUS_ORDER.length - 2 }),
        (fromIdx, toIdx) => {
          // Ensure from > to (backward)
          if (fromIdx <= toIdx) return;
          const from = STATUS_ORDER[fromIdx];
          const to = STATUS_ORDER[toIdx];
          expect(isValidTransition(from, to)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects all skip-forward transitions (gap > 1)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STATUS_ORDER.length - 3 }),
        fc.integer({ min: 2, max: STATUS_ORDER.length - 1 }),
        (fromIdx, gap) => {
          const toIdx = fromIdx + gap;
          if (toIdx >= STATUS_ORDER.length) return;
          const from = STATUS_ORDER[fromIdx];
          const to = STATUS_ORDER[toIdx];
          expect(isValidTransition(from, to)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects unknown status strings', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => !STATUS_ORDER.includes(s as ParcelStatus)),
        statusArb,
        (unknown, valid) => {
          expect(isValidTransition(unknown, valid)).toBe(false);
          expect(isValidTransition(valid, unknown)).toBe(false);
        },
      ),
      { numRuns: 50 },
    );
  });
});
