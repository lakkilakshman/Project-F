/**
 * Unit tests for RootNavigator
 * Requirements: 16.4
 *
 * Verifies:
 * 1. AuthStack renders when user is null and session is null
 * 2. AppStack renders when user and session are defined
 */

import React from 'react';
import { render } from '@testing-library/react-native';

// Mock authStore — variable must be prefixed with 'mock' to be accessible in factory
const mockUseAuthStore = jest.fn();
jest.mock('../../stores/authStore', () => ({
  useAuthStore: (selector: (state: any) => any) => mockUseAuthStore(selector),
}));

// Mock AuthStack — use require() inside factory to avoid hoisting issues
jest.mock('../AuthStack', () => ({
  AuthStack: () => require('react').createElement(require('react-native').View, { testID: 'auth-stack' }),
}));

// Mock AppStack
jest.mock('../AppStack', () => ({
  AppStack: () => require('react').createElement(require('react-native').View, { testID: 'app-stack' }),
}));

// Mock ConnectivityBanner to avoid netinfo dependency
jest.mock('../../components/ConnectivityBanner', () => ({
  ConnectivityBanner: () => null,
}));

// Mock NavigationContainer
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: any) => children,
}));

// Mock createStackNavigator — Screen renders its component, Navigator renders children
jest.mock('@react-navigation/stack', () => ({
  createStackNavigator: () => ({
    Navigator: ({ children }: any) => children,
    Screen: ({ component: Component }: any) =>
      require('react').createElement(Component),
  }),
}));

import { RootNavigator } from '../RootNavigator';

describe('RootNavigator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders AuthStack when user is null and session is null', () => {
    mockUseAuthStore.mockImplementation((selector: (state: any) => any) => {
      return selector({ user: null, session: null });
    });

    const { getByTestId, queryByTestId } = render(<RootNavigator />);

    expect(getByTestId('auth-stack')).toBeTruthy();
    expect(queryByTestId('app-stack')).toBeNull();
  });

  it('renders AppStack when user and session are defined', () => {
    const mockUser = {
      id: 'user-1',
      phoneNumber: '+1234567890',
      roles: [],
      activeRole: 'Sender',
      verificationStatus: 'NOT_VERIFIED',
    };

    mockUseAuthStore.mockImplementation((selector: (state: any) => any) => {
      return selector({ user: mockUser, session: 'session-token-abc' });
    });

    const { getByTestId, queryByTestId } = render(<RootNavigator />);

    expect(getByTestId('app-stack')).toBeTruthy();
    expect(queryByTestId('auth-stack')).toBeNull();
  });
});
