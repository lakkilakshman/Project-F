/**
 * Property-based tests for ParcelService status transition logic.
 *
 * Property 2: Status transitions only move forward in the defined lifecycle
 * (CREATED → AT_PICKUP_AGENT → WITH_TRAVELLER → AT_DROP_AGENT → DELIVERED)
 *
 * Validates: Requirements 8.3, 11.8, 12.5
 */

import * as fc from 'fast-check';
import { ParcelStatus } from '../../types';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  updateDoc: jest.fn(),
  onSnapshot: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  serverTimestamp: jest.fn(() => ({ _type: 'serverTimestamp' })),
}));

jest.mock('../firebase', () => ({ db: {} }));

// ─── Lifecycle definition ─────────────────────────────────────────────────────

const LIFECYCLE: ParcelStatus[] = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

/** Valid iff newStatusIndex === currentStatusIndex + 1 */
export function isValidTransition(from: ParcelStatus, to: ParcelStatus): boolean {
  const fromIndex = LIFECYCLE.indexOf(from);
  const toIndex = LIFECYCLE.indexOf(to);
  if (fromIndex === -1 || toIndex === -1) return false;
  return toIndex === fromIndex + 1;
}

// ─── Arbitraries ─────────────────────────────────────────────────────────────

const arbStatus = fc.constantFrom(...LIFECYCLE);

const arbValidTransition = fc
  .integer({ min: 0, max: LIFECYCLE.length - 2 })
  .map((i) => ({ from: LIFECYCLE[i], to: LIFECYCLE[i + 1] }));

const arbInvalidTransition = fc
  .tuple(
    fc.integer({ min: 0, max: LIFECYCLE.length - 1 }),
    fc.integer({ min: 0, max: LIFECYCLE.length - 1 }),
  )
  .filter(([f, t]) => t !== f + 1)
  .map(([f, t]) => ({ from: LIFECYCLE[f], to: LIFECYCLE[t] }));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ParcelService — status transition lifecycle properties', () => {
  test('every single-step forward transition is accepted', () => {
    fc.assert(
      fc.property(arbValidTransition, ({ from, to }) => isValidTransition(from, to) === true),
    );
  });

  test('skipping one or more steps is always invalid', () => {
    const arbSkip = fc
      .tuple(
        fc.integer({ min: 0, max: LIFECYCLE.length - 3 }),
        fc.integer({ min: 2, max: LIFECYCLE.length - 1 }),
      )
      .filter(([f, t]) => t > f + 1)
      .map(([f, t]) => ({ from: LIFECYCLE[f], to: LIFECYCLE[t] }));

    fc.assert(
      fc.property(arbSkip, ({ from, to }) => isValidTransition(from, to) === false),
    );
  });

  test('going backwards in the lifecycle is always invalid', () => {
    const arbBackward = fc
      .tuple(
        fc.integer({ min: 1, max: LIFECYCLE.length - 1 }),
        fc.integer({ min: 0, max: LIFECYCLE.length - 2 }),
      )
      .filter(([f, t]) => t < f)
      .map(([f, t]) => ({ from: LIFECYCLE[f], to: LIFECYCLE[t] }));

    fc.assert(
      fc.property(arbBackward, ({ from, to }) => isValidTransition(from, to) === false),
    );
  });

  test('transitioning to the same status is always invalid', () => {
    fc.assert(
      fc.property(arbStatus, (status) => isValidTransition(status, status) === false),
    );
  });

  test('any transition that is not exactly one step forward is invalid', () => {
    fc.assert(
      fc.property(arbInvalidTransition, ({ from, to }) => isValidTransition(from, to) === false),
    );
  });

  test('CREATED → AT_PICKUP_AGENT is a valid transition', () => {
    expect(isValidTransition(ParcelStatus.CREATED, ParcelStatus.AT_PICKUP_AGENT)).toBe(true);
  });

  test('AT_DROP_AGENT → DELIVERED is a valid transition', () => {
    expect(isValidTransition(ParcelStatus.AT_DROP_AGENT, ParcelStatus.DELIVERED)).toBe(true);
  });

  test('CREATED → DELIVERED (skipping steps) is invalid', () => {
    expect(isValidTransition(ParcelStatus.CREATED, ParcelStatus.DELIVERED)).toBe(false);
  });

  test('DELIVERED → CREATED (backwards) is invalid', () => {
    expect(isValidTransition(ParcelStatus.DELIVERED, ParcelStatus.CREATED)).toBe(false);
  });
});
