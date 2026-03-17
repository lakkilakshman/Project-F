/**
 * AuthStack
 *
 * Stack navigator for the unauthenticated flow:
 *   Splash → PhoneAuth → OTP → RoleSelection →
 *   VerificationIntro → IDUpload → Selfie → LegalName
 *
 * Requirements: 1.3, 2.3, 3.4, 4.1
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { PhoneAuthScreen } from '../screens/auth/PhoneAuthScreen';
import { OTPScreen } from '../screens/auth/OTPScreen';
import { RoleSelectionScreen } from '../screens/auth/RoleSelectionScreen';
import { VerificationIntroScreen } from '../screens/verification/VerificationIntroScreen';
import { IDUploadScreen } from '../screens/verification/IDUploadScreen';
import { SelfieScreen } from '../screens/verification/SelfieScreen';
import { LegalNameScreen } from '../screens/verification/LegalNameScreen';

export type AuthStackParamList = {
  Splash: undefined;
  PhoneAuth: undefined;
  OTP: { phoneNumber: string };
  RoleSelection: undefined;
  VerificationIntro: undefined;
  IDUpload: undefined;
  Selfie: { frontUri: string; backUri: string };
  LegalName: { frontUri: string; backUri: string; selfieUri: string };
};

const Stack = createStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="PhoneAuth" component={PhoneAuthScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      <Stack.Screen name="VerificationIntro" component={VerificationIntroScreen} />
      <Stack.Screen name="IDUpload" component={IDUploadScreen} />
      <Stack.Screen name="Selfie" component={SelfieScreen} />
      <Stack.Screen name="LegalName" component={LegalNameScreen} />
    </Stack.Navigator>
  );
}
