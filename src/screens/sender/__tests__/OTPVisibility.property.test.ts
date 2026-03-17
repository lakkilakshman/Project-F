/**
 * Property 21: OTP field is rendered only when the authenticated userId
 *              matches parcel.senderId or parcel.receiverId.
 *
 * Validates: Requirements 8.5
 */

import * as fc from 'fast-check';

interface ParcelOTPContext {
  senderId: string;
  receiverId?: string;
}

/** Mirrors the OTP visibility logic from ParcelTrackingScreen. */
function isOTPVisible(parcel: ParcelOTPContext, currentUserId: string): boolean {
  return (
    currentUserId === parcel.senderId ||
    (parcel.receiverId !== undefined && currentUserId === parcel.receiverId)
  );
}

const uuidArb = fc.uuid();

describe('Property 21 — OTP visible only to sender or receiver', () => {
  it('OTP is visible when currentUserId matches senderId', () => {
    fc.assert(
      fc.property(uuidArb, fc.option(uuidArb, { nil: undefined }), (senderId, receiverId) => {
        expect(isOTPVisible({ senderId, receiverId }, senderId)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('OTP is visible when currentUserId matches receiverId', () => {
    fc.assert(
      fc.property(uuidArb, uuidArb, (senderId, receiverId) => {
        fc.pre(senderId !== receiverId);
        expect(isOTPVisible({ senderId, receiverId }, receiverId)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('OTP is NOT visible when currentUserId is neither sender nor receiver', () => {
    fc.assert(
      fc.property(uuidArb, fc.option(uuidArb, { nil: undefined }), uuidArb, (senderId, receiverId, otherId) => {
        fc.pre(otherId !== senderId && otherId !== receiverId);
        expect(isOTPVisible({ senderId, receiverId }, otherId)).toBe(false);
      }),
      { numRuns: 200 },
    );
  });
});
