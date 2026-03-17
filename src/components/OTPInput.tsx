import React, { useRef } from 'react';
import { View, TextInput, StyleSheet, TextInputKeyPressEventData, NativeSyntheticEvent } from 'react-native';
import { colours, spacing, typography } from '../theme';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

export function OTPInput({ value, onChange, error = false }: OTPInputProps) {
  const refs = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];

  const digits = value.padEnd(4, ' ').slice(0, 4).split('');

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    onChange(newDigits.join(''));

    if (digit && index < 3) {
      refs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      refs[index - 1].current?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={refs[index]}
          style={[styles.input, error && styles.inputError]}
          value={digit}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={1}
          textContentType="oneTimeCode"
          selectTextOnFocus
          accessibilityLabel={`OTP digit ${index + 1}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing[3],
    justifyContent: 'center',
  },
  input: {
    width: 56,
    height: 64,
    borderWidth: 1.5,
    borderColor: colours.border,
    borderRadius: 12,
    backgroundColor: colours.surface,
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  inputError: {
    borderColor: colours.error,
  },
});
