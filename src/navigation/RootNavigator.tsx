/**
 * RootNavigator
 *
 * Top-level navigator that switches between AuthStack and AppStack
 * based on the authenticated state read from authStore.
 *
 * Requirements: 16.4
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../stores/authStore';
import { AuthStack } from './AuthStack';
import { AppStack } from './AppStack';
import { ConnectivityBanner } from '../components/ConnectivityBanner';

const Root = createStackNavigator();

export function RootNavigator() {
  const user = useAuthStore((state) => state.user);
  const session = useAuthStore((state) => state.session);

  const isAuthenticated = Boolean(user && session);

  return (
    <View style={styles.root}>
      <ConnectivityBanner />
      <Root.Navigator screenOptions={{ headerShown: false, animationEnabled: false }}>
        {isAuthenticated ? (
          <Root.Screen name="AppStack" component={AppStack} />
        ) : (
          <Root.Screen name="AuthStack" component={AuthStack} />
        )}
      </Root.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
