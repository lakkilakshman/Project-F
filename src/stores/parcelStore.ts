import { create } from 'zustand';
import { Parcel, ParcelStatus } from '../types';

interface ParcelState {
  parcels: Parcel[];
  activeParcel: Parcel | null;
  loading: boolean;
  setParcels: (parcels: Parcel[]) => void;
  setActiveParcel: (parcel: Parcel | null) => void;
  updateParcelStatus: (id: string, status: ParcelStatus) => void;
}

export const useParcelStore = create<ParcelState>((set) => ({
  parcels: [],
  activeParcel: null,
  loading: false,
  setParcels: (parcels) => set({ parcels }),
  setActiveParcel: (parcel) => set({ activeParcel: parcel }),
  updateParcelStatus: (id, status) =>
    set((state) => ({
      parcels: state.parcels.map((p) =>
        p.id === id ? { ...p, status } : p
      ),
      activeParcel:
        state.activeParcel?.id === id
          ? { ...state.activeParcel, status }
          : state.activeParcel,
    })),
}));
