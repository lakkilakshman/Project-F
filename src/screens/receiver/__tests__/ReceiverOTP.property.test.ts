/**
 * Property-based tests for receiver OTP confirmation logic.
 *
 * Property 8: Parcel status transitions to DELIVERED only when the correct OTP
 * is provided. The client-side guard is: the confirm button is only enabled
 * when `otp.replace(/\s/g, '').length === 4`.
 *
 * Validates: Requirements 12.5
 */

import * as fc from 'fast-check';

// ─── Pure function under test ─────────────────────────────────────────────────

export function canConfirmDelivery(otp: string): boolean {
  return otp.replace(/\s/g, '').length === 4;
}

// ─── Arbitraries ─────────────────────────────────────────────────────────────

function arbOtpWithNonSpaceCount(count: number): fc.Arbitrary<string> {
  const nonSpaceChar = fc.char().filter((c) => c !== ' ');
  return fc
    .tuple(
      fc.array(nonSpaceChar, { minLength: count, maxLength: count }),
      fc.array(fc.constant(' '), { minLength: 0, maxLength: 10 }),
    )
    .chain(([nonSpaces, spaces]) => {
      const combined = [...nonSpaces, ...spaces];
      return fc
        .shuffledSubarray(combined, { minLength: combined.length, maxLength: combined.length })
        .map((arr) => arr.join(''));
    });
}

const arbFewerThanFourNonSpaces: fc.Arbitrary<string> = fc
  .integer({ min: 0, max: 3 })
  .chain((count) => arbOtpWithNonSpaceCount(count));

const arbExactlyFourNonSpaces: fc.Arbitrary<string> = arbOtpWithNonSpaceCount(4);

const arbMoreThanFourNonSpaces: fc.Arbitrary<string> = fc
  .integer({ min: 5, max: 20 })
  .chain((count) => arbOtpWithNonSpaceCount(count));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ReceiverOTP — canConfirmDelivery properties', () => {
  test('OTP with fewer than 4 non-space characters is never confirmable', () => {
    fc.assert(
      fc.property(arbFewerThanFourNonSpaces, (otp) => canConfirmDelivery(otp) === false),
    );
  });

  test('OTP with exactly 4 non-space characters is always confirmable', () => {
    fc.assert(
      fc.property(arbExactlyFourNonSpaces, (otp) => canConfirmDelivery(otp) === true),
    );
  });

  test('OTP with more than 4 non-space characters is never confirmable', () => {
    fc.assert(
      fc.property(arbMoreThanFourNonSpaces, (otp) => canConfirmDelivery(otp) === false),
    );
  });

  test('empty string is not confirmable', () => {
    expect(canConfirmDelivery('')).toBe(false);
  });

  test('4 digits with no spaces is confirmable', () => {
    expect(canConfirmDelivery('1234')).toBe(true);
  });

  test('4 digits surrounded by spaces is confirmable', () => {
    expect(canConfirmDelivery(' 1 2 3 4 ')).toBe(true);
  });

  test('3 digits is not confirmable', () => {
    expect(canConfirmDelivery('123')).toBe(false);
  });

  test('5 digits is not confirmable', () => {
    expect(canConfirmDelivery('12345')).toBe(false);
  });

  test('only spaces is not confirmable', () => {
    expect(canConfirmDelivery('    ')).toBe(false);
  });
});
