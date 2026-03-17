/**
 * AuthService
 *
 * Handles Firebase phone authentication (OTP send/verify), session retrieval,
 * and sign-out. Also reads/creates the Firestore user document on sign-in.
 *
 * Requirements: 2.2, 2.4, 2.7
 */

import { User, Role, VerificationStatus } from '../types';

// ─── TEST MODE ───────────────────────────────────────────────────────────────
// Firebase Auth is bypassed for UI testing in Expo Go.
// Any phone number is accepted; OTP code "123456" always succeeds.
// ─────────────────────────────────────────────────────────────────────────────

let _pendingPhone: string | null = null;

export const AuthService = {
  async sendOTP(phone: string): Promise<void> {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 600));
    _pendingPhone = phone;
  },

  async verifyOTP(phone: string, code: string): Promise<User> {
    await new Promise((r) => setTimeout(r, 600));
    // TEST MODE: accept any 4-digit code
    if (code.replace(/\s/g, '').length !== 4) {
      throw new Error('Enter a 4-digit code.');
    }
    _pendingPhone = null;
    const now = new Date().toISOString();
    return {
      id: 'test-user-001',
      phoneNumber: phone,
      roles: [],
      activeRole: Role.SENDER,
      verificationStatus: VerificationStatus.NOT_VERIFIED,
      createdAt: now,
      updatedAt: now,
    };
  },

  async getSession(): Promise<User | null> {
    return null;
  },

  async signOut(): Promise<void> {
    _pendingPhone = null;
  },
};
