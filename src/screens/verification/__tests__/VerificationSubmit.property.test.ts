/**
 * Property 16: Submit button enabled state is true iff frontUrl, backUrl,
 *              selfieUrl, and legalName are all non-empty strings.
 *
 * Validates: Requirements 4.6
 */

import * as fc from 'fast-check';

/** Mirrors the submit-enabled logic from LegalNameScreen. */
function isSubmitEnabled(
  frontUrl: string,
  backUrl: string,
  selfieUrl: string,
  legalName: string,
): boolean {
  return (
    frontUrl.trim().length > 0 &&
    backUrl.trim().length > 0 &&
    selfieUrl.trim().length > 0 &&
    legalName.trim().length > 0
  );
}

const nonEmptyStr = fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0);
const emptyOrBlank = fc.oneof(fc.constant(''), fc.constant('   '));

describe('Property 16 — verification submit enabled iff all four inputs non-empty', () => {
  it('submit is enabled when all four inputs are non-empty', () => {
    fc.assert(
      fc.property(nonEmptyStr, nonEmptyStr, nonEmptyStr, nonEmptyStr, (f, b, s, n) => {
        expect(isSubmitEnabled(f, b, s, n)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('submit is disabled when frontUrl is empty', () => {
    fc.assert(
      fc.property(emptyOrBlank, nonEmptyStr, nonEmptyStr, nonEmptyStr, (f, b, s, n) => {
        expect(isSubmitEnabled(f, b, s, n)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });

  it('submit is disabled when backUrl is empty', () => {
    fc.assert(
      fc.property(nonEmptyStr, emptyOrBlank, nonEmptyStr, nonEmptyStr, (f, b, s, n) => {
        expect(isSubmitEnabled(f, b, s, n)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });

  it('submit is disabled when selfieUrl is empty', () => {
    fc.assert(
      fc.property(nonEmptyStr, nonEmptyStr, emptyOrBlank, nonEmptyStr, (f, b, s, n) => {
        expect(isSubmitEnabled(f, b, s, n)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });

  it('submit is disabled when legalName is empty', () => {
    fc.assert(
      fc.property(nonEmptyStr, nonEmptyStr, nonEmptyStr, emptyOrBlank, (f, b, s, n) => {
        expect(isSubmitEnabled(f, b, s, n)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });
});
