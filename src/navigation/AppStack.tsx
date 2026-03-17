import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { Role } from '../types';
import { colours } from '../theme';

import { SenderDashboardScreen } from '../screens/sender/SenderDashboardScreen';
import { CreateParcelScreen } from '../screens/sender/CreateParcelScreen';
import { ParcelTrackingScreen } from '../screens/sender/ParcelTrackingScreen';
import { IncomingParcelScreen } from '../screens/receiver/IncomingParcelScreen';
import { DeliveryConfirmationScreen } from '../screens/receiver/DeliveryConfirmationScreen';
import { DeliverySuccessScreen } from '../screens/receiver/DeliverySuccessScreen';
import { TravellerDashboardScreen } from '../screens/traveller/TravellerDashboardScreen';
import { AddTravelPlanScreen } from '../screens/traveller/AddTravelPlanScreen';
import { AgentDashboardScreen } from '../screens/agent/AgentDashboardScreen';
import { TaskDetailScreen } from '../screens/agent/TaskDetailScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const tabScreenOptions = {
  headerShown: false,
  tabBarStyle: { backgroundColor: '#0D0D0D', borderTopColor: '#1A1A1A' },
  tabBarActiveTintColor: colours.primary,
  tabBarInactiveTintColor: '#666666',
};

function SenderStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SenderDashboard" component={SenderDashboardScreen} />
      <Stack.Screen name="CreateParcel" component={CreateParcelScreen} />
      <Stack.Screen name="ParcelTracking" component={ParcelTrackingScreen} />
      <Stack.Screen name="IncomingParcel" component={IncomingParcelScreen} />
      <Stack.Screen name="DeliveryConfirmation" component={DeliveryConfirmationScreen} />
      <Stack.Screen name="DeliverySuccess" component={DeliverySuccessScreen} />
    </Stack.Navigator>
  );
}

function SenderTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Home" component={SenderStack} options={{ tabBarLabel: 'Home', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>home</Text> }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>user</Text> }} />
    </Tab.Navigator>
  );
}

function TravellerStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TravellerDashboard" component={TravellerDashboardScreen} />
      <Stack.Screen name="AddTravelPlan" component={AddTravelPlanScreen} />
    </Stack.Navigator>
  );
}

function TravellerTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Home" component={TravellerStack} options={{ tabBarLabel: 'Home', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>home</Text> }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>user</Text> }} />
    </Tab.Navigator>
  );
}

function AgentStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AgentDashboard" component={AgentDashboardScreen} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
    </Stack.Navigator>
  );
}

function AgentTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Home" component={AgentStack} options={{ tabBarLabel: 'Home', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>home</Text> }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>user</Text> }} />
    </Tab.Navigator>
  );
}

export function AppStack() {
  const activeRole = useAuthStore((state) => state.activeRole);
  if (activeRole === Role.TRAVELLER) return <TravellerTabs />;
  if (activeRole === Role.PICKUP_AGENT || activeRole === Role.DROP_AGENT) return <AgentTabs />;
  return <SenderTabs />;
}
