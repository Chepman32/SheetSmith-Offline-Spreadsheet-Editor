/**
 * Sheet Screen - Main spreadsheet view with virtualized grid
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { useWorkbookStore } from '@/stores/workbookStore';
import { useGridStore } from '@/stores/gridStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { colors, typography, spacing, gridSizes } from '@/theme';
import { toCellAddress, columnIndexToLetter } from '@/utils/cellUtils';
import { formulaEngine } from '@/engine/formula/formulaEngine';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const VISIBLE_ROWS = 20;
const VISIBLE_COLS = Math.floor(SCREEN_WIDTH / gridSizes.cellWidth);

function Cell({
  row,
  col,
  selected,
  editing,
  onPress,
  onDoublePress,
}: {
  row: number;
  col: number;
  selected: boolean;
  editing: boolean;
  onPress: () => void;
  onDoublePress: () => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;
  const { showGridLines } = useSettingsStore();

  const address = toCellAddress(row, col);
  const { cells, updateCell } = useGridStore();
  const cell = cells[address];

  const [value, setValue] = useState(cell?.value?.toString() || '');

  const handleChangeText = (text: string) => {
    setValue(text);
    updateCell(address, { value: text });
  };

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        {
          backgroundColor: selected ? theme.cellSelected : theme.surface,
          borderColor: showGridLines ? theme.gridLine : 'transparent',
        },
      ]}
      onPress={onPress}
      onLongPress={onDoublePress}
    >
      {editing ? (
        <TextInput
          style={[
            styles.cellInput,
            {
              color: theme.text,
              backgroundColor: theme.cellEditing,
            },
          ]}
          value={value}
          onChangeText={handleChangeText}
          autoFocus
          selectTextOnFocus
        />
      ) : (
        <Text
          style={[styles.cellText, { color: theme.text }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {cell?.formula || cell?.value || ''}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function SheetScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const { currentWorkbook, currentSheet } = useWorkbookStore();
  const { selectedCell, setSelectedCell, editingCell, setEditingCell } = useGridStore();
  const { showFormulaBar, showRowColumnHeaders } = useSettingsStore();

  const [scrollOffset, setScrollOffset] = useState({ x: 0, y: 0 });
  const formulaBarHeight = useSharedValue(showFormulaBar ? gridSizes.formulaBarHeight : 0);

  const formulaBarStyle = useAnimatedStyle(() => ({
    height: withTiming(formulaBarHeight.value, { duration: 200 }),
    opacity: withTiming(formulaBarHeight.value > 0 ? 1 : 0, { duration: 200 }),
  }));

  const startRow = Math.floor(scrollOffset.y / gridSizes.cellHeight);
  const startCol = Math.floor(scrollOffset.x / gridSizes.cellWidth);

  const visibleRows = useMemo(() => {
    return Array.from({ length: VISIBLE_ROWS }, (_, i) => startRow + i);
  }, [startRow]);

  const visibleCols = useMemo(() => {
    return Array.from({ length: VISIBLE_COLS }, (_, i) => startCol + i);
  }, [startCol]);

  const handleCellPress = useCallback(
    (row: number, col: number) => {
      setSelectedCell(row, col);
      setEditingCell(null);
    },
    [setSelectedCell, setEditingCell]
  );

  const handleCellDoublePress = useCallback(
    (row: number, col: number) => {
      setSelectedCell(row, col);
      setEditingCell(toCellAddress(row, col));
    },
    [setSelectedCell, setEditingCell]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: theme.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
          {currentWorkbook?.name} - {currentSheet?.name}
        </Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Formula Bar */}
      {showFormulaBar && (
        <Animated.View
          style={[
            styles.formulaBar,
            { backgroundColor: theme.backgroundSecondary, borderBottomColor: theme.border },
            formulaBarStyle,
          ]}
        >
          <Text style={[styles.formulaLabel, { color: theme.textSecondary }]}>fx</Text>
          <TextInput
            style={[styles.formulaInput, { color: theme.text }]}
            placeholder="Enter formula..."
            placeholderTextColor={theme.textPlaceholder}
          />
        </Animated.View>
      )}

      {/* Grid */}
      <View style={styles.gridContainer}>
        {/* Column Headers */}
        {showRowColumnHeaders && (
          <View style={styles.columnHeadersContainer}>
            <View
              style={[
                styles.cornerCell,
                {
                  backgroundColor: theme.gridHeader,
                  borderColor: theme.gridLine,
                },
              ]}
            />
            <ScrollView
              horizontal
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              style={styles.columnHeaders}
            >
              {visibleCols.map((col) => (
                <View
                  key={col}
                  style={[
                    styles.columnHeader,
                    {
                      backgroundColor: theme.gridHeader,
                      borderColor: theme.gridLine,
                    },
                  ]}
                >
                  <Text style={[styles.headerText, { color: theme.textSecondary }]}>
                    {columnIndexToLetter(col)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Row Headers and Cells */}
        <View style={styles.gridContent}>
          {showRowColumnHeaders && (
            <ScrollView
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              style={styles.rowHeaders}
            >
              {visibleRows.map((row) => (
                <View
                  key={row}
                  style={[
                    styles.rowHeader,
                    {
                      backgroundColor: theme.gridHeader,
                      borderColor: theme.gridLine,
                    },
                  ]}
                >
                  <Text style={[styles.headerText, { color: theme.textSecondary }]}>
                    {row + 1}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Cells Grid */}
          <ScrollView
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              setScrollOffset({
                x: e.nativeEvent.contentOffset.x,
                y: e.nativeEvent.contentOffset.y,
              });
            }}
          >
            {visibleRows.map((row) => (
              <View key={row} style={styles.row}>
                {visibleCols.map((col) => (
                  <Cell
                    key={`${row}-${col}`}
                    row={row}
                    col={col}
                    selected={selectedCell?.row === row && selectedCell?.col === col}
                    editing={editingCell === toCellAddress(row, col)}
                    onPress={() => handleCellPress(row, col)}
                    onDoublePress={() => handleCellDoublePress(row, col)}
                  />
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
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
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  backButton: {
    ...typography.headline,
    fontSize: 24,
  },
  headerTitle: {
    ...typography.headline,
    flex: 1,
    textAlign: 'center',
  },
  formulaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
  },
  formulaLabel: {
    ...typography.body,
    marginRight: spacing.sm,
  },
  formulaInput: {
    ...typography.mono,
    flex: 1,
    height: '100%',
  },
  gridContainer: {
    flex: 1,
  },
  columnHeadersContainer: {
    flexDirection: 'row',
  },
  cornerCell: {
    width: gridSizes.rowHeaderWidth,
    height: gridSizes.headerHeight,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  columnHeaders: {
    flexDirection: 'row',
  },
  columnHeader: {
    width: gridSizes.cellWidth,
    height: gridSizes.headerHeight,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  headerText: {
    ...typography.caption1Emphasized,
  },
  gridContent: {
    flex: 1,
    flexDirection: 'row',
  },
  rowHeaders: {
    width: gridSizes.rowHeaderWidth,
  },
  rowHeader: {
    width: gridSizes.rowHeaderWidth,
    height: gridSizes.cellHeight,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: gridSizes.cellWidth,
    height: gridSizes.cellHeight,
    padding: spacing.xs,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
  },
  cellText: {
    ...typography.body,
    fontSize: 14,
  },
  cellInput: {
    ...typography.body,
    fontSize: 14,
    padding: 0,
    margin: 0,
  },
});

export default SheetScreen;
