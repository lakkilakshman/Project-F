/**
 * Unit tests for AddTravelPlanScreen
 * Requirements: 10.5, 10.7
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

const mockGoBack = jest.fn();

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../../services/TravelService', () => ({ TravelService: { createTravelPlan: jest.fn() } }));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ goBack: mockGoBack }) }));

import { useAuthStore } from '../../../stores/authStore';
import { TravelService } from '../../../services/TravelService';
import { AddTravelPlanScreen } from '../AddTravelPlanScreen';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockCreateTravelPlan = TravelService.createTravelPlan as jest.MockedFunction<typeof TravelService.createTravelPlan>;

function setupAuth() {
  (mockUseAuthStore as any).mockReturnValue({ user: { id: 'user-1' } });
}

function fillRequiredFields(getByTestId: ReturnType<typeof render>['getByTestId']) {
  fireEvent.changeText(getByTestId('input-originCity'), 'Lagos');
  fireEvent.changeText(getByTestId('input-destinationCity'), 'Abuja');
  fireEvent.changeText(getByTestId('input-travelDate'), '2099-12-01');
  fireEvent.press(getByTestId('transport-BUS'));
}

describe('AddTravelPlanScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuth();
  });

  it('submit button is disabled when fields are empty (initial state)', () => {
    const { getByTestId } = render(<AddTravelPlanScreen />);
    const btn = getByTestId('submit-button');
    // TouchableOpacity exposes disabled state via accessibilityState in RN test renderer
    expect(btn.props.accessibilityState?.disabled ?? btn.props.disabled).toBe(true);
  });

  it('submit button becomes enabled when all required fields are filled', () => {
    const { getByTestId } = render(<AddTravelPlanScreen />);
    fillRequiredFields(getByTestId);
    const btn = getByTestId('submit-button');
    expect(btn.props.accessibilityState?.disabled ?? btn.props.disabled).toBe(false);
  });

  it('shows error and retains form data when TravelService.createTravelPlan rejects', async () => {
    mockCreateTravelPlan.mockRejectedValueOnce(new Error('Network error'));
    const { getByTestId } = render(<AddTravelPlanScreen />);
    fillRequiredFields(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    await waitFor(() => expect(getByTestId('submit-error')).toBeTruthy());
    expect(getByTestId('input-originCity').props.value).toBe('Lagos');
    expect(getByTestId('input-destinationCity').props.value).toBe('Abuja');
    expect(getByTestId('input-travelDate').props.value).toBe('2099-12-01');
  });

  it('calls navigation.goBack() on successful submission', async () => {
    mockCreateTravelPlan.mockResolvedValueOnce(undefined as any);
    const { getByTestId } = render(<AddTravelPlanScreen />);
    fillRequiredFields(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    await waitFor(() => expect(mockGoBack).toHaveBeenCalled());
  });
});
