/**
 * Unit tests for ParcelTrackingScreen
 * Requirements: 8.3, 8.4, 8.5, 8.7
 */

import React from 'react';
import { render, act, waitFor } from '@testing-library/react-native';
import { ParcelStatus, Role, VerificationStatus } from '../../../types';
import type { Parcel } from '../../../types';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));

let capturedCallback: ((parcel: Parcel | null) => void) | null = null;
const mockUnsubscribe = jest.fn();

jest.mock('../../../services/ParcelService', () => ({
  ParcelService: {
    subscribeToParcel: jest.fn((id: string, cb: (parcel: Parcel | null) => void) => {
      capturedCallback = cb;
      return mockUnsubscribe;
    }),
  },
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useRoute: () => ({ params: { parcelId: 'parcel-123' } }),
}));

// ─── Imports after mocks ──────────────────────────────────────────────────────

import { useAuthStore } from '../../../stores/authStore';
import { ParcelTrackingScreen } from '../ParcelTrackingScreen';
import { colours } from '../../../theme';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeParcel(overrides: Partial<Parcel> = {}): Parcel {
  return {
    id: 'parcel-123',
    senderId: 'sender-1',
    receiverId: 'receiver-1',
    originCity: 'Lagos',
    destinationCity: 'Abuja',
    category: 'Electronics',
    weightKg: 2,
    size: 'MEDIUM',
    pickupMethod: 'DIRECT',
    deliveryMethod: 'DIRECT',
    preferredDeliveryDate: '2025-01-01',
    offeredPrice: 50,
    status: ParcelStatus.CREATED,
    otp: '123456',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    ...overrides,
  };
}

function setupAuthStore(userId: string) {
  mockUseAuthStore.mockImplementation((selector: any) =>
    selector({
      user: {
        id: userId,
        phoneNumber: '+2341234567890',
        roles: [Role.SENDER],
        activeRole: Role.SENDER,
        verificationStatus: VerificationStatus.VERIFIED,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
      },
    }),
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ParcelTrackingScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedCallback = null;
  });

  // ── 1. Timeline highlights the correct step ────────────────────────────────

  describe('StatusTimeline highlights the current step', () => {
    const cases: Array<{ status: ParcelStatus; label: string }> = [
      { status: ParcelStatus.CREATED, label: 'Created' },
      { status: ParcelStatus.AT_PICKUP_AGENT, label: 'At Pickup Agent' },
      { status: ParcelStatus.WITH_TRAVELLER, label: 'With Traveller' },
      { status: ParcelStatus.AT_DROP_AGENT, label: 'At Drop Agent' },
      { status: ParcelStatus.DELIVERED, label: 'Delivered' },
    ];

    cases.forEach(({ status, label }) => {
      it(`highlights "${label}" as current when status is ${status}`, async () => {
        setupAuthStore('sender-1');
        const { getByText } = render(<ParcelTrackingScreen />);

        act(() => {
          capturedCallback!(makeParcel({ status }));
        });

        await waitFor(() => {
          const labelEl = getByText(label);
          // labelCurrent style applies colour.primary
          const flatStyle = Array.isArray(labelEl.props.style)
            ? Object.assign({}, ...labelEl.props.style)
            : labelEl.props.style;
          expect(flatStyle.color).toBe(colours.primary);
        });
      });
    });
  });

  // ── 2. OTP box visibility ──────────────────────────────────────────────────

  describe('OTP box visibility', () => {
    it('is visible to the sender (senderId matches logged-in user)', async () => {
      setupAuthStore('sender-1');
      const { getByTestId } = render(<ParcelTrackingScreen />);

      act(() => {
        capturedCallback!(makeParcel({ senderId: 'sender-1' }));
      });

      await waitFor(() => {
        expect(getByTestId('otp-box')).toBeTruthy();
      });
    });

    it('is visible to the receiver (receiverId matches logged-in user)', async () => {
      setupAuthStore('receiver-1');
      const { getByTestId } = render(<ParcelTrackingScreen />);

      act(() => {
        capturedCallback!(makeParcel({ receiverId: 'receiver-1' }));
      });

      await waitFor(() => {
        expect(getByTestId('otp-box')).toBeTruthy();
      });
    });

    it('is hidden for an unauthorised user (neither sender nor receiver)', async () => {
      setupAuthStore('stranger-99');
      const { queryByTestId } = render(<ParcelTrackingScreen />);

      act(() => {
        capturedCallback!(makeParcel({ senderId: 'sender-1', receiverId: 'receiver-1' }));
      });

      await waitFor(() => {
        expect(queryByTestId('otp-box')).toBeNull();
      });
    });
  });

  // ── 3. Real-time update re-renders with new status ─────────────────────────

  describe('Real-time updates', () => {
    it('re-renders with the new status when subscribeToParcel fires an update', async () => {
      setupAuthStore('sender-1');
      const { getByText, queryByText } = render(<ParcelTrackingScreen />);

      // Initial update — CREATED
      act(() => {
        capturedCallback!(makeParcel({ status: ParcelStatus.CREATED }));
      });

      await waitFor(() => {
        const createdLabel = getByText('Created');
        const flatStyle = Array.isArray(createdLabel.props.style)
          ? Object.assign({}, ...createdLabel.props.style)
          : createdLabel.props.style;
        expect(flatStyle.color).toBe(colours.primary);
      });

      // Simulate real-time update — WITH_TRAVELLER
      act(() => {
        capturedCallback!(makeParcel({ status: ParcelStatus.WITH_TRAVELLER }));
      });

      await waitFor(() => {
        const travellerLabel = getByText('With Traveller');
        const flatStyle = Array.isArray(travellerLabel.props.style)
          ? Object.assign({}, ...travellerLabel.props.style)
          : travellerLabel.props.style;
        expect(flatStyle.color).toBe(colours.primary);

        // 'Created' should no longer be the current step
        const createdLabel = getByText('Created');
        const createdStyle = Array.isArray(createdLabel.props.style)
          ? Object.assign({}, ...createdLabel.props.style)
          : createdLabel.props.style;
        expect(createdStyle.color).not.toBe(colours.primary);
      });
    });
  });
});
