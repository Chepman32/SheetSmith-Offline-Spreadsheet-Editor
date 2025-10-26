/**
 * Reusable animated motion components
 * Implements Motion Specifications 1-1 through 1-10
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  useAnimatedGestureHandler,
  runOnJS,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';

interface AnimatedPressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}

/**
 * Motion 1-1: Press scale spring with elevation
 * Duration: 220–360ms, spring stiffness 180–320, damping 14–22
 */
export function AnimatedPressable({ children, onPress, style }: AnimatedPressableProps) {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      scale.value = withSpring(0.96, { stiffness: 240, damping: 18 });
      translateY.value = withSpring(-8, { stiffness: 240, damping: 18 });
      opacity.value = withTiming(0.75, { duration: 100 });
    })
    .onEnd(() => {
      scale.value = withSpring(1, { stiffness: 240, damping: 18 });
      translateY.value = withSpring(0, { stiffness: 240, damping: 18 });
      opacity.value = withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) });
    })
    .onFinalize(() => {
      if (onPress) {
        runOnJS(onPress)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
    opacity: 0.75 + 0.25 * opacity.value,
  }));

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
}

interface SwipeablePanelProps {
  children: React.ReactNode;
  onDismiss?: () => void;
  threshold?: number;
}

/**
 * Motion 1-3: Swipe to dismiss with momentum
 */
export function SwipeablePanel({ children, onDismiss, threshold = 100 }: SwipeablePanelProps) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const gestureHandler = useAnimatedGestureHandler<PanGestureHandlerGestureEvent>({
    onActive: (event) => {
      translateX.value = Math.max(0, event.translationX);
      opacity.value = Math.max(0, 1 - event.translationX / 300);
    },
    onEnd: (event) => {
      if (event.translationX > threshold || event.velocityX > 500) {
        translateX.value = withTiming(400, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 });
        if (onDismiss) {
          runOnJS(onDismiss)();
        }
      } else {
        translateX.value = withSpring(0, { stiffness: 240, damping: 18 });
        opacity.value = withSpring(1, { stiffness: 240, damping: 18 });
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <PanGestureHandler onGestureEvent={gestureHandler}>
      <Animated.View style={[styles.panel, animatedStyle]}>{children}</Animated.View>
    </PanGestureHandler>
  );
}

interface FadeInViewProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
}

/**
 * Motion 1-5: Fade in with slide up
 */
export function FadeInView({ children, delay = 0, duration = 400 }: FadeInViewProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  React.useEffect(() => {
    opacity.value = withTiming(1, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withSpring(0, {
      stiffness: 200,
      damping: 20,
      delay,
    });
  }, [delay, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

interface ScaleInViewProps {
  children: React.ReactNode;
  delay?: number;
}

/**
 * Motion 1-7: Scale in with bounce
 */
export function ScaleInView({ children, delay = 0 }: ScaleInViewProps) {
  const scale = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withSpring(1, {
      stiffness: 180,
      damping: 15,
      delay,
    });
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

interface RotateInViewProps {
  children: React.ReactNode;
  delay?: number;
}

/**
 * Motion 1-9: Rotate and fade in
 */
export function RotateInView({ children, delay = 0 }: RotateInViewProps) {
  const rotate = useSharedValue(180);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    rotate.value = withSpring(0, {
      stiffness: 200,
      damping: 20,
      delay,
    });
    opacity.value = withTiming(1, {
      duration: 300,
      delay,
    });
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
  },
});

export default {
  AnimatedPressable,
  SwipeablePanel,
  FadeInView,
  ScaleInView,
  RotateInView,
};
