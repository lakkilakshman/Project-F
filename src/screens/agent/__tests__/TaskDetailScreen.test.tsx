/**
 * Unit tests for TaskDetailScreen
 * Requirements: 11.7, 11.9
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useRoute: () => ({ params: { taskId: 'task-1', parcelId: 'parcel-1' } }),
}));
jest.mock('../../../services/AgentService', () => ({
  AgentService: {
    getAssignedTasks: jest.fn(),
    completeTask: jest.fn(),
  },
}));
jest.mock('../../../services/ParcelService', () => ({
  ParcelService: {
    getParcel: jest.fn(),
    updateStatus: jest.fn(),
  },
}));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: { Images: 'Images' },
}));

import { useAuthStore } from '../../../stores/authStore';
import { AgentService } from '../../../services/AgentService';
import { ParcelService } from '../../../services/ParcelService';
import * as ImagePicker from 'expo-image-picker';
import { TaskDetailScreen } from '../TaskDetailScreen';
import { Role, VerificationStatus, ParcelStatus } from '../../../types';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockGetAssignedTasks = AgentService.getAssignedTasks as jest.MockedFunction<typeof AgentService.getAssignedTasks>;
const mockCompleteTask = AgentService.completeTask as jest.MockedFunction<typeof AgentService.completeTask>;
const mockGetParcel = ParcelService.getParcel as jest.MockedFunction<typeof ParcelService.getParcel>;
const mockUpdateStatus = ParcelService.updateStatus as jest.MockedFunction<typeof ParcelService.updateStatus>;
const mockLaunchImageLibrary = ImagePicker.launchImageLibraryAsync as jest.MockedFunction<typeof ImagePicker.launchImageLibraryAsync>;

const taskFixture = {
  id: 'task-1',
  agentId: 'agent-1',
  parcelId: 'parcel-1',
  type: 'PICKUP' as const,
  status: 'ASSIGNED' as const,
  otp: '1234',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const parcelFixture = {
  id: 'parcel-1',
  senderId: 'sender-1',
  originCity: 'Lagos',
  destinationCity: 'Abuja',
  category: 'Electronics',
  weightKg: 2,
  size: 'MEDIUM',
  pickupMethod: 'VIA_PICKUP_AGENT' as const,
  deliveryMethod: 'VIA_DROP_AGENT' as const,
  preferredDeliveryDate: '2024-02-01',
  offeredPrice: 5000,
  status: ParcelStatus.CREATED,
  otp: '1234',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockUser = {
  id: 'agent-1',
  phoneNumber: '+1234567890',
  roles: [Role.PICKUP_AGENT],
  activeRole: Role.PICKUP_AGENT,
  verificationStatus: VerificationStatus.VERIFIED,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
};

function setupAuthStore() {
  mockUseAuthStore.mockImplementation((selector: any) =>
    selector({ user: mockUser, verificationStatus: VerificationStatus.VERIFIED }),
  );
}

/** Render and wait for the loading spinner to disappear */
async function renderScreen() {
  const utils = render(<TaskDetailScreen />);
  // Wait until the ActivityIndicator (loading state) is gone
  await waitFor(() => utils.getByTestId('handover-button'), { timeout: 10000 });
  return utils;
}

describe('TaskDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuthStore();
    mockGetAssignedTasks.mockResolvedValue([taskFixture]);
    mockGetParcel.mockResolvedValue(parcelFixture);
    mockCompleteTask.mockResolvedValue(undefined);
    mockUpdateStatus.mockResolvedValue(undefined);
  });

  describe('Handover button disabled states (Requirement 11.7)', () => {
    it('is disabled when OTP is empty and no photo', async () => {
      const { getByTestId } = await renderScreen();
      const button = getByTestId('handover-button');
      expect(button.props.accessibilityState?.disabled).toBe(true);
    }, 15000);

    it('is disabled when OTP is filled but no photo', async () => {
      const { getByTestId, getAllByLabelText } = await renderScreen();

      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '1');
      fireEvent.changeText(digitInputs[1], '2');
      fireEvent.changeText(digitInputs[2], '3');
      fireEvent.changeText(digitInputs[3], '4');

      const button = getByTestId('handover-button');
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    it('is disabled when photo is present but OTP is incomplete', async () => {
      mockLaunchImageLibrary.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://photo.jpg' }],
      } as any);

      const { getByTestId, getAllByLabelText } = await renderScreen();

      // Upload photo
      await act(async () => {
        fireEvent.press(getByTestId('photo-upload-button'));
      });

      // Enter only 2 digits
      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '1');
      fireEvent.changeText(digitInputs[1], '2');

      const button = getByTestId('handover-button');
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('OTP error display (Requirement 11.9)', () => {
    it('shows otp-error when completeTask throws "Invalid OTP"', async () => {
      mockCompleteTask.mockRejectedValue(new Error('Invalid OTP'));
      mockLaunchImageLibrary.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://photo.jpg' }],
      } as any);

      const { getByTestId, getAllByLabelText } = await renderScreen();

      // Upload photo
      await act(async () => {
        fireEvent.press(getByTestId('photo-upload-button'));
      });

      // Fill all 4 OTP digits
      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '9');
      fireEvent.changeText(digitInputs[1], '9');
      fireEvent.changeText(digitInputs[2], '9');
      fireEvent.changeText(digitInputs[3], '9');

      // Submit
      await act(async () => {
        fireEvent.press(getByTestId('handover-button'));
      });

      await waitFor(() => {
        expect(getByTestId('otp-error')).toBeTruthy();
      });
    });
  });
});
