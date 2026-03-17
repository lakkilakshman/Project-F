import {
  addDoc,
  getDoc,
  getDocs,
  collection,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { TRAVEL_PLANS, PARCELS } from './collections';
import { TravelPlan, Parcel, ParcelStatus } from '../types';

const toTravelPlan = (id: string, data: Record<string, unknown>): TravelPlan => ({
  ...(data as Omit<TravelPlan, 'id'>),
  id,
  createdAt:
    data.createdAt instanceof Object && 'toDate' in (data.createdAt as object)
      ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
      : (data.createdAt as string) ?? '',
  updatedAt:
    data.updatedAt instanceof Object && 'toDate' in (data.updatedAt as object)
      ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
      : (data.updatedAt as string) ?? '',
});

const toParcel = (id: string, data: Record<string, unknown>): Parcel => ({
  ...(data as Omit<Parcel, 'id'>),
  id,
  createdAt:
    data.createdAt instanceof Object && 'toDate' in (data.createdAt as object)
      ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
      : (data.createdAt as string) ?? '',
  updatedAt:
    data.updatedAt instanceof Object && 'toDate' in (data.updatedAt as object)
      ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
      : (data.updatedAt as string) ?? '',
});

export const TravelService = {
  async createTravelPlan(
    data: Omit<TravelPlan, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<TravelPlan> {
    const payload = {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, TRAVEL_PLANS), payload);
    const snap = await getDoc(ref);
    return toTravelPlan(ref.id, snap.data() as Record<string, unknown>);
  },

  async listTravelPlans(userId: string): Promise<TravelPlan[]> {
    const q = query(collection(db, TRAVEL_PLANS), where('travellerId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => toTravelPlan(d.id, d.data() as Record<string, unknown>));
  },

  async getMatchingParcels(planId: string): Promise<Parcel[]> {
    const planSnap = await getDoc(doc(db, TRAVEL_PLANS, planId));
    if (!planSnap.exists()) return [];

    const plan = toTravelPlan(planSnap.id, planSnap.data() as Record<string, unknown>);

    const q = query(
      collection(db, PARCELS),
      where('originCity', '==', plan.originCity),
      where('destinationCity', '==', plan.destinationCity),
      where('status', '==', ParcelStatus.CREATED),
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => toParcel(d.id, d.data() as Record<string, unknown>));
  },
};
