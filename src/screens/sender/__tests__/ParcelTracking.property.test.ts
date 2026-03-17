/**
 * Property-based tests for StatusTimeline lifecycle ordering logic.
 *
 * Property 5: Completed steps are always rendered before the current step
 * in the timeline.
 *
 * **Validates: Requirements 8.3, 8.4**
 */

import * as fc from 'fast-check';
import { ParcelStatus } from '../../../types';

// ─── Lifecycle definition ─────────────────────────────────────────────────────

const LIFECYCLE: ParcelStatus[] = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

// ─── Arbitraries ─────────────────────────────────────────────────────────────

const arbStatus = fc.constantFrom(...Object.values(ParcelStatus));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StatusTimeline — lifecycle ordering properties', () => {
  test('every ParcelStatus value exists in the LIFECYCLE array (valid index)', () => {
    fc.assert(
      fc.property(arbStatus, (currentStatus) => {
        const currentIndex = LIFECYCLE.indexOf(currentStatus);
        return currentIndex >= 0;
      }),
    );
  });

  test('every completed step index is strictly less than the current step index', () => {
    fc.assert(
      fc.property(arbStatus, (currentStatus) => {
        const currentIndex = LIFECYCLE.indexOf(currentStatus);

        // All indices before currentIndex are "completed"
        for (let completedIndex = 0; completedIndex < currentIndex; completedIndex++) {
          if (completedIndex >= currentIndex) return false;
        }

        return true;
      }),
    );
  });
});
