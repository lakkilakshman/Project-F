import {
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  onSnapshot,
  collection,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { PARCELS } from './collections';
import { Parcel, ParcelStatus, Role } from '../types';

const toParcel = (id: string, data: Record<string, unknown>): Parcel => ({
  ...(data as Omit<Parcel, 'id'>),
  id,
  createdAt: data.createdAt instanceof Object && 'toDate' in (data.createdAt as object)
    ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
    : (data.createdAt as string) ?? '',
  updatedAt: data.updatedAt instanceof Object && 'toDate' in (data.updatedAt as object)
    ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
    : (data.updatedAt as string) ?? '',
});

export const ParcelService = {
  async createParcel(data: Omit<Parcel, 'id' | 'createdAt' | 'updatedAt'>): Promise<Parcel> {
    const payload = {
      ...data,
      status: ParcelStatus.CREATED,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, PARCELS), payload);
    const snap = await getDoc(ref);
    return toParcel(ref.id, snap.data() as Record<string, unknown>);
  },

  async getParcel(id: string): Promise<Parcel | null> {
    const snap = await getDoc(doc(db, PARCELS, id));
    if (!snap.exists()) return null;
    return toParcel(snap.id, snap.data() as Record<string, unknown>);
  },

  async listParcels(userId: string, role: Role): Promise<Parcel[]> {
    const fieldMap: Record<Role, string> = {
      [Role.SENDER]: 'senderId',
      [Role.RECEIVER]: 'receiverId',
      [Role.TRAVELLER]: 'travellerId',
      [Role.PICKUP_AGENT]: 'pickupAgentId',
      [Role.DROP_AGENT]: 'dropAgentId',
    };
    const field = fieldMap[role];
    const q = query(collection(db, PARCELS), where(field, '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => toParcel(d.id, d.data() as Record<string, unknown>));
  },

  async updateStatus(id: string, status: ParcelStatus, meta?: Partial<Parcel>): Promise<void> {
    const ref = doc(db, PARCELS, id);
    await updateDoc(ref, {
      ...meta,
      status,
      updatedAt: serverTimestamp(),
    });
  },

  subscribeToParcel(id: string, callback: (parcel: Parcel | null) => void): () => void {
    const ref = doc(db, PARCELS, id);
    return onSnapshot(ref, snap => {
      if (!snap.exists()) {
        callback(null);
      } else {
        callback(toParcel(snap.id, snap.data() as Record<string, unknown>));
      }
    });
  },
};
