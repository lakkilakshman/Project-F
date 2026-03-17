// Web shim for @react-native-community/netinfo
// Uses browser navigator.onLine API

const isOnline = () =>
  typeof navigator !== 'undefined' ? navigator.onLine : true;

const NetInfo = {
  addEventListener: (callback) => {
    const handler = () => {
      callback({ isConnected: isOnline(), isInternetReachable: isOnline() });
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handler);
      window.addEventListener('offline', handler);
      // Fire immediately with current state
      handler();
      return () => {
        window.removeEventListener('online', handler);
        window.removeEventListener('offline', handler);
      };
    }
    handler();
    return () => {};
  },
  fetch: () =>
    Promise.resolve({ isConnected: isOnline(), isInternetReachable: isOnline() }),
};

module.exports = NetInfo;
module.exports.default = NetInfo;
