# SheetSmith - Offline Spreadsheet Editor

> Production-ready, fully offline iOS-first spreadsheet editor built with React Native, Reanimated, and React Native Skia.

## Features

### Core Functionality
- **Fully Offline Operation**: All data processing and storage happens locally on the device
- **Formula Engine**: Comprehensive formula support with dependency graph and automatic recalculation
  - Built-in functions: SUM, AVERAGE, COUNT, MIN, MAX, IF, ROUND, ABS, SQRT, POWER, CONCATENATE, UPPER, LOWER, LEN
  - Cell references and range operations
  - Circular dependency detection
- **Virtualized Grid**: High-performance spreadsheet grid with smooth scrolling
- **Multiple Workbooks**: Create and manage multiple spreadsheet files
- **Multi-Sheet Support**: Each workbook can contain multiple sheets

### File I/O
- **XLSX Import/Export**: Full support for Excel file format
- **CSV/TSV Support**: Import and export comma/tab-separated values
- **Local Storage**: All data stored in SQLite database with ACID guarantees

### Advanced Features
- **Conditional Formatting**: Style cells based on rules and conditions
- **Charts**: Visualize data with Line, Bar, Pie, and Scatter charts (Skia-rendered)
- **Pivot Tables**: Analyze data with drag-drop pivot table configuration
- **Cell Formatting**: Rich text formatting, colors, borders, and number formats
- **Data Validation**: Restrict cell input with validation rules

### UI/UX
- **Gesture-First Navigation**: Edge swipes, pan-to-expand, pull-to-reveal
- **Physics-Based Animations**: Smooth, natural motion with spring and timing animations
- **Dark Mode**: Full support for light and dark themes with auto-detection
- **Accessibility**: VoiceOver support, Dynamic Type, semantic labels
- **Formula Bar**: Dedicated input area for formulas
- **Frozen Rows/Columns**: Pin headers for easier navigation

### Monetization
- **In-App Purchases**: Pro features available via subscription or one-time purchase
  - Unlimited rows
  - Advanced pivot tables and charts
  - Template library
  - Priority support

## Tech Stack

- **React Native** 0.75+ with New Architecture (Fabric/TurboModules)
- **TypeScript** - Type safety throughout
- **React Navigation** - Native stack navigation with gesture support
- **Reanimated 3** - 60fps animations and gestures
- **React Native Skia** - Custom rendering for charts and particles
- **Zustand** - Lightweight state management
- **Drizzle ORM** - Type-safe SQL queries
- **SQLite** - Local database storage
- **React Native IAP** - In-app purchase integration

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── base/         # Base components (Button, Card, Input)
│   ├── motion/       # Animated components
│   └── ui/           # Complex UI components
├── screens/          # Screen components
│   ├── SplashScreen.tsx
│   ├── WorkbooksScreen.tsx
│   ├── SheetScreen.tsx
│   └── SettingsScreen.tsx
├── stores/           # Zustand state stores
│   ├── workbookStore.ts
│   ├── gridStore.ts
│   ├── settingsStore.ts
│   └── iapStore.ts
├── engine/           # Business logic engines
│   ├── formula/      # Formula parsing and evaluation
│   ├── pivot/        # Pivot table engine
│   └── charts/       # Chart rendering
├── database/         # Database schema and client
│   ├── schema.ts
│   └── client.ts
├── theme/            # Design tokens
│   ├── colors.ts
│   ├── typography.ts
│   └── spacing.ts
├── types/            # TypeScript type definitions
├── utils/            # Utility functions
└── services/         # External services (IAP, notifications)
```

## Installation

### Prerequisites
- Node.js 18+
- Xcode 14+ (for iOS)
- CocoaPods

### Setup

```bash
# Install dependencies
npm install

# Install iOS pods
cd ios && pod install && cd ..

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Development

### Available Scripts

```bash
npm start          # Start Metro bundler
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
npm test           # Run tests
npm run lint       # Lint code
npm run typecheck  # Type check TypeScript
```

### Adding a New Screen

1. Create screen file in `src/screens/`
2. Add route in `App.tsx`
3. Update navigation types

### Adding a New Store

1. Create store file in `src/stores/`
2. Define state interface and actions
3. Use Immer middleware for immutable updates

## Architecture

### Formula Engine
The formula engine uses a dependency graph to track cell relationships and perform incremental recalculation. When a cell value changes, only dependent cells are recalculated.

### State Management
Zustand provides a simple, performant state management solution with minimal boilerplate. Each domain (workbooks, grid, settings, IAP) has its own store.

### Database Schema
SQLite provides offline-first data persistence with relational integrity. Drizzle ORM ensures type safety and easy migrations.

### Performance Optimizations
- Virtualized grid rendering (only visible cells are rendered)
- Incremental formula recalculation (dirty region tracking)
- Memoized selectors and components
- Worklet-based animations (run on UI thread)

## Design System

### Color Tokens
- Accessible color palette with WCAG AA compliance
- Semantic colors for success/warning/error/info states
- Light and dark theme variants

### Typography
- SF Pro Text/Display on iOS
- Dynamic Type support for accessibility
- Consistent scale from caption to large title

### Spacing
- 8pt grid system for consistent layouts
- Predefined spacing values (xs, sm, md, lg, xl)
- Large hit targets (44pt minimum) for touch

### Motion
- Spring animations for interactive elements
- Timing animations for transitions
- Gesture-driven navigation with momentum

## Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run e2e:ios
npm run e2e:android
```

## Building for Production

### iOS

```bash
# Clean build
cd ios && xcodebuild clean && cd ..

# Archive
xcodebuild archive -workspace ios/SheetSmith.xcworkspace -scheme SheetSmith -configuration Release

# Submit to App Store
# Use Xcode Organizer or fastlane
```

### Android

```bash
# Generate release APK
cd android && ./gradlew assembleRelease

# Generate release AAB
./gradlew bundleRelease
```

## Privacy & Security

- **No Cloud Sync**: All data stays on device
- **No Analytics**: No tracking or data collection
- **No Network Requests**: Fully functional offline
- **Local Encryption**: SQLite database can be encrypted

## Contributing

This is a production application. For bug reports or feature requests, please contact support.

## License

Proprietary - All rights reserved

## Credits

Built with React Native and the amazing open-source community.

---

**SheetSmith** - Powerful spreadsheets, entirely offline.
