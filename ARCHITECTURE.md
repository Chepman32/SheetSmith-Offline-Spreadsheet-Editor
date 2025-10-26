# SheetSmith Architecture

This document describes the architecture and design decisions of SheetSmith.

## Overview

SheetSmith is built as a fully offline, production-ready spreadsheet application using React Native with a focus on performance, user experience, and maintainability.

## Core Principles

1. **Offline-First**: All functionality works without network connectivity
2. **Performance**: 60fps animations, virtualized rendering, incremental updates
3. **Type Safety**: Comprehensive TypeScript throughout
4. **Accessibility**: VoiceOver support, Dynamic Type, semantic labels
5. **Testability**: Unit tests, integration tests, E2E tests

## Technology Stack

### Frontend
- **React Native 0.75+**: Cross-platform mobile framework with New Architecture
- **TypeScript**: Type-safe development
- **React Navigation**: Native stack navigation
- **Reanimated 3**: High-performance animations on UI thread
- **React Native Gesture Handler**: Native gesture handling
- **React Native Skia**: Custom graphics rendering

### State Management
- **Zustand**: Lightweight, performant state management
- **Immer**: Immutable state updates

### Data Layer
- **SQLite**: Local relational database
- **Drizzle ORM**: Type-safe SQL queries
- **React Native MMKV**: Fast key-value storage for settings

### File I/O
- **SheetJS (XLSX)**: Excel file format support
- **PapaParse**: CSV/TSV parsing
- **React Native FS**: File system access

### Monetization
- **React Native IAP**: In-app purchases and subscriptions

## Architecture Layers

### 1. Presentation Layer (`src/screens`, `src/components`)

The presentation layer consists of screens and reusable components.

#### Screens
- **SplashScreen**: Physics-based animated splash with Skia particles
- **WorkbooksScreen**: Grid view of workbooks with gesture-based interactions
- **SheetScreen**: Main spreadsheet grid with virtualized rendering
- **SettingsScreen**: App preferences and configuration

#### Components
- **Base Components** (`src/components/base`): Button, Card, Input
- **Motion Components** (`src/components/motion`): Animated wrappers with Reanimated
- **UI Components** (`src/components/ui`): Complex, composed components

Design System:
- Color tokens for light/dark themes
- Typography scale following iOS Human Interface Guidelines
- 8pt spacing grid
- Consistent motion specifications

### 2. Business Logic Layer (`src/engine`, `src/stores`)

#### Formula Engine (`src/engine/formula`)

The formula engine handles:
- Formula parsing and tokenization
- Cell reference extraction (A1, B2:C10, etc.)
- Dependency graph construction
- Circular dependency detection
- Incremental recalculation
- Built-in function evaluation

Key classes:
- `FormulaEngine`: Main engine class
- Built-in functions: SUM, AVERAGE, COUNT, MIN, MAX, IF, ROUND, etc.

#### Pivot Engine (`src/engine/pivot`)

Handles pivot table data aggregation:
- Row/column dimension grouping
- Value aggregation (sum, average, count, min, max, stddev)
- Grand totals and subtotals
- Dynamic recalculation

#### Chart Engine (`src/engine/charts`)

Renders charts using Skia:
- Line charts with smooth curves
- Bar/column charts with stacking
- Pie charts with labels
- Scatter plots
- Customizable colors, legends, axes

#### State Stores

**Workbook Store** (`src/stores/workbookStore.ts`):
- Workbook CRUD operations
- Sheet management
- Current workbook/sheet tracking

**Grid Store** (`src/stores/gridStore.ts`):
- Cell data management
- Selection tracking (single cell, ranges)
- Clipboard operations (copy, cut, paste)
- Frozen rows/columns
- Zoom level

**Settings Store** (`src/stores/settingsStore.ts`):
- User preferences
- Theme selection
- Display options
- Calculation mode

**IAP Store** (`src/stores/iapStore.ts`):
- Product listings
- Purchase state
- Pro feature unlocking

