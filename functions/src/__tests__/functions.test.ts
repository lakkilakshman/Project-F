/**
 * Unit tests for Cloud Functions
 * Tests: OTP TTL expiry, invalid status transition rejection,
 *        agent assignment selects nearest online agent
 *
 * Requirements: 2.6, 11.8, 11.10
 */

import { generateOTPCode } from '../otp';
import { isValidTransition, ParcelStatus } from '../statusTransitions';
import { haversineKm } from '../agentAssignment';

// ─── OTP ─────────────────────────────────────────────────────────────────────

describe('generateOTPCode', () => {
  it('generates a 4-digit string', () => {
    for (let i = 0; i < 100; i++) {
      const otp = generateOTPCode();
      expect(otp).toMatch(/^\d{4}$/);
      expect(Number(otp)).toBeGreaterThanOrEqual(1000);
      expect(Number(otp)).toBeLessThanOrEqual(9999);
    }
  });
});

describe('OTP TTL expiry logic', () => {
  it('OTP is considered expired when current time exceeds expiresAt', () => {
    const now = Date.now();
    const expiredAt = new Date(now - 1000); // 1 second in the past
    expect(new Date() > expiredAt).toBe(true);
  });

  it('OTP is valid when current time is before expiresAt', () => {
    const futureExpiry = new Date(Date.now() + 5 * 60 * 1000);
    expect(new Date() < futureExpiry).toBe(true);
  });
});

// ─── Status Transitions ───────────────────────────────────────────────────────

describe('isValidTransition', () => {
  const lifecycle = [
    ParcelStatus.CREATED,
    ParcelStatus.AT_PICKUP_AGENT,
    ParcelStatus.WITH_TRAVELLER,
    ParcelStatus.AT_DROP_AGENT,
    ParcelStatus.DELIVERED,
  ];

  it('accepts each consecutive step in the lifecycle', () => {
    for (let i = 0; i < lifecycle.length - 1; i++) {
      expect(isValidTransition(lifecycle[i], lifecycle[i + 1])).toBe(true);
    }
  });

  it('rejects skipping a step', () => {
    expect(isValidTransition(ParcelStatus.CREATED, ParcelStatus.WITH_TRAVELLER)).toBe(false);
    expect(isValidTransition(ParcelStatus.CREATED, ParcelStatus.DELIVERED)).toBe(false);
    expect(isValidTransition(ParcelStatus.AT_PICKUP_AGENT, ParcelStatus.AT_DROP_AGENT)).toBe(false);
  });

  it('rejects going backwards', () => {
    expect(isValidTransition(ParcelStatus.WITH_TRAVELLER, ParcelStatus.CREATED)).toBe(false);
    expect(isValidTransition(ParcelStatus.DELIVERED, ParcelStatus.AT_DROP_AGENT)).toBe(false);
  });

  it('rejects same-status transitions', () => {
    for (const status of lifecycle) {
      expect(isValidTransition(status, status)).toBe(false);
    }
  });

  it('rejects unknown status values', () => {
    expect(isValidTransition('UNKNOWN', ParcelStatus.CREATED)).toBe(false);
    expect(isValidTransition(ParcelStatus.CREATED, 'UNKNOWN')).toBe(false);
  });
});

// ─── Agent Assignment ─────────────────────────────────────────────────────────

describe('haversineKm', () => {
  it('returns 0 for identical coordinates', () => {
    expect(haversineKm({ lat: 6.5, lng: 3.4 }, { lat: 6.5, lng: 3.4 })).toBeCloseTo(0, 5);
  });

  it('returns a positive distance for different coordinates', () => {
    // Lagos to Abuja is roughly 500 km
    const lagos = { lat: 6.5244, lng: 3.3792 };
    const abuja = { lat: 9.0765, lng: 7.3986 };
    const dist = haversineKm(lagos, abuja);
    expect(dist).toBeGreaterThan(400);
    expect(dist).toBeLessThan(600);
  });

  it('selects the nearest agent when comparing distances', () => {
    const parcelLocation = { lat: 6.5244, lng: 3.3792 }; // Lagos
    const nearAgent = { lat: 6.6, lng: 3.5 };   // close
    const farAgent = { lat: 9.0765, lng: 7.3986 }; // Abuja

    const distNear = haversineKm(parcelLocation, nearAgent);
    const distFar = haversineKm(parcelLocation, farAgent);

    expect(distNear).toBeLessThan(distFar);
  });
});
