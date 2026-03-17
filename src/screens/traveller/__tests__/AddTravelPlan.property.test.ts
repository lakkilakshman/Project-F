/**
 * Property-based tests for AddTravelPlanScreen date validation logic.
 *
 * Property 6: Travel plan travel date must not be in the past at time of submission.
 *
 * Validates: Requirements 10.2
 */

import * as fc from 'fast-check';

// ─── Validation function (copied from AddTravelPlanScreen — not exported) ─────

function isValidFutureDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(d: Date): string {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AddTravelPlanScreen — travel date validation properties', () => {
  /**
   * **Validates: Requirements 10.2**
   * Any date strictly in the past must always fail validation.
   */
  test('any past date always fails validation', () => {
    fc.assert(
      fc.property(
        fc.date({ max: new Date(Date.now() - 86400000) }),
        (pastDate) => {
          const dateStr = formatDate(pastDate);
          return isValidFutureDate(dateStr) === false;
        },
      ),
    );
  });

  /**
   * **Validates: Requirements 10.2**
   * Any date today or in the future must always pass validation.
   */
  test('any date today or in the future always passes validation', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date(), max: new Date('9999-12-30T00:00:00.000Z') }),
        (futureDate) => {
          const dateStr = formatDate(futureDate);
          return isValidFutureDate(dateStr) === true;
        },
      ),
    );
  });

  /**
   * **Validates: Requirements 10.2**
   * Any string that does not match YYYY-MM-DD format always fails validation.
   */
  test('any string not matching YYYY-MM-DD format always fails validation', () => {
    const validDatePattern = /^\d{4}-\d{2}-\d{2}$/;
    fc.assert(
      fc.property(
        fc.string().filter((s) => !validDatePattern.test(s)),
        (invalidStr) => {
          return isValidFutureDate(invalidStr) === false;
        },
      ),
    );
  });
});
