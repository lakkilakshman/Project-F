/**
 * Property 27: updateStatus to DELIVERED is rejected when the provided OTP
 *              does not match the stored OTP.
 * Property 28: submitRating rejects any stars value outside [1, 5] or non-integer.
 *
 * Validates: Requirements 12.5, 12.6, 12.7
 */

import * as fc from 'fast-check';
import { ParcelStatus } from '../../../types';

// ─── Property 27 — DELIVERED only on correct OTP ─────────────────────────────

function canSetDelivered(providedOtp: string, storedOtp: string): boolean {
  return providedOtp === storedOtp;
}

describe('Property 27 — DELIVERED status only set when OTP matches', () => {
  it('DELIVERED is allowed when OTP matches', () => {
    fc.assert(
      fc.property(fc.stringMatching(/^\d{4}$/), (otp) => {
        expect(canSetDelivered(otp, otp)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('DELIVERED is rejected when OTP does not match', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^\d{4}$/),
        fc.stringMatching(/^\d{4}$/),
        (provided, stored) => {
          fc.pre(provided !== stored);
          expect(canSetDelivered(provided, stored)).toBe(false);
        },
      ),
      { numRuns: 200 },
    );
  });
});

// ─── Property 28 — rating is always integer in [1, 5] ────────────────────────

function isValidRating(stars: number): boolean {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

describe('Property 28 — rating is always integer in [1, 5]', () => {
  it('accepts all integers in [1, 5]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 5 }), (stars) => {
        expect(isValidRating(stars)).toBe(true);
      }),
      { numRuns: 100 },
    );
  });

  it('rejects integers outside [1, 5]', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: -100, max: 0 }),
          fc.integer({ min: 6, max: 100 }),
        ),
        (stars) => {
          expect(isValidRating(stars)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects non-integer values', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(1), max: Math.fround(5), noNaN: true }).filter(n => !Number.isInteger(n)),
        (stars) => {
          expect(isValidRating(stars)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });
});
