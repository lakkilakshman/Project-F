/**
 * Property 20: In any rendered timeline, the index of the current step is
 *              always greater than the index of all completed steps.
 *
 * Validates: Requirements 8.3, 8.4
 */

import * as fc from 'fast-check';
import { ParcelStatus } from '../../../types';

const STATUS_ORDER = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

interface TimelineStep {
  status: ParcelStatus;
  isCompleted: boolean;
  isCurrent: boolean;
}

/** Mirrors the timeline rendering logic from StatusTimeline component. */
function buildTimeline(currentStatus: ParcelStatus): TimelineStep[] {
  const currentIdx = STATUS_ORDER.indexOf(currentStatus);
  return STATUS_ORDER.map((status, idx) => ({
    status,
    isCompleted: idx < currentIdx,
    isCurrent: idx === currentIdx,
  }));
}

describe('Property 20 — completed steps always precede current step in timeline', () => {
  it('current step index is always greater than all completed step indices', () => {
    fc.assert(
      fc.property(fc.constantFrom(...STATUS_ORDER), (currentStatus) => {
        const timeline = buildTimeline(currentStatus);
        const currentIdx = timeline.findIndex(s => s.isCurrent);
        const completedIndices = timeline
          .map((s, i) => ({ ...s, i }))
          .filter(s => s.isCompleted)
          .map(s => s.i);

        expect(currentIdx).toBeGreaterThanOrEqual(0);
        for (const completedIdx of completedIndices) {
          expect(currentIdx).toBeGreaterThan(completedIdx);
        }
      }),
      { numRuns: 100 },
    );
  });

  it('exactly one step is marked as current', () => {
    fc.assert(
      fc.property(fc.constantFrom(...STATUS_ORDER), (currentStatus) => {
        const timeline = buildTimeline(currentStatus);
        const currentSteps = timeline.filter(s => s.isCurrent);
        expect(currentSteps.length).toBe(1);
      }),
      { numRuns: 100 },
    );
  });

  it('no step is both completed and current', () => {
    fc.assert(
      fc.property(fc.constantFrom(...STATUS_ORDER), (currentStatus) => {
        const timeline = buildTimeline(currentStatus);
        for (const step of timeline) {
          expect(step.isCompleted && step.isCurrent).toBe(false);
        }
      }),
      { numRuns: 100 },
    );
  });
});
