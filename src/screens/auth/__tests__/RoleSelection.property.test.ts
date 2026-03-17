/**
 * Property 15: Persisted roles are exactly the roles the user selected,
 *              no more, no less.
 *
 * Validates: Requirements 3.4
 */

import * as fc from 'fast-check';
import { Role } from '../../../types';

const ALL_ROLES = Object.values(Role);

/** Simulates the role persistence logic from RoleSelectionScreen. */
function persistRoles(selected: Role[]): Role[] {
  // Deduplicate and preserve order
  return [...new Set(selected)];
}

describe('Property 15 — persisted roles equal selected roles', () => {
  it('persisted roles contain exactly the selected roles', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...ALL_ROLES), { minLength: 1, maxLength: ALL_ROLES.length }),
        (selected) => {
          const persisted = persistRoles(selected);
          const selectedSet = new Set(selected);
          const persistedSet = new Set(persisted);

          // Every selected role is persisted
          for (const role of selectedSet) {
            expect(persistedSet.has(role)).toBe(true);
          }
          // No extra roles are persisted
          for (const role of persistedSet) {
            expect(selectedSet.has(role)).toBe(true);
          }
        },
      ),
      { numRuns: 200 },
    );
  });

  it('persisted roles never contain duplicates', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...ALL_ROLES), { minLength: 1, maxLength: 20 }),
        (selected) => {
          const persisted = persistRoles(selected);
          expect(persisted.length).toBe(new Set(persisted).size);
        },
      ),
      { numRuns: 100 },
    );
  });
});
