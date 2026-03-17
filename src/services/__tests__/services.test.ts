/**
 * Unit tests for AuthService, ParcelService, and VerificationService
 *
 * Requirements: 2.2, 2.4, 4.7, 7.10, 8.7
 */

import {
  signInWithPhoneNumber,
} from 'firebase/auth';
import {
  addDoc,
  getDoc,
  updateDoc,
  setDoc,
} from 'firebase/firestore';
import { AuthService } from '../AuthService';
import { ParcelService } from '../ParcelService';
import { submit, getStatus } from '../VerificationService';
import { ParcelStatus, VerificationStatus, Role } from '../../types';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('firebase/auth', () => ({
  signInWithPhoneNumber: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
  doc: jest.fn(() => ({})),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
  addDoc: jest.fn(),
  updateDoc: jest.fn(),
  collection: jest.fn(() => ({})),
  serverTimestamp: jest.fn(() => 'SERVER_TIMESTAMP'),
  query: jest.fn(() => ({})),
  where: jest.fn(() => ({})),
  onSnapshot: jest.fn(() => jest.fn()),
  getDocs: jest.fn(),
}));

jest.mock('../firebase', () => ({
  auth: { currentUser: null },
  db: {},
}));

// ─── AuthService ──────────────────────────────────────────────────────────────

describe('AuthService', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AuthService.signOut();
  });

  it('sendOTP calls signInWithPhoneNumber with the phone number', async () => {
    const mockConfirmation = { confirm: jest.fn() };
    (signInWithPhoneNumber as jest.Mock).mockResolvedValueOnce(mockConfirmation);

    await AuthService.sendOTP('+15550001234');

    expect(signInWithPhoneNumber).toHaveBeenCalledWith(
      expect.anything(),
      '+15550001234',
    );
  });

  it('verifyOTP throws if sendOTP was not called first', async () => {
    await expect(AuthService.verifyOTP('+15550001234', '123456')).rejects.toThrow(
      'No OTP confirmation pending. Call sendOTP first.',
    );
  });

  it('verifyOTP calls confirmationResult.confirm with the code', async () => {
    const mockConfirm = jest.fn().mockResolvedValueOnce({
      user: { uid: 'uid-abc' },
    });
    (signInWithPhoneNumber as jest.Mock).mockResolvedValueOnce({ confirm: mockConfirm });

    (getDoc as jest.Mock).mockResolvedValueOnce({
      exists: () => true,
      data: () => ({
        id: 'uid-abc',
        phoneNumber: '+15550001234',
        roles: [Role.SENDER],
        activeRole: Role.SENDER,
        verificationStatus: VerificationStatus.NOT_VERIFIED,
        createdAt: '',
        updatedAt: '',
      }),
    });

    await AuthService.sendOTP('+15550001234');
    await AuthService.verifyOTP('+15550001234', '654321');

    expect(mockConfirm).toHaveBeenCalledWith('654321');
  });

  it('getSession returns null when no current user', async () => {
    const result = await AuthService.getSession();
    expect(result).toBeNull();
  });
});

// ─── ParcelService ────────────────────────────────────────────────────────────

describe('ParcelService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('createParcel calls addDoc with status CREATED', async () => {
    const mockRef = { id: 'parcel-123' };
    (addDoc as jest.Mock).mockResolvedValueOnce(mockRef);
    (getDoc as jest.Mock).mockResolvedValueOnce({
      exists: () => true,
      data: () => ({
        senderId: 'user-1',
        originCity: 'Lagos',
        destinationCity: 'Abuja',
        category: 'documents',
        weightKg: 1,
        size: 'SMALL',
        pickupMethod: 'DIRECT',
        deliveryMethod: 'DIRECT',
        preferredDeliveryDate: '2024-12-01',
        offeredPrice: 500,
        status: ParcelStatus.CREATED,
        otp: '1234',
        createdAt: 'SERVER_TIMESTAMP',
        updatedAt: 'SERVER_TIMESTAMP',
      }),
    });

    await ParcelService.createParcel({
      senderId: 'user-1',
      originCity: 'Lagos',
      destinationCity: 'Abuja',
      category: 'documents',
      weightKg: 1,
      size: 'SMALL',
      pickupMethod: 'DIRECT',
      deliveryMethod: 'DIRECT',
      preferredDeliveryDate: '2024-12-01',
      offeredPrice: 500,
      status: ParcelStatus.CREATED,
      otp: '1234',
    });

    expect(addDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: ParcelStatus.CREATED }),
    );
  });

  it('updateStatus calls updateDoc with the new status', async () => {
    (updateDoc as jest.Mock).mockResolvedValueOnce(undefined);

    await ParcelService.updateStatus('parcel-123', ParcelStatus.WITH_TRAVELLER);

    expect(updateDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: ParcelStatus.WITH_TRAVELLER }),
    );
  });
});

// ─── VerificationService ──────────────────────────────────────────────────────

describe('VerificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('submit calls setDoc with status PENDING', async () => {
    (setDoc as jest.Mock).mockResolvedValueOnce(undefined);

    await submit('user-1', 'front.jpg', 'back.jpg', 'selfie.jpg', 'John Doe');

    expect(setDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: VerificationStatus.PENDING }),
      { merge: true },
    );
  });

  it('getStatus returns null when no doc exists', async () => {
    (getDoc as jest.Mock).mockResolvedValueOnce({ exists: () => false });

    const result = await getStatus('user-1');

    expect(result).toBeNull();
  });
});
