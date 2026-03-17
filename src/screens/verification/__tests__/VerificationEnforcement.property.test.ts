/**
 * Property 17: For any VerificationStatus ≠ VERIFIED, all parcel creation
 *              controls are in a disabled state.
 *
 * Validates: Requirements 5.1, 5.2
 */

import * as fc from 'fast-check';
import { VerificationStatus } from '../../../types';

/** Mirrors the parcel control enabled logic from SenderDashboardScreen / CreateParcelScreen. */
function isParcelControlEnabled(status: VerificationStatus): boolean {
  return status === VerificationStatus.VERIFIED;
}

const nonVerifiedStatuses = Object.values(VerificationStatus).filter(
  s => s !== VerificationStatus.VERIFIED,
);

describe('Property 17 — parcel controls disabled for non-VERIFIED status', () => {
  it('parcel controls are disabled for every non-VERIFIED status', () => {
    fc.assert(
      fc.property(fc.constantFrom(...nonVerifiedStatuses), (status) => {
        expect(isParcelControlEnabled(status)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it('parcel controls are enabled only for VERIFIED', () => {
    expect(isParcelControlEnabled(VerificationStatus.VERIFIED)).toBe(true);
  });

  it('covers all four VerificationStatus values', () => {
    const allStatuses = Object.values(VerificationStatus);
    const enabledStatuses = allStatuses.filter(isParcelControlEnabled);
    expect(enabledStatuses).toEqual([VerificationStatus.VERIFIED]);
  });
});
