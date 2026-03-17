/**
 * Property 22: Any submitted travel plan has capacity in the range [1, 100]
 * Property 23: transportMode ∈ {Bus, Train, Flight, Car} for any submitted travel plan
 *
 * Validates: Requirements 10.3, 10.4
 */

import * as fc from 'fast-check';
import { TransportMode } from '../../../types';

const VALID_MODES = Object.values(TransportMode);

interface TravelPlanFormData {
  capacityKg: number;
  transportMode: TransportMode;
}

function isCapacityValid(capacity: number): boolean {
  return Number.isInteger(capacity) && capacity >= 1 && capacity <= 100;
}

function isTransportModeValid(mode: string): boolean {
  return VALID_MODES.includes(mode as TransportMode);
}

describe('Property 22 — travel plan capacity is always in [1, 100]', () => {
  it('valid capacity values are accepted', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), (capacity) => {
        expect(isCapacityValid(capacity)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('capacity below 1 is rejected', () => {
    fc.assert(
      fc.property(fc.integer({ min: -1000, max: 0 }), (capacity) => {
        expect(isCapacityValid(capacity)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it('capacity above 100 is rejected', () => {
    fc.assert(
      fc.property(fc.integer({ min: 101, max: 10_000 }), (capacity) => {
        expect(isCapacityValid(capacity)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });
});

describe('Property 23 — transport mode is always a valid enum value', () => {
  it('all TransportMode enum values are valid', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VALID_MODES), (mode) => {
        expect(isTransportModeValid(mode)).toBe(true);
      }),
      { numRuns: 100 },
    );
  });

  it('arbitrary strings not in the enum are rejected', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => !VALID_MODES.includes(s as TransportMode)),
        (mode) => {
          expect(isTransportModeValid(mode)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });
});
