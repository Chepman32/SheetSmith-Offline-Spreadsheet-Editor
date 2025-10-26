/**
 * Workbooks Screen - Grid view of all workbooks
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  FadeInDown,
  Layout,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { useWorkbookStore } from '@/stores/workbookStore';
import { colors, typography, spacing } from '@/theme';
import { generateId } from '@/utils/cellUtils';
import type { Workbook, Sheet } from '@/types';

const { width } = Dimensions.get('window');
const CARD_MARGIN = spacing.md;
const CARD_WIDTH = (width - spacing.md * 3) / 2;

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function WorkbookCard({ workbook, index }: { workbook: Workbook; index: number }) {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const scale = useSharedValue(1);

  const pressGesture = Gesture.Tap()
    .onBegin(() => {
      scale.value = withSpring(0.96, { stiffness: 240, damping: 18 });
    })
    .onEnd(() => {
      scale.value = withSpring(1, { stiffness: 240, damping: 18 });
    })
    .onFinalize(() => {
      navigation.navigate('Sheet' as never, { workbookId: workbook.id } as never);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={pressGesture}>
      <AnimatedTouchable
        entering={FadeInDown.delay(index * 50).springify()}
        layout={Layout.springify()}
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
          animatedStyle,
        ]}
        activeOpacity={1}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
            {workbook.name}
          </Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={[styles.cardMeta, { color: theme.textSecondary }]}>
            {workbook.sheets.length} sheet{workbook.sheets.length !== 1 ? 's' : ''}
          </Text>
          <Text style={[styles.cardMeta, { color: theme.textTertiary }]}>
            Updated {new Date(workbook.updatedAt).toLocaleDateString()}
          </Text>
        </View>
      </AnimatedTouchable>
    </GestureDetector>
  );
}

function WorkbooksScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const { workbooks, addWorkbook, setCurrentWorkbook } = useWorkbookStore();

  const createNewWorkbook = () => {
    const now = new Date().toISOString();
    const defaultSheet: Sheet = {
      id: generateId(),
      workbookId: '',
      name: 'Sheet 1',
      index: 0,
      cells: {},
      rowCount: 1000,
      columnCount: 26,
    };

    const newWorkbook: Workbook = {
      id: generateId(),
      name: `Workbook ${workbooks.length + 1}`,
      createdAt: now,
      updatedAt: now,
      sheets: [{ ...defaultSheet, workbookId: generateId() }],
    };

    addWorkbook(newWorkbook);
    setCurrentWorkbook(newWorkbook);
    navigation.navigate('Sheet' as never, { workbookId: newWorkbook.id } as never);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Workbooks</Text>
        <TouchableOpacity
          style={[styles.settingsButton, { backgroundColor: theme.surface }]}
          onPress={() => navigation.navigate('Settings' as never)}
        >
          <Text style={[styles.settingsText, { color: theme.primary }]}>Settings</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={workbooks}
        renderItem={({ item, index }) => <WorkbookCard workbook={item} index={index} />}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No workbooks yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.textTertiary }]}>
              Create your first spreadsheet to get started
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={createNewWorkbook}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  title: {
    ...typography.largeTitle,
  },
  settingsButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  settingsText: {
    ...typography.body,
  },
  listContent: {
    padding: spacing.sm,
  },
  card: {
    width: CARD_WIDTH,
    margin: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 120,
  },
  cardHeader: {
    marginBottom: spacing.sm,
  },
  cardTitle: {
    ...typography.headline,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  cardMeta: {
    ...typography.caption1,
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    ...typography.headline,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.body,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});

export default WorkbooksScreen;
