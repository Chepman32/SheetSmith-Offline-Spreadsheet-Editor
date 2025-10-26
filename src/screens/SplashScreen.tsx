/**
 * Splash Screen with physics-based Skia particle animation
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, useColorScheme } from 'react-native';
import { Canvas, Group, Rect, Circle, useValue, runTiming, Easing } from '@shopify/react-native-skia';
import { useNavigation } from '@react-navigation/native';
import { colors } from '@/theme';

const { width, height } = Dimensions.get('window');

const PARTICLE_COUNT = 50;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

function SplashScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const progress = useValue(0);
  const particles: Particle[] = React.useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: width / 2,
      y: height / 2,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      radius: Math.random() * 4 + 2,
      color: i % 2 === 0 ? theme.primary : theme.secondary,
    }));
  }, [theme]);

  useEffect(() => {
    // Animate logo breakdown and reassembly
    runTiming(progress, 1, {
      duration: 2000,
      easing: Easing.inOut(Easing.ease),
    });

    // Navigate to main screen after animation
    const timer = setTimeout(() => {
      navigation.navigate('Workbooks' as never);
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation, progress]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Canvas style={styles.canvas}>
        <Group>
          {/* Logo background */}
          <Rect
            x={width / 2 - 80}
            y={height / 2 - 80}
            width={160}
            height={160}
            color={theme.primary}
            opacity={0.1}
          />

          {/* Animated particles */}
          {particles.map((particle, index) => {
            const t = progress.current;
            const phase1 = Math.min(t * 2, 1); // Explosion phase
            const phase2 = Math.max((t - 0.5) * 2, 0); // Reassembly phase

            const explosionX = particle.x + particle.vx * 50 * phase1;
            const explosionY = particle.y + particle.vy * 50 * phase1;

            const finalX = width / 2 + (index % 10 - 5) * 15;
            const finalY = height / 2 + Math.floor(index / 10 - 2.5) * 15;

            const currentX = explosionX + (finalX - explosionX) * phase2;
            const currentY = explosionY + (finalY - explosionY) * phase2;

            return (
              <Circle
                key={index}
                cx={currentX}
                cy={currentY}
                r={particle.radius}
                color={particle.color}
                opacity={0.8}
              />
            );
          })}

          {/* Logo shape (simplified grid icon) */}
          <Group opacity={progress.current}>
            <Rect
              x={width / 2 - 60}
              y={height / 2 - 60}
              width={120}
              height={120}
              color={theme.surface}
            />
            {Array.from({ length: 4 }).map((_, i) => (
              <React.Fragment key={i}>
                <Rect
                  x={width / 2 - 60}
                  y={height / 2 - 60 + i * 30}
                  width={120}
                  height={2}
                  color={theme.primary}
                />
                <Rect
                  x={width / 2 - 60 + i * 30}
                  y={height / 2 - 60}
                  width={2}
                  height={120}
                  color={theme.primary}
                />
              </React.Fragment>
            ))}
          </Group>
        </Group>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvas: {
    flex: 1,
    width,
    height,
  },
});

export default SplashScreen;
