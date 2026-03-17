/**
 * onParcelStatusUpdate — Firestore trigger
 *
 * Validates that any parcel status change follows the defined lifecycle order.
 * Rejects (reverts) invalid transitions and dispatches FCM notifications on
 * key status changes.
 *
 * Lifecycle: CREATED → AT_PICKUP_AGENT → WITH_TRAVELLER → AT_DROP_AGENT → DELIVERED
 *
 * Requirements: 11.8, 12.5, 14.2, 14.3, 14.4
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { sendNotification } from './fcmDispatch';

const db = admin.firestore();

export enum ParcelStatus {
  CREATED = 'CREATED',
  AT_PICKUP_AGENT = 'AT_PICKUP_AGENT',
  WITH_TRAVELLER = 'WITH_TRAVELLER',
  AT_DROP_AGENT = 'AT_DROP_AGENT',
  DELIVERED = 'DELIVERED',
}

const STATUS_ORDER: ParcelStatus[] = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

/** Returns true if newStatus is exactly one step ahead of oldStatus. */
export function isValidTransition(oldStatus: string, newStatus: string): boolean {
  const oldIdx = STATUS_ORDER.indexOf(oldStatus as ParcelStatus);
  const newIdx = STATUS_ORDER.indexOf(newStatus as ParcelStatus);
  return oldIdx !== -1 && newIdx !== -1 && newIdx === oldIdx + 1;
}

export const onParcelStatusUpdate = functions.firestore
  .document('parcels/{parcelId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    const oldStatus: string = before.status;
    const newStatus: string = after.status;

    // No status change — nothing to validate
    if (oldStatus === newStatus) return null;

    if (!isValidTransition(oldStatus, newStatus)) {
      functions.logger.warn(
        `Invalid status transition ${oldStatus} → ${newStatus} for parcel ${context.params.parcelId}. Reverting.`,
      );
      // Revert to previous status
      await change.after.ref.update({
        status: oldStatus,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return null;
    }

    const parcelId = context.params.parcelId;

    // Notify Sender when traveller accepts (WITH_TRAVELLER)
    if (newStatus === ParcelStatus.WITH_TRAVELLER && after.senderId) {
      await sendNotification(after.senderId as string, {
        title: 'Parcel Accepted',
        body: 'A traveller has accepted your parcel.',
        data: { type: 'PARCEL_ACCEPTED', parcelId },
      });
    }

    // Notify Receiver when parcel reaches drop agent (AT_DROP_AGENT)
    if (newStatus === ParcelStatus.AT_DROP_AGENT && after.receiverId) {
      await sendNotification(after.receiverId as string, {
        title: 'Parcel Ready for Collection',
        body: 'Your parcel has arrived at the drop agent. Confirm delivery with your OTP.',
        data: { type: 'PARCEL_AT_DROP_AGENT', parcelId },
      });
    }

    return null;
  });
