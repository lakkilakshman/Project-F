/**
 * useConnectivity
 *
 * Listens for network connectivity changes and exposes isConnected.
 *
 * Requirements: 15.4, 15.5
 */
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useConnectivity(): { isConnected: boolean } {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected ?? true);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return { isConnected };
}
