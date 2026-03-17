/**
 * Unit tests for DeliverySuccessScreen
 * Requirements: 12.7, 12.8
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ reset: jest.fn() }),
  useRoute: () => ({ params: { parcelId: 'parcel-1', travellerId: 'traveller-1' } }),
}));

jest.mock('../../../services/RatingService', () => ({
  submitRating: jest.fn(),
}));

import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../../stores/authStore';
import { submitRating } from '../../../services/RatingService';
import { DeliverySuccessScreen } from '../DeliverySuccessScreen';
import { Role, VerificationStatus } from '../../../types';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockSubmitRating = submitRating as jest.MockedFunction<typeof submitRating>;

const mockUser = {
  id: 'user-1',
  phoneNumber: '+1234567890',
  roles: [Role.RECEIVER],
  activeRole: Role.RECEIVER,
  verificationStatus: VerificationStatus.VERIFIED,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
};

function setupAuthStore() {
  mockUseAuthStore.mockImplementation((selector: any) =>
    selector({ user: mockUser }),
  );
}

describe('DeliverySuccessScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuthStore();
    mockSubmitRating.mockResolvedValue(undefined);
  });

  describe('Submit button disabled state (Requirement 12.7)', () => {
    it('is disabled when no star is selected', () => {
      const { getByTestId } = render(<DeliverySuccessScreen />);
      const button = getByTestId('submit-rating-button');
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    it('becomes enabled after selecting a star', () => {
      const { getByTestId } = render(<DeliverySuccessScreen />);

      fireEvent.press(getByTestId('star-3'));

      const button = getByTestId('submit-rating-button');
      expect(button.props.accessibilityState?.disabled).toBe(false);
    });
  });

  describe('Rating submission (Requirement 12.8)', () => {
    it('calls submitRating with correct args when submit is pressed', async () => {
      const { getByTestId } = render(<DeliverySuccessScreen />);

      fireEvent.press(getByTestId('star-4'));

      await act(async () => {
        fireEvent.press(getByTestId('submit-rating-button'));
      });

      await waitFor(() => {
        expect(mockSubmitRating).toHaveBeenCalledWith('parcel-1', 'traveller-1', 'user-1', 4);
      });
    });

    it('shows rating-error when submitRating throws', async () => {
      mockSubmitRating.mockRejectedValue(new Error('Failed to submit rating.'));

      const { getByTestId } = render(<DeliverySuccessScreen />);

      fireEvent.press(getByTestId('star-2'));

      await act(async () => {
        fireEvent.press(getByTestId('submit-rating-button'));
      });

      await waitFor(() => {
        expect(getByTestId('rating-error')).toBeTruthy();
      });
    });
  });
});
