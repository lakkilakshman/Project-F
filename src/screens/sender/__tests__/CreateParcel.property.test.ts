/**
 * Property-based tests for Create Parcel form validation
 *
 * Property 4: A parcel cannot be submitted unless all five steps have valid required fields
 * Validates: Requirements 7.2, 7.3, 7.5, 7.6, 7.7, 7.8
 */

import * as fc from 'fast-check';
import { VerificationStatus } from '../../../types';

// ─── Pure validation helper (mirrors CreateParcelScreen logic) ────────────────

interface ParcelFormData {
  originCity: string;
  destinationCity: string;
  category: string;
  weightKg: string;
  size: string;
  pickupMethod: 'DIRECT' | 'VIA_PICKUP_AGENT' | '';
  deliveryMethod: 'DIRECT' | 'VIA_DROP_AGENT' | '';
  preferredDeliveryDate: string;
  offeredPrice: string;
}

function isStepValid(step: number, form: ParcelFormData, verificationStatus: VerificationStatus): boolean {
  switch (step) {
    case 1: return form.originCity.trim().length > 0 && form.destinationCity.trim().length > 0;
    case 2: return form.category.length > 0 && form.weightKg.trim().length > 0 && form.size.length > 0;
    case 3: return form.pickupMethod !== '';
    case 4: return form.deliveryMethod !== '';
    case 5:
      return (
        form.preferredDeliveryDate.trim().length > 0 &&
        form.offeredPrice.trim().length > 0 &&
        verificationStatus === VerificationStatus.VERIFIED
      );
    default: return false;
  }
}

function canSubmit(form: ParcelFormData, verificationStatus: VerificationStatus): boolean {
  return (
    verificationStatus === VerificationStatus.VERIFIED &&
    [1, 2, 3, 4, 5].every((s) => isStepValid(s, form, verificationStatus))
  );
}

// ─── Arbitraries ─────────────────────────────────────────────────────────────

const arbNonEmptyString = fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0);
const arbPickupMethod = fc.constantFrom<'DIRECT' | 'VIA_PICKUP_AGENT'>('DIRECT', 'VIA_PICKUP_AGENT');
const arbDeliveryMethod = fc.constantFrom<'DIRECT' | 'VIA_DROP_AGENT'>('DIRECT', 'VIA_DROP_AGENT');

const arbValidForm: fc.Arbitrary<ParcelFormData> = fc.record({
  originCity: arbNonEmptyString,
  destinationCity: arbNonEmptyString,
  category: arbNonEmptyString,
  weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(50), noNaN: true }).map(String),
  size: arbNonEmptyString,
  pickupMethod: arbPickupMethod,
  deliveryMethod: arbDeliveryMethod,
  preferredDeliveryDate: arbNonEmptyString,
  offeredPrice: fc.float({ min: Math.fround(1), max: Math.fround(10000), noNaN: true }).map(String),
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Create Parcel form validation — property tests', () => {
  /**
   * Property 4a: A fully valid form with VERIFIED status always allows submission
   */
  test('valid form + VERIFIED always allows submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        return canSubmit(form, VerificationStatus.VERIFIED) === true;
      }),
    );
  });

  /**
   * Property 4b: Any non-VERIFIED status always blocks submission
   */
  test('non-VERIFIED status always blocks submission regardless of form data', () => {
    const arbNonVerified = fc.constantFrom(
      VerificationStatus.NOT_VERIFIED,
      VerificationStatus.PENDING,
      VerificationStatus.REJECTED,
    );

    fc.assert(
      fc.property(arbValidForm, arbNonVerified, (form, status) => {
        return canSubmit(form, status) === false;
      }),
    );
  });

  /**
   * Property 4c: Empty originCity always blocks submission
   */
  test('empty originCity always blocks submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        const invalidForm = { ...form, originCity: '' };
        return canSubmit(invalidForm, VerificationStatus.VERIFIED) === false;
      }),
    );
  });

  /**
   * Property 4d: Empty destinationCity always blocks submission
   */
  test('empty destinationCity always blocks submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        const invalidForm = { ...form, destinationCity: '' };
        return canSubmit(invalidForm, VerificationStatus.VERIFIED) === false;
      }),
    );
  });

  /**
   * Property 4e: Missing pickupMethod always blocks submission
   */
  test('missing pickupMethod always blocks submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        const invalidForm: ParcelFormData = { ...form, pickupMethod: '' };
        return canSubmit(invalidForm, VerificationStatus.VERIFIED) === false;
      }),
    );
  });

  /**
   * Property 4f: Missing deliveryMethod always blocks submission
   */
  test('missing deliveryMethod always blocks submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        const invalidForm: ParcelFormData = { ...form, deliveryMethod: '' };
        return canSubmit(invalidForm, VerificationStatus.VERIFIED) === false;
      }),
    );
  });

  /**
   * Property 4g: Empty offeredPrice always blocks submission
   */
  test('empty offeredPrice always blocks submission', () => {
    fc.assert(
      fc.property(arbValidForm, (form) => {
        const invalidForm = { ...form, offeredPrice: '' };
        return canSubmit(invalidForm, VerificationStatus.VERIFIED) === false;
      }),
    );
  });
});
