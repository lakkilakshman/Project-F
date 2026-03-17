/**
 * NotificationService
 *
 * Handles push notification permissions, FCM token management,
 * and real-time notification subscriptions.
 *
 * Requirements: 14.1, 14.6
 */
import * as Notifications from 'expo-notifications';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';

import { db } from './firebase';
import { NOTIFICATIONS, USERS } from './collections';
import { Notification } from '../types/index';

/** Requests push notification permission. Returns true if granted. */
export async function requestPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/** Retrieves the Expo push token for this device. Returns null on failure. */
export async function getFCMToken(): Promise<string | null> {
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync();
    return tokenData.data ?? null;
  } catch {
    return null;
  }
}

/** Persists the FCM/Expo push token to the user's Firestore document. */
export async function saveFCMToken(userId: string, token: string): Promise<void> {
  await updateDoc(doc(db, USERS, userId), { fcmToken: token });
}

/**
 * Subscribes to real-time notifications for a user (newest first).
 * Fires callback for each newly added notification.
 * Returns an unsubscribe function.
 */
export function subscribeToNotifications(
  userId: string,
  callback: (notification: Notification) => void,
): () => void {
  const q = query(
    collection(db, NOTIFICATIONS),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(q, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const data = change.doc.data();
        callback({ id: change.doc.id, ...data } as Notification);
      }
    });
  });
}
