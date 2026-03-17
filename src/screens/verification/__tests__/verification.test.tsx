/**
 * Unit tests for verification screens
 * Requirements: 4.6, 4.8, 5.1, 5.2, 5.4
 *
 * Covers:
 * LegalNameScreen:
 * 1. Submit button is disabled when legalName is empty
 * 2. Submit button is enabled when all four inputs are provided
 * 3. Shows error message when VerificationService.submit rejects
 * 4. Retains legalName value after submission failure
 *
 * VerificationGateScreen:
 * 5. Shows 'Verification Required' for NOT_VERIFIED status
 * 6. Shows 'Verification Pending' for PENDING status
 * 7. Shows 'Verification Rejected' for REJECTED status and re-upload button
 */

import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { VerificationStatus } from '../../../types';

// ─── Mock @react-navigation/native ───────────────────────────────────────────
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
  useRoute: () => ({
    params: {
      frontUri: 'file://front.jpg',
      backUri: 'file://back.jpg',
      selfieUri: 'file://selfie.jpg',
    },
  }),
}));

// ─── Mock VerificationService ─────────────────────────────────────────────────
const mockSubmit = jest.fn();
jest.mock('../../../services/VerificationService', () => ({
  submit: (...args: any[]) => mockSubmit(...args),
}));

// ─── Mock authStore ───────────────────────────────────────────────────────────
let mockVerificationStatus: VerificationStatus = VerificationStatus.NOT_VERIFIED;
const mockSetUser = jest.fn();

jest.mock('../../../stores/authStore', () => ({
  useAuthStore: (selector?: (state: any) => any) => {
    const state = {
      user: {
        id: 'user-1',
        phoneNumber: '+15551234567',
        roles: [],
        activeRole: 'SENDER',
        verificationStatus: mockVerificationStatus,
        createdAt: '',
        updatedAt: '',
      },
      verificationStatus: mockVerificationStatus,
      setUser: mockSetUser,
      setSession: jest.fn(),
      setActiveRole: jest.fn(),
      clearSession: jest.fn(),
    };
    return selector ? selector(state) : state;
  },
}));

import { LegalNameScreen } from '../LegalNameScreen';
import { VerificationGateScreen } from '../VerificationGateScreen';

// ─── LegalNameScreen ──────────────────────────────────────────────────────────

describe('LegalNameScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubmit.mockResolvedValue(undefined);
  });

  it('Submit button is disabled when legalName is empty', () => {
    const { getByLabelText } = render(<LegalNameScreen />);
    const submitButton = getByLabelText('Submit verification');
    expect(submitButton.props.accessibilityState?.disabled).toBe(true);
  });

  it('Submit button is enabled when all four inputs are provided', () => {
    const { getByLabelText } = render(<LegalNameScreen />);
    const nameInput = getByLabelText('Full legal name input');
    fireEvent.changeText(nameInput, 'Jane Marie Doe');
    const submitButton = getByLabelText('Submit verification');
    expect(submitButton.props.accessibilityState?.disabled).toBe(false);
  });

  it('Shows error message when VerificationService.submit rejects', async () => {
    mockSubmit.mockRejectedValue(new Error('Network error'));

    const { getByLabelText, findByText } = render(<LegalNameScreen />);
    const nameInput = getByLabelText('Full legal name input');
    fireEvent.changeText(nameInput, 'Jane Marie Doe');

    const submitButton = getByLabelText('Submit verification');
    await act(async () => {
      fireEvent.press(submitButton);
    });

    const errorMsg = await findByText('Network error');
    expect(errorMsg).toBeTruthy();
  });

  it('Retains legalName value after submission failure', async () => {
    mockSubmit.mockRejectedValue(new Error('Upload failed'));

    const { getByLabelText } = render(<LegalNameScreen />);
    const nameInput = getByLabelText('Full legal name input');
    fireEvent.changeText(nameInput, 'Jane Marie Doe');

    const submitButton = getByLabelText('Submit verification');
    await act(async () => {
      fireEvent.press(submitButton);
    });

    await waitFor(() => {
      expect(nameInput.props.value).toBe('Jane Marie Doe');
    });
  });
});

// ─── VerificationGateScreen ───────────────────────────────────────────────────

describe('VerificationGateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Shows 'Verification Required' for NOT_VERIFIED status", () => {
    mockVerificationStatus = VerificationStatus.NOT_VERIFIED;
    const { getByText } = render(<VerificationGateScreen />);
    expect(getByText('Verification Required')).toBeTruthy();
  });

  it("Shows 'Verification Pending' for PENDING status", () => {
    mockVerificationStatus = VerificationStatus.PENDING;
    const { getByText } = render(<VerificationGateScreen />);
    expect(getByText('Verification Pending')).toBeTruthy();
  });

  it("Shows 'Verification Rejected' for REJECTED status and re-upload button", () => {
    mockVerificationStatus = VerificationStatus.REJECTED;
    const { getByText } = render(<VerificationGateScreen />);
    expect(getByText('Verification Rejected')).toBeTruthy();
    expect(getByText('Re-upload Documents')).toBeTruthy();
  });
});
