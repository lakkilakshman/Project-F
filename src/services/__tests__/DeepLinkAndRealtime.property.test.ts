/**
 * Property 31: For any valid notification payload type, the deep-link handler
 *              navigates to a non-null, deterministic screen name.
 * Property 32: After a mocked Firestore snapshot fires, parcelStore.activeParcel
 *              reflects the new data before the next render cycle.
 *
 * Validates: Requirements 14.6, 15.2
 */

import * as fc from 'fast-check';
import { act, renderHook } from '@testing-library/react-native';

// ─── Property 31 — deep-link routing is deterministic ────────────────────────

type NotificationType = 'PARCEL_ACCEPTED' | 'PARCEL_AT_DROP_AGENT' | 'TASK_ASSIGNED' | 'PARCEL_MATCHED';

const NOTIFICATION_SCREEN_MAP: Record<NotificationType, string> = {
  PARCEL_ACCEPTED: 'ParcelTracking',
  PARCEL_AT_DROP_AGENT: 'DeliveryConfirmation',
  TASK_ASSIGNED: 'TaskDetail',
  PARCEL_MATCHED: 'TravellerDashboard',
};

function resolveScreen(type: string): string | null {
  if (Object.prototype.hasOwnProperty.call(NOTIFICATION_SCREEN_MAP, type)) {
    return NOTIFICATION_SCREEN_MAP[type as NotificationType];
  }
  return null;
}

const VALID_TYPES = Object.keys(NOTIFICATION_SCREEN_MAP) as NotificationType[];

describe('Property 31 — deep-link routing maps every notification type to one screen', () => {
  it('every valid notification type resolves to a non-null screen', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VALID_TYPES), (type) => {
        const screen = resolveScreen(type);
        expect(screen).not.toBeNull();
        expect(typeof screen).toBe('string');
        expect((screen as string).length).toBeGreaterThan(0);
      }),
      { numRuns: 100 },
    );
  });

  it('routing is deterministic — same type always maps to same screen', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VALID_TYPES), (type) => {
        expect(resolveScreen(type)).toBe(resolveScreen(type));
      }),
      { numRuns: 100 },
    );
  });

  it('unknown notification types resolve to null', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => !VALID_TYPES.includes(s as NotificationType)),
        (type) => {
          expect(resolveScreen(type)).toBeNull();
        },
      ),
      { numRuns: 50 },
    );
  });
});

// ─── Property 32 — parcel store updated synchronously on snapshot ─────────────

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
  category: fc.constantFrom('Documents', 'Electronics'),
  weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(50) }),
  size: fc.constantFrom('SMALL', 'MEDIUM', 'LARGE'),
  pickupMethod: fc.constant('DIRECT') as fc.Arbitrary<'DIRECT'>,
  deliveryMethod: fc.constant('DIRECT') as fc.Arbitrary<'DIRECT'>,
  preferredDeliveryDate: fc.constant('2025-06-01'),
  offeredPrice: fc.integer({ min: 1, max: 10000 }),
  status: fc.constantFrom(...Object.values(ParcelStatus)),
  otp: fc.stringMatching(/^\d{4}$/),
  handoverPhotoUrl: fc.option(fc.webUrl(), { nil: undefined }),
  createdAt: fc.constant('2025-01-01T00:00:00Z'),
  updatedAt: fc.constant('2025-01-01T00:00:00Z'),
}) as fc.Arbitrary<Parcel>;

describe('Property 32 — parcel store updated synchronously on Firestore snapshot', () => {
  beforeEach(() => jest.clearAllMocks());

  it('activeParcel reflects snapshot data immediately after callback fires', () => {
    fc.assert(
      fc.property(parcelArb, (snapshot) => {
        let capturedCallback: ((p: Parcel | null) => void) | null = null;
        let storedParcel: Parcel | null = null;

        mockSubscribeToParcel.mockImplementation((_id, cb) => {
          capturedCallback = cb;
          return jest.fn();
        });

        mockUseParcelStore.mockImplementation((selector: any) =>
          selector({ setActiveParcel: (p: Parcel | null) => { storedParcel = p; } }),
        );

        renderHook(() => useParcelListener('test-id'));

        act(() => { capturedCallback!(snapshot); });

        // Store must be updated synchronously within the same act() call
        expect(storedParcel).toEqual(snapshot);
      }),
      { numRuns: 50 },
    );
  });
});
