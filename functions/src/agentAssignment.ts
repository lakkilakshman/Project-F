/**
 * assignAgent — Firebase callable Cloud Function
 *
 * Queries all online agents, ranks them by distance to the parcel city,
 * assigns the nearest one, and writes the task document.
 *
 * Requirements: 11.10, 14.4
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { sendNotification } from './fcmDispatch';

const db = admin.firestore();

interface AgentLocation {
  lat: number;
  lng: number;
}

interface AssignAgentRequest {
  parcelId: string;
  taskType: 'PICKUP' | 'DROP';
  /** Approximate lat/lng of the pickup or drop city */
  location: AgentLocation;
  otp: string;
}

/** Haversine distance in km between two lat/lng points. */
export function haversineKm(a: AgentLocation, b: AgentLocation): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const chord =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinDLng *
      sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
}

export const assignAgent = functions.https.onCall(
  async (data: AssignAgentRequest, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
    }

    const { parcelId, taskType, location, otp } = data;

    if (!parcelId || !taskType || !location || !otp) {
      throw new functions.https.HttpsError('invalid-argument', 'parcelId, taskType, location, and otp are required.');
    }

    // Query all online agents
    const agentsSnap = await db
      .collection('users')
      .where('isOnline', '==', true)
      .where('roles', 'array-contains', taskType === 'PICKUP' ? 'PICKUP_AGENT' : 'DROP_AGENT')
      .get();

    if (agentsSnap.empty) {
      throw new functions.https.HttpsError('not-found', 'No online agents available.');
    }

    // Find nearest agent by haversine distance
    let nearestAgentId: string | null = null;
    let minDistance = Infinity;

    for (const agentDoc of agentsSnap.docs) {
      const agentData = agentDoc.data();
      const agentLocation: AgentLocation | undefined = agentData.location;
      if (!agentLocation) continue;

      const dist = haversineKm(location, agentLocation);
      if (dist < minDistance) {
        minDistance = dist;
        nearestAgentId = agentDoc.id;
      }
    }

    if (!nearestAgentId) {
      throw new functions.https.HttpsError('not-found', 'No agents with location data available.');
    }

    const now = admin.firestore.FieldValue.serverTimestamp();

    // Write task document
    const taskRef = await db.collection('tasks').add({
      agentId: nearestAgentId,
      parcelId,
      type: taskType,
      status: 'ASSIGNED',
      otp,
      createdAt: now,
      updatedAt: now,
    });

    // Update parcel with assigned agent
    const agentField = taskType === 'PICKUP' ? 'pickupAgentId' : 'dropAgentId';
    await db.collection('parcels').doc(parcelId).update({
      [agentField]: nearestAgentId,
      updatedAt: now,
    });

    // Notify the assigned agent
    await sendNotification(nearestAgentId, {
      title: 'New Task Assigned',
      body: `You have been assigned a ${taskType.toLowerCase()} task.`,
      data: { type: 'TASK_ASSIGNED', parcelId, taskId: taskRef.id },
    });

    return { taskId: taskRef.id, agentId: nearestAgentId };
  },
);
