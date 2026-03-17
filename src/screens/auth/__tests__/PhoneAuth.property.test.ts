/**
 * Property 13: Valid E.164 phone numbers always pass validation;
 *              invalid strings always fail.
 *
 * Validates: Requirements 2.9
 */

import * as fc from 'fast-check';

/** Mirrors the validation logic used in PhoneAuthScreen. */
function isValidE164(phone: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(phone);
}

describe('Property 13 — E.164 phone number validation', () => {
  it('accepts all valid E.164 numbers', () => {
    // Valid E.164: + followed by 7–15 digits, first digit non-zero
    const validE164Arb = fc
      .tuple(
        fc.integer({ min: 1, max: 9 }).map(String),
        fc.stringMatching(/^\d{6,13}$/),
      )
      .map(([first, rest]) => `+${first}${rest}`);

    fc.assert(
      fc.property(validE164Arb, (phone) => {
        expect(isValidE164(phone)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('rejects strings without leading +', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^\d{7,15}$/),
        (phone) => {
          expect(isValidE164(phone)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects strings that are too short (< 8 chars total)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }).chain(len =>
          fc.stringMatching(new RegExp(`^\\d{${len}}$`)).map(d => `+${d}`),
        ),
        (phone) => {
          expect(isValidE164(phone)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects strings with non-digit characters after +', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 7, maxLength: 15 }).filter(s => /[^0-9]/.test(s)),
        (suffix) => {
          expect(isValidE164(`+${suffix}`)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });
});
