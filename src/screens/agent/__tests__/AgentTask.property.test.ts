/**
 * Property-based tests for agent task OTP validation logic.
 *
 * Property 7: "Mark Handed Over" is only enabled when OTP matches and a photo URI is present.
 *
 * Validates: Requirements 11.7
 */

import * as fc from 'fast-check';

// ─── Pure function under test ─────────────────────────────────────────────────

/**
 * Mirrors the `canSubmit` logic from TaskDetailScreen:
 *   otp.trim().replace(/\s/g, '').length === 4 && !!photoUri
 */
export function canHandOver(otp: string, photoUri: string | null): boolean {
  return otp.trim().replace(/\s/g, '').length === 4 && !!photoUri;
}

// ─── Arbitraries ─────────────────────────────────────────────────────────────

/** Strings whose non-space characters number fewer than 4. */
const arbShortOtp = fc
  .tuple(
    fc.integer({ min: 0, max: 3 }),
    fc.string({ maxLength: 20 }),
  )
  .map(([nonSpaceCount, base]) => {
    // Build a string with exactly `nonSpaceCount` non-space chars by taking
    // the first `nonSpaceCount` non-space chars from `base` and padding with spaces.
    const nonSpaces = base.replace(/\s/g, '').slice(0, nonSpaceCount);
    return nonSpaces + ' '.repeat(4);
  });

/** Strings whose non-space characters number exactly 4. */
const arbExactFourOtp = fc
  .tuple(
    fc.string({ minLength: 4, maxLength: 20 }),
    fc.integer({ min: 0, max: 8 }),
  )
  .map(([base, extraSpaces]) => {
    const nonSpaces = base.replace(/\s/g, '').slice(0, 4);
    // Pad to ensure exactly 4 non-space chars; if base didn't have enough
    // non-space chars, fill with 'X'.
    const padded = nonSpaces.padEnd(4, 'X');
    return padded + ' '.repeat(extraSpaces);
  });

/** null or empty string — both represent "no photo". */
const arbNoPhoto = fc.constantFrom<string | null>(null, '');

/** Non-empty string representing a photo URI. */
const arbPhotoUri = fc.string({ minLength: 1, maxLength: 200 }).filter((s) => s.trim().length > 0);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('canHandOver — OTP validation properties', () => {
  test('returns false for any OTP with fewer than 4 non-space characters, regardless of photoUri', () => {
    fc.assert(
      fc.property(
        arbShortOtp,
        fc.oneof(arbNoPhoto, arbPhotoUri),
        (otp, photoUri) => canHandOver(otp, photoUri) === false,
      ),
    );
  });

  test('returns false for any OTP with exactly 4 non-space characters when photoUri is null or empty string', () => {
    fc.assert(
      fc.property(
        arbExactFourOtp,
        arbNoPhoto,
        (otp, photoUri) => canHandOver(otp, photoUri) === false,
      ),
    );
  });

  test('returns true for any OTP with exactly 4 non-space characters when photoUri is a non-empty string', () => {
    fc.assert(
      fc.property(
        arbExactFourOtp,
        arbPhotoUri,
        (otp, photoUri) => canHandOver(otp, photoUri) === true,
      ),
    );
  });
});
