/**
 * Base Button Component with animations and gestures
 * Represents Component 1.1 from specification
 */

import React from 'react';
import { Text, StyleSheet, useColorScheme } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { colors, typography, spacing, borderRadius } from '@/theme';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  // Animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Gesture handlers (Component spec: doubleTap, drag, pan)
  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      scale.value = withSpring(0.96, { stiffness: 240, damping: 18 });
      opacity.value = withTiming(0.8, { duration: 100 });
    })
    .onEnd(() => {
      scale.value = withSpring(1, { stiffness: 240, damping: 18 });
      opacity.value = withTiming(1, { duration: 100 });
    })
    .onFinalize(() => {
      if (!disabled && onPress) {
        onPress();
      }
    });

  // Animation hooks: onPressScaleSpring (Motion 1-1 specification)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: -8 * (1 - scale.value) },
    ],
    opacity: opacity.value,
  }));

  // Style variants
  const getBackgroundColor = () => {
    if (disabled) return theme.border;
    switch (variant) {
      case 'primary':
        return theme.primary;
      case 'secondary':
        return theme.secondary;
      case 'ghost':
        return 'transparent';
      default:
        return theme.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textTertiary;
    if (variant === 'ghost') return theme.primary;
    return '#FFFFFF';
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: borderRadius.sm,
        };
      case 'large':
        return {
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          borderRadius: borderRadius.lg,
        };
      default:
        return {
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          borderRadius: borderRadius.md,
        };
    }
  };

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: getBackgroundColor(),
            ...getSizeStyles(),
            width: fullWidth ? '100%' : 'auto',
          },
          animatedStyle,
        ]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled }}
      >
        <Text
          style={[
            styles.text,
            size === 'small' ? typography.callout : size === 'large' ? typography.headline : typography.body,
            { color: getTextColor() },
          ]}
        >
          {title}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  text: {
    textAlign: 'center',
  },
});
