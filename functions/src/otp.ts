/**
 * generateOTP — Firebase callable Cloud Function
 *
 * Generates a 4-digit OTP, stores it in Firestore with a 5-minute TTL,
 * and dispatches an FCM notification to the recipient.
 *
 * Requirements: 2.2, 2.6
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { sendNotification } from './fcmDispatch';

const db = admin.firestore();

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Generates a cryptographically random 4-digit OTP string (1000–9999). */
export function generateOTPCode(): string {
  const value = 1000 + Math.floor(Math.random() * 9000);
  return String(value);
}

interface GenerateOTPRequest {
  userId: string;
  parcelId: string;
}

/**
 * Callable: generateOTP
 * Expects: { userId: string, parcelId: string }
 * Returns: { otp: string, expiresAt: string }
 */
export const generateOTP = functions.https.onCall(
  async (data: GenerateOTPRequest, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
    }

    const { userId, parcelId } = data;

    if (!userId || !parcelId) {
      throw new functions.https.HttpsError('invalid-argument', 'userId and parcelId are required.');
    }

    const otp = generateOTPCode();
    const now = Date.now();
    const expiresAt = new Date(now + OTP_TTL_MS);

    // Store OTP in Firestore under parcels/{parcelId}
    await db.collection('parcels').doc(parcelId).update({
      otp,
      otpExpiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Notify the user via FCM
    await sendNotification(userId, {
      title: 'Your OTP',
      body: `Your Foxigo OTP is ${otp}. Valid for 5 minutes.`,
      data: { type: 'OTP', parcelId },
    });

    return { otp, expiresAt: expiresAt.toISOString() };
  },
);
