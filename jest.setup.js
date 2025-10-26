import 'react-native-gesture-handler/jestSetup';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

jest.mock('@shopify/react-native-skia', () => ({
  Canvas: 'Canvas',
  Circle: 'Circle',
  Rect: 'Rect',
  Path: 'Path',
  Text: 'Text',
  Group: 'Group',
  useValue: jest.fn(() => ({ current: 0 })),
  runTiming: jest.fn(),
  Skia: {
    Path: {
      Make: jest.fn(() => ({
        moveTo: jest.fn(),
        lineTo: jest.fn(),
        cubicTo: jest.fn(),
        arcToTangent: jest.fn(),
        close: jest.fn(),
      })),
    },
  },
}));

jest.mock('react-native-quick-sqlite', () => ({
  open: jest.fn(() => ({
    execute: jest.fn(),
  })),
}));
