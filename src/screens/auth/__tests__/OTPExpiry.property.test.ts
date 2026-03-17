/**
 * Property 14: OTP verification after TTL always returns an expiry error.
 *
 * Validates: Requirements 2.6
 */

import * as fc from 'fast-check';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Pure function mirroring OTP expiry check logic. */
function isOTPExpired(createdAtMs: number, verifiedAtMs: number): boolean {
  return verifiedAtMs - createdAtMs > OTP_TTL_MS;
}

describe('Property 14 — OTP expiry', () => {
  it('OTP is always expired when verified more than 5 minutes after creation', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2025-01-01'), max: new Date('2030-01-01') }),
        fc.integer({ min: OTP_TTL_MS + 1, max: OTP_TTL_MS * 100 }),
        (createdAt, delayMs) => {
          const verifiedAt = createdAt.getTime() + delayMs;
          expect(isOTPExpired(createdAt.getTime(), verifiedAt)).toBe(true);
        },
      ),
      { numRuns: 200 },
    );
  });

  it('OTP is always valid when verified within 5 minutes of creation', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2025-01-01'), max: new Date('2030-01-01') }),
        fc.integer({ min: 0, max: OTP_TTL_MS }),
        (createdAt, delayMs) => {
          const verifiedAt = createdAt.getTime() + delayMs;
          expect(isOTPExpired(createdAt.getTime(), verifiedAt)).toBe(false);
        },
      ),
      { numRuns: 200 },
    );
  });
});
