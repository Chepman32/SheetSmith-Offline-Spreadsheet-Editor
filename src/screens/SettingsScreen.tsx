/**
 * Settings Screen - App preferences and configuration
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useSettingsStore } from '@/stores/settingsStore';
import { useIAPStore } from '@/stores/iapStore';
import { colors, typography, spacing } from '@/theme';

function SettingRow({
  title,
  subtitle,
  value,
  onPress,
  showSwitch,
  switchValue,
  onSwitchChange,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  showSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  return (
    <TouchableOpacity
      style={[styles.settingRow, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}
      onPress={onPress}
      disabled={!onPress && !showSwitch}
    >
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: theme.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        )}
      </View>
      {showSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
      ) : value ? (
        <Text style={[styles.settingValue, { color: theme.textSecondary }]}>{value}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

function SettingsScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;

  const {
    theme: themeMode,
    showFormulaBar,
    showGridLines,
    showRowColumnHeaders,
    autoSave,
    calculationMode,
    toggleFormulaBar,
    toggleGridLines,
    toggleRowColumnHeaders,
    toggleAutoSave,
    setTheme,
    setCalculationMode,
  } = useSettingsStore();

  const { isPro, products } = useIAPStore();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.closeButton, { color: theme.primary }]}>Close</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Subscription Status */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Subscription</Text>
          <View style={[styles.proCard, { backgroundColor: isPro ? theme.success : theme.surface }]}>
            <Text style={[styles.proStatus, { color: isPro ? '#FFFFFF' : theme.text }]}>
              {isPro ? 'SheetSmith Pro' : 'Free Version'}
            </Text>
            {!isPro && (
              <TouchableOpacity
                style={[styles.upgradeButton, { backgroundColor: theme.primary }]}
                onPress={() => {
                  // Navigate to IAP screen
                }}
              >
                <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Appearance</Text>
          <SettingRow
            title="Theme"
            subtitle="Choose your preferred color scheme"
            value={themeMode === 'auto' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark'}
            onPress={() => {
              const newTheme = themeMode === 'light' ? 'dark' : themeMode === 'dark' ? 'auto' : 'light';
              setTheme(newTheme);
            }}
          />
        </View>

        {/* Spreadsheet */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Spreadsheet</Text>
          <SettingRow
            title="Show Formula Bar"
            subtitle="Display formula bar above the grid"
            showSwitch
            switchValue={showFormulaBar}
            onSwitchChange={toggleFormulaBar}
          />
          <SettingRow
            title="Show Grid Lines"
            subtitle="Display grid lines around cells"
            showSwitch
            switchValue={showGridLines}
            onSwitchChange={toggleGridLines}
          />
          <SettingRow
            title="Show Row/Column Headers"
            subtitle="Display row numbers and column letters"
            showSwitch
            switchValue={showRowColumnHeaders}
            onSwitchChange={toggleRowColumnHeaders}
          />
          <SettingRow
            title="Auto Save"
            subtitle="Automatically save changes"
            showSwitch
            switchValue={autoSave}
            onSwitchChange={toggleAutoSave}
          />
          <SettingRow
            title="Calculation Mode"
            subtitle="When to recalculate formulas"
            value={calculationMode === 'automatic' ? 'Automatic' : 'Manual'}
            onPress={() => {
              setCalculationMode(calculationMode === 'automatic' ? 'manual' : 'automatic');
            }}
          />
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>About</Text>
          <SettingRow title="Version" value="1.0.0" />
          <SettingRow
            title="Privacy Policy"
            onPress={() => {
              // Open privacy policy
            }}
          />
          <SettingRow
            title="Terms of Service"
            onPress={() => {
              // Open terms
            }}
          />
        </View>
      </ScrollView>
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
  closeButton: {
    ...typography.body,
  },
  headerTitle: {
    ...typography.headline,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingVertical: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.caption1Emphasized,
    textTransform: 'uppercase',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingContent: {
    flex: 1,
    marginRight: spacing.md,
  },
  settingTitle: {
    ...typography.body,
    marginBottom: 4,
  },
  settingSubtitle: {
    ...typography.footnote,
  },
  settingValue: {
    ...typography.body,
  },
  proCard: {
    marginHorizontal: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  proStatus: {
    ...typography.headline,
    marginBottom: spacing.sm,
  },
  upgradeButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  upgradeButtonText: {
    ...typography.bodyEmphasized,
    color: '#FFFFFF',
  },
});

export default SettingsScreen;
