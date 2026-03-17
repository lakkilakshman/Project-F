/**
 * Unit tests for AgentDashboardScreen
 * Requirements: 11.3, 11.5
 */

import React from 'react';
import { render, act } from '@testing-library/react-native';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../../stores/agentStore', () => ({ useAgentStore: jest.fn() }));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('../../../components/VerificationBadge', () => ({
  VerificationBadge: () => require('react').createElement(require('react-native').View),
}));
jest.mock('../../../services/AgentService', () => ({
  AgentService: {
    subscribeToTasks: jest.fn(),
    setOnlineStatus: jest.fn(),
  },
}));

import { useAuthStore } from '../../../stores/authStore';
import { useAgentStore } from '../../../stores/agentStore';
import { AgentService } from '../../../services/AgentService';
import { AgentDashboardScreen } from '../AgentDashboardScreen';
import { VerificationStatus, Role } from '../../../types';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockUseAgentStore = useAgentStore as jest.MockedFunction<typeof useAgentStore>;
const mockSubscribeToTasks = AgentService.subscribeToTasks as jest.MockedFunction<typeof AgentService.subscribeToTasks>;
const mockSetOnlineStatus = AgentService.setOnlineStatus as jest.MockedFunction<typeof AgentService.setOnlineStatus>;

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

function setupAgentStore(overrides: { tasks?: any[]; isOnline?: boolean } = {}) {
  const setTasks = jest.fn();
  const setOnline = jest.fn();
  mockUseAgentStore.mockImplementation((selector: any) =>
    selector({
      tasks: overrides.tasks ?? [],
      isOnline: overrides.isOnline ?? false,
      setTasks,
      setOnline,
    }),
  );
  return { setTasks, setOnline };
}

describe('AgentDashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubscribeToTasks.mockReturnValue(jest.fn());
    mockSetOnlineStatus.mockResolvedValue(undefined);
    setupAuthStore();
  });

  describe('Online indicator (Requirement 11.3)', () => {
    it('shows online-indicator when isOnline is true', () => {
      setupAgentStore({ isOnline: true });
      const { getByTestId } = render(<AgentDashboardScreen />);
      expect(getByTestId('online-indicator')).toBeTruthy();
    });

    it('hides online-indicator when isOnline is false', () => {
      setupAgentStore({ isOnline: false });
      const { queryByTestId } = render(<AgentDashboardScreen />);
      expect(queryByTestId('online-indicator')).toBeNull();
    });
  });

  describe('Task count badge (Requirement 11.5)', () => {
    it('updates task count badge when subscribeToTasks fires with tasks', async () => {
      let capturedCallback: ((tasks: any[]) => void) | null = null;
      mockSubscribeToTasks.mockImplementation((_agentId, cb) => {
        capturedCallback = cb;
        return jest.fn();
      });

      const setTasks = jest.fn();
      const setOnline = jest.fn();
      // Start online so subscription fires
      mockUseAgentStore.mockImplementation((selector: any) =>
        selector({
          tasks: [],
          isOnline: true,
          setTasks,
          setOnline,
        }),
      );

      render(<AgentDashboardScreen />);

      const newTasks = [
        { id: 't1', agentId: 'agent-1', parcelId: 'p1', type: 'PICKUP', status: 'ASSIGNED', otp: '1234', createdAt: '', updatedAt: '' },
        { id: 't2', agentId: 'agent-1', parcelId: 'p2', type: 'DROP', status: 'ASSIGNED', otp: '5678', createdAt: '', updatedAt: '' },
      ];

      await act(async () => {
        capturedCallback!(newTasks);
      });

      expect(setTasks).toHaveBeenCalledWith(newTasks);
    });

    it('renders badge with correct count when tasks are present', () => {
      const tasks = [
        { id: 't1', agentId: 'agent-1', parcelId: 'p1', type: 'PICKUP', status: 'ASSIGNED', otp: '1234', createdAt: '', updatedAt: '' },
        { id: 't2', agentId: 'agent-1', parcelId: 'p2', type: 'DROP', status: 'ASSIGNED', otp: '5678', createdAt: '', updatedAt: '' },
      ];
      setupAgentStore({ isOnline: true, tasks });
      const { getByText } = render(<AgentDashboardScreen />);
      expect(getByText('2')).toBeTruthy();
    });
  });
});
