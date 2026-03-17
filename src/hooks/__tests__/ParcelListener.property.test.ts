/**
 * Property 9: Any Firestore snapshot emitted by the parcel listener always results
 * in parcelStore.activeParcel reflecting the latest snapshot data.
 *
 * Validates: Requirements 15.1, 15.2
 */

import * as fc from 'fast-check';
import { renderHook, act } from '@testing-library/react-native';

jest.mock('../../services/ParcelService', () => ({
  ParcelService: { subscribeToParcel: jest.fn() },
}));
jest.mock('../../stores/parcelStore', () => ({ useParcelStore: jest.fn() }));

import { useParcelListener } from '../../hooks/useParcelListener';
import { ParcelService } from '../../services/ParcelService';
import { useParcelStore } from '../../stores/parcelStore';
import { Parcel, ParcelStatus } from '../../types';

const mockSubscribeToParcel = ParcelService.subscribeToParcel as jest.MockedFunction<typeof ParcelService.subscribeToParcel>;
const mockUseParcelStore = useParcelStore as jest.MockedFunction<typeof useParcelStore>;

const parcelArb = fc.record({
  id: fc.uuid(),
  senderId: fc.uuid(),
  receiverId: fc.option(fc.uuid(), { nil: undefined }),
  travellerId: fc.option(fc.uuid(), { nil: undefined }),
  pickupAgentId: fc.option(fc.uuid(), { nil: undefined }),
  dropAgentId: fc.option(fc.uuid(), { nil: undefined }),
  originCity: fc.string({ minLength: 1, maxLength: 30 }),
  destinationCity: fc.string({ minLength: 1, maxLength: 30 }),
  category: fc.constantFrom('Documents', 'Electronics', 'Clothing', 'Food'),
  weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(50) }),
  size: fc.constantFrom('SMALL', 'MEDIUM', 'LARGE'),
  pickupMethod: fc.constantFrom('DIRECT', 'VIA_PICKUP_AGENT') as fc.Arbitrary<'DIRECT' | 'VIA_PICKUP_AGENT'>,
  deliveryMethod: fc.constantFrom('DIRECT', 'VIA_DROP_AGENT') as fc.Arbitrary<'DIRECT' | 'VIA_DROP_AGENT'>,
  preferredDeliveryDate: fc.date({ min: new Date('2025-01-01'), max: new Date('2030-12-31') }).map(d => d.toISOString()),
  offeredPrice: fc.integer({ min: 1, max: 100000 }),
  status: fc.constantFrom(...Object.values(ParcelStatus)),
  otp: fc.stringMatching(/^\d{4}$/),
  handoverPhotoUrl: fc.option(fc.webUrl(), { nil: undefined }),
  createdAt: fc.date().map(d => d.toISOString()),
  updatedAt: fc.date().map(d => d.toISOString()),
}) as fc.Arbitrary<Parcel>;

describe('Property 9 — parcel listener always syncs latest snapshot to store', () => {
  beforeEach(() => jest.clearAllMocks());

  it('activeParcel always reflects the most recent snapshot emitted', () => {
    fc.assert(
      fc.property(fc.array(parcelArb, { minLength: 1, maxLength: 10 }), (snapshots) => {
        let capturedCallback: ((parcel: Parcel | null) => void) | null = null;
        const mockUnsubscribe = jest.fn();
        let storedParcel: Parcel | null = null;

        mockSubscribeToParcel.mockImplementation((_id, cb) => {
          capturedCallback = cb;
          return mockUnsubscribe;
        });

        mockUseParcelStore.mockImplementation((selector: any) =>
          selector({
            setActiveParcel: (p: Parcel | null) => { storedParcel = p; },
          }),
        );

        renderHook(() => useParcelListener('parcel-test'));

        // Emit each snapshot in sequence
        for (const snapshot of snapshots) {
          act(() => { capturedCallback!(snapshot); });
        }

        // After all emissions, store must reflect the last snapshot
        const lastSnapshot = snapshots[snapshots.length - 1];
        expect(storedParcel).toEqual(lastSnapshot);
      }),
      { numRuns: 50 },
    );
  });

  it('activeParcel is set to null when snapshot emits null', () => {
    fc.assert(
      fc.property(parcelArb, (initial) => {
        let capturedCallback: ((parcel: Parcel | null) => void) | null = null;
        let storedParcel: Parcel | null = initial;

        mockSubscribeToParcel.mockImplementation((_id, cb) => {
          capturedCallback = cb;
          return jest.fn();
        });

        mockUseParcelStore.mockImplementation((selector: any) =>
          selector({
            setActiveParcel: (p: Parcel | null) => { storedParcel = p; },
          }),
        );

        renderHook(() => useParcelListener('parcel-test'));

        act(() => { capturedCallback!(null); });

        expect(storedParcel).toBeNull();
      }),
      { numRuns: 20 },
    );
  });
});
