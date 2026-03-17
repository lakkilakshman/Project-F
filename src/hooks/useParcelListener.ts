/**
 * useParcelListener
 *
 * Subscribes to real-time parcel updates and syncs to parcelStore.activeParcel.
 *
 * Requirements: 15.1, 15.2
 */
import { useEffect } from 'react';
import { ParcelService } from '../services/ParcelService';
import { useParcelStore } from '../stores/parcelStore';

export function useParcelListener(parcelId: string): void {
  const setActiveParcel = useParcelStore(state => state.setActiveParcel);

  useEffect(() => {
    const unsubscribe = ParcelService.subscribeToParcel(parcelId, parcel => {
      setActiveParcel(parcel);
    });

    return () => {
      unsubscribe();
    };
  }, [parcelId, setActiveParcel]);
}
