/**
 * sendNotification — FCM dispatch helper
 *
 * Reads the recipient's FCM token from Firestore and sends a targeted
 * FCM message with notification payload and deep-link data.
 *
 * Requirements: 14.2, 14.3, 14.4, 14.5
 */

import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Sends an FCM push notification to a user identified by userId.
 * Reads the user's fcmToken from Firestore users/{userId}.
 */
export async function sendNotification(
  userId: string,
  payload: NotificationPayload,
): Promise<void> {
  const userSnap = await db.collection('users').doc(userId).get();

  if (!userSnap.exists) {
    functions.logger.warn(`sendNotification: user ${userId} not found.`);
    return;
  }

  const fcmToken: string | undefined = userSnap.data()?.fcmToken;

  if (!fcmToken) {
    functions.logger.warn(`sendNotification: no FCM token for user ${userId}.`);
    return;
  }

  const message: admin.messaging.Message = {
    token: fcmToken,
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data: payload.data ?? {},
    android: {
      priority: 'high',
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
          badge: 1,
        },
      },
    },
  };

  await admin.messaging().send(message);
}
