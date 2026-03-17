const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const shimPath = path.resolve(__dirname, 'src/utils/emptyModule.js');
const netInfoShimPath = path.resolve(__dirname, 'src/utils/netInfoShim.js');

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // Shim netinfo on web — uses navigator.onLine instead of native module
    if (moduleName === '@react-native-community/netinfo') {
      return { filePath: netInfoShimPath, type: 'sourceFile' };
    }
  }
  // Shim old react-native-web DeviceEventEmitter path (pre-0.19 compat)
  if (moduleName === 'react-native-web/dist/exports/DeviceEventEmitter') {
    return { filePath: shimPath, type: 'sourceFile' };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
