`/**
 * Unit tests for SenderDashboardScreen
 * Requirements: 6.5, 6.6, 6.7
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { VerificationStatus } from '../../../types';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../../stores/parcelStore', () => ({ useParcelStore: jest.fn() }));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('../../../components/VerificationBadge', () => ({ VerificationBadge: () => null }));
jest.mock('../../../components/RoleSwitcher', () => ({ RoleSwitcher: () => null }));
jest.mock('../../../components/SkeletonCard', () => ({
  SkeletonCard: () =>
    require('react').createElement(require('react-native').View, { testID: 'skeleton-card' }),
}));
jest.mock('../../../components/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) =>
    require('react').createElement(require('react-native').Text, { testID: 'empty-state' }, title),
}));

import { useAuthStore } from '../../../stores/authStore';
import { useParcelStore } from '../../../stores/parcelStore';
import { SenderDashboardScreen } from '../SenderDashboardScreen';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockUseParcelStore = useParcelStore as jest.MockedFunction<typeof useParcelStore>;

function setupAuthStore(verificationStatus: VerificationStatus) {
  mockUseAuthStore.mockImplementation((selector: any) =>
    selector({ user: { id: 'user-1', legalName: 'Test User' }, verificationStatus }),
  );
}

function setupParcelStore(loading: boolean, parcels: any[] = []) {
  mockUseParcelStore.mockImplementation((selector: any) =>
    selector({ parcels, loading }),
  );
}

describe('SenderDashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuthStore(VerificationStatus.VERIFIED);
    setupParcelStore(false, []);
  });

  it('Create Parcel card is locked when verificationStatus is PENDING', () => {
    setupAuthStore(VerificationStatus.PENDING);
    const { getByLabelText } = render(<SenderDashboardScreen />);
    expect(getByLabelText('Create Parcel').props.accessibilityState?.disabled).toBe(true);
  });

  it('Create Parcel card is locked when verificationStatus is NOT_VERIFIED', () => {
    setupAuthStore(VerificationStatus.NOT_VERIFIED);
    const { getByLabelText } = render(<SenderDashboardScreen />);
    expect(getByLabelText('Create Parcel').props.accessibilityState?.disabled).toBe(true);
  });

  it('Create Parcel card is enabled when verificationStatus is VERIFIED', () => {
    setupAuthStore(VerificationStatus.VERIFIED);
    const { getByLabelText } = render(<SenderDashboardScreen />);
    expect(getByLabelText('Create Parcel').props.accessibilityState?.disabled).toBe(false);
  });

  it('Shows skeleton cards while loading', () => {
    setupParcelStore(true);
    const { getAllByTestId } = render(<SenderDashboardScreen />);
    expect(getAllByTestId('skeleton-card').length).toBeGreaterThan(0);
  });

  it('Shows empty state when no parcels exist', () => {
    setupParcelStore(false, []);
    const { getByTestId } = render(<SenderDashboardScreen />);
    expect(getByTestId('empty-state')).toBeTruthy();
  });
});
