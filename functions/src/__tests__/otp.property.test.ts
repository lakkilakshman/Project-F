/**
 * Property 10: Generated OTP is always exactly 4 digits (1000–9999)
 *
 * Validates: Requirements 2.2
 */

import * as fc from 'fast-check';
import { generateOTPCode } from '../otp';

describe('Property 10 — OTP is always exactly 4 digits', () => {
  it('generateOTPCode always returns a string matching /^\\d{4}$/', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 999 }), () => {
        // The arbitrary is just used to drive multiple runs; the function takes no input
        const otp = generateOTPCode();
        expect(otp).toMatch(/^\d{4}$/);
        const num = Number(otp);
        expect(num).toBeGreaterThanOrEqual(1000);
        expect(num).toBeLessThanOrEqual(9999);
      }),
      { numRuns: 500 },
    );
  });

  it('generateOTPCode never returns a 3-digit or 5-digit string', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const otp = generateOTPCode();
        expect(otp.length).toBe(4);
      }),
      { numRuns: 200 },
    );
  });
});
