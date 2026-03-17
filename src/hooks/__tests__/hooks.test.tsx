/**
 * Unit tests for useConnectivity and useParcelListener
 * Requirements: 15.1, 15.2, 15.4, 15.5
 */

import React from 'react';
import { render, renderHook, act } from '@testing-library/react-native';

jest.mock('../../hooks/useConnectivity', () => ({ useConnectivity: jest.fn() }));
jest.mock('../../services/ParcelService', () => ({
  ParcelService: { subscribeToParcel: jest.fn() },
}));
jest.mock('../../stores/parcelStore', () => ({ useParcelStore: jest.fn() }));

import { useConnectivity } from '../../hooks/useConnectivity';
import { ConnectivityBanner } from '../../components/ConnectivityBanner';
import { useParcelListener } from '../../hooks/useParcelListener';
import { ParcelService } from '../../services/ParcelService';
import { useParcelStore } from '../../stores/parcelStore';
import { Parcel, ParcelStatus } from '../../types';

const mockUseConnectivity = useConnectivity as jest.MockedFunction<typeof useConnectivity>;
const mockSubscribeToParcel = ParcelService.subscribeToParcel as jest.MockedFunction<typeof ParcelService.subscribeToParcel>;
const mockUseParcelStore = useParcelStore as jest.MockedFunction<typeof useParcelStore>;

const mockParcel: Parcel = {
  id: 'parcel-1', senderId: 'sender-1', originCity: 'Lagos', destinationCity: 'Abuja',
  category: 'Documents', weightKg: 1, size: 'SMALL', pickupMethod: 'DIRECT',
  deliveryMethod: 'DIRECT', preferredDeliveryDate: '2025-01-01', offeredPrice: 500,
  status: ParcelStatus.CREATED, otp: '1234',
  createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z',
};

describe('ConnectivityBanner', () => {
  beforeEach(() => jest.clearAllMocks());

  it('is NOT rendered when isConnected is true', () => {
    mockUseConnectivity.mockReturnValue({ isConnected: true });
    const { toJSON } = render(<ConnectivityBanner />);
    expect(toJSON()).toBeNull();
  });

  it('IS rendered when isConnected is false', () => {
    mockUseConnectivity.mockReturnValue({ isConnected: false });
    const { getByText } = render(<ConnectivityBanner />);
    expect(getByText('No internet connection')).toBeTruthy();
  });
});

describe('useParcelListener', () => {
  let capturedCallback: ((parcel: Parcel | null) => void) | null = null;
  let mockUnsubscribe: jest.Mock;
  let mockSetActiveParcel: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    capturedCallback = null;
    mockUnsubscribe = jest.fn();
    mockSetActiveParcel = jest.fn();

    mockSubscribeToParcel.mockImplementation((id, cb) => {
      capturedCallback = cb;
      return mockUnsubscribe;
    });

    mockUseParcelStore.mockImplementation((selector: any) =>
      selector({ setActiveParcel: mockSetActiveParcel }),
    );
  });

  it('calls subscribeToParcel with the parcelId on mount', () => {
    renderHook(() => useParcelListener('parcel-1'));
    expect(mockSubscribeToParcel).toHaveBeenCalledWith('parcel-1', expect.any(Function));
  });

  it('calls setActiveParcel when the subscription callback fires with a parcel', () => {
    renderHook(() => useParcelListener('parcel-1'));
    act(() => { capturedCallback!(mockParcel); });
    expect(mockSetActiveParcel).toHaveBeenCalledWith(mockParcel);
  });

  it('calls the unsubscribe function on unmount', () => {
    const { unmount } = renderHook(() => useParcelListener('parcel-1'));
    unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});
