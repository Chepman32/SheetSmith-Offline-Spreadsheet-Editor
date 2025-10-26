/**
 * Base Card Component with elevation and gestures
 * Represents Component 1.2 from specification
 */

import React from 'react';
import { StyleSheet, useColorScheme, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { colors, spacing, borderRadius, elevation } from '@/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  elevated?: boolean;
  style?: ViewStyle;
}

export function Card({ children, onPress, onLongPress, elevated = true, style }: CardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  // Animation values
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const shadowOpacity = useSharedValue(elevated ? 0.15 : 0);

  // Gestures: pan, tap, fling (Component spec)
  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      if (onPress) {
        scale.value = withSpring(0.98, { stiffness: 240, damping: 18 });
        translateY.value = withSpring(2, { stiffness: 240, damping: 18 });
        shadowOpacity.value = withTiming(0.25, { duration: 100 });
      }
    })
    .onEnd(() => {
      scale.value = withSpring(1, { stiffness: 240, damping: 18 });
      translateY.value = withSpring(0, { stiffness: 240, damping: 18 });
      shadowOpacity.value = withTiming(elevated ? 0.15 : 0, { duration: 100 });
    })
    .onFinalize(() => {
      if (onPress) onPress();
    });

  const longPressGesture = Gesture.LongPress()
    .minDuration(500)
    .onStart(() => {
      if (onLongPress) {
        scale.value = withSpring(0.96, { stiffness: 240, damping: 18 });
      }
    })
    .onEnd(() => {
      scale.value = withSpring(1, { stiffness: 240, damping: 18 });
      if (onLongPress) onLongPress();
    });

  const composedGesture = Gesture.Exclusive(longPressGesture, tapGesture);

  // Animation hooks: onFocusTransition, onPressScaleSpring (Motion specification)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: translateY.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    shadowOpacity: shadowOpacity.value,
  }));

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.borderLight,
          },
          shadowStyle,
          animatedStyle,
          style,
        ]}
        accessible
        accessibilityRole="button"
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: elevation.md,
  },
});
