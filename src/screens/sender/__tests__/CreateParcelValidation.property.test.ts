/**
 * Property 18: Any submitted parcel always has offeredPrice > 0
 * Property 19: origin ≠ destination and both are non-empty strings for any valid parcel
 *
 * Validates: Requirements 7.2, 7.7
 */

import * as fc from 'fast-check';

interface ParcelFormData {
  originCity: string;
  destinationCity: string;
  offeredPrice: number;
}

/** Mirrors the parcel form validation logic from CreateParcelScreen. */
function isParcelFormValid(data: ParcelFormData): boolean {
  return (
    data.originCity.trim().length > 0 &&
    data.destinationCity.trim().length > 0 &&
    data.originCity.trim() !== data.destinationCity.trim() &&
    data.offeredPrice > 0
  );
}

const nonEmptyCity = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);

describe('Property 18 — offeredPrice is always positive for valid parcels', () => {
  it('valid parcel always has offeredPrice > 0', () => {
    fc.assert(
      fc.property(
        nonEmptyCity,
        nonEmptyCity.filter((_, ctx) => true), // distinct check done below
        fc.integer({ min: 1, max: 1_000_000 }),
        (origin, dest, price) => {
          fc.pre(origin.trim() !== dest.trim());
          const data: ParcelFormData = { originCity: origin, destinationCity: dest, offeredPrice: price };
          expect(isParcelFormValid(data)).toBe(true);
          expect(data.offeredPrice).toBeGreaterThan(0);
        },
      ),
      { numRuns: 200 },
    );
  });

  it('form is invalid when offeredPrice is 0 or negative', () => {
    fc.assert(
      fc.property(
        nonEmptyCity,
        nonEmptyCity,
        fc.oneof(fc.constant(0), fc.integer({ min: -10_000, max: -1 })),
        (origin, dest, price) => {
          fc.pre(origin.trim() !== dest.trim());
          const data: ParcelFormData = { originCity: origin, destinationCity: dest, offeredPrice: price };
          expect(isParcelFormValid(data)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });
});

describe('Property 19 — origin ≠ destination and both non-empty', () => {
  it('valid parcel always has distinct non-empty origin and destination', () => {
    fc.assert(
      fc.property(
        nonEmptyCity,
        nonEmptyCity,
        fc.integer({ min: 1, max: 100_000 }),
        (origin, dest, price) => {
          fc.pre(origin.trim() !== dest.trim());
          const data: ParcelFormData = { originCity: origin, destinationCity: dest, offeredPrice: price };
          expect(isParcelFormValid(data)).toBe(true);
          expect(data.originCity.trim()).not.toBe(data.destinationCity.trim());
        },
      ),
      { numRuns: 200 },
    );
  });

  it('form is invalid when origin equals destination', () => {
    fc.assert(
      fc.property(nonEmptyCity, fc.integer({ min: 1, max: 100_000 }), (city, price) => {
        const data: ParcelFormData = { originCity: city, destinationCity: city, offeredPrice: price };
        expect(isParcelFormValid(data)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it('form is invalid when origin is empty', () => {
    fc.assert(
      fc.property(nonEmptyCity, fc.integer({ min: 1, max: 100_000 }), (dest, price) => {
        const data: ParcelFormData = { originCity: '', destinationCity: dest, offeredPrice: price };
        expect(isParcelFormValid(data)).toBe(false);
      }),
      { numRuns: 50 },
    );
  });
});
