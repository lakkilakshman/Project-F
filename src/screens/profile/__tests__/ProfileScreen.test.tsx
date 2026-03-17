/**
 * Unit tests for ProfileScreen
 * Requirements: 13.5, 13.6, 13.7
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Role, VerificationStatus } from '../../../types';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../../services/AccountService', () => ({ deleteAccount: jest.fn(() => Promise.resolve()) }));
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), reset: jest.fn() }),
}));
jest.mock('../../../components/VerificationBadge', () => ({
  VerificationBadge: () => require('react').createElement(require('react-native').View),
}));

import { useAuthStore } from '../../../stores/authStore';
import { deleteAccount } from '../../../services/AccountService';
import { ProfileScreen } from '../ProfileScreen';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockDeleteAccount = deleteAccount as jest.MockedFunction<typeof deleteAccount>;

const mockClearSession = jest.fn();

const mockUser = {
  id: 'user-1',
  legalName: 'Test User',
  phoneNumber: '+1234567890',
  roles: [Role.SENDER],
  activeRole: Role.SENDER,
  verificationStatus: VerificationStatus.VERIFIED,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
};

function setupAuthStore() {
  mockUseAuthStore.mockImplementation((selector: any) =>
    selector({
      user: mockUser,
      verificationStatus: VerificationStatus.VERIFIED,
      clearSession: mockClearSession,
    }),
  );
}

describe('ProfileScreen — Delete Account', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuthStore();
  });

  it('shows ConfirmModal when "Delete Account" button is tapped', () => {
    const { getByTestId, getByLabelText } = render(<ProfileScreen />);
    fireEvent.press(getByTestId('delete-account-button'));
    expect(getByLabelText('Cancel')).toBeTruthy();
    expect(getByLabelText('Delete')).toBeTruthy();
  });

  it('dismisses the modal without calling deleteAccount when "Cancel" is pressed', () => {
    const { getByTestId, getByLabelText, queryByLabelText } = render(<ProfileScreen />);
    fireEvent.press(getByTestId('delete-account-button'));
    fireEvent.press(getByLabelText('Cancel'));
    expect(mockDeleteAccount).not.toHaveBeenCalled();
    expect(queryByLabelText('Delete')).toBeNull();
  });

  it('calls deleteAccount with the user id when "Delete" is confirmed', async () => {
    const { getByTestId, getByLabelText } = render(<ProfileScreen />);
    fireEvent.press(getByTestId('delete-account-button'));
    await act(async () => {
      fireEvent.press(getByLabelText('Delete'));
    });
    await waitFor(() => {
      expect(mockDeleteAccount).toHaveBeenCalledWith('user-1');
    });
  });
});