### 3. Data Layer (`src/database`, `src/services`)

#### Database Schema

Tables:
- `workbooks`: Workbook metadata
- `sheets`: Sheet metadata and configuration
- `cells`: Cell data, formulas, values
- `cell_formats`: Cell styling and formatting
- `conditional_formats`: Conditional formatting rules
- `charts`: Chart definitions and data ranges
- `pivot_tables`: Pivot table configurations
- `app_settings`: User preferences

Indexes:
- `idx_sheets_workbook_id`: Fast sheet lookups by workbook
- `idx_cells_sheet_id`: Fast cell lookups by sheet
- `idx_cells_address`: Fast cell lookups by address

#### File Service (`src/services/fileService.ts`)

Handles import/export:
- XLSX import: Parse Excel files with formulas and formatting
- XLSX export: Generate Excel-compatible files
- CSV import/export: Comma-separated values
- TSV import/export: Tab-separated values

### 4. Utilities Layer (`src/utils`)

Helper functions:
- `cellUtils`: Cell address parsing, formatting, range operations
- `formatters`: Number, date, currency formatting
- `validators`: Data validation helpers

## Performance Optimizations

### Virtualized Grid Rendering

Only visible cells are rendered using window-based virtualization:
- Calculate visible viewport based on scroll position
- Render only rows/columns in view plus buffer
- Reuse cell components for off-screen content

### Incremental Formula Recalculation

Dependency graph tracks cell relationships:
1. When cell changes, mark as dirty
2. Traverse dependents in topological order
3. Recalculate only affected cells
4. Update UI for changed regions

### Animation Performance

All animations run on UI thread using Reanimated worklets:
- Gesture handlers update shared values directly
- Style interpolations happen in worklets
- No JavaScript thread blocking
- Consistent 60fps

### Memory Management

- Lazy load sheets (don't load all into memory)
- Cell data stored in database, loaded on demand
- Use weak references for cached data
- Clear unused resources

## Design Patterns

### Dependency Injection
Engines and services are instantiated once and imported where needed.

### Observer Pattern
Zustand stores notify components of state changes automatically.

### Factory Pattern
Cell and component factories create instances with proper defaults.

### Strategy Pattern
Different aggregation strategies for pivot tables.

## Testing Strategy

### Unit Tests
- Formula engine calculations
- Cell address parsing
- Data transformations
- Store actions

### Integration Tests
- Database operations
- File import/export
- End-to-end workflows

### Component Tests
- Component rendering
- User interactions
- Accessibility

### E2E Tests
- Critical user paths
- Cross-screen navigation
- Data persistence

## Security Considerations

### Data Privacy
- No network requests
- All data stored locally
- No analytics or tracking
- User data never leaves device

### Data Integrity
- SQLite ACID transactions
- Input validation
- Formula sandboxing
- File format validation

## Accessibility

### VoiceOver Support
- Semantic labels on all interactive elements
- Proper accessibility roles
- Logical focus order
- Descriptive hints

### Dynamic Type
- Typography scales with user settings
- Layout adapts to text size
- Minimum touch target sizes (44pt)

### Color Contrast
- WCAG AA compliance
- Semantic colors
- Dark mode support

## Build and Deployment

### Development
```bash
npm run ios
npm run android
```

### Production
```bash
# iOS
xcodebuild archive
xcodebuild -exportArchive

# Android
./gradlew bundleRelease
```

### CI/CD
- Automated testing on PR
- Build verification
- Deployment to TestFlight/Play Store

## Future Enhancements

### Planned Features
- Collaborative editing (optional sync)
- Advanced charting (heatmaps, waterfall)
- Template marketplace
- Export to PDF
- Macro/scripting support

### Technical Debt
- Migrate to Fabric renderer fully
- Optimize large file imports
- Add undo/redo stack
- Improve error messages

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## License

See [LICENSE](LICENSE) for licensing information.
